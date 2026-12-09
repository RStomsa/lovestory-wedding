import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { runSiteLifecycleSweep } from '@/lib/siteLifecycleSweep';

export const dynamic = 'force-dynamic';

export async function POST(_request: NextRequest) {
  try {
    const admin = await getCurrentUser();
    if (!admin || admin.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Không có quyền truy cập' }, { status: 403 });
    }

    const result = await runSiteLifecycleSweep();

    return NextResponse.json({
      success: true,
      message: `Đã hoàn tất quét vòng đời: Chuyển ${result.sweptToBackup} thiệp sang lưu trữ Backup 30 ngày, lưu kho lưu trữ (Archive) ${result.sweptToArchive} thiệp hết hạn backup.`,
      ...result,
    });
  } catch (error) {
    console.error('Lifecycle sweep error:', error);
    return NextResponse.json({ error: 'Lỗi thực hiện quét vòng đời' }, { status: 500 });
  }
}
