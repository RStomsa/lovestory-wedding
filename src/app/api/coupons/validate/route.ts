import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import prisma from '@/lib/prisma';
import { PAYMENT_CONFIG, getAddonByType, resolveSingleTemplatePrice } from '@/lib/payments/config';
import { validateDiscountCode } from '@/lib/payments/coupons';
import { rateLimit } from '@/lib/security/rateLimit';

async function resolveBaseAmount(orderType: string, targetItemId?: string): Promise<number | null> {
  if (orderType === 'PLAN_LIFETIME_VIP_200K') return PAYMENT_CONFIG.prices.LIFETIME_VIP_200K;
  if (orderType === 'PLAN_ANNUAL_50K') return PAYMENT_CONFIG.prices.ANNUAL_50K;
  if (orderType === 'SINGLE_TEMPLATE_VIP') {
    if (targetItemId) {
      const tpl = await prisma.template.findUnique({
        where: { id: targetItemId },
        select: { price: true },
      });
      return resolveSingleTemplatePrice(tpl?.price);
    }
    return resolveSingleTemplatePrice();
  }
  const addon = getAddonByType(orderType);
  return addon ? addon.price : null;
}

export async function POST(request: NextRequest) {
  try {
    const limited = rateLimit(request, { bucket: 'coupon-validate', limit: 30, windowMs: 5 * 60_000 });
    if (limited) return limited;

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ valid: false, error: 'Vui lòng đăng nhập để áp dụng mã' }, { status: 401 });
    }

    const body = await request.json();
    const code = typeof body.code === 'string' ? body.code : '';
    const orderType = typeof body.orderType === 'string' ? body.orderType : '';
    const targetItemId = typeof body.targetItemId === 'string' ? body.targetItemId : undefined;

    const baseAmount = await resolveBaseAmount(orderType, targetItemId);
    if (baseAmount === null) {
      return NextResponse.json({ valid: false, error: 'Gói dịch vụ không hợp lệ' }, { status: 400 });
    }

    const result = await validateDiscountCode({
      code,
      orderType,
      baseAmount,
      userId: user.id,
    });

    if (!result.valid) {
      return NextResponse.json({ valid: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      valid: true,
      kind: result.kind,
      code: result.code,
      label: result.label,
      originalAmount: result.originalAmount,
      discountAmount: result.discountAmount,
      finalAmount: result.finalAmount,
    });
  } catch (error) {
    console.error('Validate coupon error:', error);
    return NextResponse.json({ valid: false, error: 'Không thể kiểm tra mã giảm giá' }, { status: 500 });
  }
}
