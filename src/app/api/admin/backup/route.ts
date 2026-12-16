import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import prisma from '@/lib/prisma';
import { rateLimit } from '@/lib/security/rateLimit';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const limited = rateLimit(request, { bucket: 'admin-backup', limit: 5, windowMs: 10 * 60_000 });
    if (limited) return limited;

    const admin = await getCurrentUser();
    if (!admin || admin.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Chỉ Quản trị viên mới có quyền sao lưu cơ sở dữ liệu' },
        { status: 403 }
      );
    }

    const [
      users,
      templates,
      sites,
      rsvps,
      wishes,
      orders,
      transactions,
      coupons,
      reviews,
      userPurchasedTemplates,
      systemSettings,
      customFonts,
      customGraphics,
      customBackgrounds,
      componentBlocks,
    ] = await Promise.all([
      prisma.user.findMany({
        select: {
          id: true,
          email: true,
          name: true,
          phone: true,
          avatar: true,
          role: true,
          plan: true,
          planExpiresAt: true,
          referralCode: true,
          referredById: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: { createdAt: 'asc' },
      }),
      prisma.template.findMany({ orderBy: { createdAt: 'asc' } }),
      prisma.site.findMany({ orderBy: { createdAt: 'asc' } }),
      prisma.rsvpResponse.findMany({ orderBy: { createdAt: 'asc' } }),
      prisma.wishMessage.findMany({ orderBy: { createdAt: 'asc' } }),
      prisma.order.findMany({ orderBy: { createdAt: 'asc' } }),
      prisma.transaction.findMany({ orderBy: { receivedAt: 'asc' } }),
      prisma.coupon.findMany({ orderBy: { createdAt: 'asc' } }),
      prisma.review.findMany({ orderBy: { createdAt: 'asc' } }),
      prisma.userPurchasedTemplate.findMany({ orderBy: { purchasedAt: 'asc' } }),
      prisma.systemSetting.findMany({ orderBy: { key: 'asc' } }),
      prisma.customFont.findMany({ orderBy: { createdAt: 'asc' } }),
      prisma.customGraphic.findMany({ orderBy: { createdAt: 'asc' } }),
      prisma.customBackground.findMany({ orderBy: { createdAt: 'asc' } }),
      prisma.componentBlock.findMany({ orderBy: { createdAt: 'asc' } }),
    ]);

    const now = new Date();
    const dateStamp = now.toISOString().slice(0, 10);

    const payload = {
      exportedAt: now.toISOString(),
      exportedBy: admin.email,
      version: '2.0',
      counts: {
        users: users.length,
        templates: templates.length,
        sites: sites.length,
        rsvps: rsvps.length,
        wishes: wishes.length,
        orders: orders.length,
        transactions: transactions.length,
        coupons: coupons.length,
        reviews: reviews.length,
        userPurchasedTemplates: userPurchasedTemplates.length,
        systemSettings: systemSettings.length,
        customFonts: customFonts.length,
        customGraphics: customGraphics.length,
        customBackgrounds: customBackgrounds.length,
        componentBlocks: componentBlocks.length,
      },
      data: {
        users,
        templates,
        sites,
        rsvps,
        wishes,
        orders,
        transactions,
        coupons,
        reviews,
        userPurchasedTemplates,
        systemSettings,
        customFonts,
        customGraphics,
        customBackgrounds,
        componentBlocks,
      },
    };

    return new NextResponse(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': `attachment; filename="lovestory-backup-${dateStamp}.json"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    console.error('[admin/backup] failed:', error);
    return NextResponse.json({ error: 'Không thể tạo bản sao lưu dữ liệu' }, { status: 500 });
  }
}
