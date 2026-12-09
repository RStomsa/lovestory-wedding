import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://lovestory.vn').replace(/\/$/, '');

  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/templates', '/mau-thiep', '/bang-gia', '/faq', '/blog', '/chinh-sach-bao-mat', '/dieu-khoan-su-dung', '/chinh-sach-hoan-tien'],
        disallow: ['/admin/', '/api/', '/dashboard/', '/editor/', '/login'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
