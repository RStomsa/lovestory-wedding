import prisma from '@/lib/prisma';
import {
  notifySiteExpiringSoon,
  notifySiteLifecycleChanged,
  notifySiteNearViewLimit,
} from '@/lib/notifications';

const DAY_MS = 24 * 60 * 60 * 1000;
const EXPIRING_SOON_DAYS = 3;
const NEAR_VIEW_LIMIT_RATIO = 0.85; // 255 / 300 views for Free plan
const SWEEP_BATCH_SIZE = 200;
const NOTIFICATION_CONCURRENCY = 5;
const ADVISORY_LOCK_ID = 8429103;

export const BACKUP_DURATION_DAYS = 30;

export function computeBackupExpiryOnTransition(now: Date = new Date()): Date {
  return new Date(now.getTime() + BACKUP_DURATION_DAYS * DAY_MS);
}

let sweepInFlight = false;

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
  if (site.status === 'ACTIVE') {
    const isOverViews = site.maxViews > 0 && site.viewCount >= site.maxViews;
    const isPastActive = Boolean(site.activeExpiresAt && new Date(site.activeExpiresAt) <= now);

    if (isOverViews || isPastActive) {
      // Always compute 30 days from the actual transition moment to EXPIRED_BACKUP
      const effectiveBackupExpiry = computeBackupExpiryOnTransition(now);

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
  notificationsSucceeded: number;
  notificationsFailed: number;
  skippedConcurrent?: boolean;
  ranAt: string;
}

export async function expireStalePendingOrders(now: Date = new Date()): Promise<number> {
  const cutoff = new Date(now.getTime() - DAY_MS); // 24 hours ago
  const res = await prisma.order.updateMany({
    where: {
      status: 'PENDING',
      createdAt: { lte: cutoff },
    },
    data: { status: 'EXPIRED' },
  });
  return res.count;
}

async function runBoundedNotificationTasks(
  tasks: Array<() => Promise<boolean>>
): Promise<{ succeeded: number; failed: number }> {
  let succeeded = 0;
  let failed = 0;

  for (let i = 0; i < tasks.length; i += NOTIFICATION_CONCURRENCY) {
    const chunk = tasks.slice(i, i + NOTIFICATION_CONCURRENCY);
    const settled = await Promise.allSettled(chunk.map((fn) => fn()));
    for (const item of settled) {
      if (item.status === 'fulfilled' && item.value) {
        succeeded++;
      } else {
        failed++;
      }
    }
  }

  return { succeeded, failed };
}

export async function runSiteLifecycleSweep(now: Date = new Date()): Promise<SweepRunResult> {
  if (sweepInFlight) {
    return {
      sweptToBackup: 0,
      sweptToArchive: 0,
      notifiedExpiringSoon: 0,
      notifiedNearViewLimit: 0,
      expiredOrders: 0,
      notificationsSucceeded: 0,
      notificationsFailed: 0,
      skippedConcurrent: true,
      ranAt: now.toISOString(),
    };
  }

  sweepInFlight = true;
  let acquiredAdvisoryLock = false;

  try {
    // Best-effort PostgreSQL advisory lock to prevent overlapping cron workers
    try {
      const lockRows = await prisma.$queryRaw<Array<{ locked: boolean }>>`
        SELECT pg_try_advisory_lock(${ADVISORY_LOCK_ID}) AS locked
      `;
      if (Array.isArray(lockRows) && lockRows[0]?.locked === false) {
        return {
          sweptToBackup: 0,
          sweptToArchive: 0,
          notifiedExpiringSoon: 0,
          notifiedNearViewLimit: 0,
          expiredOrders: 0,
          notificationsSucceeded: 0,
          notificationsFailed: 0,
          skippedConcurrent: true,
          ranAt: now.toISOString(),
        };
      }
      if (Array.isArray(lockRows) && lockRows[0]?.locked === true) {
        acquiredAdvisoryLock = true;
      }
    } catch {
      // Non-PostgreSQL or mock environment: fall back to in-process sweepInFlight lock
    }

    let sweptToBackup = 0;
    let sweptToArchive = 0;
    let notifiedExpiringSoon = 0;
    let notifiedNearViewLimit = 0;
    const notificationTasks: Array<() => Promise<boolean>> = [];
    const soonCutoff = new Date(now.getTime() + EXPIRING_SOON_DAYS * DAY_MS);

    // 1. Evaluate targeted ACTIVE sites in cursor-paginated batches (skips permanent VIP sites)
    let lastActiveId: string | undefined;
    while (true) {
      const activeBatch = await prisma.site.findMany({
        where: {
          ...(lastActiveId ? { id: { gt: lastActiveId } } : {}),
          status: 'ACTIVE',
          OR: [
            { activeExpiresAt: { lte: soonCutoff } },
            { maxViews: { gt: 0 } },
          ],
        },
        orderBy: { id: 'asc' },
        take: SWEEP_BATCH_SIZE,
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

      if (activeBatch.length === 0) break;
      lastActiveId = activeBatch[activeBatch.length - 1].id;

      for (const site of activeBatch) {
        const decision = evaluateSiteTransition(site, now);

        if (decision.nextStatus === 'EXPIRED_BACKUP') {
          // Conditional update guards against concurrent VIP upgrade before sweeping
          const orConditions: Array<Record<string, unknown>> = [{ activeExpiresAt: { lte: now } }];
          if (site.maxViews > 0 && site.viewCount >= site.maxViews) {
            orConditions.push({ maxViews: { gt: 0, lte: site.viewCount } });
          }

          const updated = await prisma.site.updateMany({
            where: {
              id: site.id,
              status: 'ACTIVE',
              OR: orConditions,
            },
            data: {
              status: 'EXPIRED_BACKUP',
              backupExpiresAt: decision.effectiveBackupExpiry,
            },
          });

          if (updated.count === 0) continue;

          sweptToBackup++;

          if (site.owner) {
            const owner = site.owner;
            notificationTasks.push(async () => {
              const res = await notifySiteLifecycleChanged({
                userId: owner.id,
                email: owner.email,
                phone: owner.phone,
                userName: owner.name,
                siteId: site.id,
                siteTitle: site.title,
                slug: site.slug,
                newStatus: 'EXPIRED_BACKUP',
                backupExpiresAt: decision.effectiveBackupExpiry,
              });
              return res.email === 'SENT' || res.zalo === 'SENT';
            });
          }
          continue;
        }

        if (
          decision.shouldNotifyExpiringSoon &&
          !site.expiryWarningSentAt &&
          site.activeExpiresAt &&
          site.owner
        ) {
          const owner = site.owner;
          const activeExpiresAt = site.activeExpiresAt;
          notificationTasks.push(async () => {
            const res = await notifySiteExpiringSoon({
              userId: owner.id,
              email: owner.email,
              phone: owner.phone,
              userName: owner.name,
              siteId: site.id,
              siteTitle: site.title,
              slug: site.slug,
              expiresAt: activeExpiresAt,
              daysLeft: decision.daysUntilExpiry ?? 1,
            });
            if (res && (res.email === 'SENT' || res.zalo === 'SENT')) {
              await prisma.site
                .updateMany({
                  where: { id: site.id, status: 'ACTIVE', expiryWarningSentAt: null },
                  data: { expiryWarningSentAt: now },
                })
                .catch(() => {});
              notifiedExpiringSoon++;
              return true;
            }
            return false;
          });
        }

        if (decision.shouldNotifyNearViewLimit && !site.viewWarningSentAt && site.owner) {
          const owner = site.owner;
          notificationTasks.push(async () => {
            const res = await notifySiteNearViewLimit({
              userId: owner.id,
              email: owner.email,
              phone: owner.phone,
              userName: owner.name,
              siteId: site.id,
              siteTitle: site.title,
              slug: site.slug,
              viewCount: site.viewCount,
              maxViews: site.maxViews,
            });
            if (res && (res.email === 'SENT' || res.zalo === 'SENT')) {
              await prisma.site
                .updateMany({
                  where: { id: site.id, status: 'ACTIVE', viewWarningSentAt: null },
                  data: { viewWarningSentAt: now },
                })
                .catch(() => {});
              notifiedNearViewLimit++;
              return true;
            }
            return false;
          });
        }
      }

      if (activeBatch.length < SWEEP_BATCH_SIZE) break;
    }

    // 2. Archive EXPIRED_BACKUP sites whose backupExpiresAt <= now in cursor batches
    let lastBackupId: string | undefined;
    while (true) {
      const expiredBackupBatch = await prisma.site.findMany({
        where: {
          ...(lastBackupId ? { id: { gt: lastBackupId } } : {}),
          status: 'EXPIRED_BACKUP',
          backupExpiresAt: { lte: now },
        },
        orderBy: { id: 'asc' },
        take: SWEEP_BATCH_SIZE,
        select: {
          id: true,
          slug: true,
          title: true,
          owner: {
            select: { id: true, name: true, email: true, phone: true },
          },
        },
      });

      if (expiredBackupBatch.length === 0) break;
      lastBackupId = expiredBackupBatch[expiredBackupBatch.length - 1].id;

      for (const site of expiredBackupBatch) {
        const archived = await prisma.site.updateMany({
          where: {
            id: site.id,
            status: 'EXPIRED_BACKUP',
            backupExpiresAt: { lte: now },
          },
          data: { status: 'ARCHIVED' },
        });
        if (archived.count === 0) continue;

        sweptToArchive++;

        if (site.owner) {
          const owner = site.owner;
          notificationTasks.push(async () => {
            const res = await notifySiteLifecycleChanged({
              userId: owner.id,
              email: owner.email,
              phone: owner.phone,
              userName: owner.name,
              siteId: site.id,
              siteTitle: site.title,
              slug: site.slug,
              newStatus: 'ARCHIVED',
            });
            return res.email === 'SENT' || res.zalo === 'SENT';
          });
        }
      }

      if (expiredBackupBatch.length < SWEEP_BATCH_SIZE) break;
    }

    const { succeeded: notificationsSucceeded, failed: notificationsFailed } =
      await runBoundedNotificationTasks(notificationTasks);

    const expiredOrders = await expireStalePendingOrders(now).catch(() => 0);

    return {
      sweptToBackup,
      sweptToArchive,
      notifiedExpiringSoon,
      notifiedNearViewLimit,
      expiredOrders,
      notificationsSucceeded,
      notificationsFailed,
      ranAt: now.toISOString(),
    };
  } finally {
    if (acquiredAdvisoryLock) {
      await prisma.$queryRaw`SELECT pg_advisory_unlock(${ADVISORY_LOCK_ID})`.catch(() => {});
    }
    sweepInFlight = false;
  }
}
