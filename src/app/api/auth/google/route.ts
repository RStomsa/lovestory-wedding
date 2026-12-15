import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import prisma from '@/lib/prisma';
import { createSession, setSessionCookie } from '@/lib/auth/session';
import { rateLimit } from '@/lib/security/rateLimit';
import { safeRedirectPath } from '@/lib/security/safeRedirect';

export const dynamic = 'force-dynamic';

const OAUTH_STATE_COOKIE = 'ls_google_oauth_state';

/**
 * GET /api/auth/google
 * - If action === 'status': Checks if Google OAuth Client ID is configured
 * - Otherwise: Initiates Google OAuth redirect if configured, or returns instructions / test redirect
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action');
  const redirectTarget = safeRedirectPath(searchParams.get('redirect'));

  const clientId = process.env.GOOGLE_CLIENT_ID || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  if (action === 'status') {
    return NextResponse.json({
      configured: Boolean(clientId),
      clientId: clientId ? `${clientId.slice(0, 12)}...` : null,
    });
  }

  // If Google OAuth Client ID is configured, redirect to Google OAuth 2.0
  if (clientId) {
    const origin = request.nextUrl.origin || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const callbackUrl = `${origin}/api/auth/google/callback`;
    const nonce = crypto.randomBytes(24).toString('hex');

    const googleAuthUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    googleAuthUrl.searchParams.set('client_id', clientId);
    googleAuthUrl.searchParams.set('redirect_uri', callbackUrl);
    googleAuthUrl.searchParams.set('response_type', 'code');
    googleAuthUrl.searchParams.set('scope', 'openid email profile');
    googleAuthUrl.searchParams.set('access_type', 'offline');
    googleAuthUrl.searchParams.set('prompt', 'select_account');
    googleAuthUrl.searchParams.set('state', nonce);

    const response = NextResponse.redirect(googleAuthUrl.toString());
    response.cookies.set(
      OAUTH_STATE_COOKIE,
      JSON.stringify({ nonce, redirect: redirectTarget }),
      {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/api/auth/google/callback',
        maxAge: 600,
      }
    );
    return response;
  }

  // If not configured, redirect back to login page with notice
  const loginUrl = new URL('/login', request.url);
  loginUrl.searchParams.set('google', 'unconfigured');
  if (redirectTarget) {
    loginUrl.searchParams.set('redirect', redirectTarget);
  }
  return NextResponse.redirect(loginUrl.toString());
}

/**
 * POST /api/auth/google
 * Handles Google Sign-In strictly via verified Google ID token / Credential.
 */
export async function POST(request: NextRequest) {
  try {
    const limited = rateLimit(request, { bucket: 'auth-google', limit: 20, windowMs: 60_000 });
    if (limited) return limited;

    const expectedAud = process.env.GOOGLE_CLIENT_ID || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!expectedAud) {
      return NextResponse.json(
        { error: 'Google OAuth chưa được cấu hình trên máy chủ' },
        { status: 503 }
      );
    }

    const body = await request.json();
    const { credential } = body;

    let userEmail: string = '';
    let userName: string = '';
    let userAvatar: string | undefined = undefined;

    // Google ID token credential: ALWAYS verified server-side with Google.
    if (credential && typeof credential === 'string') {
      try {
        const verifyRes = await fetch(
          `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
        );
        if (verifyRes.ok) {
          const data = await verifyRes.json();
          const audOk = data.aud === expectedAud;
          const emailVerified = data.email_verified === true || data.email_verified === 'true';
          if (audOk && emailVerified) {
            userEmail = data.email || '';
            userName = data.name || data.given_name || userEmail.split('@')[0];
            userAvatar = data.picture;
          }
        }
      } catch (err) {
        console.warn('Google token verification error:', err);
      }
    }

    if (!userEmail || !userEmail.includes('@')) {
      return NextResponse.json(
        { error: 'Không tìm thấy thông tin xác thực Google hợp lệ' },
        { status: 401 }
      );
    }

    const cleanEmail = userEmail.toLowerCase().trim();
    const configuredAdminEmails = (process.env.ADMIN_EMAIL || '')
      .split(',')
      .map((e) => e.toLowerCase().trim())
      .filter(Boolean);
    const isSystemAdmin = configuredAdminEmails.includes(cleanEmail);

    // 3. Find or create user in SQLite database (Zero-Mock Policy)
    let user = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email: cleanEmail,
          name: userName || (isSystemAdmin ? 'Quản Trị Viên' : 'Khách Hàng Google'),
          avatar: userAvatar || null,
          role: isSystemAdmin ? 'ADMIN' : 'USER',
          plan: isSystemAdmin ? 'LIFETIME_VIP_200K' : 'FREE',
        },
      });
    } else {
      // If user exists and is system admin, ensure role is ADMIN
      const updates: any = {};
      if (isSystemAdmin && user.role !== 'ADMIN') {
        updates.role = 'ADMIN';
        updates.plan = 'LIFETIME_VIP_200K';
      }
      if (!user.avatar && userAvatar) {
        updates.avatar = userAvatar;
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

    // 5. Set session cookie
    await setSessionCookie(token, expiresAt);

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        avatar: user.avatar,
        role: user.role,
        plan: user.plan,
        planExpiresAt: user.planExpiresAt,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error('Google Auth POST error:', error);
    return NextResponse.json(
      { error: 'Đăng nhập bằng Google thất bại. Vui lòng thử lại.' },
      { status: 500 }
    );
  }
}
