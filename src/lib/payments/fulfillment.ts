import prisma from '@/lib/prisma';

const DAY_MS = 24 * 60 * 60 * 1000;

export interface SiteLifecycleLimits {
  maxViews: number;
  activeExpiresAt: Date | null;
  backupExpiresAt: Date | null;
}

/**
 * Compute view & expiration limits strictly per LoveStory Project Rule #3:
 * - FREE: 300 views, 30 days active, +30 days backup (60 days total)
 * - ANNUAL_50K: unlimited views (-1), 365 days active, +30 days backup
 * - LIFETIME_VIP_200K: unlimited views (-1), permanent storage (null expiry)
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

  if (plan === 'ANNUAL_50K') {
    const parsedPlanExpiry = planExpiresAt ? new Date(planExpiresAt) : null;
    const isAnnualStillValid = !parsedPlanExpiry || parsedPlanExpiry.getTime() > now.getTime();
    if (isAnnualStillValid) {
      const activeEnd =
        parsedPlanExpiry && parsedPlanExpiry.getTime() > now.getTime() + 365 * DAY_MS
          ? parsedPlanExpiry
          : new Date(now.getTime() + 365 * DAY_MS);
      const backupEnd = new Date(activeEnd.getTime() + 30 * DAY_MS);
      return {
        maxViews: -1,
        activeExpiresAt: activeEnd,
        backupExpiresAt: backupEnd,
      };
    }
  }

  // Default / FREE (or expired ANNUAL_50K)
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
  return await prisma.$transaction(async (tx) => {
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

    // 2. Apply upgrade benefits & sync existing user sites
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
        },
      });
    } else if (order.type === 'PLAN_ANNUAL_50K') {
      const isAlreadyLifetime = order.user.plan === 'LIFETIME_VIP_200K';
      if (!isAlreadyLifetime) {
        const baseTime =
          order.user.plan === 'ANNUAL_50K' &&
          order.user.planExpiresAt &&
          order.user.planExpiresAt.getTime() > now.getTime()
            ? order.user.planExpiresAt.getTime()
            : now.getTime();
        const expiresAt = new Date(baseTime + 365 * DAY_MS);
        const backupExpiresAt = new Date(expiresAt.getTime() + 30 * DAY_MS);

        await tx.user.update({
          where: { id: order.userId },
          data: {
            plan: 'ANNUAL_50K',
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

    return {
      alreadyPaid: false,
      orderCode: order.code,
      userName: order.user.name,
    };
  });
}
