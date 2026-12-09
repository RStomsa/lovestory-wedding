import prisma from '@/lib/prisma';
import {
  notifySiteExpiringSoon,
  notifySiteLifecycleChanged,
  notifySiteNearViewLimit,
} from '@/lib/notifications';

const DAY_MS = 24 * 60 * 60 * 1000;
const EXPIRING_SOON_DAYS = 3;
const NEAR_VIEW_LIMIT_RATIO = 0.85; // 255 / 300 views for Free plan

export interface SweepCandidateSite {
  id: string;
  status: string;
  viewCount: number;
  maxViews: number;
  activeExpiresAt: Date | null;
  backupExpiresAt: Date | null;
}

export interface SiteTransitionDecision {
  nextStatus: 'ACTIVE' | 'EXPIRED_BACKUP' | 'ARCHIVED';
  effectiveBackupExpiry: Date | null;
  shouldNotifyExpiringSoon: boolean;
  daysUntilExpiry: number | null;
  shouldNotifyNearViewLimit: boolean;
}

/**
 * Pure lifecycle transition evaluator for LoveStory Rule #3:
 * - ACTIVE -> EXPIRED_BACKUP when viewCount >= maxViews (for maxViews > 0) OR activeExpiresAt <= now
 * - EXPIRED_BACKUP -> ARCHIVED when backupExpiresAt <= now
 * - ACTIVE nearing expiry (<= 3 days) or nearing view limit (>= 85% of maxViews) triggers warning
 */
export function evaluateSiteTransition(
  site: SweepCandidateSite,
  now: Date = new Date()
): SiteTransitionDecision {
  const defaultBackupExpiry = new Date(now.getTime() + 30 * DAY_MS);

  if (site.status === 'ACTIVE') {
    const isOverViews = site.maxViews > 0 && site.viewCount >= site.maxViews;
    const isPastActive = Boolean(site.activeExpiresAt && new Date(site.activeExpiresAt) <= now);

    if (isOverViews || isPastActive) {
      const effectiveBackupExpiry =
        site.backupExpiresAt && new Date(site.backupExpiresAt) > now
          ? new Date(site.backupExpiresAt)
          : defaultBackupExpiry;

      return {
        nextStatus: 'EXPIRED_BACKUP',
        effectiveBackupExpiry,
        shouldNotifyExpiringSoon: false,
        daysUntilExpiry: 0,
        shouldNotifyNearViewLimit: false,
      };
    }

    let shouldNotifyExpiringSoon = false;
    let daysUntilExpiry: number | null = null;
    if (site.activeExpiresAt) {
      const msLeft = new Date(site.activeExpiresAt).getTime() - now.getTime();
      daysUntilExpiry = Math.max(1, Math.ceil(msLeft / DAY_MS));
      if (msLeft > 0 && msLeft <= EXPIRING_SOON_DAYS * DAY_MS) {
        shouldNotifyExpiringSoon = true;
      }
    }

    const shouldNotifyNearViewLimit =
      site.maxViews > 0 &&
      site.viewCount < site.maxViews &&
      site.viewCount >= Math.ceil(site.maxViews * NEAR_VIEW_LIMIT_RATIO);

    return {
      nextStatus: 'ACTIVE',
      effectiveBackupExpiry: site.backupExpiresAt ? new Date(site.backupExpiresAt) : null,
      shouldNotifyExpiringSoon,
      daysUntilExpiry,
      shouldNotifyNearViewLimit,
    };
  }

  if (site.status === 'EXPIRED_BACKUP') {
    const isPastBackup = Boolean(site.backupExpiresAt && new Date(site.backupExpiresAt) <= now);
    if (isPastBackup) {
      return {
        nextStatus: 'ARCHIVED',
        effectiveBackupExpiry: site.backupExpiresAt ? new Date(site.backupExpiresAt) : null,
        shouldNotifyExpiringSoon: false,
        daysUntilExpiry: 0,
        shouldNotifyNearViewLimit: false,
      };
    }
  }

  return {
    nextStatus: site.status as 'ACTIVE' | 'EXPIRED_BACKUP' | 'ARCHIVED',
    effectiveBackupExpiry: site.backupExpiresAt ? new Date(site.backupExpiresAt) : null,
    shouldNotifyExpiringSoon: false,
    daysUntilExpiry: null,
    shouldNotifyNearViewLimit: false,
  };
}

export interface SweepRunResult {
  sweptToBackup: number;
  sweptToArchive: number;
  notifiedExpiringSoon: number;
  notifiedNearViewLimit: number;
  expiredOrders: number;
  ranAt: string;
}

