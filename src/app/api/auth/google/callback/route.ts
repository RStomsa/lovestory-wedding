import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import prisma from '@/lib/prisma';
import { createSession, SESSION_COOKIE_NAME } from '@/lib/auth/session';
import { safeRedirectPath } from '@/lib/security/safeRedirect';

export const dynamic = 'force-dynamic';

const OAUTH_STATE_COOKIE = 'ls_google_oauth_state';

function timingSafeStateMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf-8');
  const bufB = Buffer.from(b, 'utf-8');
  if (bufA.length === 0 || bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state') || '';
  const errorParam = searchParams.get('error');

  const origin = request.nextUrl.origin || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  if (errorParam || !code) {
    const errorUrl = new URL('/login', origin);
    errorUrl.searchParams.set('error', errorParam || 'google_auth_failed');
    return NextResponse.redirect(errorUrl.toString());
  }

  // Verify CSRF state cookie against returned state nonce
  let parsedRedirect = '/dashboard';
  let stateValid = false;
  const rawStateCookie = request.cookies.get(OAUTH_STATE_COOKIE)?.value;
  if (rawStateCookie && state) {
    try {
      const parsed = JSON.parse(rawStateCookie) as { nonce?: unknown; redirect?: unknown };
      if (typeof parsed?.nonce === 'string' && timingSafeStateMatch(state, parsed.nonce)) {
        stateValid = true;
        if (typeof parsed.redirect === 'string') {
          parsedRedirect = safeRedirectPath(parsed.redirect);
        }
      }
    } catch {
      stateValid = false;
    }
  }

  if (!stateValid) {
    const csrfUrl = new URL('/login', origin);
    csrfUrl.searchParams.set('error', 'google_csrf_state_mismatch');
    const csrfRes = NextResponse.redirect(csrfUrl.toString());
    csrfRes.cookies.set(OAUTH_STATE_COOKIE, '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/api/auth/google/callback',
      maxAge: 0,
    });
    return csrfRes;
  }

  const clientId = process.env.GOOGLE_CLIENT_ID || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    const errorUrl = new URL('/login', origin);
    errorUrl.searchParams.set('error', 'google_config_missing');
    return NextResponse.redirect(errorUrl.toString());
  }

  try {
    const callbackUrl = `${origin}/api/auth/google/callback`;

    // 1. Exchange authorization code for Google access token
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: callbackUrl,
        grant_type: 'authorization_code',
      }),
    });

    if (!tokenResponse.ok) {
      console.error('Google token exchange failed:', await tokenResponse.text());
      const failUrl = new URL('/login', origin);
      failUrl.searchParams.set('error', 'google_token_exchange_failed');
      return NextResponse.redirect(failUrl.toString());
    }

    const tokenData = await tokenResponse.json();
    const accessToken = tokenData.access_token;

    // 2. Fetch user profile from Google UserInfo endpoint
    const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!userInfoResponse.ok) {
      const failUrl = new URL('/login', origin);
      failUrl.searchParams.set('error', 'google_userinfo_failed');
      return NextResponse.redirect(failUrl.toString());
    }

    const profile = await userInfoResponse.json();
    const email = profile.email?.toLowerCase().trim();
    const name = profile.name || profile.given_name || email?.split('@')[0];
    const avatar = profile.picture;

    if (!email) {
      const failUrl = new URL('/login', origin);
      failUrl.searchParams.set('error', 'google_email_missing');
      return NextResponse.redirect(failUrl.toString());
    }

    const configuredAdminEmails = (process.env.ADMIN_EMAIL || '')
      .split(',')
      .map((e) => e.toLowerCase().trim())
      .filter(Boolean);
    const isSystemAdmin = configuredAdminEmails.includes(email);

    // 3. Upsert user in database
    let user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email,
          name: name || (isSystemAdmin ? 'Quản Trị Viên' : 'Khách Hàng Google'),
          avatar: avatar || null,
          role: isSystemAdmin ? 'ADMIN' : 'USER',
          plan: isSystemAdmin ? 'LIFETIME_VIP_200K' : 'FREE',
        },
      });
    } else {
      const updates: Record<string, unknown> = {};
      if (isSystemAdmin && user.role !== 'ADMIN') {
        updates.role = 'ADMIN';
        updates.plan = 'LIFETIME_VIP_200K';
      }
      if (!user.avatar && avatar) {
        updates.avatar = avatar;
      }
      if (Object.keys(updates).length > 0) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: updates,
        });
      }
    }

    // 4. Create database session
    const userAgent = request.headers.get('user-agent');
    const ipAddress = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip');
    const { token, expiresAt } = await createSession(user.id, userAgent, ipAddress);

    // 5. Redirect to target with Set-Cookie header and clear OAuth state cookie
    const targetUrl = new URL(parsedRedirect, origin);
    const response = NextResponse.redirect(targetUrl.toString());

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      expires: expiresAt,
    });

    response.cookies.set(OAUTH_STATE_COOKIE, '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/api/auth/google/callback',
      maxAge: 0,
    });

    return response;
  } catch (error) {
    console.error('Google OAuth callback error:', error);
    const failUrl = new URL('/login', origin);
    failUrl.searchParams.set('error', 'google_callback_exception');
    return NextResponse.redirect(failUrl.toString());
  }
}
