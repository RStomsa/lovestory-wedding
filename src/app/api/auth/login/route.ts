import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { verifyPassword } from '@/lib/auth/password';
import { createSession, setSessionCookie } from '@/lib/auth/session';
import { rateLimit } from '@/lib/security/rateLimit';

export async function POST(request: NextRequest) {
  try {
    const limited = rateLimit(request, { bucket: 'login-ip', limit: 20, windowMs: 10 * 60_000 });
    if (limited) return limited;

    const body = await request.json();
    const { email, password } = body;

    if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
      return NextResponse.json(
        { error: 'Vui lòng nhập email và mật khẩu' },
        { status: 400 }
      );
    }

    const cleanEmail = email.toLowerCase().trim();

    // Chống dò mật khẩu nhắm vào 1 tài khoản (kể cả khi kẻ tấn công đổi IP)
    const limitedEmail = rateLimit(request, {
      bucket: 'login-email',
      key: cleanEmail,
      limit: 10,
      windowMs: 15 * 60_000,
    });
    if (limitedEmail) return limitedEmail;

    const user = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (!user || !user.passwordHash) {
      return NextResponse.json(
        { error: 'Email hoặc mật khẩu không chính xác' },
        { status: 401 }
      );
    }

    const isValid = await verifyPassword(password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json(
        { error: 'Email hoặc mật khẩu không chính xác' },
        { status: 401 }
      );
    }

    // Create session
    const userAgent = request.headers.get('user-agent');
    const ipAddress = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip');
    const { token, expiresAt } = await createSession(user.id, userAgent, ipAddress);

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
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Đăng nhập thất bại. Vui lòng thử lại sau.' },
      { status: 500 }
    );
  }
}
