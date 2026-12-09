import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth/session';

export const dynamic = 'force-dynamic';

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const [coupons, paidStats] = await Promise.all([
    prisma.coupon.findMany({
      orderBy: { createdAt: 'desc' },
    }),
    prisma.order.groupBy({
      by: ['couponId'],
      where: { status: 'PAID', couponId: { not: null } },
      _count: { _all: true },
      _sum: { amount: true },
    }),
  ]);

  const statsMap = new Map<string, { paidCount: number; paidRevenue: number }>();
  for (const row of paidStats) {
    if (row.couponId) {
      statsMap.set(row.couponId, {
        paidCount: row._count._all,
        paidRevenue: row._sum.amount ?? 0,
      });
    }
  }

  const enriched = coupons.map((c) => {
    const stat = statsMap.get(c.id) ?? { paidCount: 0, paidRevenue: 0 };
    return {
      ...c,
      paidCount: stat.paidCount,
      paidRevenue: stat.paidRevenue,
    };
  });

  return NextResponse.json({ success: true, coupons: enriched });
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const rawCode = typeof body.code === 'string' ? body.code.trim().toUpperCase() : '';
    if (!rawCode || !/^[A-Z0-9_-]{3,32}$/.test(rawCode)) {
      return NextResponse.json(
        { error: 'Mã giảm giá phải dài 3–32 ký tự (A–Z, 0–9, _, -)' },
        { status: 400 }
      );
    }

    const discountType = body.discountType === 'FIXED' ? 'FIXED' : 'PERCENT';
    const discountValue = Number(body.discountValue);
    if (!Number.isFinite(discountValue) || discountValue <= 0) {
      return NextResponse.json({ error: 'Giá trị giảm giá không hợp lệ' }, { status: 400 });
    }
    if (discountType === 'PERCENT' && discountValue > 100) {
      return NextResponse.json({ error: 'Phần trăm giảm tối đa 100%' }, { status: 400 });
    }

    const maxUses =
      body.maxUses === null || body.maxUses === '' || body.maxUses === undefined
        ? null
        : Math.max(1, Math.round(Number(body.maxUses)));

    const existing = await prisma.coupon.findUnique({ where: { code: rawCode } });
    if (existing) {
      return NextResponse.json({ error: `Mã ${rawCode} đã tồn tại` }, { status: 409 });
    }

    const coupon = await prisma.coupon.create({
      data: {
        code: rawCode,
        description: typeof body.description === 'string' ? body.description.trim() || null : null,
        partnerName: typeof body.partnerName === 'string' ? body.partnerName.trim() || null : null,
        discountType,
        discountValue: Math.round(discountValue),
        maxUses: Number.isFinite(maxUses) ? maxUses : null,
        appliesTo: typeof body.appliesTo === 'string' && body.appliesTo ? body.appliesTo : 'ALL',
        startsAt: body.startsAt ? new Date(body.startsAt) : null,
        expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
        isActive: body.isActive !== false,
      },
    });

    return NextResponse.json({
      success: true,
      coupon: { ...coupon, paidCount: 0, paidRevenue: 0 },
    });
  } catch (error) {
    console.error('Create coupon error:', error);
    return NextResponse.json({ error: 'Không thể tạo mã giảm giá' }, { status: 500 });
  }
}
