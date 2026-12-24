import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import prisma from '@/lib/prisma';
import { buildScopedDbSlug, getAccountHandle, getPublicSitePath } from '@/lib/siteUrl';
import { computeSiteLifecycleForPlan } from '@/lib/payments/fulfillment';
import { planIncludesVipTemplates } from '@/lib/payments/config';

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Vui lòng đăng nhập' }, { status: 401 });
    }

    const { slug } = await request.json();
    if (!slug) {
      return NextResponse.json({ error: 'Thiếu đường dẫn thiệp cưới' }, { status: 400 });
    }

    const accountHandle = getAccountHandle(user);
    let site = await prisma.site.findUnique({
      where: { slug },
      include: {
        template: true,
        owner: { select: { id: true, name: true, email: true, plan: true, planExpiresAt: true } },
      },
    });

    if (!site && !slug.includes('--')) {
      site = await prisma.site.findUnique({
        where: { slug: buildScopedDbSlug(accountHandle, slug) },
        include: {
          template: true,
          owner: { select: { id: true, name: true, email: true, plan: true, planExpiresAt: true } },
        },
      });
    }

    if (!site) {
      return NextResponse.json({ error: 'Không tìm thấy thiệp cưới' }, { status: 404 });
    }

    if (site.ownerId !== user.id && user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Không có quyền xuất bản thiệp này' }, { status: 403 });
    }

    // Check if user has permission to publish with this template
    if (
      site.template.tier === 'VIP' &&
      user.role !== 'ADMIN' &&
      !planIncludesVipTemplates(site.owner.plan, site.owner.planExpiresAt)
    ) {
      const purchase = await prisma.userPurchasedTemplate.findUnique({
        where: {
          userId_templateId: {
            userId: site.ownerId,
            templateId: site.templateId,
          },
        },
      });

      if (!purchase) {
        return NextResponse.json(
          {
            error: `Mẫu ${site.template.name} thuộc hạng VIP. Vui lòng nâng cấp gói Trọn Vẹn (899k) hoặc Trọn Gói (1.990k) để dùng toàn bộ mẫu VIP, hoặc mua lẻ mẫu này để xuất bản.`,
            requiresUpgrade: true,
            templateId: site.templateId,
            templateName: site.template.name,
            templatePrice: site.template.price,
          },
          { status: 403 }
        );
      }
    }

    const now = new Date();
    const lifecycle = computeSiteLifecycleForPlan(site.owner.plan, site.owner.planExpiresAt, now);

    // If first-time publish (was DRAFT), start active/backup period from publish timestamp
    const shouldResetExpiry = site.status === 'DRAFT' || !site.publishedAt;

    const updated = await prisma.site.update({
      where: { id: site.id },
      data: {
        status: 'ACTIVE',
        publishedSnapshot: site.draftData,
        publishedAt: now,
        maxViews: lifecycle.maxViews,
        ...(shouldResetExpiry
          ? {
              activeExpiresAt: lifecycle.activeExpiresAt,
              backupExpiresAt: lifecycle.backupExpiresAt,
            }
          : {}),
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Xuất bản thiệp cưới thành công!',
      site: {
        id: updated.id,
        slug: updated.slug,
        status: updated.status,
        maxViews: updated.maxViews,
        activeExpiresAt: updated.activeExpiresAt,
        backupExpiresAt: updated.backupExpiresAt,
        url: getPublicSitePath(updated.slug, site.owner),
      },
    });
  } catch (error) {
    console.error('Publish site error:', error);
    return NextResponse.json({ error: 'Lỗi xuất bản thiệp cưới' }, { status: 500 });
  }
}
