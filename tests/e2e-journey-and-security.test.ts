import { describe, expect, it } from 'bun:test';
import { computeSiteLifecycleForPlan } from '@/lib/payments/fulfillment';
import { evaluateSiteTransition } from '@/lib/siteLifecycleSweep';
import { resolveSingleTemplatePrice } from '@/lib/payments/config';
import { sanitizeSvg } from '@/lib/svgSanitizer';

const DAY_MS = 24 * 60 * 60 * 1000;

describe('End-to-End Business Journey & Security Verification', () => {
  it('completes full FREE site lifecycle: publish -> 300 views on Day 1 -> 30d backup -> archive', () => {
    const publishDate = new Date('2026-07-01T00:00:00.000Z');
    const initial = computeSiteLifecycleForPlan('FREE', null, publishDate);

    expect(initial.maxViews).toBe(300);
    expect(initial.activeExpiresAt?.getTime()).toBe(publishDate.getTime() + 30 * DAY_MS);
    expect(initial.backupExpiresAt?.getTime()).toBe(publishDate.getTime() + 60 * DAY_MS);

    // Day 1: site hits 300 views -> transitions to EXPIRED_BACKUP with 30 days from transition moment
    const day1 = new Date(publishDate.getTime() + 1 * DAY_MS);
    const toBackup = evaluateSiteTransition(
      {
        id: 'journey-free-1',
        status: 'ACTIVE',
        viewCount: 300,
        maxViews: initial.maxViews,
        activeExpiresAt: initial.activeExpiresAt,
        backupExpiresAt: initial.backupExpiresAt,
      },
      day1
    );

    expect(toBackup.nextStatus).toBe('EXPIRED_BACKUP');
    expect(toBackup.effectiveBackupExpiry?.getTime()).toBe(day1.getTime() + 30 * DAY_MS);

    // Day 25 (still inside 30-day backup window) -> stays EXPIRED_BACKUP
    const day25 = new Date(day1.getTime() + 25 * DAY_MS);
    const stillBackup = evaluateSiteTransition(
      {
        id: 'journey-free-1',
        status: 'EXPIRED_BACKUP',
        viewCount: 300,
        maxViews: initial.maxViews,
        activeExpiresAt: initial.activeExpiresAt,
        backupExpiresAt: toBackup.effectiveBackupExpiry,
      },
      day25
    );
    expect(stillBackup.nextStatus).toBe('EXPIRED_BACKUP');

    // Day 31 after transition -> moves to ARCHIVED
    const day31AfterBackup = new Date(day1.getTime() + 31 * DAY_MS);
    const toArchive = evaluateSiteTransition(
      {
        id: 'journey-free-1',
        status: 'EXPIRED_BACKUP',
        viewCount: 300,
        maxViews: initial.maxViews,
        activeExpiresAt: initial.activeExpiresAt,
        backupExpiresAt: toBackup.effectiveBackupExpiry,
      },
      day31AfterBackup
    );
    expect(toArchive.nextStatus).toBe('ARCHIVED');
  });

  it('keeps ANNUAL_50K synced to remaining account planExpiresAt and LIFETIME_VIP_200K permanent', () => {
    const now = new Date('2026-08-01T00:00:00.000Z');

    const oneDayLeft = new Date(now.getTime() + 1 * DAY_MS);
    const annualShort = computeSiteLifecycleForPlan('ANNUAL_50K', oneDayLeft, now);
    expect(annualShort.maxViews).toBe(-1);
    expect(annualShort.activeExpiresAt?.getTime()).toBe(oneDayLeft.getTime());
    expect(annualShort.backupExpiresAt?.getTime()).toBe(oneDayLeft.getTime() + 30 * DAY_MS);

    const annualFresh = computeSiteLifecycleForPlan('ANNUAL_50K', null, now);
    expect(annualFresh.maxViews).toBe(-1);
    expect(annualFresh.activeExpiresAt?.getTime()).toBe(now.getTime() + 365 * DAY_MS);

    const vip = computeSiteLifecycleForPlan('LIFETIME_VIP_200K', null, now);
    expect(vip.maxViews).toBe(-1);
    expect(vip.activeExpiresAt).toBeNull();
    expect(vip.backupExpiresAt).toBeNull();
  });

  it('enforces single template VIP retail price separation from account plans', () => {
    expect(resolveSingleTemplatePrice(200000)).toBe(30000);
    expect(resolveSingleTemplatePrice(30000)).toBe(30000);
    expect(resolveSingleTemplatePrice(null)).toBe(30000);
  });

  it('strips SVG XSS vectors while preserving safe decorative SVG geometry', () => {
    const vectors = [
      '<svg><script>alert(1)</script><path d="M0 0"/></svg>',
      '<svg><foreignObject><body><img src=x onerror=alert(1)></body></foreignObject><circle r="5"/></svg>',
      '<svg onload=alert(1)><rect width="10" height="10"/></svg>',
      '<svg><scr<script></script>ipt>alert(1)</scr<script></script>ipt><path d="M1 1"/></svg>',
      '<svg><a href="javascript:alert(1)"><text>Click</text></a></svg>',
      '<svg><animate attributeName="href" to="javascript:alert(1)"/><rect width="5" height="5"/></svg>',
    ];

    for (const raw of vectors) {
      const cleaned = sanitizeSvg(raw);
      expect(cleaned).toMatch(/<svg/i);
      expect(cleaned).not.toMatch(/<script|<foreignObject|onload=|onerror=|javascript:|<animate/i);
    }

    const safeSvg = '<svg viewBox="0 0 24 24"><path d="M0 0 L10 10" fill="#fff"/></svg>';
    expect(sanitizeSvg(safeSvg)).toBe(safeSvg);
  });
});
