import React from 'react';
import prisma from '@/lib/prisma';
import ReviewsManagerClient from './ReviewsManagerClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Đánh Giá Khách Hàng — LoveStory Admin',
};

export default async function AdminReviewsPage() {
  const reviews = await prisma.review.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      user: { select: { id: true, name: true, email: true } },
    },
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-serif font-bold text-stone-900 tracking-tight">
          Kiểm Duyệt Đánh Giá Khách Hàng
        </h1>
        <p className="text-xs text-stone-500 mt-1">
          Chỉ những đánh giá thật từ người dùng đã có thiệp công khai và được duyệt mới hiển thị lên trang chủ LoveStory.
        </p>
      </div>

      <ReviewsManagerClient initialReviews={JSON.parse(JSON.stringify(reviews))} />
    </div>
  );
}
