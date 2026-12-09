import { describe, expect, it } from 'bun:test';
import { computeSiteLifecycleForPlan } from '@/lib/payments/fulfillment';
import { evaluateSiteTransition } from '@/lib/siteLifecycleSweep';

const DAY_MS = 24 * 60 * 60 * 1000;

describe('computeSiteLifecycleForPlan (LoveStory Rule #3)', () => {
  const now = new Date('2026-06-01T00:00:00.000Z');

  it('assigns 300 views, 30 days active, and +30 days backup for FREE plan', () => {
    const limits = computeSiteLifecycleForPlan('FREE', null, now);
    expect(limits.maxViews).toBe(300);
    expect(limits.activeExpiresAt?.getTime()).toBe(now.getTime() + 30 * DAY_MS);
    expect(limits.backupExpiresAt?.getTime()).toBe(now.getTime() + 60 * DAY_MS);
  });

  it('assigns unlimited views (-1) and 365 days active (+30 days backup) for ANNUAL_50K', () => {
    const limits = computeSiteLifecycleForPlan('ANNUAL_50K', null, now);
    expect(limits.maxViews).toBe(-1);
    expect(limits.activeExpiresAt?.getTime()).toBe(now.getTime() + 365 * DAY_MS);
    expect(limits.backupExpiresAt?.getTime()).toBe(now.getTime() + 395 * DAY_MS);
  });

  it('assigns unlimited views and permanent storage (null expiry) for LIFETIME_VIP_200K', () => {
    const limits = computeSiteLifecycleForPlan('LIFETIME_VIP_200K', null, now);
    expect(limits.maxViews).toBe(-1);
    expect(limits.activeExpiresAt).toBeNull();
    expect(limits.backupExpiresAt).toBeNull();
  });

  it('falls back to FREE limits if ANNUAL_50K planExpiresAt is already in the past', () => {
    const pastExpiry = new Date(now.getTime() - 2 * DAY_MS);
    const limits = computeSiteLifecycleForPlan('ANNUAL_50K', pastExpiry, now);
    expect(limits.maxViews).toBe(300);
    expect(limits.activeExpiresAt?.getTime()).toBe(now.getTime() + 30 * DAY_MS);
  });
});

describe('evaluateSiteTransition (Automatic Lifecycle Sweep)', () => {
  const now = new Date('2026-06-01T00:00:00.000Z');

  it('transitions ACTIVE site with 0 views to EXPIRED_BACKUP once activeExpiresAt passes', () => {
    const decision = evaluateSiteTransition(
      {
        id: 'site-1',
        status: 'ACTIVE',
        viewCount: 0,
        maxViews: 300,
        activeExpiresAt: new Date(now.getTime() - 1000),
        backupExpiresAt: new Date(now.getTime() + 30 * DAY_MS),
      },
      now
    );

    expect(decision.nextStatus).toBe('EXPIRED_BACKUP');
    expect(decision.effectiveBackupExpiry?.getTime()).toBe(now.getTime() + 30 * DAY_MS);
  });

  it('transitions ACTIVE site to EXPIRED_BACKUP when Free 300-view cap is reached', () => {
    const decision = evaluateSiteTransition(
      {
        id: 'site-2',
        status: 'ACTIVE',
        viewCount: 300,
        maxViews: 300,
        activeExpiresAt: new Date(now.getTime() + 20 * DAY_MS),
        backupExpiresAt: null,
      },
      now
    );

    expect(decision.nextStatus).toBe('EXPIRED_BACKUP');
    expect(decision.effectiveBackupExpiry?.getTime()).toBe(now.getTime() + 30 * DAY_MS);
  });

  it('flags expiring-soon warning when ACTIVE site has <= 3 days left', () => {
    const decision = evaluateSiteTransition(
      {
        id: 'site-3',
        status: 'ACTIVE',
        viewCount: 42,
        maxViews: 300,
        activeExpiresAt: new Date(now.getTime() + 2 * DAY_MS),
        backupExpiresAt: new Date(now.getTime() + 32 * DAY_MS),
      },
      now
    );

    expect(decision.nextStatus).toBe('ACTIVE');
    expect(decision.shouldNotifyExpiringSoon).toBe(true);
    expect(decision.daysUntilExpiry).toBe(2);
    expect(decision.shouldNotifyNearViewLimit).toBe(false);
  });

  it('flags near-view-limit warning when ACTIVE Free site reaches 255/300 views (85%)', () => {
    const decision = evaluateSiteTransition(
      {
        id: 'site-4',
        status: 'ACTIVE',
        viewCount: 255,
        maxViews: 300,
        activeExpiresAt: new Date(now.getTime() + 20 * DAY_MS),
        backupExpiresAt: new Date(now.getTime() + 50 * DAY_MS),
      },
      now
    );

    expect(decision.nextStatus).toBe('ACTIVE');
    expect(decision.shouldNotifyNearViewLimit).toBe(true);
    expect(decision.shouldNotifyExpiringSoon).toBe(false);
  });

  it('keeps VIP Lifetime site ACTIVE indefinitely regardless of view count', () => {
    const decision = evaluateSiteTransition(
      {
        id: 'site-vip',
        status: 'ACTIVE',
        viewCount: 15000,
        maxViews: -1,
        activeExpiresAt: null,
        backupExpiresAt: null,
      },
      now
    );

    expect(decision.nextStatus).toBe('ACTIVE');
    expect(decision.shouldNotifyExpiringSoon).toBe(false);
    expect(decision.shouldNotifyNearViewLimit).toBe(false);
  });

  it('transitions EXPIRED_BACKUP site to ARCHIVED when backupExpiresAt has elapsed', () => {
    const decision = evaluateSiteTransition(
      {
        id: 'site-5',
        status: 'EXPIRED_BACKUP',
        viewCount: 300,
        maxViews: 300,
        activeExpiresAt: new Date(now.getTime() - 35 * DAY_MS),
        backupExpiresAt: new Date(now.getTime() - 1000),
      },
      now
    );

    expect(decision.nextStatus).toBe('ARCHIVED');
  });

  it('keeps EXPIRED_BACKUP site in backup while backupExpiresAt is still in the future', () => {
    const decision = evaluateSiteTransition(
      {
        id: 'site-6',
        status: 'EXPIRED_BACKUP',
        viewCount: 300,
        maxViews: 300,
        activeExpiresAt: new Date(now.getTime() - 5 * DAY_MS),
        backupExpiresAt: new Date(now.getTime() + 25 * DAY_MS),
      },
      now
    );

    expect(decision.nextStatus).toBe('EXPIRED_BACKUP');
  });
});
