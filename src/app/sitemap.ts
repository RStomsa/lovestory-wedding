import type { MetadataRoute } from 'next';
import { getAllCatalogTemplatesAsync } from '@/lib/templatesService';
import { BLOG_POSTS } from '@/data/blogPosts';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://lovestory.vn').replace(/\/$/, '');
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${baseUrl}/templates`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/mau-thiep`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/bang-gia`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${baseUrl}/faq`, lastModified: now, changeFrequency: 'monthly', priority: 0.75 },
    { url: `${baseUrl}/blog`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/chu-re-va-co-dau`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${baseUrl}/chinh-sach-bao-mat`, lastModified: now, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${baseUrl}/dieu-khoan-su-dung`, lastModified: now, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${baseUrl}/chinh-sach-hoan-tien`, lastModified: now, changeFrequency: 'yearly', priority: 0.4 },
  ];

  const blogRoutes: MetadataRoute.Sitemap = BLOG_POSTS.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.publishedAt),
    changeFrequency: 'monthly',
    priority: 0.75,
  }));

  let templateRoutes: MetadataRoute.Sitemap = [];
  try {
    const catalog = await getAllCatalogTemplatesAsync();
    templateRoutes = catalog
      .filter((t) => t.isPublished !== false && Boolean(t.slug))
      .map((t) => ({
        url: `${baseUrl}/mau-thiep/${encodeURIComponent(t.slug)}`,
        lastModified: now,
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      }));
  } catch {
    templateRoutes = [];
  }

  return [...staticRoutes, ...blogRoutes, ...templateRoutes];
}
