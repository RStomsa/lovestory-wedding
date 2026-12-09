import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';

export const metadata: Metadata = {
  title: 'Chính Sách Hoàn Tiền & Dùng Thử — LoveStory',
  description:
    'Chính sách dùng thử miễn phí trước khi thanh toán và điều kiện hoàn tiền minh bạch trong vòng 7 ngày tại LoveStory.',
};

export default function RefundPolicyPage() {
  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 flex flex-col">
      <SiteHeader />

      <main className="flex-1 pt-24 pb-20 px-4 sm:px-6">
        <article className="max-w-3xl mx-auto bg-white rounded-3xl border border-stone-200/90 shadow-xs p-6 sm:p-10 space-y-8 text-sm leading-relaxed text-stone-700">
          <div className="space-y-3 border-b border-stone-200 pb-6">
            <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
              Minh bạch • Dùng thử miễn phí trước khi trả phí
            </span>
            <h1 className="text-3xl font-serif font-bold text-stone-900">
              Chính Sách Dùng Thử &amp; Hoàn Tiền
            </h1>
            <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900">
              <strong>Lưu ý (Bản nháp):</strong> Vui lòng điền email/số điện thoại hỗ trợ tại các mục <code className="bg-amber-100 px-1 rounded">[ĐIỀN: ...]</code> trước khi sử dụng chính thức.
            </div>
          </div>

          <section className="space-y-2">
            <h2 className="text-lg font-serif font-bold text-stone-900">1. Trải nghiệm miễn phí trước khi nâng cấp</h2>
            <p>
              LoveStory cung cấp <strong>Gói Miễn Phí (0đ)</strong> để bạn thiết kế đầy đủ thiệp trong Studio, xem trước trên điện thoại, xuất bản link thật và kiểm tra RSVP/VietQR lên tới <strong>300 lượt xem trong 30 ngày</strong> trước khi quyết định nâng cấp gói trả phí.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-serif font-bold text-stone-900">2. Các trường hợp được hoàn tiền trong vòng 7 ngày</h2>
            <p>Chúng tôi hoàn lại 100% số tiền (hoặc phần chênh lệch) trong vòng <strong>7 ngày</strong> kể từ thời điểm thanh toán nếu phát sinh một trong các trường hợp sau:</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>Thanh toán trùng lặp:</strong> Hệ thống ghi nhận bạn vô tình chuyển khoản hai lần cho cùng một gói nâng cấp.
              </li>
              <li>
                <strong>Chuyển khoản sai/dư số tiền hoặc sai nội dung:</strong> Sau khi đối soát sao kê ngân hàng hợp lệ, chúng tôi kích hoạt lại đúng gói hoặc hoàn trả phần tiền dư theo yêu cầu.
              </li>
              <li>
                <strong>Lỗi kỹ thuật nghiêm trọng từ hệ thống LoveStory:</strong> Tính năng thuộc gói đã mua bị lỗi khiến thiệp không thể hiển thị hoặc xuất bản và đội ngũ kỹ thuật không thể khắc phục trong vòng 48 giờ làm việc.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-serif font-bold text-stone-900">3. Các trường hợp không áp dụng hoàn tiền</h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                Đã hết thời hạn 7 ngày kể từ ngày kích hoạt gói và thiệp đã được sử dụng gửi mời khách ổn định.
              </li>
              <li>
                Các <strong>dịch vụ thêm (Add-ons) thực hiện thủ công</strong> như Gói Đồng Hành thiết kế, Xuất file in PDF/ảnh, Dựng video thiệp hoặc Cấu hình tên miền riêng sau khi đội ngũ đã thực hiện và bàn giao sản phẩm theo yêu cầu.
              </li>
              <li>
                Tài khoản bị khóa do vi phạm <Link href="/dieu-khoan-su-dung" className="text-rose-600 hover:underline">Điều khoản sử dụng</Link> (nội dung lừa đảo, vi phạm pháp luật).
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-serif font-bold text-stone-900">4. Quy trình yêu cầu hoàn tiền</h2>
            <ol className="list-decimal pl-5 space-y-1.5">
              <li>Gửi email tới <strong>[ĐIỀN: Email hỗ trợ hoàn tiền]</strong> hoặc nhắn tin qua <strong>[ĐIỀN: Kênh Zalo/Hotline hỗ trợ]</strong>.</li>
              <li>Cung cấp: Email tài khoản đăng ký, Mã đơn hàng (ví dụ <code className="bg-stone-100 px-1 rounded">LS50_...</code>), ảnh chụp biên lai chuyển khoản và lý do yêu cầu.</li>
              <li>LoveStory xác nhận trong vòng <strong>2 ngày làm việc</strong> và hoàn tiền về đúng tài khoản ngân hàng đã chuyển trong vòng <strong>3–5 ngày làm việc</strong> sau khi duyệt.</li>
            </ol>
          </section>
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