export async function expireStalePendingOrders(now: Date = new Date()): Promise<number> {
  const cutoff = new Date(now.getTime() - 24 * DAY_MS / 24); // 24 hours ago
  const res = await prisma.order.updateMany({
    where: {
      status: 'PENDING',
      createdAt: { lte: cutoff },
    },
    data: { status: 'EXPIRED' },
  });
  return res.count;
}

export async function runSiteLifecycleSweep(now: Date = new Date()): Promise<SweepRunResult> {
  let sweptToBackup = 0;
  let sweptToArchive = 0;
  let notifiedExpiringSoon = 0;
  let notifiedNearViewLimit = 0;

  // 1. Evaluate all ACTIVE sites
  const activeSites = await prisma.site.findMany({
    where: { status: 'ACTIVE' },
    select: {
      id: true,
      slug: true,
      title: true,
      status: true,
      viewCount: true,
      maxViews: true,
      activeExpiresAt: true,
      backupExpiresAt: true,
      viewWarningSentAt: true,
      expiryWarningSentAt: true,
      owner: {
        select: { id: true, name: true, email: true, phone: true },
      },
    },
  });

  for (const site of activeSites) {
    const decision = evaluateSiteTransition(site, now);

    if (decision.nextStatus === 'EXPIRED_BACKUP') {
      await prisma.site.update({
        where: { id: site.id },
        data: {
          status: 'EXPIRED_BACKUP',
          backupExpiresAt: decision.effectiveBackupExpiry,
        },
      });
      sweptToBackup++;

      if (site.owner) {
        await notifySiteLifecycleChanged({
          userId: site.owner.id,
          email: site.owner.email,
          phone: site.owner.phone,
          userName: site.owner.name,
          siteId: site.id,
          siteTitle: site.title,
          slug: site.slug,
          newStatus: 'EXPIRED_BACKUP',
          backupExpiresAt: decision.effectiveBackupExpiry,
        }).catch(() => {});
      }
      continue;
    }

    if (
      decision.shouldNotifyExpiringSoon &&
      !site.expiryWarningSentAt &&
      site.activeExpiresAt &&
      site.owner
    ) {
      const res = await notifySiteExpiringSoon({
        userId: site.owner.id,
        email: site.owner.email,
        phone: site.owner.phone,
        userName: site.owner.name,
        siteId: site.id,
        siteTitle: site.title,
        slug: site.slug,
        expiresAt: site.activeExpiresAt,
        daysLeft: decision.daysUntilExpiry ?? 1,
      }).catch(() => null);
      if (res && (res.email === 'SENT' || res.zalo === 'SENT')) {
        await prisma.site
          .update({
            where: { id: site.id },
            data: { expiryWarningSentAt: now },
          })
          .catch(() => {});
        notifiedExpiringSoon++;
      }
    }

    if (decision.shouldNotifyNearViewLimit && !site.viewWarningSentAt && site.owner) {
      const res = await notifySiteNearViewLimit({
        userId: site.owner.id,
        email: site.owner.email,
        phone: site.owner.phone,
        userName: site.owner.name,
        siteId: site.id,
        siteTitle: site.title,
        slug: site.slug,
        viewCount: site.viewCount,
        maxViews: site.maxViews,
      }).catch(() => null);
      if (res && (res.email === 'SENT' || res.zalo === 'SENT')) {
        await prisma.site
          .update({
            where: { id: site.id },
            data: { viewWarningSentAt: now },
          })
          .catch(() => {});
        notifiedNearViewLimit++;
      }
    }
  }

  // 2. Archive all EXPIRED_BACKUP sites whose backupExpiresAt <= now
  const expiredBackupSites = await prisma.site.findMany({
    where: {
      status: 'EXPIRED_BACKUP',
      backupExpiresAt: { lte: now },
    },
    select: {
      id: true,
      slug: true,
      title: true,
      owner: {
        select: { id: true, name: true, email: true, phone: true },
      },
    },
  });

  if (expiredBackupSites.length > 0) {
    const ids = expiredBackupSites.map((s) => s.id);
    const archivedResult = await prisma.site.updateMany({
      where: { id: { in: ids } },
      data: { status: 'ARCHIVED' },
    });
    sweptToArchive = archivedResult.count;

    for (const site of expiredBackupSites) {
      if (site.owner) {
        await notifySiteLifecycleChanged({
          userId: site.owner.id,
          email: site.owner.email,
          phone: site.owner.phone,
          userName: site.owner.name,
          siteId: site.id,
          siteTitle: site.title,
          slug: site.slug,
          newStatus: 'ARCHIVED',
        }).catch(() => {});
      }
    }
  }

  const expiredOrders = await expireStalePendingOrders(now).catch(() => 0);

  return {
    sweptToBackup,
    sweptToArchive,
    notifiedExpiringSoon,
    notifiedNearViewLimit,
    expiredOrders,
    ranAt: now.toISOString(),
  };
}
