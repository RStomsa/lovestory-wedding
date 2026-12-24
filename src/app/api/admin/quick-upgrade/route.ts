import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import prisma from '@/lib/prisma';
import { computeSiteLifecycleForPlan } from '@/lib/payments/fulfillment';
import { getPlanDefinitionByPlan } from '@/lib/payments/config';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const admin = await getCurrentUser();
    if (!admin || admin.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Không có quyền truy cập' }, { status: 403 });
    }

    const body = await request.json();
    const { email, plan, note } = body;

    if (!email || !plan) {
      return NextResponse.json({ error: 'Vui lòng cung cấp email và gói nâng cấp' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email: String(email).trim().toLowerCase() },
    });

    if (!user) {
      return NextResponse.json(
        { error: `Không tìm thấy tài khoản với email: ${email}` },
        { status: 404 }
      );
    }

    const now = new Date();
    let planExpiresAt: Date | null = null;
    let amount = 0;
    let orderType = 'PLAN_LIFETIME_VIP_200K';
    const planDef = typeof plan === 'string' ? getPlanDefinitionByPlan(plan) : undefined;

    if (plan === 'FREE') {
      planExpiresAt = null;
      amount = 0;
      orderType = 'PLAN_FREE';
    } else if (planDef) {
      amount = planDef.price;
      orderType = planDef.orderType;
      planExpiresAt =
        planDef.durationDays === null
          ? null
          : new Date(now.getTime() + planDef.durationDays * 24 * 60 * 60 * 1000);
    } else {
      return NextResponse.json({ error: 'Gói dịch vụ không hợp lệ' }, { status: 400 });
    }

    const lifecycle = computeSiteLifecycleForPlan(plan, planExpiresAt, now);

    const updatedUser = await prisma.$transaction(async (tx) => {
      const updated = await tx.user.update({
        where: { id: user.id },
        data: {
          plan,
          planExpiresAt,
        },
      });

      if (plan !== 'FREE') {
        await tx.site.updateMany({
          where: {
            ownerId: user.id,
            status: { in: ['ACTIVE', 'EXPIRED_BACKUP'] },
          },
          data: {
            status: 'ACTIVE',
            maxViews: lifecycle.maxViews,
            activeExpiresAt: lifecycle.activeExpiresAt,
            backupExpiresAt: lifecycle.backupExpiresAt,
            viewWarningSentAt: null,
            expiryWarningSentAt: null,
          },
        });
        await tx.site.updateMany({
          where: {
            ownerId: user.id,
            status: 'DRAFT',
          },
          data: {
            maxViews: lifecycle.maxViews,
            activeExpiresAt: lifecycle.activeExpiresAt,
            backupExpiresAt: lifecycle.backupExpiresAt,
            viewWarningSentAt: null,
            expiryWarningSentAt: null,
          },
        });
      } else {
        await tx.site.updateMany({
          where: { ownerId: user.id },
          data: {
            maxViews: lifecycle.maxViews,
            activeExpiresAt: lifecycle.activeExpiresAt,
            backupExpiresAt: lifecycle.backupExpiresAt,
          },
        });
      }

      if (amount > 0) {
        const orderCode = `ADMIN_UPGRADE_${Date.now().toString(36).toUpperCase()}`;
        const newOrder = await tx.order.create({
          data: {
            userId: user.id,
            code: orderCode,
            type: orderType,
            amount,
            status: 'PAID',
            paymentMethod: 'ADMIN_MANUAL',
            paidAt: now,
          },
        });

        await tx.transaction.create({
          data: {
            orderId: newOrder.id,
            provider: 'admin_console',
            providerTxnId: `MANUAL_${admin.id}_${newOrder.id}`,
            amount,
            transferContent: `Admin ${admin.name} nâng cấp ${plan} cho ${user.email}. Ghi chú: ${note || 'Nâng cấp thủ công'}`,
            rawPayload: JSON.stringify({
              adminId: admin.id,
              adminEmail: admin.email,
              note: note || '',
              date: now.toISOString(),
            }),
          },
        });
      }

      return updated;
    });

    return NextResponse.json({
      success: true,
      message: `Đã nâng cấp thành công tài khoản ${user.name} (${user.email}) lên gói ${plan}!`,
      user: updatedUser,
    });
  } catch (error) {
    console.error('Quick upgrade error:', error);
    return NextResponse.json({ error: 'Lỗi nâng cấp gói tài khoản' }, { status: 500 });
  }
}
