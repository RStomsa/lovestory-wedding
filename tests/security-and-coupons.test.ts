import { describe, expect, it } from 'bun:test';
import { safeRedirectPath } from '@/lib/security/safeRedirect';
import { consume } from '@/lib/security/rateLimit';
import { computeDiscount } from '@/lib/payments/coupons';
import {
  ADDONS,
  PAYMENT_CONFIG,
  PLAN_DEFINITIONS,
  getAccountPlanRank,
  getOrderTypeLabel,
  getPlanDefinitionByOrderType,
  getPlanDefinitionByPlan,
  getPurchasableAddonByType,
  isAddonOrderType,
  isPlanActive,
  planIncludesVipTemplates,
} from '@/lib/payments/config';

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

  it('publishes the Phase 1 price list (399k / 899k / 1.990k) and updated add-ons', () => {
    expect(PAYMENT_CONFIG.prices.PREMIUM_399K).toBe(399000);
    expect(PAYMENT_CONFIG.prices.COMPLETE_899K).toBe(899000);
    expect(PAYMENT_CONFIG.prices.FULLSERVICE_1990K).toBe(1990000);

    expect(getOrderTypeLabel('PLAN_PREMIUM_399K')).toContain('399.000 đ');
    expect(getOrderTypeLabel('PLAN_COMPLETE_899K')).toContain('899.000 đ');
    expect(getOrderTypeLabel('PLAN_FULLSERVICE_1990K')).toContain('1.990.000 đ');

    const addonPrices = Object.fromEntries(ADDONS.map((a) => [a.type, a.price]));
    expect(addonPrices.ADDON_DESIGN_SUPPORT).toBe(499000);
    expect(addonPrices.ADDON_VIDEO).toBe(150000);
    expect(addonPrices.ADDON_CUSTOM_DOMAIN).toBe(150000);
    expect(addonPrices.ADDON_PRINT_EXPORT).toBe(30000);
    // Retired add-on: no longer sold, still resolvable for historical orders/coupons.
    expect(addonPrices.ADDON_EXTRA_ALBUM).toBeUndefined();
    expect(getPurchasableAddonByType('ADDON_EXTRA_ALBUM')).toBeUndefined();
    expect(isAddonOrderType('ADDON_EXTRA_ALBUM')).toBe(true);
    expect(getOrderTypeLabel('ADDON_EXTRA_ALBUM')).toContain('20.000 đ');
  });

  it('keeps legacy order types & plans resolvable for grandfathering while marking them non-sellable', () => {
    expect(getOrderTypeLabel('PLAN_LIFETIME_VIP_200K')).toContain('200.000 đ');
    expect(getOrderTypeLabel('PLAN_ANNUAL_50K')).toContain('50.000 đ');

    const legacyAnnual = getPlanDefinitionByOrderType('PLAN_ANNUAL_50K');
    const legacyLifetime = getPlanDefinitionByOrderType('PLAN_LIFETIME_VIP_200K');
    expect(legacyAnnual?.legacy).toBe(true);
    expect(legacyLifetime?.legacy).toBe(true);

    for (const orderType of ['PLAN_PREMIUM_399K', 'PLAN_COMPLETE_899K', 'PLAN_FULLSERVICE_1990K']) {
      const def = getPlanDefinitionByOrderType(orderType);
      expect(def).toBeDefined();
      expect(def?.legacy).toBe(false);
      expect(def?.durationDays).toBe(365);
      expect(getPlanDefinitionByPlan(def!.plan)?.orderType).toBe(orderType);
    }
    expect(PLAN_DEFINITIONS.filter((d) => !d.legacy).map((d) => d.price)).toEqual([399000, 899000, 1990000]);
  });

  it('gates VIP templates & active status correctly across new and legacy plans', () => {
    const now = new Date('2026-06-01T00:00:00.000Z');
    const future = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const past = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    expect(planIncludesVipTemplates('PREMIUM_399K', future, now)).toBe(false);
    expect(planIncludesVipTemplates('COMPLETE_899K', future, now)).toBe(true);
    expect(planIncludesVipTemplates('FULLSERVICE_1990K', future, now)).toBe(true);
    expect(planIncludesVipTemplates('COMPLETE_899K', past, now)).toBe(false);
    expect(planIncludesVipTemplates('LIFETIME_VIP_200K', null, now)).toBe(true);

    expect(isPlanActive('PREMIUM_399K', future, now)).toBe(true);
    expect(isPlanActive('PREMIUM_399K', past, now)).toBe(false);
    expect(isPlanActive('FREE', null, now)).toBe(false);

    expect(getAccountPlanRank('FULLSERVICE_1990K')).toBeGreaterThan(getAccountPlanRank('COMPLETE_899K'));
    expect(getAccountPlanRank('COMPLETE_899K')).toBeGreaterThan(getAccountPlanRank('PREMIUM_399K'));
    expect(getAccountPlanRank('PREMIUM_399K')).toBeGreaterThan(getAccountPlanRank('ANNUAL_50K'));
  });
});
