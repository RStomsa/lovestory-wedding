import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Check, Crown, Sparkles, ShieldCheck, ArrowRight, PackagePlus, Heart, Gem } from 'lucide-react';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import PricingCtaButton from '@/components/marketing/PricingCtaButton';
import { ADDONS, PAYMENT_CONFIG } from '@/lib/payments/config';

export const metadata: Metadata = {
  title: 'Bảng Giá Thiệp Cưới Online & Dịch Vụ Thêm — LoveStory',
  description:
    'Bảng giá minh bạch tại LoveStory: dùng thử miễn phí 300 lượt xem, Gói Thiệp Xinh 399.000đ, Gói Trọn Vẹn 899.000đ, Gói Trọn Gói 1.990.000đ, mua lẻ mẫu VIP 30.000đ và các dịch vụ mở rộng.',
};

const COMPARISON_ROWS: Array<{
  label: string;
  free: string;
  premium: string;
  complete: string;
  full: string;
  highlight?: boolean;
}> = [
  {
    label: 'Lượt xem công khai',
    free: 'Tối đa 300 lượt',
    premium: 'Không giới hạn',
    complete: 'Không giới hạn',
    full: 'Không giới hạn',
  },
  {
    label: 'Thời gian hiển thị',
    free: '30 ngày (+30 ngày Backup)',
    premium: '12 tháng (+30 ngày Backup)',
    complete: '12 tháng (+30 ngày Backup)',
    full: '12 tháng (+30 ngày Backup)',
  },
  {
    label: 'Bộ ảnh cưới',
    free: 'Tối đa 5 ảnh',
    premium: '12 ảnh',
    complete: 'Không giới hạn',
    full: 'Không giới hạn',
  },
  {
    label: 'Kho mẫu thiết kế',
    free: 'Mẫu Free & Basic',
    premium: 'Mẫu Free & Basic',
    complete: 'Toàn bộ mẫu Basic + VIP',
    full: 'Toàn bộ mẫu Basic + VIP',
  },
  {
    label: 'Dòng "Tạo bởi LoveStory"',
    free: 'Hiển thị',
    premium: 'Đã gỡ bỏ',
    complete: 'Đã gỡ bỏ',
    full: 'Đã gỡ bỏ',
  },
  {
    label: 'Xác nhận tham dự (RSVP)',
    free: 'Cơ bản',
    premium: 'Cơ bản',
    complete: 'Nâng cao (theo nhóm khách, bữa tiệc)',
    full: 'Nâng cao (theo nhóm khách, bữa tiệc)',
  },
  {
    label: 'Sổ khách & xuất Excel',
    free: '—',
    premium: '—',
    complete: 'Có',
    full: 'Có',
  },
  {
    label: 'QR mừng cưới & tên miền phụ',
    free: '—',
    premium: '—',
    complete: 'Có',
    full: 'Có',
  },
  {
    label: 'Hỗ trợ khách hàng',
    free: 'Tự phục vụ',
    premium: 'Email',
    complete: 'Ưu tiên (Zalo/Email)',
    full: 'Ưu tiên 1-1',
  },
  {
    label: 'Dịch vụ thiết kế & in ấn',
    free: '—',
    premium: '—',
    complete: '—',
    full: 'Thiết kế riêng, 100–200 thiệp in, sơ đồ chỗ ngồi, QR check-in, thiệp cảm ơn',
    highlight: true,
  },
];

