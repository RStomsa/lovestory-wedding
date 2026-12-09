import React from 'react';
import prisma from '@/lib/prisma';
import CouponsManagerClient from './CouponsManagerClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Mã Giảm Giá & Đối Tác — LoveStory Admin',
};

export default async function AdminCouponsPage() {
  const [coupons, paidStats] = await Promise.all([
    prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } }),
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

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-serif font-bold text-stone-900 tracking-tight">
          Mã Giảm Giá &amp; Đối Tác
        </h1>
        <p className="text-xs text-stone-500 mt-1">
          Tạo mã ưu đãi cho studio ảnh cưới, wedding planner, nhà hàng tiệc cưới và theo dõi doanh thu thực tế từ các đơn đã thanh toán.
        </p>
      </div>

      <CouponsManagerClient initialCoupons={JSON.parse(JSON.stringify(enriched))} />
    </div>
  );
}
