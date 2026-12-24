'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Eye,
  Heart,
  ArrowRight,
  Search,
  Crown,
  Filter,
  ChevronRight,
  ChevronDown,
  RotateCcw,
  Gift,
  FileText,
} from 'lucide-react';
import { CATALOG_TEMPLATES, CatalogTemplate } from '@/data/templatesCatalog';
import TemplatePreviewModal from '@/components/templates/TemplatePreviewModal';
import StudioPresetLiveView, {
  CachedStudioPreset,
  fetchStudioPresetCached,
  getCachedStudioPresetSync,
} from '@/components/editor/studio/StudioPresetLiveView';
import UserDropdown from '@/components/auth/UserDropdown';
import { useAuth } from '@/context/AuthContext';
import { STUDIO_FONTS, loadCustomFontFile } from '@/lib/studioFonts';

type CategoryFilter = 'all' | 'wedding' | 'birthday' | 'graduation' | 'event' | 'anniversary';
type StyleFilter = 'all' | 'envelope' | 'traditional' | 'minimalist' | 'korean_pastel' | 'editorial';
type TierFilter = 'all' | 'FREE' | 'BASIC' | 'PREMIUM';
type PublishFilter = 'all' | 'published' | 'draft';
type SortOption = 'recommended' | 'views' | 'likes' | 'newest';

const CATEGORY_TABS: { id: CategoryFilter; label: string; count?: number }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'wedding', label: 'Thiệp cưới' },
  { id: 'birthday', label: 'Thiệp sinh nhật' },
  { id: 'graduation', label: 'Thiệp tốt nghiệp' },
  { id: 'event', label: 'Sự kiện & Khai trương' },
  { id: 'anniversary', label: 'Kỷ niệm & Tình yêu' },
];

const STYLE_OPTIONS: { id: StyleFilter; label: string; icon: string }[] = [
  { id: 'all', label: 'Tất cả phong cách', icon: '✨' },
  { id: 'envelope', label: 'Phong bì mở nắp', icon: '💌' },
  { id: 'traditional', label: 'Cổ điển & Truyền thống', icon: '🏛️' },
  { id: 'minimalist', label: 'Tối giản hiện đại', icon: '🖤' },
  { id: 'korean_pastel', label: 'Hàn Quốc & Pastel', icon: '🌸' },
  { id: 'editorial', label: 'Tạp chí & Thời trang', icon: '📖' },
];

const TIER_OPTIONS: { id: TierFilter; label: string }[] = [
  { id: 'all', label: 'Tất cả gói' },
  { id: 'FREE', label: '🎁 Miễn phí' },
  { id: 'BASIC', label: '⚡ Gói Basic' },
  { id: 'PREMIUM', label: '👑 Mẫu VIP' },
];

const SORT_OPTIONS: { id: SortOption; label: string }[] = [
  { id: 'recommended', label: 'Đề xuất nổi bật' },
  { id: 'views', label: 'Xem nhiều nhất' },
  { id: 'likes', label: 'Được chọn nhiều' },
  { id: 'newest', label: 'Mới cập nhật' },
];

const CATALOG_FAQS = [
  {
    question: 'LoveStory có những gói sử dụng thiệp cưới online nào?',
    answer:
      'LoveStory cung cấp Gói Miễn Phí (0đ — tối đa 300 lượt xem, lưu trữ công khai 30 ngày kèm 30 ngày Backup an toàn), Gói Thiệp Xinh (399.000đ — 12 tháng không giới hạn lượt xem, RSVP cơ bản, 12 ảnh), Gói Trọn Vẹn (899.000đ — 12 tháng không giới hạn lượt xem & ảnh, mở khóa toàn bộ kho mẫu VIP, sổ khách + Excel, QR mừng cưới, tên miền phụ), Gói Trọn Gói (1.990.000đ — kèm thiết kế riêng, in 100–200 thiệp giấy, sơ đồ chỗ ngồi, QR check-in), hoặc Mua lẻ từng mẫu VIP trọn đời chỉ 30.000đ.',
  },
  {
    question: 'Tôi có thể tự đổi màu nền, vân giấy, nhạc và ảnh cưới trên mẫu không?',
    answer:
      'Có. Khác với các nền tảng form cố định, LoveStory Studio cho phép kéo-thả tự do, đổi 42 màu nền trơn, 15 dải màu gradient, 60 hình nền vân giấy/vải nhung cao cấp, thay nhạc nền, phông chữ nghệ thuật và xóa phông ảnh bằng AI ngay trên trình duyệt.',
  },
  {
    question: 'Làm sao để xem thử cảm giác mở thiệp thật trên điện thoại?',
    answer:
      'Bạn chỉ cần chạm hoặc bấm vào bất kỳ mẫu thiệp nào trên kho mẫu để mở hộp Xem Nhanh, sau đó dùng camera điện thoại quét mã QR hiển thị sẵn hoặc bấm Xem Demo thực tế để trải nghiệm hiệu ứng mở phong bì và nhạc nền.',
  },
  {
    question: 'Khách mời nhận link thiệp có cần tải ứng dụng không?',
    answer:
      'Hoàn toàn không. Khách mời mở trực tiếp thiệp qua liên kết trên Zalo, Messenger, SMS hoặc trình duyệt điện thoại, có thể gửi lời chúc lưu bút, xác nhận tham dự (RSVP), xem bản đồ chỉ đường và quét mã VietQR mừng cưới ngay lập tức.',
  },
];

