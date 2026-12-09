import prisma from '@/lib/prisma';
import { isAddonOrderType } from '@/lib/payments/config';

export const REFERRAL_DISCOUNT_PERCENT = 10;

export function computeDiscount(
  baseAmount: number,
  discountType: 'PERCENT' | 'FIXED',
  discountValue: number
): { discountAmount: number; finalAmount: number } {
  const safeBase = Math.max(0, Math.round(baseAmount));
  if (safeBase === 0 || discountValue <= 0) {
    return { discountAmount: 0, finalAmount: safeBase };
  }

  const rawDiscount =
    discountType === 'PERCENT'
      ? Math.round((safeBase * Math.min(100, discountValue)) / 100)
      : Math.round(discountValue);

  // Giữ mức tối thiểu 2.000đ để giao dịch VietQR luôn hợp lệ
  const minPayable = Math.min(safeBase, 2000);
  const maxDiscount = Math.max(0, safeBase - minPayable);
  const discountAmount = Math.min(rawDiscount, maxDiscount);
  const finalAmount = safeBase - discountAmount;

  return { discountAmount, finalAmount };
}

export type DiscountValidationResult =
  | {
      valid: true;
      kind: 'COUPON';
      code: string;
      couponId: string;
      label: string;
      partnerName: string | null;
      originalAmount: number;
      discountAmount: number;
      finalAmount: number;
    }
  | {
      valid: true;
      kind: 'REFERRAL';
      code: string;
      referrerId: string;
      label: string;
      originalAmount: number;
      discountAmount: number;
      finalAmount: number;
    }
  | {
      valid: false;
      error: string;
    };

export async function validateDiscountCode(params: {
  code: string;
  orderType: string;
  baseAmount: number;
  userId: string;
  now?: Date;
}): Promise<DiscountValidationResult> {
  const normalized = params.code.trim().toUpperCase();
  if (!normalized) {
    return { valid: false, error: 'Vui lòng nhập mã giảm giá' };
  }

  const now = params.now ?? new Date();

  const coupon = await prisma.coupon.findUnique({
    where: { code: normalized },
  });

  if (coupon) {
    if (!coupon.isActive) {
      return { valid: false, error: 'Mã giảm giá này đã tạm ngưng áp dụng' };
    }
    if (coupon.startsAt && coupon.startsAt > now) {
      return { valid: false, error: 'Mã giảm giá chưa đến thời gian áp dụng' };
    }
    if (coupon.expiresAt && coupon.expiresAt < now) {
      return { valid: false, error: 'Mã giảm giá đã hết hạn' };
    }
    if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
      return { valid: false, error: 'Mã giảm giá đã hết lượt sử dụng' };
    }

    const scopeOk =
      coupon.appliesTo === 'ALL' ||
      coupon.appliesTo === params.orderType ||
      (coupon.appliesTo === 'ADDON' && isAddonOrderType(params.orderType));

    if (!scopeOk) {
      return { valid: false, error: 'Mã giảm giá không áp dụng cho gói/dịch vụ đã chọn' };
    }

    const discountType = coupon.discountType === 'FIXED' ? 'FIXED' : 'PERCENT';
    const { discountAmount, finalAmount } = computeDiscount(
      params.baseAmount,
      discountType,
      coupon.discountValue
    );

    const label =
      discountType === 'PERCENT'
        ? `Giảm ${coupon.discountValue}%${coupon.partnerName ? ` (Đối tác ${coupon.partnerName})` : ''}`
        : `Giảm ${coupon.discountValue.toLocaleString('vi-VN')} đ${coupon.partnerName ? ` (Đối tác ${coupon.partnerName})` : ''}`;

    return {
      valid: true,
      kind: 'COUPON',
      code: coupon.code,
      couponId: coupon.id,
      label,
      partnerName: coupon.partnerName,
      originalAmount: params.baseAmount,
      discountAmount,
      finalAmount,
    };
  }

  // Fallback: kiểm tra mã giới thiệu bạn bè (User.referralCode)
  const referrer = await prisma.user.findUnique({
    where: { referralCode: normalized },
    select: { id: true, name: true },
  });

  if (referrer) {
    if (referrer.id === params.userId) {
      return { valid: false, error: 'Bạn không thể tự áp dụng mã giới thiệu của chính mình' };
    }
    const { discountAmount, finalAmount } = computeDiscount(
      params.baseAmount,
      'PERCENT',
      REFERRAL_DISCOUNT_PERCENT
    );
    return {
      valid: true,
      kind: 'REFERRAL',
      code: normalized,
      referrerId: referrer.id,
      label: `Mã giới thiệu từ ${referrer.name} (Giảm ${REFERRAL_DISCOUNT_PERCENT}%)`,
      originalAmount: params.baseAmount,
      discountAmount,
      finalAmount,
    };
  }

  return { valid: false, error: 'Mã giảm giá hoặc mã giới thiệu không hợp lệ' };
}