export default function PricingPage() {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://lovestory.vn').replace(/\/$/, '');

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: 'Nền Tảng Thiệp Cưới Online LoveStory',
    description:
      'Tạo thiệp cưới online tương tác, cá nhân hóa tên khách mời, xác nhận tham dự RSVP và hộp mừng cưới VietQR.',
    brand: { '@type': 'Brand', name: 'LoveStory' },
    offers: [
      {
        '@type': 'Offer',
        name: 'Gói Miễn Phí',
        price: 0,
        priceCurrency: 'VND',
        url: `${baseUrl}/bang-gia`,
      },
      {
        '@type': 'Offer',
        name: 'Gói Thiệp Xinh',
        price: PAYMENT_CONFIG.prices.PREMIUM_399K,
        priceCurrency: 'VND',
        url: `${baseUrl}/bang-gia`,
      },
      {
        '@type': 'Offer',
        name: 'Gói Trọn Vẹn',
        price: PAYMENT_CONFIG.prices.COMPLETE_899K,
        priceCurrency: 'VND',
        url: `${baseUrl}/bang-gia`,
      },
      {
        '@type': 'Offer',
        name: 'Gói Trọn Gói',
        price: PAYMENT_CONFIG.prices.FULLSERVICE_1990K,
        priceCurrency: 'VND',
        url: `${baseUrl}/bang-gia`,
      },
      {
        '@type': 'Offer',
        name: 'Mua Lẻ Template VIP',
        price: PAYMENT_CONFIG.prices.DEFAULT_TEMPLATE_VIP,
        priceCurrency: 'VND',
        url: `${baseUrl}/bang-gia`,
      },
    ],
  };

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-stone-100 flex flex-col">
      <SiteHeader />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />

      <main className="flex-1 pt-28 pb-24 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto space-y-20">
          {/* Header */}
          <section className="text-center max-w-3xl mx-auto space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" /> Trải Nghiệm Miễn Phí Trước Khi Thanh Toán
            </span>
            <h1 className="text-4xl sm:text-5xl font-serif font-bold text-stone-900 dark:text-white leading-tight">
              Bảng Giá Minh Bạch, Không Phí Ẩn
            </h1>
            <p className="text-sm sm:text-base text-stone-600 dark:text-stone-400">
              Bạn có thể thiết kế toàn bộ thiệp trong Studio và xuất bản thử miễn phí tới 300 lượt xem / 30 ngày trước khi quyết định nâng cấp.
            </p>
          </section>

          {/* 4 Main Tiers */}
          <section className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 items-stretch">
              {/* Free */}
              <div className="p-7 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-sm flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <h2 className="text-xl font-bold font-serif">Gói Miễn Phí</h2>
                  <div className="text-3xl font-bold">0đ</div>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    Thiết kế, xem trước và gửi thử thiệp cưới thực tế
                  </p>
                  <ul className="space-y-2.5 text-xs text-stone-600 dark:text-stone-300 pt-4 border-t border-stone-100 dark:border-stone-800">
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500 shrink-0" /> Tối đa 300 lượt xem công khai</li>
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500 shrink-0" /> Hiển thị công khai 30 ngày</li>
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500 shrink-0" /> Sao lưu Backup thêm 30 ngày trong DB</li>
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500 shrink-0" /> Có dòng quảng bá nhỏ &ldquo;Tạo bởi LoveStory&rdquo;</li>
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500 shrink-0" /> Mẫu Free &amp; Basic, RSVP cơ bản</li>
                  </ul>
                </div>
                <Link
                  href="/editor/studio"
                  className="w-full py-3 rounded-xl border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-semibold text-center transition-colors block"
                >
                  Dùng Thử Miễn Phí Ngay
                </Link>
              </div>

              {/* Thiệp Xinh 399k */}
              <div className="p-7 rounded-3xl bg-white dark:bg-stone-900 border border-rose-200 dark:border-rose-900/60 shadow-lg flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <h2 className="text-xl font-bold font-serif flex items-center gap-2">
                    <Heart className="w-5 h-5 text-rose-500" />
                    <span>Gói Thiệp Xinh</span>
                  </h2>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold font-serif text-rose-600 dark:text-rose-400">399.000đ</span>
                    <span className="text-xs text-stone-500 dark:text-stone-400">/ 12 tháng</span>
                  </div>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    Gọn gàng, xinh xắn và đầy đủ cho đám cưới hiện đại
                  </p>
                  <ul className="space-y-2.5 text-xs text-stone-600 dark:text-stone-300 pt-4 border-t border-stone-100 dark:border-stone-800">
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500 shrink-0" /> Không giới hạn lượt xem thiệp</li>
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500 shrink-0" /> Thời hạn công khai trọn 12 tháng</li>
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500 shrink-0" /> Gỡ bỏ dòng quảng bá LoveStory</li>
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500 shrink-0" /> RSVP cơ bản, tối đa 12 ảnh cưới</li>
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500 shrink-0" /> Kho mẫu Basic, mua lẻ mẫu VIP nếu cần</li>
                  </ul>
                </div>
                <PricingCtaButton
                  orderType="PLAN_PREMIUM_399K"
                  label="Chọn Gói Thiệp Xinh (399.000đ)"
                  className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold text-center transition-colors shadow-sm cursor-pointer"
                />
              </div>

              {/* Trọn Vẹn 899k (Highlighted) */}
              <div className="relative p-7 rounded-3xl bg-gradient-to-b from-rose-900 to-[#3f0c15] text-white shadow-2xl border-2 border-rose-500 flex flex-col justify-between space-y-6">
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-amber-400 text-amber-950 text-[11px] font-bold tracking-wider uppercase shadow-md whitespace-nowrap">
                  Khuyên Dùng • Đầy Đủ Nhất
                </div>
                <div className="space-y-4 pt-2">
                  <h2 className="text-xl font-bold font-serif flex items-center gap-2">
                    <Crown className="w-5 h-5 text-amber-300" />
                    <span>Gói Trọn Vẹn</span>
                  </h2>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold font-serif text-amber-300">899.000đ</span>
                    <span className="text-xs text-rose-200">/ 12 tháng</span>
                  </div>
                  <p className="text-xs text-rose-100">
                    Mọi tính năng cần thiết để đón khách mời chỉn chu &amp; dùng toàn bộ mẫu VIP
                  </p>
                  <ul className="space-y-2.5 text-xs text-rose-100 pt-4 border-t border-rose-800">
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-amber-400 shrink-0" /> Không giới hạn lượt xem &amp; số ảnh</li>
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-amber-400 shrink-0" /> Mở khóa toàn bộ kho mẫu Basic + VIP</li>
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-amber-400 shrink-0" /> Sổ khách &amp; xuất Excel, RSVP nâng cao</li>
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-amber-400 shrink-0" /> QR mừng cưới &amp; tên miền phụ riêng</li>
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-amber-400 shrink-0" /> Hỗ trợ ưu tiên qua Zalo/Email</li>
                  </ul>
                </div>
                <PricingCtaButton
                  orderType="PLAN_COMPLETE_899K"
                  label="Chọn Gói Trọn Vẹn (899.000đ)"
                  className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-amber-950 text-xs font-bold text-center transition-transform active:scale-95 shadow-lg cursor-pointer"
                />
              </div>

              {/* Trọn Gói 1.990k */}
              <div className="p-7 rounded-3xl bg-white dark:bg-stone-900 border border-amber-200 dark:border-amber-900/60 shadow-lg flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <h2 className="text-xl font-bold font-serif flex items-center gap-2">
                    <Gem className="w-5 h-5 text-amber-500" />
                    <span>Gói Trọn Gói</span>
                  </h2>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold font-serif text-amber-600 dark:text-amber-400">1.990.000đ</span>
                    <span className="text-xs text-stone-500 dark:text-stone-400">/ trọn gói</span>
                  </div>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    LoveStory lo trọn từ thiệp online đến thiệp giấy &amp; ngày cưới
                  </p>
                  <ul className="space-y-2.5 text-xs text-stone-600 dark:text-stone-300 pt-4 border-t border-stone-100 dark:border-stone-800">
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-amber-500 shrink-0" /> Toàn bộ quyền lợi Gói Trọn Vẹn</li>
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-amber-500 shrink-0" /> Thiết kế riêng theo yêu cầu</li>
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-amber-500 shrink-0" /> In 100–200 thiệp giấy &amp; thiệp cảm ơn</li>
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-amber-500 shrink-0" /> Sơ đồ chỗ ngồi &amp; QR check-in khách mời</li>
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-amber-500 shrink-0" /> Hỗ trợ 1-1 trong suốt quá trình chuẩn bị</li>
                  </ul>
                </div>
                <PricingCtaButton
                  orderType="PLAN_FULLSERVICE_1990K"
                  label="Chọn Gói Trọn Gói (1.990.000đ)"
                  className="w-full py-3 rounded-xl bg-stone-900 hover:bg-stone-800 dark:bg-amber-500 dark:hover:bg-amber-400 dark:text-stone-950 text-white text-xs font-bold text-center transition-colors shadow-sm cursor-pointer"
                />
              </div>
            </div>

            {/* Single VIP Template Callout */}
            <div className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-base font-serif font-bold text-stone-900 dark:text-white">
                  Chỉ thích duy nhất 1 mẫu VIP? Mua lẻ chỉ 30.000đ / mẫu
                </h3>
                <p className="text-xs text-stone-600 dark:text-stone-400">
                  Mở khóa trọn đời mẫu VIP đó cho tài khoản của bạn mà chưa cần lên gói Trọn Vẹn.
                </p>
              </div>
              <Link
                href="/templates"
                className="px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
              >
                <span>Chọn Mẫu VIP Trong Kho</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </section>

          {/* Add-ons Section */}
          <section id="addons" className="space-y-8 scroll-mt-24">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-rose-600 font-bold">
                <PackagePlus className="w-4 h-4" /> Dịch Vụ Thêm (Add-ons)
              </span>
              <h2 className="text-3xl font-serif font-bold text-stone-900 dark:text-white">
                Mua Lẻ Theo Nhu Cầu Thực Tế
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400">
                Chỉ trả thêm cho đúng hạng mục bạn cần: tên miền riêng, xuất file in giấy, dựng video gửi Zalo hoặc gói đồng hành thiết kế 1-1.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {ADDONS.map((addon) => (
                <div
                  key={addon.type}
                  className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 shadow-xs flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-2">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-serif font-bold text-lg text-stone-900 dark:text-white">
                        {addon.name}
                      </h3>
                    </div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-2xl font-bold font-serif text-rose-600">
                        {addon.price.toLocaleString('vi-VN')}đ
                      </span>
                      <span className="text-xs text-stone-500">{addon.unitLabel}</span>
                    </div>
                    <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                      {addon.description}
                    </p>
                    <p className="text-[11px] text-stone-500 pt-1">{addon.deliveryNote}</p>
                  </div>

                  <PricingCtaButton
                    orderType={addon.type}
                    label={`Đặt ${addon.shortName}`}
                    className="w-full py-2.5 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50/70 dark:bg-rose-950/30 hover:bg-rose-600 hover:text-white text-rose-700 dark:text-rose-300 text-xs font-bold transition-colors cursor-pointer"
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Comparison Table */}
          <section className="space-y-6">
            <h2 className="text-2xl font-serif font-bold text-center text-stone-900 dark:text-white">
              So Sánh Nhanh Các Gói Dịch Vụ
            </h2>
            <div className="overflow-x-auto bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800">
              <table className="w-full text-left text-xs min-w-[760px]">
                <thead>
                  <tr className="border-b border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60">
                    <th className="p-4">Quyền lợi</th>
                    <th className="p-4">Miễn Phí (0đ)</th>
                    <th className="p-4 text-rose-600">Thiệp Xinh (399k)</th>
                    <th className="p-4 text-amber-600">Trọn Vẹn (899k)</th>
                    <th className="p-4 text-amber-600">Trọn Gói (1.990k)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.label}>
                      <td className="p-4 font-medium">{row.label}</td>
                      <td className="p-4 text-stone-500">{row.free}</td>
                      <td className="p-4">{row.premium}</td>
                      <td className={`p-4 ${row.highlight ? 'font-semibold' : ''}`}>{row.complete}</td>
                      <td className={`p-4 ${row.highlight ? 'font-semibold text-amber-700 dark:text-amber-400' : ''}`}>
                        {row.full}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Refund & FAQ Excerpt */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-3">
              <div className="flex items-center gap-2 font-serif font-bold text-lg">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <h2>Cam Kết Hoàn Tiền Minh Bạch</h2>
              </div>
              <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                Bạn được dùng thử đầy đủ miễn phí trước khi trả tiền. Nếu xảy ra chuyển khoản trùng hoặc lỗi kỹ thuật không thể khắc phục, LoveStory hỗ trợ hoàn tiền 100% trong vòng 7 ngày.
              </p>
              <Link href="/chinh-sach-hoan-tien" className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline">
                <span>Xem chi tiết Chính sách hoàn tiền</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-3">
              <h2 className="font-serif font-bold text-lg">Cần Giải Đáp Thêm?</h2>
              <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                Xem hướng dẫn về vòng đời lưu trữ 30 ngày, cách gắn mã giảm giá đối tác, cách hoạt động của VietQR và cá nhân hóa tên khách mời trong mục FAQ.
              </p>
              <Link href="/faq" className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline">
                <span>Đọc Câu hỏi thường gặp (FAQ)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
