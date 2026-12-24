import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  Heart,
  ChevronRight,
  Crown,
  Sparkles,
  Palette,
  ExternalLink,
  Check,
  Eye,
  Users,
  MapPin,
  Music,
  Gift,
  Calendar,
  MessageSquareHeart,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';
import {
  getCatalogTemplateBySlugAsync,
  getAllCatalogTemplatesAsync,
} from '@/lib/templatesService';
import type { CatalogTemplate } from '@/data/templatesCatalog';
import TemplateSeoPreviewPhone, {
  TemplateSeoQrBox,
} from '@/components/templates/TemplateSeoPreviewPhone';

export const dynamic = 'force-dynamic';

type PageProps = {
  params: Promise<{ slug: string }>;
};

function getCleanDisplayTitle(template: CatalogTemplate): string {
  if (template.subtitle && template.subtitle.trim()) {
    return template.subtitle.trim();
  }
  return template.name.replace(/^Mẫu\s*\d+\s*[-—:]\s*/i, '').trim() || template.name;
}

function getCategoryVietnamese(category: CatalogTemplate['category']): string {
  switch (category) {
    case 'wedding':
      return 'Thiệp cưới online';
    case 'birthday':
      return 'Thiệp sinh nhật online';
    case 'graduation':
      return 'Thiệp tốt nghiệp online';
    case 'anniversary':
      return 'Thiệp kỷ niệm tình yêu';
    case 'event':
    default:
      return 'Thiệp mời sự kiện online';
  }
}

