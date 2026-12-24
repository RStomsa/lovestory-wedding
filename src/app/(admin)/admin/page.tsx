import React from 'react';
import prisma from '@/lib/prisma';
import { getAllCatalogTemplatesAsync } from '@/lib/templatesService';
import AdminDashboardClient from './AdminDashboardClient';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  // Query aggregated database metrics and recent records in parallel
  const [
    userPlanGroups,
    totalOrders,
    paidOrderGroups,
    paidUserGroups,
    pendingOrdersCount,
    siteStatusGroups,
    totalWishes,
    totalRsvps,
    recentUsers,
    recentOrders,
    recentSites,
    recentWishes,
  ] = await Promise.all([
    prisma.user.groupBy({
      by: ['plan'],
      _count: { _all: true },
    }),
    prisma.order.count(),
    prisma.order.groupBy({
      by: ['type'],
      where: { status: 'PAID' },
      _count: { _all: true },
      _sum: { amount: true },
    }),
    prisma.order.groupBy({
      by: ['userId'],
      where: { status: 'PAID' },
    }),
    prisma.order.count({ where: { status: 'PENDING' } }),
    prisma.site.groupBy({
      by: ['status'],
      _count: { _all: true },
      _sum: { viewCount: true },
    }),
    prisma.wishMessage.count(),
    prisma.rsvpResponse.count(),
    // Recent lists
    prisma.user.findMany({
      take: 8,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        plan: true,
        createdAt: true,
      },
    }),
    prisma.order.findMany({
      take: 12,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { name: true, email: true } },
      },
    }),
    prisma.site.findMany({
      take: 12,
      orderBy: { updatedAt: 'desc' },
      include: {
        owner: { select: { name: true, email: true, plan: true } },
        template: { select: { name: true, tier: true } },
      },
    }),
    prisma.wishMessage.findMany({
      take: 6,
      orderBy: { createdAt: 'desc' },
      include: {
        site: { select: { title: true, slug: true } },
      },
    }),
  ]);

  let totalUsers = 0;
  let freeUsers = 0;
  let annualUsers = 0;
  let lifetimeUsers = 0;
  let premiumUsers = 0;
  let completeUsers = 0;
  let fullserviceUsers = 0;
  for (const row of userPlanGroups) {
    const count = row._count._all;
    totalUsers += count;
    if (row.plan === 'FREE') freeUsers = count;
    else if (row.plan === 'ANNUAL_50K') annualUsers = count;
    else if (row.plan === 'LIFETIME_VIP_200K') lifetimeUsers = count;
    else if (row.plan === 'PREMIUM_399K') premiumUsers = count;
    else if (row.plan === 'COMPLETE_899K') completeUsers = count;
    else if (row.plan === 'FULLSERVICE_1990K') fullserviceUsers = count;
  }

  let paidOrdersCount = 0;
  let totalRevenue = 0;
  let revenue50k = 0;
  let revenue200k = 0;
  let revenue399k = 0;
  let revenue899k = 0;
  let revenue1990k = 0;
  let revenueTemplates = 0;
  let revenueAddons = 0;
  for (const row of paidOrderGroups) {
    const count = row._count._all;
    const sum = row._sum.amount ?? 0;
    paidOrdersCount += count;
    totalRevenue += sum;
    if (row.type === 'PLAN_ANNUAL_50K') revenue50k = sum;
    else if (row.type === 'PLAN_LIFETIME_VIP_200K') revenue200k = sum;
    else if (row.type === 'PLAN_PREMIUM_399K') revenue399k = sum;
    else if (row.type === 'PLAN_COMPLETE_899K') revenue899k = sum;
    else if (row.type === 'PLAN_FULLSERVICE_1990K') revenue1990k = sum;
    else if (row.type === 'SINGLE_TEMPLATE_VIP') revenueTemplates = sum;
    else if (row.type.startsWith('ADDON_')) revenueAddons += sum;
  }

  let totalSites = 0;
  let activeSites = 0;
  let backupSites = 0;
  let archivedSites = 0;
  let totalViews = 0;
  for (const row of siteStatusGroups) {
    const count = row._count._all;
    const views = row._sum.viewCount ?? 0;
    totalSites += count;
    totalViews += views;
    if (row.status === 'ACTIVE') activeSites = count;
    else if (row.status === 'EXPIRED_BACKUP') backupSites = count;
    else if (row.status === 'ARCHIVED') archivedSites = count;
  }

  // Total templates in market
  const catalogTemplates = await getAllCatalogTemplatesAsync();

  const paidCustomersCount = paidUserGroups.length;
  const conversionRate =
    totalUsers > 0 ? Math.round(((totalUsers - freeUsers) / totalUsers) * 1000) / 10 : 0;
  const arpu = paidCustomersCount > 0 ? Math.round(totalRevenue / paidCustomersCount) : 0;
  const avgViewsPerSite = totalSites > 0 ? Math.round(totalViews / totalSites) : 0;

  const metrics = {
    totalUsers,
    freeUsers,
    annualUsers,
    lifetimeUsers,
    premiumUsers,
    completeUsers,
    fullserviceUsers,
    totalOrders,
    paidOrdersCount,
    pendingOrdersCount,
    totalRevenue,
    revenue50k,
    revenue200k,
    revenue399k,
    revenue899k,
    revenue1990k,
    revenueTemplates,
    revenueAddons,
    paidCustomersCount,
    conversionRate,
    arpu,
    avgViewsPerSite,
    totalSites,
    activeSites,
    backupSites,
    archivedSites,
    totalViews,
    totalWishes,
    totalRsvps,
    catalogTemplatesCount: catalogTemplates.length,
  };

  return (
    <div className="max-w-7xl mx-auto">
      <AdminDashboardClient
        metrics={metrics}
        recentUsers={JSON.parse(JSON.stringify(recentUsers))}
        recentOrders={JSON.parse(JSON.stringify(recentOrders))}
        recentSites={JSON.parse(JSON.stringify(recentSites))}
        recentWishes={JSON.parse(JSON.stringify(recentWishes))}
      />
    </div>
  );
}
