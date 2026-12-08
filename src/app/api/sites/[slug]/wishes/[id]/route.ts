import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import prisma from '@/lib/prisma';
import { buildScopedDbSlug, getAccountHandle } from '@/lib/siteUrl';

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ slug: string; id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Vui lòng đăng nhập' }, { status: 401 });
    }

    const { slug, id } = await context.params;

    let site = await prisma.site.findUnique({
      where: { slug },
      select: { id: true, ownerId: true },
    });

    if (!site && !slug.includes('--')) {
      site = await prisma.site.findUnique({
        where: { slug: buildScopedDbSlug(getAccountHandle(user), slug) },
        select: { id: true, ownerId: true },
      });
    }

    if (!site) {
      return NextResponse.json({ error: 'Không tìm thấy thiệp cưới' }, { status: 404 });
    }

    if (site.ownerId !== user.id && user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Không có quyền xóa lời chúc này' }, { status: 403 });
    }

    // Strict siteId scoping prevents cross-site IDOR wish deletion
    const deleted = await prisma.wishMessage.deleteMany({
      where: {
        id,
        siteId: site.id,
      },
    });

    if (deleted.count === 0) {
      return NextResponse.json(
        { error: 'Không tìm thấy lời chúc thuộc thiệp cưới này' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, message: 'Đã xóa lời chúc thành công' });
  } catch (error) {
    console.error('Delete wish error:', error);
    return NextResponse.json({ error: 'Lỗi xóa lời chúc' }, { status: 500 });
  }
}
