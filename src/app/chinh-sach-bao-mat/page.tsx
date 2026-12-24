import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';

export const metadata: Metadata = {
  title: 'Chính Sách Bảo Vệ Dữ Liệu Cá Nhân — LoveStory',
  description:
    'Chính sách bảo mật và xử lý dữ liệu cá nhân tại nền tảng thiệp cưới online LoveStory theo Luật 91/2025/QH15 và Nghị định 356/2025/NĐ-CP.',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 flex flex-col">
      <SiteHeader />

      <main className="flex-1 pt-24 pb-20 px-4 sm:px-6">
        <article className="max-w-3xl mx-auto bg-white rounded-3xl border border-stone-200/90 shadow-xs p-6 sm:p-10 space-y-8 text-sm leading-relaxed text-stone-700">
          <div className="space-y-3 border-b border-stone-200 pb-6">
            <span className="inline-block px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
              Phiên bản 1.0 • Cập nhật ngày 08/12/2026
            </span>
            <h1 className="text-3xl font-serif font-bold text-stone-900">
              Chính Sách Bảo Vệ Dữ Liệu Cá Nhân
            </h1>
            <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900">
              <strong>Lưu ý (Bản nháp):</strong> Tài liệu này được tổng hợp dựa trên luồng xử lý dữ liệu thực tế trong mã nguồn LoveStory để đối chiếu với Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15 và Nghị định 356/2025/NĐ-CP. Chủ sở hữu hệ thống cần điền đầy đủ các mục <code className="bg-amber-100 px-1 rounded">[ĐIỀN: ...]</code> và tham vấn chuyên gia pháp lý trước khi công bố chính thức.
            </div>
          </div>

          <section className="space-y-3">
            <h2 className="text-lg font-serif font-bold text-stone-900">1. Bên kiểm soát dữ liệu cá nhân</h2>
            <p>
              <strong>[ĐIỀN: Tên đơn vị / Hộ kinh doanh vận hành LoveStory]</strong> (sau đây gọi là &ldquo;chúng tôi&rdquo; hoặc &ldquo;LoveStory&rdquo;) là bên kiểm soát dữ liệu cá nhân thu thập qua nền tảng website và ứng dụng LoveStory.
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Mã số doanh nghiệp / Hộ kinh doanh: <strong>[ĐIỀN: Mã số thuế / ĐKKD]</strong></li>
              <li>Địa chỉ trụ sở: <strong>[ĐIỀN: Địa chỉ liên hệ]</strong></li>
              <li>Email tiếp nhận yêu cầu về dữ liệu cá nhân: <strong>[ĐIỀN: Email tiếp nhận, vd privacy@lovestory.vn]</strong></li>
              <li>Số điện thoại hỗ trợ: <strong>[ĐIỀN: Số điện thoại hỗ trợ]</strong></li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-serif font-bold text-stone-900">2. Dữ liệu cá nhân chúng tôi thu thập và mục đích</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse border border-stone-200 rounded-xl overflow-hidden">
                <thead>
                  <tr className="bg-stone-100 text-stone-900 text-left">
                    <th className="p-3 border border-stone-200">Loại dữ liệu</th>
                    <th className="p-3 border border-stone-200">Thời điểm thu thập</th>
                    <th className="p-3 border border-stone-200">Mục đích xử lý</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-3 border border-stone-200 font-medium">Họ tên, email, số điện thoại (tùy chọn), ảnh đại diện</td>
                    <td className="p-3 border border-stone-200">Khi bạn đăng ký tài khoản hoặc đăng nhập Google</td>
                    <td className="p-3 border border-stone-200">Tạo và quản lý tài khoản, lưu trữ thiệp cưới, gửi thông báo trạng thái thiệp và đơn hàng</td>
                  </tr>
                  <tr>
                    <td className="p-3 border border-stone-200 font-medium">Địa chỉ IP, trình duyệt (User-Agent), mã phiên đăng nhập</td>
                    <td className="p-3 border border-stone-200">Khi bạn đăng nhập vào hệ thống</td>
                    <td className="p-3 border border-stone-200">Duy trì phiên đăng nhập an toàn, phát hiện truy cập bất thường và quản lý thiết bị đăng nhập</td>
                  </tr>
                  <tr>
                    <td className="p-3 border border-stone-200 font-medium">Nội dung thiệp (tên cô dâu chú rể, ảnh cưới, lịch trình, SĐT liên hệ, số tài khoản nhận mừng cưới)</td>
                    <td className="p-3 border border-stone-200">Khi cặp đôi tự nhập trong Studio thiết kế</td>
                    <td className="p-3 border border-stone-200">Hiển thị thiệp cưới trực tuyến và tạo mã VietQR theo đúng yêu cầu của cặp đôi</td>
                  </tr>
                  <tr>
                    <td className="p-3 border border-stone-200 font-medium">Tên khách mời, số điện thoại (tùy chọn), số người tham dự, lời chúc</td>
                    <td className="p-3 border border-stone-200">Khi khách mời gửi xác nhận tham dự (RSVP) hoặc viết lời chúc trên thiệp</td>
                    <td className="p-3 border border-stone-200">Tổng hợp danh sách khách mời và sổ lưu bút cho chủ nhân thiệp cưới</td>
                  </tr>
                  <tr>
                    <td className="p-3 border border-stone-200 font-medium">Mã đơn hàng, số tiền, nội dung chuyển khoản ngân hàng</td>
                    <td className="p-3 border border-stone-200">Khi bạn nâng cấp gói hoặc mua dịch vụ thêm qua VietQR</td>
                    <td className="p-3 border border-stone-200">Đối soát thanh toán và kích hoạt quyền lợi gói dịch vụ</td>
                  </tr>
                  <tr>
                    <td className="p-3 border border-stone-200 font-medium">Thông tin hành vi duyệt trang (PageView, sự kiện thiết kế/thanh toán)</td>
                    <td className="p-3 border border-stone-200">Khi công cụ đo lường được cấu hình trên các trang nền tảng</td>
                    <td className="p-3 border border-stone-200">Thống kê lượt truy cập, đo lường hiệu quả quảng cáo và cải thiện trải nghiệm sản phẩm</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs text-stone-500">
              Chúng tôi không sử dụng dữ liệu cá nhân cho mục đích khác ngoài các mục đích đã nêu trừ khi có sự đồng ý trước của bạn hoặc theo quy định pháp luật.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-serif font-bold text-stone-900">3. Dữ liệu cá nhân nhạy cảm</h2>
            <p>
              Theo khoản 1 Điều 4 Nghị định 356/2025/NĐ-CP, hệ thống có thể xử lý một số dữ liệu thuộc nhóm nhạy cảm khi bạn chủ động cung cấp hoặc đồng ý:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong>Thông tin tài khoản ngân hàng hiển thị trên thiệp:</strong> chỉ được cặp đôi chủ động nhập để tạo mã VietQR mừng cưới gửi tới khách mời. Chúng tôi không thu thập mật khẩu ngân hàng hay số thẻ tín dụng.
              </li>
              <li>
                <strong>Dữ liệu theo dõi hành vi trên không gian mạng:</strong> chỉ thu thập trên các trang nền tảng (trang chủ, kho mẫu, bảng giá, Studio, dashboard) khi được bật công cụ đo lường. Trang thiệp mời dành cho khách dự tiệc không nạp các mã theo dõi quảng cáo này.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-serif font-bold text-stone-900">4. Bên thứ ba tiếp nhận dữ liệu</h2>
            <p>Chúng tôi không bán, trao đổi dữ liệu cá nhân của bạn. Dữ liệu chỉ được truyền tới các bên cung cấp hạ tầng kỹ thuật sau để vận hành dịch vụ:</p>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse border border-stone-200">
                <thead>
                  <tr className="bg-stone-100 text-stone-900 text-left">
                    <th className="p-3 border border-stone-200">Bên tiếp nhận</th>
                    <th className="p-3 border border-stone-200">Dữ liệu liên quan</th>
                    <th className="p-3 border border-stone-200">Mục đích</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-3 border border-stone-200 font-medium">Supabase PostgreSQL (Tokyo, Nhật Bản)</td>
                    <td className="p-3 border border-stone-200">Thông tin tài khoản, thiệp cưới, RSVP, lời chúc, đơn hàng</td>
                    <td className="p-3 border border-stone-200">Lưu trữ cơ sở dữ liệu hệ thống</td>
                  </tr>
                  <tr>
                    <td className="p-3 border border-stone-200 font-medium">Cloudflare R2</td>
                    <td className="p-3 border border-stone-200">Ảnh cưới, nhạc nền, phông chữ tải lên</td>
                    <td className="p-3 border border-stone-200">Lưu trữ và phân phối tệp đa phương tiện</td>
                  </tr>
                  <tr>
                    <td className="p-3 border border-stone-200 font-medium">Google LLC (OAuth, Google Fonts, Google Analytics nếu bật)</td>
                    <td className="p-3 border border-stone-200">Email/tên/ảnh đại diện (khi chọn Đăng nhập Google); hành vi duyệt trang (khi bật GA4)</td>
                    <td className="p-3 border border-stone-200">Xác thực đăng nhập và thống kê truy cập</td>
                  </tr>
                  <tr>
                    <td className="p-3 border border-stone-200 font-medium">SePay &amp; VietQR (Việt Nam)</td>
                    <td className="p-3 border border-stone-200">Mã đơn hàng, số tiền, nội dung chuyển khoản</td>
                    <td className="p-3 border border-stone-200">Xác nhận thanh toán tự động</td>
                  </tr>
                  <tr>
                    <td className="p-3 border border-stone-200 font-medium">Resend / Zalo OA (khi cấu hình thông báo)</td>
                    <td className="p-3 border border-stone-200">Email hoặc số điện thoại chủ thiệp</td>
                    <td className="p-3 border border-stone-200">Gửi thông báo đơn hàng, RSVP, lời chúc và nhắc hết hạn</td>
                  </tr>
                  <tr>
                    <td className="p-3 border border-stone-200 font-medium">Meta (Facebook Pixel) &amp; TikTok Pixel (nếu được cấu hình)</td>
                    <td className="p-3 border border-stone-200">Sự kiện chuyển đổi trên website</td>
                    <td className="p-3 border border-stone-200">Đo lường hiệu quả chiến dịch tiếp thị</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-serif font-bold text-stone-900">5. Lưu trữ và chuyển dữ liệu ra nước ngoài</h2>
            <p>
              Cơ sở dữ liệu hiện đặt trên hạ tầng Supabase tại khu vực Tokyo, Nhật Bản và tệp đa phương tiện được lưu trên Cloudflare R2. Việc sử dụng hạ tầng máy chủ đặt ngoài lãnh thổ Việt Nam thuộc trường hợp chuyển dữ liệu cá nhân xuyên biên giới theo Điều 20 Luật 91/2025/QH15.
            </p>
            <p>
              <strong>Thời gian lưu trữ:</strong> Dữ liệu tài khoản và thiệp được lưu trữ trong suốt thời gian tài khoản hoạt động (với gói Miễn phí: 30 ngày hiển thị công khai và 30 ngày sao lưu dự phòng trước khi lưu kho; các gói trả phí Thiệp Xinh, Trọn Vẹn, Trọn Gói: 365 ngày kèm 30 ngày sao lưu; gói VIP Trọn Đời cũ: lưu trữ lâu dài) hoặc cho đến khi bạn gửi yêu cầu xóa dữ liệu, trừ trường hợp hóa đơn/giao dịch cần lưu giữ theo quy định kế toán và thuế. Thời gian lưu trữ cụ thể sau khi đóng tài khoản: <strong>[ĐIỀN: ví dụ tối đa 30 ngày kể từ khi nhận yêu cầu xóa hợp lệ]</strong>.
            </p>
          </section>

          <section id="cookie" className="space-y-3 scroll-mt-24">
            <h2 className="text-lg font-serif font-bold text-stone-900">6. Cookie và công cụ theo dõi</h2>
            <p>LoveStory sử dụng 2 nhóm cookie trên trình duyệt:</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>Cookie thiết yếu:</strong> <code className="bg-stone-100 px-1.5 py-0.5 rounded text-xs">lovestory_session_token</code> (HTTP-only, dùng để duy trì phiên đăng nhập an toàn).
              </li>
              <li>
                <strong>Cookie thống kê &amp; đo lường chuyển đổi:</strong> Google Analytics 4, Facebook Pixel và TikTok Pixel (khi được nhà vận hành cấu hình). Các mã này chỉ chạy trên trang nền tảng, không chạy trên trang thiệp mời của khách. Bạn có thể chặn cookie bên thứ ba trong phần cài đặt của trình duyệt nếu không muốn bị ghi nhận.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-serif font-bold text-stone-900">7. Quyền của bạn và thời hạn xử lý</h2>
            <p>Theo Điều 4 Luật 91/2025/QH15, bạn có các quyền: được biết; đồng ý, không đồng ý hoặc rút lại sự đồng ý; xem, chỉnh sửa hoặc yêu cầu cung cấp dữ liệu; yêu cầu xóa, hạn chế hoặc phản đối xử lý dữ liệu; khiếu nại, tố cáo, khởi kiện theo quy định pháp luật.</p>
            <p>
              <strong>Cách gửi yêu cầu:</strong> Gửi email tới <strong>[ĐIỀN: Email tiếp nhận yêu cầu]</strong>. Theo Điều 5 Nghị định 356/2025/NĐ-CP, chúng tôi xử lý theo mốc thời gian:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Xác nhận tiếp nhận và hướng dẫn thủ tục trong <strong>2 ngày làm việc</strong>.</li>
              <li>Cho xem, chỉnh sửa hoặc cung cấp dữ liệu trong <strong>10 ngày</strong> (tối đa 15 ngày nếu cần phối hợp bên thứ ba).</li>
              <li>Xử lý yêu cầu rút lại đồng ý, hạn chế hoặc phản đối xử lý trong <strong>15 ngày</strong> (tối đa 20 ngày nếu cần bên thứ ba).</li>
              <li>Xóa dữ liệu cá nhân trong <strong>20 ngày</strong> (tối đa 30 ngày nếu cần bên thứ ba cùng thực hiện xóa).</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-serif font-bold text-stone-900">8. Xử lý khi có sự cố rò rỉ dữ liệu</h2>
            <p>
              Trường hợp phát hiện vi phạm quy định bảo vệ dữ liệu cá nhân hoặc sự cố mất/lộ dữ liệu, chúng tôi thông báo cho cơ quan chuyên trách bảo vệ dữ liệu cá nhân chậm nhất <strong>72 giờ</strong> kể từ khi phát hiện theo Điều 23 Luật 91/2025/QH15, đồng thời thực hiện các biện pháp kỹ thuật khắc phục và phối hợp thông báo cho người dùng bị ảnh hưởng khi cần thiết.
            </p>
          </section>

          <section className="space-y-2 border-t border-stone-200 pt-6">
            <h2 className="text-lg font-serif font-bold text-stone-900">9. Cập nhật chính sách</h2>
            <p>
              Khi thay đổi mục đích xử lý hoặc danh sách bên tiếp nhận dữ liệu, chúng tôi sẽ cập nhật phiên bản mới tại trang này và xin lại sự đồng ý của bạn khi pháp luật yêu cầu. Xem thêm{' '}
              <Link href="/dieu-khoan-su-dung" className="text-rose-600 hover:underline font-medium">
                Điều khoản sử dụng
              </Link>{' '}
              và{' '}
              <Link href="/chinh-sach-hoan-tien" className="text-rose-600 hover:underline font-medium">
                Chính sách hoàn tiền
              </Link>
              .
            </p>
          </section>
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
