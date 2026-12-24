import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import prisma from '@/lib/prisma';
import {
  PAYMENT_CONFIG,
  getPlanDefinitionByOrderType,
  getPurchasableAddonByType,
  resolveSingleTemplatePrice,
} from '@/lib/payments/config';
import { validateDiscountCode } from '@/lib/payments/coupons';
import { rateLimit } from '@/lib/security/rateLimit';
import { generateVietQRUrl } from '@/lib/utils';
import crypto from 'crypto';

export async function POST(request: NextRequest) {
  try {
    const limited = rateLimit(request, { bucket: 'create-order', limit: 15, windowMs: 10 * 60_000 });
    if (limited) return limited;

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: 'Vui lòng đăng nhập để tiến hành nâng cấp gói hoặc mua dịch vụ' },
        { status: 401 }
      );
    }

    if (process.env.NODE_ENV === 'production' && !PAYMENT_CONFIG.hasConfiguredBank) {
      return NextResponse.json(
        { error: 'Hệ thống thanh toán VietQR đang cập nhật thông tin tài khoản nhận. Vui lòng thử lại sau.' },
        { status: 503 }
      );
    }

    const body = await request.json();
    const { type, targetItemId, couponCode } = body;

    let originalAmount = 0;
    let codePrefix = 'LS';
    let resolvedTargetItemId: string | null =
      typeof targetItemId === 'string' && targetItemId.trim() ? targetItemId.trim() : null;

    const planDef = typeof type === 'string' ? getPlanDefinitionByOrderType(type) : undefined;

    if (planDef) {
      if (planDef.legacy) {
        return NextResponse.json(
          { error: 'Gói này đã ngừng kinh doanh. Vui lòng chọn một trong các gói hiện hành.' },
          { status: 400 }
        );
      }
      originalAmount = planDef.price;
      codePrefix = planDef.codePrefix;
    } else if (type === 'SINGLE_TEMPLATE_VIP') {
      if (!resolvedTargetItemId) {
        return NextResponse.json({ error: 'Thiếu thông tin template cần mua' }, { status: 400 });
      }
      const tpl = await prisma.template.findUnique({
        where: { id: resolvedTargetItemId },
      });
      originalAmount = resolveSingleTemplatePrice(tpl?.price);
      codePrefix = 'LSTP';
    } else {
      const addon = typeof type === 'string' ? getPurchasableAddonByType(type) : undefined;
      if (!addon) {
        return NextResponse.json({ error: 'Loại gói hoặc dịch vụ không hợp lệ' }, { status: 400 });
      }
      originalAmount = addon.price;
      codePrefix = 'LSAD';
    }

    let finalAmount = originalAmount;
    let discountAmount = 0;
    let couponId: string | null = null;

    if (typeof couponCode === 'string' && couponCode.trim().length > 0) {
      const validation = await validateDiscountCode({
        code: couponCode,
        orderType: type,
        baseAmount: originalAmount,
        userId: user.id,
      });
      if (!validation.valid) {
        return NextResponse.json({ error: validation.error }, { status: 400 });
      }
      finalAmount = validation.finalAmount;
      discountAmount = validation.discountAmount;
      if (validation.kind === 'COUPON') {
        couponId = validation.couponId;
      } else if (
        validation.kind === 'REFERRAL' &&
        type !== 'SINGLE_TEMPLATE_VIP' &&
        !resolvedTargetItemId
      ) {
        resolvedTargetItemId = `REF:${validation.referrerId}`;
      }
    }

    // Generate unique transfer code (8 hex chars = 4.29B combinations, bank-description safe)
    const randomSuffix = crypto.randomBytes(4).toString('hex').toUpperCase();
    const orderCode = `${codePrefix}_${randomSuffix}`;

    // Create order in DB
    const order = await prisma.order.create({
      data: {
        userId: user.id,
        code: orderCode,
        type,
        targetItemId: resolvedTargetItemId,
        amount: finalAmount,
        originalAmount: discountAmount > 0 ? originalAmount : null,
        discountAmount,
        couponId,
        status: 'PENDING',
        paymentMethod: 'VIETQR_SEPAY',
      },
    });

    // Generate VietQR URL
    const qrUrl = generateVietQRUrl(
      PAYMENT_CONFIG.bankId,
      PAYMENT_CONFIG.bankAccount,
      PAYMENT_CONFIG.bankName,
      orderCode,
      finalAmount
    );

    return NextResponse.json({
      success: true,
      order: {
        id: order.id,
        code: order.code,
        amount: order.amount,
        originalAmount: order.originalAmount ?? order.amount,
        discountAmount: order.discountAmount,
        type: order.type,
        targetItemId: order.targetItemId,
        status: order.status,
        qrUrl,
        bankInfo: {
          bankId: PAYMENT_CONFIG.bankId,
          bankAccount: PAYMENT_CONFIG.bankAccount,
          bankName: PAYMENT_CONFIG.bankName,
          transferContent: orderCode,
        },
      },
    });
  } catch (error) {
    console.error('Create order error:', error);
    return NextResponse.json({ error: 'Không thể tạo đơn hàng thanh toán' }, { status: 500 });
  }
}
