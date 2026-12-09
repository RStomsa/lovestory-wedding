import React from 'react';
import Link from 'next/link';
import { Heart } from 'lucide-react';

export default function SiteFooter() {
  return (
    <footer className="border-t border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 py-12 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 text-xs text-stone-600 dark:text-stone-400">
        <div className="space-y-3">
          <Link href="/" className="inline-flex items-center gap-2 font-serif text-lg font-bold text-rose-600">
            <div className="w-6 h-6 rounded-lg bg-rose-600 flex items-center justify-center">
              <Heart className="w-3.5 h-3.5 text-white fill-white" />
            </div>
            <span>LoveStory</span>
          </Link>
          <p className="leading-relaxed text-stone-500 dark:text-stone-400">
            Nền tảng thiết kế thiệp cưới online tương tác, cá nhân hóa tên khách mời, RSVP và mừng cưới VietQR.
          </p>
          <p className="text-[11px] text-stone-400">
            © 2026 LoveStory Wedding &amp; Events.
          </p>
        </div>

        <div className="space-y-2">
          <p className="font-bold text-stone-900 dark:text-stone-100 uppercase tracking-wider text-[11px]">
            Sản Phẩm
          </p>
          <ul className="space-y-1.5">
            <li><Link href="/templates" className="hover:text-rose-600 hover:underline">Kho Mẫu Thiệp</Link></li>
            <li><Link href="/editor/studio" className="hover:text-rose-600 hover:underline">Studio Thiết Kế</Link></li>
            <li><Link href="/bang-gia" className="hover:text-rose-600 hover:underline">Bảng Giá &amp; Dịch Vụ Thêm</Link></li>
            <li><Link href="/chu-re-va-co-dau" className="hover:text-rose-600 hover:underline">Xem Thiệp Demo</Link></li>
          </ul>
        </div>

        <div className="space-y-2">
          <p className="font-bold text-stone-900 dark:text-stone-100 uppercase tracking-wider text-[11px]">
            Hướng Dẫn &amp; Hỗ Trợ
          </p>
          <ul className="space-y-1.5">
            <li><Link href="/faq" className="hover:text-rose-600 hover:underline">Câu Hỏi Thường Gặp (FAQ)</Link></li>
            <li><Link href="/blog" className="hover:text-rose-600 hover:underline">Cẩm Nang &amp; Blog Cưới</Link></li>
            <li><Link href="/dashboard" className="hover:text-rose-600 hover:underline">Quản Lý Thiệp Đã Tạo</Link></li>
          </ul>
        </div>

        <div className="space-y-2">
          <p className="font-bold text-stone-900 dark:text-stone-100 uppercase tracking-wider text-[11px]">
            Pháp Lý &amp; Quyền Riêng Tư
          </p>
          <ul className="space-y-1.5">
            <li><Link href="/chinh-sach-bao-mat" className="hover:text-rose-600 hover:underline">Chính Sách Bảo Mật</Link></li>
            <li><Link href="/dieu-khoan-su-dung" className="hover:text-rose-600 hover:underline">Điều Khoản Sử Dụng</Link></li>
            <li><Link href="/chinh-sach-hoan-tien" className="hover:text-rose-600 hover:underline">Chính Sách Hoàn Tiền</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
