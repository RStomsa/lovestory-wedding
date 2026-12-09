import { NextRequest, NextResponse } from 'next/server';

/**
 * Rate limiter tối thiểu, lưu trong bộ nhớ tiến trình (fixed window).
 *
 * Giới hạn: mỗi instance server có bộ đếm riêng. Đủ để chặn dò mật khẩu / spam
 * trên 1 máy chủ. Khi chạy nhiều instance (serverless scale-out) nên thay bằng
 * Redis / Upstash với cùng chữ ký hàm.
 */
type Bucket = { count: number; resetAt: number };

const globalForRl = globalThis as unknown as { __lsRateLimit?: Map<string, Bucket> };
const store: Map<string, Bucket> = globalForRl.__lsRateLimit ?? new Map();
globalForRl.__lsRateLimit = store;

let lastSweep = Date.now();
function sweep(now: number) {
  if (now - lastSweep < 60_000) return;
  lastSweep = now;
  for (const [key, b] of store) {
    if (b.resetAt <= now) store.delete(key);
  }
}

export function getClientIp(request: NextRequest | Request): string {
  const h = request.headers;
  const fwd = h.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim() || 'unknown';
  return h.get('x-real-ip') || h.get('cf-connecting-ip') || 'unknown';
}

export interface RateLimitOptions {
  /** Tên nhóm giới hạn, ví dụ 'login' */
  bucket: string;
  /** Số request tối đa trong 1 cửa sổ */
  limit: number;
  /** Độ dài cửa sổ (ms) */
  windowMs: number;
  /** Khóa phụ (vd email) — mặc định dùng IP */
  key?: string;
}

/** Trả về true nếu còn được phép, false nếu đã vượt giới hạn. */
export function consume(opts: RateLimitOptions & { key: string }): { ok: boolean; retryAfterSec: number } {
  const now = Date.now();
  sweep(now);
  const id = `${opts.bucket}:${opts.key}`;
  const b = store.get(id);
  if (!b || b.resetAt <= now) {
    store.set(id, { count: 1, resetAt: now + opts.windowMs });
    return { ok: true, retryAfterSec: 0 };
  }
  b.count += 1;
  if (b.count > opts.limit) {
    return { ok: false, retryAfterSec: Math.max(1, Math.ceil((b.resetAt - now) / 1000)) };
  }
  return { ok: true, retryAfterSec: 0 };
}

/**
 * Dùng ở đầu route handler:
 *   const limited = rateLimit(request, { bucket: 'login', limit: 10, windowMs: 60_000 });
 *   if (limited) return limited;
 */
export function rateLimit(request: NextRequest | Request, opts: RateLimitOptions): NextResponse | null {
  const key = opts.key ?? getClientIp(request);
  const res = consume({ ...opts, key });
  if (res.ok) return null;
  return NextResponse.json(
    { error: 'Bạn thao tác quá nhanh. Vui lòng thử lại sau ít phút.' },
    { status: 429, headers: { 'Retry-After': String(res.retryAfterSec) } }
  );
}