function getStyleSuitability(style?: string): string[] {
  switch (style) {
    case 'traditional':
      return [
        'Lễ Vu Quy, Lễ Thành Hôn & Lễ Đính Hôn mang đậm nét truyền thống Việt Nam',
        'Cặp đôi yêu thích sắc màu ấm áp, trang trọng, được lòng bậc phụ huynh hai họ',
        'Tiệc cưới tổ chức tại tư gia, nhà hàng truyền thống hoặc trung tâm hội nghị lớn',
      ];
    case 'envelope':
      return [
        'Cặp đôi yêu sự tinh tế với nghi thức chạm mở nắp phong bì sáp 3D lãng mạn',
        'Tiệc cưới sân vườn (Outdoor Garden), tiệc thân mật (Intimate Wedding) thanh lịch',
        'Phù hợp gửi riêng từng khách mời kèm tên cá nhân hóa trang trọng trên bìa thư',
      ];
    case 'editorial':
      return [
        'Cặp đôi có bộ ảnh Pre-wedding nghệ thuật theo phong cách tạp chí thời trang',
        'Tiệc cưới tại khách sạn cao cấp, resort biển hoặc không gian kiến trúc đương đại',
        'Yêu thích bố cục chữ serif sang trọng, khoảng thở tinh tế và chuyển động mượt mà',
      ];
    case 'minimalist':
    default:
      return [
        'Cặp đôi trẻ yêu thích phong cách tối giản hiện đại (Modern Minimalist)',
        'Trình bày thông tin ngày giờ, lịch trình hai họ và bản đồ tiệc rõ ràng, dễ đọc cho mọi lứa tuổi',
        'Dễ dàng biến tấu sang hơn 60 nền vân giấy mỹ thuật và 15 dải màu gradient trong Studio',
      ];
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const template = await getCatalogTemplateBySlugAsync(slug);

  if (!template) {
    return {
      title: 'Không tìm thấy mẫu thiệp | LoveStory',
      robots: { index: false, follow: false },
    };
  }

  const cleanTitle = getCleanDisplayTitle(template);
  const catLabel = getCategoryVietnamese(template.category);
  const canonicalPath = `/mau-thiep/${encodeURIComponent(template.slug || template.id)}`;
  const metaTitle = `Mẫu ${catLabel} ${cleanTitle} — Tạo Thiệp Đẹp Trong 5 Phút | LoveStory`;
  const metaDesc = `${template.description} Tùy chỉnh kéo-thả tự do màu nền, vân giấy, ảnh cưới, nhạc nền, bản đồ GPS, xác nhận RSVP và mừng cưới VietQR tại LoveStory.`;

  return {
    title: metaTitle,
    description: metaDesc,
    keywords: [
      cleanTitle,
      template.name,
      catLabel.toLowerCase(),
      'mẫu thiệp cưới online đẹp',
      'tạo thiệp cưới online miễn phí',
      'thiệp cưới điện tử LoveStory',
      template.styleLabel || 'thiệp cưới hiện đại',
    ],
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: metaTitle,
      description: metaDesc,
      url: canonicalPath,
      siteName: 'LoveStory',
      locale: 'vi_VN',
      type: 'website',
      images: template.longThumbnail
        ? [
            {
              url: template.longThumbnail,
              alt: template.name,
            },
          ]
        : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: metaTitle,
      description: metaDesc,
      images: template.longThumbnail ? [template.longThumbnail] : undefined,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function TemplateSeoDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const [template, allTemplates] = await Promise.all([
    getCatalogTemplateBySlugAsync(slug),
    getAllCatalogTemplatesAsync(),
  ]);

  if (!template) {
    notFound();
  }

  const slugOrId = template.slug || template.id;
  const cleanTitle = getCleanDisplayTitle(template);
  const catLabel = getCategoryVietnamese(template.category);
  const demoPath = `/${encodeURIComponent(slugOrId)}?envelope=1`;
  const studioHref = `/editor/studio?template=${encodeURIComponent(slugOrId)}`;
  const suitabilityPoints = getStyleSuitability(template.style);

  // Related templates from real active catalog (excluding current template)
  const relatedTemplates = allTemplates
    .filter(
      (t) =>
        t.isPublished !== false &&
        t.id !== template.id &&
        (t.slug || t.id) !== slugOrId
    )
    .sort((a, b) => {
      const sameStyleA = a.style && a.style === template.style ? 1 : 0;
      const sameStyleB = b.style && b.style === template.style ? 1 : 0;
      if (sameStyleB !== sameStyleA) return sameStyleB - sameStyleA;
      return b.views - a.views;
    })
    .slice(0, 4);

  const faqs = [
    {
      question: `Mẫu "${cleanTitle}" có miễn phí sử dụng không?`,
      answer:
        template.tier === 'PREMIUM'
          ? `Mẫu "${cleanTitle}" thuộc bộ sưu tập VIP của LoveStory. Bạn có thể vào Studio thiết kế thử hoàn toàn miễn phí, sau đó mở khóa trọn đời riêng mẫu này chỉ với 30.000đ hoặc nâng cấp Gói Trọn Vẹn 899.000đ (12 tháng) để dùng không giới hạn toàn bộ kho mẫu VIP.`
          : `Có! Mẫu "${cleanTitle}" hỗ trợ sử dụng ngay với Gói Miễn Phí 0đ của LoveStory (tối đa 300 lượt xem, lưu trữ mở công khai 30 ngày kèm 30 ngày Backup an toàn). Khi cần mở không giới hạn lượt xem suốt 12 tháng, bạn có thể chọn Gói Thiệp Xinh chỉ 399.000đ.`,
    },
    {
      question: `Tôi có thể đổi màu nền, vân giấy và bố cục của mẫu "${cleanTitle}" không?`,
      answer:
        'Hoàn toàn được. Trình thiết kế LoveStory Studio cho phép bạn kéo-thả tự do từng khung ảnh, dòng chữ, đổi sang 42 màu nền trơn, 15 dải màu gradient hoặc 60 hình nền vân giấy mỹ thuật & nhung đỏ chỉ với 1 chạm.',
    },
    {
      question: 'Làm sao để gửi thiệp kèm tên riêng từng khách mời?',
      answer:
        'Sau khi xuất bản thiệp, LoveStory cung cấp công cụ tạo link mời cá nhân hóa cho từng vị khách (ví dụ: Kính mời Anh Minh & Người thương). Khi khách mở link trên Zalo hoặc Messenger, tên khách mời sẽ tự động hiển thị trang trọng ngay trên phong bì và lời mời.',
    },
    {
      question: 'Tiền mừng cưới qua mã VietQR trên thiệp đi về đâu?',
      answer:
        'Mã VietQR trên thiệp được tạo trực tiếp từ số tài khoản ngân hàng của Chú rể và Cô dâu. Khách mời quét mã chuyển khoản trực tiếp 100% vào tài khoản ngân hàng cá nhân của hai bạn, không qua bất kỳ trung gian nào.',
    },
    {
      question: 'Sau ngày cưới thiệp có còn lưu giữ được kỷ niệm và lời chúc không?',
      answer:
        'Với Gói Miễn Phí (0đ), thiệp mở công khai 30 ngày và được giữ thêm 30 ngày ở trạng thái Backup trong cơ sở dữ liệu trước khi lưu kho. Với Gói Thiệp Xinh (399.000đ), Gói Trọn Vẹn (899.000đ) hoặc Gói Trọn Gói (1.990.000đ), thiệp hoạt động suốt 365 ngày kèm 30 ngày Backup, không giới hạn lượt xem.',
    },
  ];

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: 'https://lovestory.vn' },
      { '@type': 'ListItem', position: 2, name: 'Kho Mẫu Thiệp Online', item: 'https://lovestory.vn/templates' },
      {
        '@type': 'ListItem',
        position: 3,
        name: cleanTitle,
        item: `https://lovestory.vn/mau-thiep/${encodeURIComponent(slugOrId)}`,
      },
    ],
  };

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `Mẫu ${catLabel} ${cleanTitle}`,
    description: template.description,
    image: template.longThumbnail ? [template.longThumbnail] : undefined,
    sku: template.id,
    category: catLabel,
    brand: {
      '@type': 'Brand',
      name: 'LoveStory',
    },
    offers: {
      '@type': 'Offer',
      url: `https://lovestory.vn/mau-thiep/${encodeURIComponent(slugOrId)}`,
      priceCurrency: 'VND',
      price: template.tier === 'PREMIUM' ? String(template.price || 30000) : '0',
      availability: 'https://schema.org/InStock',
      seller: {
        '@type': 'Organization',
        name: 'LoveStory',
      },
    },
  };

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.answer,
      },
    })),
  };

  const integratedFeatures = [
    {
      icon: Palette,
      title: 'Kéo-thả tự do trên Canvas',
      desc: 'Tự do sắp xếp ảnh, chữ, sticker, đổi 60+ nền vân giấy & 15 gradient không giới hạn khuôn mẫu.',
    },
    {
      icon: Music,
      title: 'Phong bì 3D & Đĩa than nhạc nền',
      desc: 'Hiệu ứng chạm mở dấu sáp hoàng gia kết hợp nhạc cưới du dương và cánh hoa rơi mượt mà.',
    },
    {
      icon: MapPin,
      title: 'Bản đồ chỉ đường GPS',
      desc: 'Tích hợp chỉ đường Google Maps tới tận sảnh tiệc Nhà Trai & Nhà Gái kèm nút gọi nhanh.',
    },
    {
      icon: Calendar,
      title: 'Lịch cưới & Đồng hồ đếm ngược',
      desc: 'Khoanh trái tim ngày trọng đại, hiển thị lịch Âm - Dương và đếm ngược từng giây tới giờ hôn lễ.',
    },
    {
      icon: Users,
      title: 'Xác nhận tham dự (RSVP)',
      desc: 'Khách mời phản hồi tham dự và số người đi cùng giúp gia đình chuẩn bị bàn tiệc chu đáo.',
    },
    {
      icon: MessageSquareHeart,
      title: 'Sổ lưu bút lời chúc trực tiếp',
      desc: 'Lưu giữ trọn vẹn mọi lời chúc tốt đẹp từ bạn bè, người thân hiển thị ngay trên thiệp.',
    },
    {
      icon: Gift,
      title: 'Hộp mừng cưới VietQR 2 họ',
      desc: 'Tạo mã QR ngân hàng riêng cho Chú rể & Cô dâu, khách quét chuyển khoản trực tiếp an toàn.',
    },
    {
      icon: ShieldCheck,
      title: 'Cá nhân hóa tên khách mời',
      desc: 'Tạo link mời gắn sẵn tên riêng từng vị khách trang trọng khi chia sẻ qua Zalo, Messenger.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#faf8f5] dark:bg-stone-950 text-stone-900 dark:text-stone-100 font-sans">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* Sticky Top Header */}
      <header className="border-b border-stone-200/80 dark:border-stone-800 bg-white/90 dark:bg-stone-900/90 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              className="font-serif text-xl sm:text-2xl font-bold text-rose-600 flex items-center gap-2 shrink-0"
            >
              <div className="w-8 h-8 rounded-xl bg-rose-600 flex items-center justify-center shadow-xs">
                <Heart className="w-4 h-4 text-white fill-white" />
              </div>
              <span>LoveStory</span>
            </Link>

            <nav
              aria-label="Breadcrumb"
              className="hidden md:flex items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400 truncate"
            >
              <Link href="/" className="hover:text-stone-900 dark:hover:text-white">
                Trang chủ
              </Link>
              <ChevronRight className="w-3.5 h-3.5 shrink-0 text-stone-400" />
              <Link href="/templates" className="hover:text-stone-900 dark:hover:text-white">
                Kho mẫu thiệp
              </Link>
              <ChevronRight className="w-3.5 h-3.5 shrink-0 text-stone-400" />
              <span className="text-stone-900 dark:text-stone-200 font-semibold truncate">
                {cleanTitle}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/templates"
              className="hidden sm:inline-flex px-3.5 py-2 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-xs font-semibold text-stone-700 dark:text-stone-200 transition-colors"
            >
              Tất cả mẫu
            </Link>
            <Link
              href={studioHref}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white text-xs font-bold shadow-md shadow-rose-600/20 flex items-center gap-1.5"
            >
              <span>Dùng mẫu này</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <article className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-14">
        {/* Mobile Breadcrumb */}
        <nav
          aria-label="Breadcrumb di động"
          className="flex md:hidden items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400 overflow-x-auto whitespace-nowrap"
        >
          <Link href="/" className="hover:text-rose-600">
            Trang chủ
          </Link>
          <ChevronRight className="w-3 h-3 shrink-0" />
          <Link href="/templates" className="hover:text-rose-600">
            Kho mẫu thiệp
          </Link>
          <ChevronRight className="w-3 h-3 shrink-0" />
          <span className="font-semibold text-stone-800 dark:text-stone-200 truncate">
            {cleanTitle}
          </span>
        </nav>

        {/* =================================================================
            1. HERO SECTION: INTERACTIVE PHONE PREVIEW + PRIMARY CTA & QR
        ================================================================= */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Live Auto-Scrolling Phone Simulator */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <TemplateSeoPreviewPhone
              slugOrId={slugOrId}
              templateName={template.name}
              longThumbnail={template.longThumbnail}
            />
            <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-3 text-center">
              Rê chuột hoặc chạm vào màn hình điện thoại để tạm dừng tự cuộn và tương tác trực tiếp.
            </p>
          </div>

          {/* Right Column: SEO H1, Highlights, QR & Conversion CTAs */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              {template.tier === 'PREMIUM' ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300/70 dark:border-amber-800 text-xs font-bold">
                  <Crown className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>Mẫu VIP Cao Cấp • Mua lẻ 30.000đ hoặc Gói Trọn Vẹn 899.000đ</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300/70 dark:border-emerald-800 text-xs font-bold">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Miễn phí trải nghiệm 30 ngày (300 lượt xem)</span>
                </span>
              )}

              <span className="px-3 py-1 rounded-full bg-stone-200/70 dark:bg-stone-800 text-stone-700 dark:text-stone-300 text-xs font-medium">
                {catLabel}
              </span>

              {template.styleLabel && (
                <span className="px-3 py-1 rounded-full bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900 text-xs font-semibold">
                  {template.styleLabel}
                </span>
              )}
            </div>

            <div className="space-y-3">
              <h1 className="text-2xl sm:text-4xl font-serif font-bold text-stone-900 dark:text-white leading-tight">
                Mẫu {catLabel} {cleanTitle}
              </h1>
              <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 leading-relaxed">
                {template.description}
              </p>
            </div>

            {/* Real Database Stats (100% Zero-Mock) */}
            <div className="flex flex-wrap items-center gap-6 py-3.5 px-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-xs text-stone-600 dark:text-stone-300">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-rose-500" />
                <span>
                  Đã tạo:{' '}
                  <strong className="text-stone-900 dark:text-white">
                    {(template.usageCount ?? 0).toLocaleString('vi-VN')}
                  </strong>{' '}
                  thiệp thực tế
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-stone-400" />
                <span>
                  Tổng lượt khách xem:{' '}
                  <strong className="text-stone-900 dark:text-white">
                    {template.views.toLocaleString('vi-VN')}
                  </strong>
                </span>
              </div>
              {template.code && (
                <div className="text-stone-400 font-mono">
                  Mã mẫu: <strong className="text-stone-700 dark:text-stone-200">{template.code}</strong>
                </div>
              )}
            </div>

            {/* Primary CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href={studioHref}
                className="flex-1 py-3.5 px-6 rounded-2xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white font-bold text-sm shadow-lg shadow-rose-600/25 flex items-center justify-center gap-2 transition-transform active:scale-98"
              >
                <Palette className="w-4 h-4" />
                <span>Tạo Thiệp Với Mẫu Này Ngay</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <a
                href={demoPath}
                target="_blank"
                rel="noopener noreferrer"
                className="py-3.5 px-6 rounded-2xl bg-white dark:bg-stone-900 hover:bg-stone-100 dark:hover:bg-stone-800 border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-100 font-bold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <ExternalLink className="w-4 h-4 text-rose-600" />
                <span>Xem Bản Demo Toàn Màn Hình</span>
              </a>
            </div>

            {/* QR Code Scan Box */}
            <TemplateSeoQrBox demoPath={demoPath} />

            {/* Quick Highlights */}
            <div className="p-5 rounded-2xl bg-rose-50/70 dark:bg-rose-950/25 border border-rose-200/70 dark:border-rose-900/60 space-y-2.5">
              <h2 className="text-sm font-bold text-stone-900 dark:text-white">
                Điểm nổi bật của mẫu {cleanTitle}
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-stone-700 dark:text-stone-300">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Thay nhanh tên Cô dâu Chú rể, thông tin hai họ &amp; ảnh cưới chỉ trong 5 phút</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Đổi tự do 42 màu trơn, 15 gradient &amp; 60 hình nền vân giấy mỹ thuật cao cấp</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Hiển thị mượt chuẩn khung dọc điện thoại khi chia sẻ qua Zalo, Messenger</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Đổi sang mẫu thiệp khác bất kỳ lúc nào mà vẫn giữ nguyên thông tin đã nhập</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* =================================================================
            2. SEO EDITORIAL OVERVIEW & SUITABILITY
        ================================================================= */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-3">
            <h2 className="text-xl font-serif font-bold text-stone-900 dark:text-white">
              Giới thiệu thiết kế {cleanTitle}
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
              Mẫu thiệp <strong>{cleanTitle}</strong> được đội ngũ thiết kế LoveStory chăm chút theo ngôn ngữ kể chuyện thị giác dọc (Scrollytelling) tối ưu riêng cho màn hình điện thoại di động. Từng khoảng trắng, tỷ lệ khung ảnh cưới, cỡ chữ thư pháp cho tới nhịp chuyển động khi khách mời vuốt trang đều được cân chỉnh hài hòa, tôn vinh trọn vẹn dấu ấn tình yêu của hai bạn.
            </p>
            <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
              Không bị bó buộc trong các biểu mẫu cứng nhắc, khi mở mẫu này trong <strong>LoveStory Studio</strong>, bạn toàn quyền di chuyển, phóng to thu nhỏ, tách phông ảnh bằng AI và phối lại chất liệu giấy nền theo đúng tông màu chủ đạo của sảnh tiệc.
            </p>
          </div>

          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-3">
            <h2 className="text-xl font-serif font-bold text-stone-900 dark:text-white">
              Mẫu thiệp này phù hợp cho ai?
            </h2>
            <ul className="space-y-3 text-xs sm:text-sm text-stone-600 dark:text-stone-300">
              {suitabilityPoints.map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3 h-3" />
                  </span>
                  <span className="leading-relaxed">{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* =================================================================
            3. 8 INTEGRATED SMART FEATURES
        ================================================================= */}
        <section className="space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 dark:text-white">
              Tính Năng Thông Minh Tích Hợp Sẵn
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400">
              Mọi tiện ích tương tác hiện đại nhất cho khách mời đều sẵn sàng hoạt động ngay khi bạn xuất bản thiệp.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {integratedFeatures.map((item) => {
              const IconComp = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-2.5"
                >
                  <div className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                    <IconComp className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold text-sm text-stone-900 dark:text-white">{item.title}</h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* =================================================================
            4. TRANSPARENT PRICING & STORAGE LIFECYCLE (RULE #3)
        ================================================================= */}
        <section className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-6">
          <div className="space-y-1.5">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900 dark:text-white">
              Chính Sách Bảng Giá &amp; Lưu Trữ Minh Bạch Tại LoveStory
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400">
              Chi phí rõ ràng, không phí ẩn — linh hoạt theo đúng nhu cầu sử dụng của hai bạn.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700 space-y-1.5">
              <span className="font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider text-[10px]">
                Gói Miễn Phí
              </span>
              <div className="text-xl font-bold text-stone-900 dark:text-white">0 đ</div>
              <p className="text-stone-600 dark:text-stone-300 leading-relaxed">
                Tối đa 300 lượt xem, mở công khai 30 ngày (+30 ngày lưu Backup an toàn trước khi lưu kho).
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700 space-y-1.5">
              <span className="font-bold text-purple-700 dark:text-purple-400 uppercase tracking-wider text-[10px]">
                Mua Lẻ Mẫu VIP
              </span>
              <div className="text-xl font-bold text-stone-900 dark:text-white">30.000 đ</div>
              <p className="text-stone-600 dark:text-stone-300 leading-relaxed">
                Mở quyền sử dụng trọn đời 1 mẫu thiết kế VIP cụ thể cho tài khoản của bạn.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 space-y-1.5">
              <span className="font-bold text-rose-700 dark:text-rose-400 uppercase tracking-wider text-[10px]">
                Gói Thiệp Xinh
              </span>
              <div className="text-xl font-bold text-stone-900 dark:text-white">399.000 đ</div>
              <p className="text-stone-600 dark:text-stone-300 leading-relaxed">
                Hoạt động suốt 12 tháng, <strong>không giới hạn</strong> lượt xem, gỡ dòng quảng bá, RSVP cơ bản &amp; 12 ảnh.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-300/70 dark:border-amber-800 space-y-1.5">
              <span className="font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider text-[10px]">
                Gói Trọn Vẹn
              </span>
              <div className="text-xl font-bold text-stone-900 dark:text-white">899.000 đ</div>
              <p className="text-stone-600 dark:text-stone-300 leading-relaxed">
                Không giới hạn lượt xem &amp; ảnh, mở khóa <strong>toàn bộ kho mẫu VIP</strong>, sổ khách + Excel, QR mừng cưới, tên miền phụ.
              </p>
            </div>
          </div>
        </section>

        {/* =================================================================
            5. SERVER-RENDERED SEO FAQ
        ================================================================= */}
        <section className="max-w-3xl mx-auto space-y-5">
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-center text-stone-900 dark:text-white">
            Câu Hỏi Thường Gặp Về Mẫu {cleanTitle}
          </h2>

          <div className="space-y-3">
            {faqs.map((faq, idx) => (
              <details
                key={faq.question}
                open={idx === 0}
                className="group rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-5"
              >
                <summary className="font-semibold text-sm text-stone-900 dark:text-stone-100 cursor-pointer list-none flex items-center justify-between gap-4">
                  <span>{faq.question}</span>
                  <span className="text-rose-600 font-bold text-base group-open:rotate-45 transition-transform">
                    +
                  </span>
                </summary>
                <p className="mt-3 pt-3 border-t border-stone-100 dark:border-stone-800 text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* =================================================================
            6. RELATED TEMPLATES
        ================================================================= */}
        <section className="space-y-6 pt-4 border-t border-stone-200 dark:border-stone-800">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900 dark:text-white">
              Mẫu Thiệp Liên Quan
            </h2>
            <Link
              href="/templates"
              className="text-xs font-bold text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1"
            >
              <span>Xem toàn bộ kho mẫu</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {relatedTemplates.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-center text-xs text-stone-500">
              Chưa có mẫu thiệp liên quan khác trong cơ sở dữ liệu.
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {relatedTemplates.map((rel) => {
                const relSlug = rel.slug || rel.id;
                const relTitle = getCleanDisplayTitle(rel);
                return (
                  <Link
                    key={rel.id}
                    href={`/mau-thiep/${encodeURIComponent(relSlug)}`}
                    className="group rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 overflow-hidden shadow-xs hover:shadow-lg hover:border-rose-400 transition-all flex flex-col"
                  >
                    <div className="relative aspect-[9/16] w-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={rel.longThumbnail}
                        alt={rel.name}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover object-top transition-[object-position] duration-[10000ms] ease-in-out group-hover:object-bottom"
                      />
                      <span
                        className={`absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold shadow-xs ${
                          rel.tier === 'PREMIUM'
                            ? 'bg-[#7a1b2e] text-rose-100'
                            : 'bg-emerald-600 text-white'
                        }`}
                      >
                        {rel.tier === 'PREMIUM' ? 'VIP' : 'Miễn phí'}
                      </span>
                    </div>
                    <div className="p-3.5 space-y-1">
                      <h3 className="font-serif font-bold text-sm text-stone-900 dark:text-stone-100 truncate group-hover:text-rose-600 transition-colors">
                        {relTitle}
                      </h3>
                      <p className="text-[11px] text-stone-500 dark:text-stone-400 line-clamp-2">
                        {rel.description}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </article>
    </div>
  );
}
