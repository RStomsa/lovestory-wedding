import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getCurrentUser } from '@/lib/auth/session';
import { runSiteLifecycleSweep } from '@/lib/siteLifecycleSweep';

export const dynamic = 'force-dynamic';

function timingSafeMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf-8');
  const bufB = Buffer.from(b, 'utf-8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

async function isAuthorizedCronRequest(request: NextRequest): Promise<boolean> {
  const configuredSecret = process.env.CRON_SECRET;
  const authHeader =
    request.headers.get('authorization') || request.headers.get('x-cron-secret') || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();

  if (configuredSecret && token && timingSafeMatch(token, configuredSecret)) {
    return true;
  }

  // Fallback: allow authenticated ADMIN user
  const user = await getCurrentUser().catch(() => null);
  if (user && user.role === 'ADMIN') {
    return true;
  }

  // In local development without CRON_SECRET, allow local cron testing
  if (!configuredSecret && process.env.NODE_ENV !== 'production') {
    return true;
  }

  return false;
}

async function handleSweep(request: NextRequest) {
  try {
    const authorized = await isAuthorizedCronRequest(request);
    if (!authorized) {
      return NextResponse.json({ error: 'Unauthorized cron request' }, { status: 401 });
    }

    const result = await runSiteLifecycleSweep();
    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error('[cron/sites-sweep] failed:', error);
    return NextResponse.json({ error: 'Lỗi chạy cron dọn thiệp hết hạn' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  return handleSweep(request);
}

export async function POST(request: NextRequest) {
  return handleSweep(request);
}
