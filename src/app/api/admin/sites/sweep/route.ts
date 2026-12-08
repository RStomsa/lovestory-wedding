import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function POST(_request: NextRequest) {
  try {
    const admin = await getCurrentUser();
    if (!admin || admin.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Không có quyền truy cập' }, { status: 403 });
    }

    const now = new Date();

    // 1. Check all ACTIVE sites that reached view limit (maxViews > 0 && viewCount >= maxViews) or expired active period
    const activeSites = await prisma.site.findMany({
      where: {
        status: 'ACTIVE',
      },
      select: {
        id: true,
        viewCount: true,
        maxViews: true,
        activeExpiresAt: true,
        backupExpiresAt: true,
      },
    });

    let sweptToBackup = 0;
    const defaultBackupExpiry = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    for (const site of activeSites) {
      const isOverViews = site.maxViews > 0 && site.viewCount >= site.maxViews;
      const isPastActive = Boolean(site.activeExpiresAt && new Date(site.activeExpiresAt) <= now);

      if (isOverViews || isPastActive) {
        const effectiveBackupExpiry =
          site.backupExpiresAt && new Date(site.backupExpiresAt) > now
            ? site.backupExpiresAt
            : defaultBackupExpiry;

        await prisma.site.update({
          where: { id: site.id },
          data: {
            status: 'EXPIRED_BACKUP',
            backupExpiresAt: effectiveBackupExpiry,
          },
        });
        sweptToBackup++;
      }
    }

    // 2. Check sites currently in EXPIRED_BACKUP whose backup period (+30 days) has passed
    const expiredBackupResult = await prisma.site.updateMany({
      where: {
        status: 'EXPIRED_BACKUP',
        backupExpiresAt: {
          lte: now,
        },
      },
      data: {
        status: 'ARCHIVED',
      },
    });

    const sweptToArchive = expiredBackupResult.count;

    return NextResponse.json({
      success: true,
      message: `Đã hoàn tất quét vòng đời: Chuyển ${sweptToBackup} thiệp sang lưu trữ Backup 30 ngày, lưu kho lưu trữ (Archive) ${sweptToArchive} thiệp hết hạn backup.`,
      sweptToBackup,
      sweptToArchive,
    });
  } catch (error) {
    console.error('Lifecycle sweep error:', error);
    return NextResponse.json({ error: 'Lỗi thực hiện quét vòng đời' }, { status: 500 });
  }
}
