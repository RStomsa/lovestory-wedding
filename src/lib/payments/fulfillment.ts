import prisma from '@/lib/prisma';
import { notifyOrderPaid } from '@/lib/notifications';
import {
  getAccountPlanRank,
  getPlanDefinitionByOrderType,
  getPlanDefinitionByPlan,
  isPlanActive,
} from '@/lib/payments/config';

const DAY_MS = 24 * 60 * 60 * 1000;

export interface SiteLifecycleLimits {
  maxViews: number;
  activeExpiresAt: Date | null;
  backupExpiresAt: Date | null;
}

/**
 * Compute view & expiration limits strictly per LoveStory Project Rule #3:
 * - FREE: 300 views, 30 days active, +30 days backup (60 days total)
 * - Term paid plans (ANNUAL_50K legacy, PREMIUM_399K, COMPLETE_899K,
 *   FULLSERVICE_1990K): unlimited views (-1), active until planExpiresAt
 *   (365 days from activation), +30 days backup
 * - LIFETIME_VIP_200K (legacy): unlimited views (-1), permanent storage (null expiry)
 * - Any expired term plan falls back to FREE limits.
 */
export function computeSiteLifecycleForPlan(
  plan: string,
  planExpiresAt?: Date | string | null,
  now: Date = new Date()
): SiteLifecycleLimits {
  if (plan === 'LIFETIME_VIP_200K') {
    return {
      maxViews: -1,
      activeExpiresAt: null,
      backupExpiresAt: null,
    };
  }

  const planDef = getPlanDefinitionByPlan(plan);
  if (planDef && planDef.durationDays !== null && isPlanActive(plan, planExpiresAt, now)) {
    const parsedPlanExpiry = planExpiresAt ? new Date(planExpiresAt) : null;
    const activeEnd = parsedPlanExpiry ?? new Date(now.getTime() + planDef.durationDays * DAY_MS);
    const backupEnd = new Date(activeEnd.getTime() + 30 * DAY_MS);
    return {
      maxViews: -1,
      activeExpiresAt: activeEnd,
      backupExpiresAt: backupEnd,
    };
  }

  // Default / FREE (or expired term paid plan)
  return {
    maxViews: 300,
    activeExpiresAt: new Date(now.getTime() + 30 * DAY_MS),
    backupExpiresAt: new Date(now.getTime() + 60 * DAY_MS),
  };
}

export interface TransactionAuditInput {
  provider: string;
  providerTxnId: string;
  bankAccount?: string | null;
  amount: number;
  transferContent?: string | null;
  rawPayload?: string | null;
}

