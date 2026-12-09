import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth/session';
import { rateLimit } from '@/lib/security/rateLimit';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const mine = request.nextUrl.searchParams.get('mine') === '1';

  if (mine) {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const review = await prisma.review.findUnique({
      where: { userId: user.id },
    });
    return NextResponse.json({ success: true, review });
  }

  const reviews = await prisma.review.findMany({
    where: { status: 'APPROVED' },
    orderBy: { createdAt: 'desc' },
    take: 12,
    select: {
      id: true,
      rating: true,
      content: true,
      displayName: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ success: true, reviews });
}

export async function POST(request: NextRequest) {
  try {
    const limited = rateLimit(request, { bucket: 'review-submit', limit: 10, windowMs: 15 * 60_000 });
    if (limited) return limited;

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Vui lòng đăng nhập để gửi đánh giá' }, { status: 401 });
    }

    const activeSite = await prisma.site.findFirst({
      where: { ownerId: user.id, status: 'ACTIVE' },
      select: { id: true },
    });

    if (!activeSite) {
      return NextResponse.json(
        { error: 'Bạn cần có ít nhất 1 thiệp cưới đang công khai (ACTIVE) để gửi đánh giá.' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const ratingNum = Math.round(Number(body.rating));
    const content = typeof body.content === 'string' ? body.content.trim() : '';
    const displayName =
      typeof body.displayName === 'string' && body.displayName.trim()
        ? body.displayName.trim().slice(0, 80)
        : user.name;

    if (!Number.isFinite(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      return NextResponse.json({ error: 'Số sao đánh giá phải từ 1 đến 5' }, { status: 400 });
    }
    if (content.length < 10 || content.length > 600) {
      return NextResponse.json(
        { error: 'Nội dung đánh giá cần từ 10 đến 600 ký tự' },
        { status: 400 }
      );
    }

    const review = await prisma.review.upsert({
      where: { userId: user.id },
      update: {
        siteId: activeSite.id,
        rating: ratingNum,
        content,
        displayName,
        status: 'PENDING',
      },
      create: {
        userId: user.id,
        siteId: activeSite.id,
        rating: ratingNum,
        content,
        displayName,
        status: 'PENDING',
      },
    });

    return NextResponse.json({ success: true, review });
  } catch (error) {
    console.error('Review submit error:', error);
    return NextResponse.json({ error: 'Không thể gửi đánh giá' }, { status: 500 });
  }
}
