import React from 'react';
import prisma from '@/lib/prisma';
import { Star, Quote } from 'lucide-react';

export default async function Testimonials() {
  let reviews: Array<{
    id: string;
    rating: number;
    content: string;
    displayName: string;
    createdAt: Date;
  }> = [];

  try {
    reviews = await prisma.review.findMany({
      where: { status: 'APPROVED' },
      orderBy: { createdAt: 'desc' },
      take: 6,
      select: {
        id: true,
        rating: true,
        content: true,
        displayName: true,
        createdAt: true,
      },
    });
  } catch {
    return null;
  }

  // ZERO-MOCK POLICY: nếu chưa có đánh giá thật nào được duyệt thì không hiển thị mục đánh giá
  if (reviews.length === 0) {
    return null;
  }

  return (
    <section className="py-20 px-6 max-w-7xl mx-auto">
      <div className="text-center max-w-2xl mx-auto mb-12 space-y-2.5">
        <span className="text-xs uppercase tracking-widest text-rose-600 font-bold">
          Cảm Nhận Từ Các Cặp Đôi
        </span>
        <h2 className="text-3xl sm:text-4xl font-serif font-bold text-stone-900 dark:text-white">
          Đánh Giá Thực Tế Từ Khách Hàng
        </h2>
        <p className="text-sm text-stone-600 dark:text-stone-400">
          Những chia sẻ xác thực từ các cặp đôi đã tạo và gửi thiệp cưới trên LoveStory.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {reviews.map((r) => (
          <div
            key={r.id}
            className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 shadow-xs flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-0.5 text-amber-500">
                  {Array.from({ length: r.rating }).map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 fill-amber-400" />
                  ))}
                </div>
                <Quote className="w-4 h-4 text-rose-300" />
              </div>
              <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                &ldquo;{r.content}&rdquo;
              </p>
            </div>
            <div className="pt-3 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between text-xs">
              <span className="font-semibold text-stone-900 dark:text-white">{r.displayName}</span>
              <span className="text-[11px] text-stone-400">
                {new Date(r.createdAt).toLocaleDateString('vi-VN')}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
