import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';

export const metadata: Metadata = {
  title: 'Điều Khoản Sử Dụng — LoveStory',
  description:
    'Quy định sử dụng nền tảng tạo thiệp cưới online LoveStory, chính sách gói miễn phí, gói trả phí, vòng đời lưu trữ thiệp và quyền sở hữu trí tuệ.',
};

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 flex flex-col">
      <SiteHeader />

      <main className="flex-1 pt-24 pb-20 px-4 sm:px-6">
        <article className="max-w-3xl mx-auto bg-white rounded-3xl border border-stone-200/90 shadow-xs p-6 sm:p-10 space-y-8 text-sm leading-relaxed text-stone-700">
          <div className="space-y-3 border-b border-stone-200 pb-6">
            <span className="inline-block px-3 py-1 rounded-full bg-stone-100 border border-stone-200 text-stone-700 text-xs font-semibold">
              Phiên bản 1.0 • Cập nhật ngày 08/12/2026
            </span>
            <h1 className="text-3xl font-serif font-bold text-stone-900">
              Điều Khoản Sử Dụng Dịch Vụ
            </h1>
            <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900">
              <strong>Lưu ý (Bản nháp):</strong> Vui lòng điền thông tin đơn vị vận hành tại mục <code className="bg-amber-100 px-1 rounded">[ĐIỀN: ...]</code> và rà soát với bộ phận pháp lý trước khi công bố chính thức.
            </div>
          </div>

          <section className="space-y-2">
            <h2 className="text-lg font-serif font-bold text-stone-900">1. Chủ thể cung cấp dịch vụ</h2>
            <p>
              Nền tảng LoveStory được vận hành bởi <strong>[ĐIỀN: Tên đơn vị / Hộ kinh doanh]</strong> (Mã số: <strong>[ĐIỀN: Mã số DN/HKD]</strong>, Địa chỉ: <strong>[ĐIỀN: Địa chỉ]</strong>, Email liên hệ: <strong>[ĐIỀN: Email hỗ trợ]</strong>). Khi đăng ký tài khoản hoặc tạo thiệp trên LoveStory, bạn đồng ý tuân thủ các điều khoản dưới đây.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-serif font-bold text-stone-900">2. Các gói dịch vụ &amp; Vòng đời lưu trữ thiệp</h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Gói Miễn Phí (0đ):</strong> Cho phép thiết kế và xuất bản thiệp miễn phí với tối đa <strong>300 lượt xem công khai</strong> hoặc thời hạn <strong>30 ngày</strong> (tùy điều kiện nào đến trước). Khi hết hạn hoặc vượt 300 lượt xem, thiệp tự động chuyển sang trạng thái <strong>Sao lưu (Backup) 30 ngày</strong> trong cơ sở dữ liệu trước khi chuyển vào kho lưu trữ (Archived). Bạn có thể nâng cấp gói bất kỳ lúc nào để mở lại thiệp ngay với đầy đủ dữ liệu RSVP và lời chúc.
              </li>
              <li>
                <strong>Gói Thiệp Xinh (399.000 đ / 12 tháng):</strong> Lưu trữ công khai <strong>365 ngày</strong> kể từ ngày kích hoạt, <strong>không giới hạn lượt xem</strong>, gỡ dòng quảng bá LoveStory, RSVP cơ bản, tối đa 12 ảnh cưới và sử dụng kho mẫu Basic, kèm thêm 30 ngày sao lưu dự phòng sau khi hết hạn.
              </li>
              <li>
                <strong>Gói Trọn Vẹn (899.000 đ / 12 tháng):</strong> Toàn bộ quyền lợi lưu trữ 365 ngày (+30 ngày sao lưu), <strong>không giới hạn lượt xem và số ảnh</strong>, mở khóa toàn bộ kho mẫu VIP, sổ khách kèm xuất Excel, RSVP nâng cao, QR mừng cưới, tên miền phụ và hỗ trợ ưu tiên.
              </li>
              <li>
                <strong>Gói Trọn Gói (1.990.000 đ):</strong> Bao gồm toàn bộ quyền lợi Gói Trọn Vẹn cùng dịch vụ thiết kế riêng theo yêu cầu, in 100–200 thiệp giấy, thiệp cảm ơn, sơ đồ chỗ ngồi và QR check-in khách mời. Các hạng mục in ấn được LoveStory liên hệ xác nhận và thực hiện thủ công.
              </li>
              <li>
                <strong>Mua lẻ Template VIP (30.000 đ):</strong> Mở quyền sử dụng mẫu thiết kế VIP đó cho tài khoản của bạn. Giới hạn lượt xem và thời hạn lưu trữ của thiệp vẫn tuân theo gói tài khoản hiện tại (Miễn Phí / Thiệp Xinh / Trọn Vẹn / Trọn Gói).
              </li>
              <li>
                <strong>Dịch vụ thêm (Add-ons):</strong> Bao gồm tên miền riêng, xuất file in ấn PDF/ảnh độ phân giải cao, video thiệp dọc và gói đồng hành thiết kế. Các dịch vụ thêm được đội ngũ LoveStory tiếp nhận và xử lý thủ công sau khi đơn hàng thanh toán thành công.
              </li>
              <li>
                <strong>Gói cũ (đã ngừng bán):</strong> Gói Chuẩn 1 Năm (50.000 đ) và Gói VIP Trọn Đời (200.000 đ) không còn được bán cho khách hàng mới nhưng vẫn được giữ nguyên quyền lợi cho các đơn hàng và tài khoản đã kích hoạt trước đây.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-serif font-bold text-stone-900">3. Thanh toán qua VietQR</h2>
            <p>
              Giao dịch được thực hiện bằng chuyển khoản ngân hàng qua mã VietQR với đúng mã đơn hàng làm nội dung chuyển khoản. Quyền lợi các gói Thiệp Xinh, Trọn Vẹn, Trọn Gói và mua lẻ mẫu VIP được kích hoạt tự động sau khi hệ thống đối soát nhận đủ số tiền. Đơn hàng ở trạng thái chờ thanh toán quá 24 giờ sẽ tự động hết hạn. Chi tiết hoàn trả xem tại{' '}
              <Link href="/chinh-sach-hoan-tien" className="text-rose-600 hover:underline font-medium">
                Chính sách hoàn tiền
              </Link>
              .
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-serif font-bold text-stone-900">4. Trách nhiệm về nội dung và bản quyền</h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                Người dùng tự chịu trách nhiệm về tính chính xác và hợp pháp của nội dung đưa lên thiệp (hình ảnh, âm thanh tải lên, thông tin ngày giờ địa điểm, số tài khoản ngân hàng nhận mừng cưới).
              </li>
              <li>
                Nghiêm cấm sử dụng nền tảng để phát tán nội dung vi phạm pháp luật, lừa đảo tài chính, giả mạo danh tính hoặc xâm phạm bản quyền của bên thứ ba. LoveStory có quyền tạm khóa các thiệp có dấu hiệu vi phạm để xác minh.
              </li>
              <li>
                Giao diện, mã nguồn, bố cục mẫu thiết kế và công cụ Studio thuộc quyền sở hữu của LoveStory; người dùng được cấp quyền sử dụng để xuất bản thiệp cá nhân/sự kiện, không được sao chép mã nguồn hoặc phân phối lại làm nền tảng thương mại cạnh tranh.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-serif font-bold text-stone-900">5. Bảo mật dữ liệu và thay đổi điều khoản</h2>
            <p>
              Việc thu thập và xử lý dữ liệu cá nhân của cặp đôi và khách mời tuân theo{' '}
              <Link href="/chinh-sach-bao-mat" className="text-rose-600 hover:underline font-medium">
                Chính sách bảo vệ dữ liệu cá nhân
              </Link>
              . LoveStory có thể cập nhật điều khoản này để phù hợp với quy định pháp luật và tính năng mới, đồng thời thông báo công khai trên website.
            </p>
          </section>
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
