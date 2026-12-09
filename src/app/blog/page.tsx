import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BookOpen, Clock } from 'lucide-react';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import { BLOG_POSTS } from '@/data/blogPosts';

export const metadata: Metadata = {
  title: 'Blog Cưới & Cẩm Nang Tạo Thiệp Cưới Online — LoveStory',
  description:
    'Kinh nghiệm làm thiệp cưới online, chọn mẫu thiệp cưới đẹp, cách viết lời mời đám cưới lịch sự, checklist chuẩn bị đám cưới và mẹo đặt mã QR mừng cưới tinh tế.',
};

export default function BlogIndexPage() {
  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-stone-100 flex flex-col">
      <SiteHeader />

      <main className="flex-1 pt-28 pb-24 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-rose-600 font-bold">
              <BookOpen className="w-4 h-4" /> Cẩm Nang Ngày Cưới
            </span>
            <h1 className="text-4xl font-serif font-bold text-stone-900 dark:text-white">
              Blog &amp; Kinh Nghiệm Chuẩn Bị Đám Cưới
            </h1>
            <p className="text-sm text-stone-600 dark:text-stone-400">
              Chia sẻ thực tế giúp cặp đôi thiết kế thiệp cưới online tinh tế, soạn lời mời chuẩn mực và sắp xếp công việc cưới hỏi gọn gàng.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {BLOG_POSTS.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 hover:border-rose-300 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-[11px] text-stone-500">
                    <span className="px-2.5 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 font-semibold">
                      {post.category}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {post.readingTime}
                    </span>
                  </div>
                  <h2 className="font-serif font-bold text-lg text-stone-900 dark:text-white group-hover:text-rose-600 transition-colors leading-snug">
                    {post.title}
                  </h2>
                  <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed line-clamp-3">
                    {post.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between text-xs">
                  <span className="text-stone-400">
                    {new Date(post.publishedAt).toLocaleDateString('vi-VN')}
                  </span>
                  <span className="font-semibold text-rose-600 inline-flex items-center gap-1">
                    Đọc bài <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
