import { describe, expect, it } from 'bun:test';
import { safeRedirectPath } from '@/lib/security/safeRedirect';
import { consume } from '@/lib/security/rateLimit';
import { computeDiscount } from '@/lib/payments/coupons';
import { getOrderTypeLabel, isAddonOrderType } from '@/lib/payments/config';

describe('Security helpers (safeRedirectPath & rateLimit)', () => {
  it('allows internal relative paths and blocks open redirects', () => {
    expect(safeRedirectPath('/dashboard?upgrade=1')).toBe('/dashboard?upgrade=1');
    expect(safeRedirectPath('  /editor/studio  ')).toBe('/editor/studio');
    expect(safeRedirectPath('//evil.com/phish')).toBe('/dashboard');
    expect(safeRedirectPath('/\\evil.com')).toBe('/dashboard');
    expect(safeRedirectPath('https://evil.com')).toBe('/dashboard');
    expect(safeRedirectPath(null)).toBe('/dashboard');
  });

  it('enforces fixed-window rate limits per bucket + key', () => {
    const key = `test-ip-${Date.now()}`;
    expect(consume({ bucket: 'test-rl', key, limit: 2, windowMs: 60_000 }).ok).toBe(true);
    expect(consume({ bucket: 'test-rl', key, limit: 2, windowMs: 60_000 }).ok).toBe(true);
    const blocked = consume({ bucket: 'test-rl', key, limit: 2, windowMs: 60_000 });
    expect(blocked.ok).toBe(false);
    expect(blocked.retryAfterSec).toBeGreaterThan(0);
  });
});

describe('Coupons & Add-ons pricing helpers', () => {
  it('computes PERCENT and FIXED discounts while clamping VietQR minimum', () => {
    expect(computeDiscount(200000, 'PERCENT', 15)).toEqual({
      discountAmount: 30000,
      finalAmount: 170000,
    });

    expect(computeDiscount(50000, 'FIXED', 20000)).toEqual({
      discountAmount: 20000,
      finalAmount: 30000,
    });

    // Never drops below 2.000đ for VietQR validity
    expect(computeDiscount(30000, 'FIXED', 50000)).toEqual({
      discountAmount: 28000,
      finalAmount: 2000,
    });
  });

  it('identifies add-on order types and returns Vietnamese labels', () => {
    expect(isAddonOrderType('ADDON_CUSTOM_DOMAIN')).toBe(true);
    expect(isAddonOrderType('ADDON_DESIGN_SUPPORT')).toBe(true);
    expect(isAddonOrderType('PLAN_LIFETIME_VIP_200K')).toBe(false);
    expect(getOrderTypeLabel('ADDON_VIDEO')).toContain('Video Thiệp Cưới');
    expect(getOrderTypeLabel('PLAN_ANNUAL_50K')).toContain('50.000 đ');
  });
});
