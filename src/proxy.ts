import { NextRequest, NextResponse } from 'next/server';

const STATE_CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
const ORIGIN_EXEMPT_PREFIXES = [
  '/api/payments/sepay/webhook',
  '/api/cron/',
  '/api/realtime/',
];

function getAllowedOrigins(request: NextRequest): Set<string> {
  const allowed = new Set<string>([request.nextUrl.origin]);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  if (appUrl) {
    try {
      allowed.add(new URL(appUrl).origin);
    } catch {
      // ignore invalid env URL
    }
  }
  const host = request.headers.get('host');
  if (host) {
    allowed.add(`${request.nextUrl.protocol}//${host}`);
    allowed.add(`https://${host}`);
    allowed.add(`http://${host}`);
  }
  return allowed;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith('/api/') &&
    STATE_CHANGING_METHODS.has(request.method.toUpperCase()) &&
    !ORIGIN_EXEMPT_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  ) {
    const originHeader = request.headers.get('origin');
    if (originHeader) {
      let parsedOrigin: string | null = null;
      try {
        parsedOrigin = new URL(originHeader).origin;
      } catch {
        parsedOrigin = null;
      }
      const allowedOrigins = getAllowedOrigins(request);
      if (!parsedOrigin || !allowedOrigins.has(parsedOrigin)) {
        return NextResponse.json({ error: 'Invalid request origin' }, { status: 403 });
      }
    }
  }

  const response = NextResponse.next();
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');

  if (request.nextUrl.protocol === 'https:' || process.env.NODE_ENV === 'production') {
    response.headers.set(
      'Strict-Transport-Security',
      'max-age=31536000; includeSubDomains'
    );
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?|ttf|otf|mp3|mp4)$).*)',
  ],
};
