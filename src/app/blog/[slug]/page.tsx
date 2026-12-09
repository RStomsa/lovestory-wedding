import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Clock } from 'lucide-react';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import { BLOG_POSTS, getBlogPostBySlug } from '@/data/blogPosts';

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) {
    return { title: 'Bài viết không tồn tại — LoveStory' };
  }
  return {
    title: `${post.title} — Blog LoveStory`,
    description: post.description,
    openGraph: {
      title: post.title,
      description: post.description,
      type: 'article',
      publishedTime: post.publishedAt,
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) {
    notFound();
  }

  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://lovestory.vn').replace(/\/$/, '');
  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.description,
    datePublished: post.publishedAt,
    author: { '@type': 'Organization', name: 'LoveStory' },
    publisher: { '@type': 'Organization', name: 'LoveStory' },
    mainEntityOfPage: `${baseUrl}/blog/${post.slug}`,
  };

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-stone-100 flex flex-col">
      <SiteHeader />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      <main className="flex-1 pt-28 pb-24 px-4 sm:px-6">
        <article className="max-w-3xl mx-auto bg-white dark:bg-stone-900 rounded-3xl border border-stone-200/90 dark:border-stone-800 shadow-xs p-6 sm:p-10 space-y-8">
          <div className="space-y-4 border-b border-stone-200 dark:border-stone-800 pb-6">
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 hover:text-rose-600"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Quay lại danh sách bài viết
            </Link>

            <div className="flex items-center gap-3 text-xs text-stone-500">
              <span className="px-2.5 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 font-semibold">
                {post.category}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {post.readingTime}
              </span>
              <span>{new Date(post.publishedAt).toLocaleDateString('vi-VN')}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-serif font-bold text-stone-900 dark:text-white leading-tight">
              {post.title}
            </h1>

            <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 leading-relaxed">
              {post.intro}
            </p>
          </div>

          <div className="space-y-7 text-sm leading-relaxed text-stone-700 dark:text-stone-300">
            {post.sections.map((section, idx) => (
              <section key={idx} className="space-y-3">
                <h2 className="text-xl font-serif font-bold text-stone-900 dark:text-white">
                  {section.heading}
                </h2>
                {section.paragraphs.map((p, pIdx) => (
                  <p key={pIdx}>{p}</p>
                ))}
                {section.bullets && section.bullets.length > 0 && (
                  <ul className="list-disc pl-5 space-y-1.5">
                    {section.bullets.map((b, bIdx) => (
                      <li key={bIdx}>{b}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          <div className="p-6 rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-xs">
              <p className="font-serif font-bold text-base text-stone-900 dark:text-white">
                Thiết kế thiệp cưới online cùng LoveStory
              </p>
              <p className="text-stone-600 dark:text-stone-300">
                Dùng thử miễn phí 300 lượt xem • Cá nhân hóa tên khách • VietQR &amp; RSVP
              </p>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <Link
                href="/bang-gia"
                className="px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-xs font-semibold"
              >
                Bảng Giá
              </Link>
              <Link
                href={post.ctaHref}
                className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <span>{post.ctaLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