export default function TemplatesCatalogPage() {
  const [fontsReady, setFontsReady] = useState(false);

  useEffect(() => {
    let settled = false;
    const done = () => {
      if (!settled) {
        settled = true;
        setFontsReady(true);
      }
    };
    const fallbackTimer = setTimeout(done, 2500);
    Promise.all([
      ...STUDIO_FONTS.filter((f) => f.fileUrl).map((f) =>
        loadCustomFontFile(f.name, f.fileUrl!).catch(() => false)
      ),
      typeof document !== 'undefined' && 'fonts' in document ? document.fonts.ready : Promise.resolve(),
    ]).finally(() => {
      clearTimeout(fallbackTimer);
      done();
    });
    return () => clearTimeout(fallbackTimer);
  }, []);
  const { user, openUpgradeModal } = useAuth();
  const isAdmin = user?.role === 'ADMIN' || (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin'));

  const [allTemplates, setAllTemplates] = useState<CatalogTemplate[]>(CATALOG_TEMPLATES);
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');
  const [activeStyle, setActiveStyle] = useState<StyleFilter>('all');
  const [activeTier, setActiveTier] = useState<TierFilter>('all');
  const [activePublish, setActivePublish] = useState<PublishFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('recommended');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<CatalogTemplate | null>(null);
  const [likedMap, setLikedMap] = useState<Record<string, boolean>>({});
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Fetch dynamic templates (including admin newly published templates)
  useEffect(() => {
    let cancelled = false;
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const cat = params.get('category');
      if (cat && (['wedding', 'birthday', 'graduation', 'event', 'anniversary'] as string[]).includes(cat)) {
        queueMicrotask(() => {
          if (!cancelled) setActiveCategory(cat as CategoryFilter);
        });
      }
    }

    fetch(`/api/templates?t=${Date.now()}`, { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled && data?.templates && Array.isArray(data.templates) && data.templates.length > 0) {
          setAllTemplates(data.templates);
        }
      })
      .catch((err) => console.error('Failed to load templates from API:', err));

    return () => {
      cancelled = true;
    };
  }, []);

  // Load liked items from localStorage
  useEffect(() => {
    let cancelled = false;
    try {
      const stored = localStorage.getItem('lovestory_liked_templates');
      if (stored) {
        const parsed = JSON.parse(stored);
        queueMicrotask(() => {
          if (!cancelled) setLikedMap(parsed);
        });
      }
    } catch {
      // ignore
    }
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleLike = (templateId: string) => {
    setLikedMap((prev) => {
      const updated = { ...prev, [templateId]: !prev[templateId] };
      try {
        localStorage.setItem('lovestory_liked_templates', JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  // Filter & Sort
  const filteredTemplates = useMemo(() => {
    let result = [...allTemplates];

    // Filter Published Status
    if (!isAdmin) {
      result = result.filter((item) => item.isPublished !== false);
    } else if (activePublish === 'published') {
      result = result.filter((item) => item.isPublished !== false);
    } else if (activePublish === 'draft') {
      result = result.filter((item) => item.isPublished === false);
    }

    // Filter Category
    if (activeCategory !== 'all') {
      result = result.filter((item) => item.category === activeCategory);
    }

    // Filter Style
    if (activeStyle !== 'all') {
      result = result.filter((item) => item.style === activeStyle);
    }

    // Filter Tier
    if (activeTier !== 'all') {
      result = result.filter((item) => item.tier === activeTier);
    }

    // Filter Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.badge.toLowerCase().includes(q) ||
          (item.code && item.code.toLowerCase().includes(q)) ||
          (item.subtitle && item.subtitle.toLowerCase().includes(q))
      );
    }

    // Sort
    switch (sortBy) {
      case 'views':
        result.sort((a, b) => b.views - a.views);
        break;
      case 'likes':
        result.sort((a, b) => {
          const aLikes = a.likes + (likedMap[a.id] ? 1 : 0);
          const bLikes = b.likes + (likedMap[b.id] ? 1 : 0);
          return bLikes - aLikes;
        });
        break;
      case 'newest':
        result.reverse();
        break;
      case 'recommended':
      default:
        // Keep catalog order
        break;
    }

    return result;
  }, [allTemplates, activeCategory, activeStyle, activeTier, activePublish, sortBy, searchQuery, likedMap, isAdmin]);

  const resetFilters = () => {
    setActiveCategory('all');
    setActiveStyle('all');
    setActiveTier('all');
    setActivePublish('all');
    setSortBy('recommended');
    setSearchQuery('');
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: 'https://lovestory.vn' },
      { '@type': 'ListItem', position: 2, name: 'Kho Mẫu Thiệp Online', item: 'https://lovestory.vn/templates' },
    ],
  };

  const itemListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    numberOfItems: filteredTemplates.length,
    itemListElement: filteredTemplates.map((t, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'CreativeWork',
        name: t.name,
        description: t.description,
        url: `/mau-thiep/${encodeURIComponent(t.slug || t.id)}`,
        image: t.longThumbnail,
        creator: { '@type': 'Organization', name: 'LoveStory' },
        offers: {
          '@type': 'Offer',
          price: t.tier === 'PREMIUM' ? String(t.price || 30000) : '0',
          priceCurrency: 'VND',
          availability: 'https://schema.org/InStock',
        },
      },
    })),
  };

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: CATALOG_FAQS.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };

  return (
    <div className="min-h-screen bg-[#faf8f5] dark:bg-stone-950 text-stone-900 dark:text-stone-100 font-sans overflow-x-hidden w-full max-w-full">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      {/* Header */}
      <header className="border-b border-stone-200/80 dark:border-stone-800 bg-white/90 dark:bg-stone-900/90 backdrop-blur-md sticky top-0 z-30 transition-colors overflow-hidden">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-6 shrink-0">
            <Link href="/" className="font-serif text-lg sm:text-2xl font-bold text-rose-600 flex items-center gap-1.5 sm:gap-2">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-rose-600 flex items-center justify-center shadow-sm shrink-0">
                <Heart className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white fill-white" />
              </div>
              <span className="shrink-0">LoveStory</span>
              <span className="hidden sm:inline-flex text-[11px] font-sans px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 font-semibold border border-rose-200 dark:border-rose-900">
                Templates
              </span>
            </Link>

            {/* Breadcrumb Navigation */}
            <nav className="hidden md:flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
              <Link href="/" className="hover:text-stone-900 dark:hover:text-white transition-colors">
                Trang chủ
              </Link>
              <ChevronRight className="w-3 h-3 text-stone-400" />
              <span className="text-stone-800 dark:text-stone-200 font-medium">Kho Mẫu Thiệp Online</span>
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {user && (
              <Link
                href="/dashboard"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 text-xs font-semibold transition-colors"
              >
                <span>Bảng Điều Khiển</span>
              </Link>
            )}
            <UserDropdown variant="compact" />
            <Link
              href="/editor/studio"
              className="px-3 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white text-xs font-semibold shadow-md shadow-rose-600/20 transition-all active:scale-95 flex items-center gap-1 sm:gap-1.5 whitespace-nowrap"
            >
              <span className="sm:hidden">Tạo Thiệp</span>
              <span className="hidden sm:inline">Vào Studio Tạo Thiệp</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100/80 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-bold tracking-wide">
            <Sparkles className="w-3.5 h-3.5" />
            <span>KHO MẪU THIỆP MỜI ONLINE HIỆN ĐẠI</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-serif font-bold text-stone-900 dark:text-white tracking-tight">
            Mẫu Thiệp Điện Ảnh Đẹp Nhất
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 max-w-xl mx-auto leading-relaxed">
            Thiệp cưới, sinh nhật, thôi nôi và sự kiện chuẩn scrollytelling. Di chuột lên ảnh để xem tự động cuộn mẫu, nhấn vào để trải nghiệm mô phỏng trên điện thoại.
          </p>
        </div>

        {/* Filter Section */}
        <div className="space-y-4">
          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-stone-200/70 dark:border-stone-800">
            {CATEGORY_TABS.map((tab) => {
              const isActive = activeCategory === tab.id;
              const count =
                tab.id === 'all'
                  ? allTemplates.length
                  : allTemplates.filter((t) => t.category === tab.id).length;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveCategory(tab.id)}
                  className={`flex-shrink-0 px-4 py-2 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-stone-900 text-white dark:bg-rose-600 dark:text-white shadow-md'
                      : 'bg-white dark:bg-stone-900 text-stone-600 dark:text-stone-300 border border-stone-200 dark:border-stone-800 hover:border-stone-400 hover:text-stone-900 dark:hover:text-white'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-stone-100 dark:bg-stone-800 text-stone-500 dark:text-stone-400'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Style Pills (Available for 'all' and 'wedding') */}
          {(activeCategory === 'all' || activeCategory === 'wedding') && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none pt-1">
              <span className="text-[11px] font-bold text-stone-400 dark:text-stone-500 uppercase tracking-wider pl-1 pr-1.5 shrink-0">
                Phong cách:
              </span>
              {STYLE_OPTIONS.map((style) => {
                const isStyleActive = activeStyle === style.id;
                return (
                  <button
                    key={style.id}
                    onClick={() => setActiveStyle(style.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5 shrink-0 ${
                      isStyleActive
                        ? 'bg-rose-500/15 border border-rose-500/40 text-rose-600 dark:text-rose-400 font-bold shadow-2xs'
                        : 'bg-white/80 dark:bg-stone-900/80 border border-stone-200/80 dark:border-stone-800 text-stone-600 dark:text-stone-400 hover:border-stone-400 dark:hover:border-stone-600'
                    }`}
                  >
                    <span>{style.icon}</span>
                    <span>{style.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Secondary Controls Bar: Search, Tier, Sort */}
          <div className="bg-white dark:bg-stone-900 p-3 sm:p-4 rounded-2xl border border-stone-200 dark:border-stone-800 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm kiếm mẫu thiệp (hoa hồng, tối giản, hoàng gia...)"
                className="w-full pl-9 pr-8 py-2 rounded-xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 transition-all text-stone-900 dark:text-white placeholder:text-stone-400"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 text-xs p-1"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Tier & Sort Selectors */}
            <div className="flex flex-wrap items-center gap-2.5 max-w-full">
              {/* Tier Filter */}
              <div className="flex items-center gap-1 bg-stone-50 dark:bg-stone-800/80 p-1 rounded-xl border border-stone-200 dark:border-stone-700 text-xs overflow-x-auto no-scrollbar max-w-full">
                {TIER_OPTIONS.map((tier) => (
                  <button
                    key={tier.id}
                    onClick={() => setActiveTier(tier.id)}
                    className={`px-2.5 py-1.5 rounded-lg font-medium transition-all whitespace-nowrap shrink-0 ${
                      activeTier === tier.id
                        ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-white font-bold shadow-xs'
                        : 'text-stone-500 hover:text-stone-900 dark:hover:text-white'
                    }`}
                  >
                    {tier.label}
                  </button>
                ))}
              </div>

              {/* Admin Publish Filter Toggle */}
              {isAdmin && (
                <div className="flex items-center gap-1 bg-amber-50 dark:bg-amber-950/40 p-1 rounded-xl border border-amber-300 dark:border-amber-800 text-xs">
                  <button
                    onClick={() => setActivePublish('all')}
                    className={`px-2 py-1 rounded-lg font-medium transition-all ${
                      activePublish === 'all'
                        ? 'bg-amber-600 text-white font-bold shadow-xs'
                        : 'text-amber-800 dark:text-amber-300 hover:text-amber-950'
                    }`}
                  >
                    Tất cả
                  </button>
                  <button
                    onClick={() => setActivePublish('published')}
                    className={`px-2 py-1 rounded-lg font-medium transition-all ${
                      activePublish === 'published'
                        ? 'bg-emerald-600 text-white font-bold shadow-xs'
                        : 'text-amber-800 dark:text-amber-300 hover:text-amber-950'
                    }`}
                  >
                    Đã phát hành
                  </button>
                  <button
                    onClick={() => setActivePublish('draft')}
                    className={`px-2 py-1 rounded-lg font-medium transition-all ${
                      activePublish === 'draft'
                        ? 'bg-rose-600 text-white font-bold shadow-xs'
                        : 'text-amber-800 dark:text-amber-300 hover:text-amber-950'
                    }`}
                  >
                    Bản nháp
                  </button>
                </div>
              )}

              {/* Sort Selector */}
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs font-semibold text-stone-800 dark:text-stone-200 focus:outline-none focus:ring-2 focus:ring-rose-500 cursor-pointer"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Reset if filters active */}
              {(activeCategory !== 'all' || activeStyle !== 'all' || activeTier !== 'all' || searchQuery || sortBy !== 'recommended') && (
                <button
                  onClick={resetFilters}
                  title="Đặt lại bộ lọc"
                  className="p-2 rounded-xl text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Results Counter */}
        <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400 px-1">
          <span>
            Tìm thấy <strong className="text-stone-900 dark:text-white font-bold">{filteredTemplates.length}</strong> mẫu thiệp
          </span>
          <span className="hidden sm:inline-block">
            Mẹo: Rê chuột lên mẫu để xem tự động cuộn toàn bộ thiệp
          </span>
        </div>

        {/* Templates Grid - 6 Columns Responsive */}
        {filteredTemplates.length === 0 ? (
          <div className="py-20 text-center bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-8 space-y-4">
            <div className="w-16 h-16 rounded-full bg-stone-100 dark:bg-stone-800 flex items-center justify-center mx-auto text-stone-400">
              <Filter className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-serif font-bold text-stone-800 dark:text-stone-200">
              Không tìm thấy mẫu thiệp phù hợp
            </h3>
            <p className="text-xs text-stone-500 max-w-sm mx-auto">
              Không có mẫu nào khớp với bộ lọc hoặc từ khóa bạn vừa nhập. Hãy thử tìm từ khóa khác hoặc xóa bộ lọc.
            </p>
            <button
              onClick={resetFilters}
              className="px-4 py-2 rounded-xl bg-stone-900 dark:bg-white text-white dark:text-stone-900 text-xs font-semibold hover:opacity-90 transition-opacity"
            >
              Đặt lại toàn bộ lọc
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 sm:gap-7 md:gap-8">
            {filteredTemplates.map((tmpl, idx) => (
              <CatalogPhoneCard
                key={tmpl.id}
                tmpl={tmpl}
                idx={idx}
                isLiked={!!likedMap[tmpl.id]}
                onToggleLike={() => toggleLike(tmpl.id)}
                onOpenPreview={() => setSelectedTemplate(tmpl)}
              />
            ))}
          </div>
        )}

        {/* Bottom Banner Promo */}
        <section className="mt-16 rounded-3xl bg-gradient-to-br from-rose-900 via-stone-900 to-black text-white p-6 sm:p-12 relative overflow-hidden shadow-2xl border border-rose-800/40">
          <div className="relative z-10 max-w-2xl space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-bold uppercase tracking-wider">
              <Gift className="w-3.5 h-3.5" /> Tạo thiệp cưới online miễn phí
            </span>
            <h2 className="text-2xl sm:text-4xl font-serif font-bold leading-tight">
              Sở Hữu Trang Thiệp Cưới Điện Ảnh Riêng Cho Ngày Trọng Đại
            </h2>
            <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
              Tạo thiệp chỉ mất 3 phút. Khách mời có thể gửi lời chúc, xác nhận tham dự (RSVP) và quét mã VietQR mừng cưới ngay trên chiếc điện thoại của mình.
            </p>

            <div className="pt-4 flex flex-wrap items-center gap-3">
              <Link
                href="/editor"
                className="px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs sm:text-sm shadow-xl transition-transform active:scale-95 flex items-center gap-2"
              >
                <span>Bắt đầu tạo thiệp ngay</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() => openUpgradeModal({ defaultType: 'PLAN_COMPLETE_899K' })}
                className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs sm:text-sm transition-colors flex items-center gap-2"
              >
                <Crown className="w-4 h-4 text-amber-400" />
                <span>Nâng cấp gói từ 399k</span>
              </button>
            </div>
          </div>
        </section>

        {/* SEO FAQ Section */}
        <section className="max-w-3xl mx-auto pt-8 pb-4 space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 dark:text-white">
              Câu Hỏi Thường Gặp
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400">
              Giải đáp chi tiết về tính năng thiết kế, cách xem thử trên điện thoại và chính sách lưu trữ minh bạch tại LoveStory.
            </p>
          </div>

          <div className="space-y-3">
            {CATALOG_FAQS.map((faq, i) => {
              const isOpen = openFaqIdx === i;
              return (
                <div
                  key={faq.question}
                  className="rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 overflow-hidden transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left font-semibold text-xs sm:text-sm text-stone-900 dark:text-stone-100 hover:text-rose-600 transition-colors cursor-pointer"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 text-stone-400 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-rose-600' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed border-t border-stone-100 dark:border-stone-800/80 pt-3">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Interactive Mobile Simulator Modal */}
      <TemplatePreviewModal
        template={selectedTemplate}
        onClose={() => setSelectedTemplate(null)}
        isLiked={selectedTemplate ? !!likedMap[selectedTemplate.id] : false}
        onToggleLike={() => selectedTemplate && toggleLike(selectedTemplate.id)}
      />
    </div>
  );
}

function CatalogPhoneCard({
  tmpl,
  idx,
  isLiked,
  onToggleLike,
  onOpenPreview,
}: {
  tmpl: CatalogTemplate;
  idx: number;
  isLiked: boolean;
  onToggleLike: () => void;
  onOpenPreview: () => void;
}) {
  const viewportRef = React.useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [fontsReady, setFontsReady] = useState(false);

  useEffect(() => {
    let settled = false;
    const done = () => {
      if (!settled) {
        settled = true;
        setFontsReady(true);
      }
    };
    const timer = setTimeout(done, 2500);
    if (typeof document !== 'undefined' && 'fonts' in document) {
      document.fonts.ready.then(() => {
        clearTimeout(timer);
        done();
      });
    } else {
      clearTimeout(timer);
      done();
    }
    return () => clearTimeout(timer);
  }, []);
  const [hasLongThumb, setHasLongThumb] = useState(false);
  const [thumbFailed, setThumbFailed] = useState(false);
  const [isTouchPanning, setIsTouchPanning] = useState(false);
  const touchResetTimerRef = React.useRef<number | null>(null);
  const [viewportW, setViewportW] = useState(258);
  const [livePreset, setLivePreset] = useState<CachedStudioPreset | null>(() =>
    getCachedStudioPresetSync(tmpl.slug || tmpl.id) ?? null
  );

  const detailHref = `/mau-thiep/${encodeURIComponent(tmpl.slug || tmpl.id)}`;
  const likeCount = tmpl.likes + (isLiked ? 1 : 0);
  const templateCode = tmpl.code || `Mẫu ${String(idx + 1).padStart(2, '0')}`;
  const templateSubtitle = tmpl.subtitle || tmpl.name.replace(/^Mẫu\s*\d+\s*[-—:]\s*/i, '');

  useEffect(() => {
    return () => {
      if (touchResetTimerRef.current) {
        window.clearTimeout(touchResetTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (viewportRef.current) {
      setViewportW(viewportRef.current.clientWidth || 258);
    }
    if ((thumbFailed || !tmpl.longThumbnail) && !livePreset) {
      fetchStudioPresetCached(tmpl.slug || tmpl.id).then((preset) => {
        if (preset) setLivePreset(preset);
      });
    }
  }, [tmpl.slug, tmpl.id, tmpl.longThumbnail, thumbFailed, livePreset]);

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (viewportRef.current) {
      setViewportW(viewportRef.current.clientWidth || 258);
    }
    if (!hasLongThumb && !livePreset) {
      fetchStudioPresetCached(tmpl.slug || tmpl.id).then((preset) => {
        if (preset) setLivePreset(preset);
      });
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (viewportRef.current) {
      viewportRef.current.scrollTop = 0;
    }
  };

  const handleTouchStartPan = () => {
    if (!hasLongThumb) return;
    setIsTouchPanning(true);
    if (touchResetTimerRef.current) {
      window.clearTimeout(touchResetTimerRef.current);
    }
    touchResetTimerRef.current = window.setTimeout(() => {
      setIsTouchPanning(false);
    }, 8200);
  };

  // Fallback rAF vertical auto-scroll ONLY when longThumbnail isn't a tall image (throttled ~33 FPS & pauses on document.hidden)
  useEffect(() => {
    const container = viewportRef.current;
    if (!isHovered || hasLongThumb || !container) return;

    let rafId = 0;
    let lastTs = performance.now();
    let currentPos = container.scrollTop;

    const tick = (now: number) => {
      if (typeof document !== 'undefined' && document.hidden) {
        lastTs = now;
        rafId = requestAnimationFrame(tick);
        return;
      }
      const elapsed = now - lastTs;
      if (elapsed < 30) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      const dt = Math.min(0.06, elapsed / 1000);
      lastTs = now;
      const maxScroll = Math.max(0, container.scrollHeight - container.clientHeight);
      if (maxScroll > 16) {
        const speedPxPerSec = Math.max(115, Math.min(260, maxScroll / 9.5));
        currentPos = Math.min(maxScroll, currentPos + speedPxPerSec * dt);
        container.scrollTop = currentPos;
        if (currentPos < maxScroll) {
          rafId = requestAnimationFrame(tick);
        }
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    const startTimer = window.setTimeout(() => {
      lastTs = performance.now();
      rafId = requestAnimationFrame(tick);
    }, 120);

    return () => {
      window.clearTimeout(startTimer);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isHovered, livePreset, hasLongThumb]);

  const showLiveScroller = isHovered && !hasLongThumb && Boolean(livePreset?.elements?.length);

  return (
    <div
      className="group flex flex-col items-center"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Realistic Smartphone Chassis Frame */}
      <div className="relative w-full max-w-[285px] mx-auto rounded-[2.8rem] p-2.5 sm:p-3 bg-gradient-to-b from-[#24242a] via-[#15151a] to-[#0a0a0d] border-[2px] border-[#363642] shadow-xl group-hover:shadow-2xl group-hover:border-rose-500/40 group-hover:-translate-y-1.5 transition-all duration-300">
        <div className="absolute -left-[3px] top-20 w-[3px] h-7 bg-stone-600 rounded-l-xs" />
        <div className="absolute -left-[3px] top-30 w-[3px] h-7 bg-stone-600 rounded-l-xs" />
        <div className="absolute -right-[3px] top-24 w-[3px] h-10 bg-stone-600 rounded-r-xs" />

        {/* Top Dynamic Island */}
        <div className="w-20 h-3.5 bg-black rounded-full mx-auto mb-2 flex items-center justify-center gap-1.5 shadow-inner">
          <div className="w-1.5 h-1.5 rounded-full bg-stone-800" />
          <div className="w-1 h-1 rounded-full bg-blue-950/80" />
        </div>

        {/* Inner Smartphone Screen (9:16 aspect ratio, crawlable SEO link that opens Quick Preview Modal on click) */}
        <div
          onTouchStart={handleTouchStartPan}
          className="relative aspect-[9/16] w-full rounded-[2.1rem] overflow-hidden bg-stone-100 dark:bg-stone-900 shadow-inner"
        >
          <Link
            href={detailHref}
            onClick={(e) => {
              e.preventDefault();
              onOpenPreview();
            }}
            aria-label={`Xem nhanh mẫu ${tmpl.name}`}
            className="block w-full h-full cursor-pointer"
          >
            {/* Scrollable Card Viewport — Pure CSS object-position pan on longThumbnail (NO will-change: transform) */}
            <div
              ref={viewportRef}
              className="w-full h-full overflow-hidden relative"
            >
              {tmpl.longThumbnail && !thumbFailed ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={tmpl.longThumbnail}
                  alt={tmpl.name}
                  loading={idx < 8 ? 'eager' : 'lazy'}
                  decoding="async"
                  onLoad={(e) => {
                    const img = e.currentTarget;
                    if (img.naturalHeight > img.naturalWidth * 1.35) {
                      setHasLongThumb(true);
                    } else if (!livePreset) {
                      fetchStudioPresetCached(tmpl.slug || tmpl.id).then((preset) => {
                        if (preset) setLivePreset(preset);
                      });
                    }
                  }}
                  onError={() => setThumbFailed(true)}
                  className={`w-full h-full object-cover ${
                    isTouchPanning
                      ? 'object-bottom transition-[object-position] duration-[8000ms] ease-in-out'
                      : hasLongThumb
                      ? 'object-top transition-[object-position] duration-[11000ms] ease-in-out group-hover:object-bottom'
                      : isHovered && livePreset
                      ? 'hidden'
                      : 'object-top'
                  }`}
                />
              ) : null}

              {(!tmpl.longThumbnail || thumbFailed || (!hasLongThumb && isHovered)) &&
                (fontsReady && livePreset ? (
                  <StudioPresetLiveView
                    canvas={livePreset.config}
                    elements={livePreset.elements}
                    viewportWidth={viewportW}
                    interactive={false}
                  />
                ) : !tmpl.longThumbnail || thumbFailed ? (
                  <div className="w-full h-full bg-stone-100 dark:bg-stone-800 animate-pulse flex flex-col items-center justify-center p-6 gap-4">
                    <div className="w-2/3 h-4 rounded-full bg-stone-200 dark:bg-stone-700" />
                    <div className="w-1/2 h-3 rounded-full bg-stone-200 dark:bg-stone-700" />
                    <div className="w-full flex-1 rounded-2xl bg-stone-200/80 dark:bg-stone-700/80 my-2" />
                    <div className="w-3/4 h-3 rounded-full bg-stone-200 dark:bg-stone-700" />
                  </div>
                ) : null)}
            </div>
          </Link>

          {/* Floating Status / Draft & Live Scroll Pill */}
          <div className="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1 items-start pointer-events-none">
            {tmpl.isPublished === false && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-stone-900/90 text-amber-300 font-bold text-[9px] shadow-sm border border-amber-500/40">
                Bản nháp
              </span>
            )}
            {(isHovered || isTouchPanning) && (hasLongThumb || showLiveScroller) && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-stone-950/75 text-white text-[9px] font-semibold backdrop-blur-xs shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Đang cuộn toàn thiệp
              </span>
            )}
          </div>

          {/* Floating Like Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleLike();
            }}
            title="Yêu thích mẫu này"
            className="absolute top-2.5 right-2.5 z-20 w-7 h-7 rounded-full bg-black/45 hover:bg-black/75 backdrop-blur-md text-white flex items-center justify-center transition-all active:scale-90 cursor-pointer"
          >
            <Heart
              className={`w-3.5 h-3.5 transition-colors ${
                isLiked ? 'text-rose-500 fill-rose-500 scale-110' : 'text-white'
              }`}
            />
          </button>

          {/* Clean Bottom Gradient Action Dock */}
          <div className="absolute inset-x-0 bottom-0 pt-10 pb-3 px-2.5 bg-gradient-to-t from-stone-950/95 via-stone-950/75 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center gap-1.5 z-20 pointer-events-none group-hover:pointer-events-auto">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenPreview();
              }}
              className="flex-1 py-2 px-2 rounded-xl bg-white hover:bg-stone-100 text-rose-950 font-bold text-[11px] shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-rose-600 shrink-0" />
              <span>Xem nhanh</span>
            </button>

            <Link
              href={`/editor/studio?template=${encodeURIComponent(tmpl.slug || tmpl.id)}`}
              onClick={(e) => e.stopPropagation()}
              className="flex-1 py-2 px-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-[11px] shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-1 whitespace-nowrap"
            >
              <span>Dùng mẫu</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </Link>
          </div>
        </div>
      </div>

      {/* Underneath Phone Information */}
      <div className="w-full max-w-[285px] mt-3.5 px-1 space-y-1">
        <div className="flex items-center justify-between gap-2">
          <Link
            href={detailHref}
            className="font-serif font-bold text-base text-stone-900 dark:text-stone-100 truncate hover:text-rose-600 transition-colors tracking-wide"
            title={`Xem chi tiết ${tmpl.name}`}
          >
            {templateCode}
          </Link>
          <div>
            {tmpl.tier === 'PREMIUM' ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#7a1b2e] text-rose-100 font-bold text-[10px] shadow-xs tracking-wider">
                <Crown className="w-2.5 h-2.5 text-amber-300" />
                <span>Premium</span>
              </span>
            ) : tmpl.tier === 'BASIC' ? (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 font-bold text-[10px]">
                Basic
              </span>
            ) : (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 font-bold text-[10px]">
                Miễn phí
              </span>
            )}
          </div>
        </div>

        <p className="text-xs text-stone-500 dark:text-stone-400 truncate">
          {templateSubtitle}
        </p>

        <div className="flex items-center justify-between text-[11px] text-stone-400 dark:text-stone-500 pt-1 border-t border-stone-200/50 dark:border-stone-800">
          <span className="capitalize">
            {tmpl.category === 'wedding'
              ? 'Thiệp cưới'
              : tmpl.category === 'birthday'
              ? 'Sinh nhật'
              : tmpl.category === 'graduation'
              ? 'Tốt nghiệp'
              : 'Sự kiện'}
          </span>
          <div className="flex items-center gap-2.5">
            <Link
              href={detailHref}
              className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 hover:underline font-semibold"
            >
              <FileText className="w-3 h-3" />
              <span>Chi tiết</span>
            </Link>
            <span className="flex items-center gap-1">
              <Heart className={`w-3 h-3 ${isLiked ? 'text-rose-500 fill-rose-500' : ''}`} />
              {likeCount}
            </span>
            <span className="flex items-center gap-1">
              <Eye className="w-3 h-3" />
              {tmpl.views >= 1000 ? `${(tmpl.views / 1000).toFixed(1)}k` : tmpl.views}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}