import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const body = await request.json();
    const rawAuthor = typeof body.author === 'string' ? body.author.trim() : '';
    const rawContent = typeof body.content === 'string' ? body.content.trim() : '';

    if (!rawAuthor || !rawContent) {
      return NextResponse.json({ error: 'Vui lòng nhập tên và lời chúc mừng' }, { status: 400 });
    }

    if (rawAuthor.length > 100 || rawContent.length > 1000) {
      return NextResponse.json(
        { error: 'Tên tối đa 100 ký tự và lời chúc tối đa 1.000 ký tự' },
        { status: 400 }
      );
    }

    const site = await prisma.site.findUnique({
      where: { slug },
      select: { id: true, status: true },
    });

    if (!site) {
      return NextResponse.json({ error: 'Không tìm thấy thiệp cưới' }, { status: 404 });
    }

    if (site.status === 'ARCHIVED') {
      return NextResponse.json(
        { error: 'Thiệp cưới này đã đóng nhận lời chúc' },
        { status: 403 }
      );
    }

    const wish = await prisma.wishMessage.create({
      data: {
        siteId: site.id,
        author: rawAuthor,
        content: rawContent,
      },
    });

    return NextResponse.json({ success: true, wish });
  } catch (error) {
    console.error('Wish submit error:', error);
    return NextResponse.json({ error: 'Lỗi gửi lời chúc' }, { status: 500 });
  }
}