export async function fulfillOrderAtomically(
  orderId: string,
  txnAudit: TransactionAuditInput
): Promise<{ alreadyPaid: boolean; orderCode: string; userName: string }> {
  let notifyPayload: Parameters<typeof notifyOrderPaid>[0] | null = null;

  const outcome = await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { user: true },
    });

    if (!order) {
      throw new Error('ORDER_NOT_FOUND');
    }

    if (order.status === 'PAID') {
      // Still record distinct providerTxnId if not yet stored, without re-applying benefits
      const existingTxn = await tx.transaction.findUnique({
        where: { providerTxnId: txnAudit.providerTxnId },
      });
      if (!existingTxn) {
        await tx.transaction.create({
          data: {
            orderId: order.id,
            provider: txnAudit.provider,
            providerTxnId: txnAudit.providerTxnId,
            bankAccount: txnAudit.bankAccount || null,
            amount: txnAudit.amount,
            transferContent: txnAudit.transferContent || null,
            rawPayload: txnAudit.rawPayload || null,
          },
        });
      }

      return {
        alreadyPaid: true,
        orderCode: order.code,
        userName: order.user.name,
      };
    }

    const now = new Date();

    // 1. Mark order PAID
    await tx.order.update({
      where: { id: order.id },
      data: {
        status: 'PAID',
        paidAt: now,
      },
    });

    // 1b. Increment coupon usedCount atomically if order used a coupon
    if (order.couponId) {
      await tx.coupon.update({
        where: { id: order.couponId },
        data: { usedCount: { increment: 1 } },
      }).catch(() => {});
    }

    // 1c. Record referrer on first paid order if referred
    if (
      order.targetItemId &&
      order.targetItemId.startsWith('REF:') &&
      !order.user.referredById
    ) {
      const referrerId = order.targetItemId.slice(4);
      if (referrerId && referrerId !== order.userId) {
        await tx.user.update({
          where: { id: order.userId },
          data: { referredById: referrerId },
        }).catch(() => {});
      }
    }

    // 2. Apply upgrade benefits & sync existing user sites
    const planDef = getPlanDefinitionByOrderType(order.type);
    if (order.type === 'PLAN_LIFETIME_VIP_200K') {
      await tx.user.update({
        where: { id: order.userId },
        data: {
          plan: 'LIFETIME_VIP_200K',
          planExpiresAt: null,
        },
      });

      // Restore expired/backup sites to ACTIVE and remove limits on all user sites
      await tx.site.updateMany({
        where: {
          ownerId: order.userId,
          status: { in: ['ACTIVE', 'EXPIRED_BACKUP'] },
        },
        data: {
          status: 'ACTIVE',
          maxViews: -1,
          activeExpiresAt: null,
          backupExpiresAt: null,
          viewWarningSentAt: null,
          expiryWarningSentAt: null,
        },
      });
      await tx.site.updateMany({
        where: {
          ownerId: order.userId,
          status: 'DRAFT',
        },
        data: {
          maxViews: -1,
          activeExpiresAt: null,
          backupExpiresAt: null,
          viewWarningSentAt: null,
          expiryWarningSentAt: null,
        },
      });
    } else if (planDef && planDef.durationDays !== null) {
      // Term paid plans: legacy ANNUAL_50K + PREMIUM_399K / COMPLETE_899K / FULLSERVICE_1990K
      const isAlreadyLifetime = order.user.plan === 'LIFETIME_VIP_200K';
      if (!isAlreadyLifetime) {
        const currentPlan = order.user.plan;
        const currentDef = getPlanDefinitionByPlan(currentPlan);
        const hasActiveTerm =
          Boolean(currentDef) &&
          currentDef!.durationDays !== null &&
          isPlanActive(currentPlan, order.user.planExpiresAt, now);

        // Renewals/upgrades stack +365 days on top of the remaining active term.
        const baseTime =
          hasActiveTerm &&
          order.user.planExpiresAt &&
          order.user.planExpiresAt.getTime() > now.getTime()
            ? order.user.planExpiresAt.getTime()
            : now.getTime();
        const expiresAt = new Date(baseTime + planDef.durationDays * DAY_MS);
        const backupExpiresAt = new Date(expiresAt.getTime() + 30 * DAY_MS);

        // Never downgrade an active higher tier when buying a lower one (still extends time).
        const nextPlan =
          hasActiveTerm && getAccountPlanRank(currentPlan) > getAccountPlanRank(planDef.plan)
            ? currentPlan
            : planDef.plan;

        await tx.user.update({
          where: { id: order.userId },
          data: {
            plan: nextPlan,
            planExpiresAt: expiresAt,
          },
        });

        await tx.site.updateMany({
          where: {
            ownerId: order.userId,
            status: { in: ['ACTIVE', 'EXPIRED_BACKUP'] },
          },
          data: {
            status: 'ACTIVE',
            maxViews: -1,
            activeExpiresAt: expiresAt,
            backupExpiresAt,
            viewWarningSentAt: null,
            expiryWarningSentAt: null,
          },
        });
        await tx.site.updateMany({
          where: {
            ownerId: order.userId,
            status: 'DRAFT',
          },
          data: {
            maxViews: -1,
            activeExpiresAt: expiresAt,
            backupExpiresAt,
            viewWarningSentAt: null,
            expiryWarningSentAt: null,
          },
        });
      }
    } else if (order.type === 'SINGLE_TEMPLATE_VIP' && order.targetItemId) {
      await tx.userPurchasedTemplate.upsert({
        where: {
          userId_templateId: {
            userId: order.userId,
            templateId: order.targetItemId,
          },
        },
        update: {
          pricePaid: order.amount,
        },
        create: {
          userId: order.userId,
          templateId: order.targetItemId,
          pricePaid: order.amount,
        },
      });
    }

    // 3. Record transaction audit
    await tx.transaction.create({
      data: {
        orderId: order.id,
        provider: txnAudit.provider,
        providerTxnId: txnAudit.providerTxnId,
        bankAccount: txnAudit.bankAccount || null,
        amount: txnAudit.amount,
        transferContent: txnAudit.transferContent || null,
        rawPayload: txnAudit.rawPayload || null,
      },
    });

    notifyPayload = {
      userId: order.user.id,
      email: order.user.email,
      phone: order.user.phone,
      userName: order.user.name,
      orderId: order.id,
      orderCode: order.code,
      orderType: order.type,
      amount: order.amount,
    };

    return {
      alreadyPaid: false,
      orderCode: order.code,
      userName: order.user.name,
    };
  });

  if (notifyPayload) {
    void notifyOrderPaid(notifyPayload).catch(() => {});
  }

  return outcome;
}
