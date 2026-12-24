import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';

export const metadata: Metadata = {
  title: 'Câu Hỏi Thường Gặp (FAQ) — LoveStory',
  description:
    'Giải đáp chi tiết về cách tạo thiệp cưới online LoveStory, bảng giá 0đ/399k/899k/1.990k, vòng đời lưu trữ 30 ngày, mã VietQR mừng cưới, RSVP và cá nhân hóa tên khách mời.',
};

const FAQS = [
  {
    q: 'Tôi có thể dùng thử miễn phí trước khi nâng cấp không?',
    a: 'Có. Với Gói Miễn Phí (0đ), bạn được sử dụng đầy đủ trình thiết kế Studio, tạo link mời thật và xuất bản thiệp lên tới 300 lượt xem trong 30 ngày để kiểm tra trải nghiệm thực tế trước khi quyết định nâng cấp.',
  },
  {
    q: 'Điều gì xảy ra khi thiệp miễn phí hết 30 ngày hoặc vượt 300 lượt xem?',
    a: 'Thiệp sẽ tự động chuyển sang trạng thái Sao lưu (Backup) trong cơ sở dữ liệu thêm 30 ngày. Dữ liệu thiệp, danh sách RSVP và lời chúc của khách mời vẫn được giữ nguyên. Nếu bạn nâng cấp gói Thiệp Xinh (399.000đ), Trọn Vẹn (899.000đ) hoặc Trọn Gói (1.990.000đ), thiệp sẽ được mở lại công khai ngay lập tức.',
  },
  {
    q: 'Các gói Thiệp Xinh, Trọn Vẹn và Trọn Gói khác nhau thế nào?',
    a: 'Cả ba gói đều gỡ bỏ hoàn toàn dòng quảng bá "Tạo bởi LoveStory", mở không giới hạn lượt xem và lưu trữ online 12 tháng (+30 ngày backup). Gói Thiệp Xinh (399.000đ) phù hợp nhu cầu cơ bản với RSVP cơ bản, 12 ảnh và kho mẫu Basic. Gói Trọn Vẹn (899.000đ) mở khóa toàn bộ kho mẫu VIP, không giới hạn ảnh, sổ khách + xuất Excel, RSVP nâng cao, QR mừng cưới, tên miền phụ và hỗ trợ ưu tiên. Gói Trọn Gói (1.990.000đ) bao gồm toàn bộ quyền lợi Trọn Vẹn cùng thiết kế riêng, in 100–200 thiệp giấy, sơ đồ chỗ ngồi, QR check-in và thiệp cảm ơn.',
  },
  {
    q: 'Nếu tôi chỉ muốn dùng 1 mẫu VIP mà không mua gói Trọn Vẹn thì sao?',
    a: 'Bạn có thể chọn "Mua lẻ Template VIP" với giá 30.000đ cho mẫu mình thích. Quyền dùng mẫu VIP đó gắn với tài khoản của bạn; thời hạn và lượt xem công khai của thiệp áp dụng theo gói tài khoản hiện tại.',
  },
  {
    q: 'Làm sao để tạo link mời ghi đúng tên riêng từng vị khách?',
    a: 'Bạn có thể gắn tham số vào cuối đường dẫn thiệp (ví dụ ?to=Anh+Tuấn&role=Bạn+Chú+Rể) hoặc dùng trình tạo link mời cá nhân hóa trong trang Quản trị / Studio để sao chép và gửi qua Zalo, Messenger.',
  },
  {
    q: 'Khách mời quét mã VietQR mừng cưới trên thiệp có mất phí giao dịch không?',
    a: 'Không. LoveStory chỉ sinh mã VietQR theo chuẩn Napas247 trỏ thẳng tới số tài khoản ngân hàng do Cô dâu / Chú rể tự cấu hình. Tiền mừng chuyển trực tiếp từ app ngân hàng của khách về tài khoản của bạn, không đi qua trung gian.',
  },
  {
    q: 'Xác nhận tham dự (RSVP) và sổ lưu bút được quản lý ở đâu?',
    a: 'Mọi phản hồi tham dự (họ tên, số điện thoại nếu nhập, số người đi cùng, sự kiện tham dự) và lời chúc mừng đều được lưu trong mục Bảng Điều Khiển (/dashboard) của chủ thiệp để theo dõi và ước lượng bàn tiệc.',
  },
  {
    q: 'Sau khi xuất bản thiệp, tôi có sửa lại giờ giấc hoặc thay ảnh được không?',
    a: 'Được. Bạn có thể mở lại thiệp trong Studio bất cứ lúc nào, chỉnh sửa nội dung, ảnh cưới hoặc lịch trình rồi bấm Lưu & Xuất bản lại. Đường dẫn thiệp cũ giữ nguyên nên khách đã nhận link vẫn thấy bản mới nhất.',
  },
  {
    q: 'Thanh toán qua VietQR mất bao lâu thì kích hoạt gói?',
    a: 'Hệ thống đối soát qua cổng SePay tự động xác nhận ngay khi nhận được chuyển khoản đúng số tiền và đúng mã đơn hàng (ví dụ LS399_..., LS899_..., LS1990_...). Quá trình kích hoạt thường diễn ra trong vài giây tới một phút.',
  },
  {
    q: 'Tôi có mã giảm giá từ Studio ảnh cưới hoặc mã giới thiệu bạn bè thì dùng ở đâu?',
    a: 'Trong cửa sổ Nâng Cấp / Thanh Toán VietQR, bạn nhập mã vào ô "Mã giảm giá đối tác / Mã giới thiệu" và bấm Áp dụng trước khi tạo mã QR. Hệ thống tự động trừ chiết khấu vào số tiền cần chuyển.',
  },
  {
    q: 'Làm sao để lấy mã giới thiệu bạn bè giảm 10%?',
    a: 'Sau khi đăng nhập, bạn mở trang Bảng Điều Khiển (/dashboard) để xem và sao chép mã giới thiệu riêng của mình (dạng LSXXXXXX) gửi cho bạn bè sắp cưới.',
  },
  {
    q: 'Các dịch vụ thêm (tên miền riêng, file in PDF, video thiệp) nhận hàng bằng cách nào?',
    a: 'Sau khi bạn thanh toán đơn Dịch vụ thêm, đơn hàng sẽ được đánh dấu xử lý thủ công cho đội ngũ LoveStory liên hệ qua email/số điện thoại tài khoản để cấu hình tên miền hoặc gửi file bàn giao trực tiếp.',
  },
  {
    q: 'Thiệp cưới cá nhân của tôi có bị hiện lên Google Tìm Kiếm không?',
    a: 'Không. Các trang thiệp cưới cá nhân của cặp đôi được gắn thẻ noindex để hạn chế công cụ tìm kiếm lập chỉ mục công khai, chỉ những người bạn gửi link mới truy cập.',
  },
  {
    q: 'Chính sách hoàn tiền khi có sự cố thanh toán như thế nào?',
    a: 'LoveStory hoàn tiền 100% trong vòng 7 ngày đối với giao dịch chuyển nhầm trùng lặp hoặc lỗi kỹ thuật hệ thống không khắc phục được. Xem chi tiết tại trang Chính sách hoàn tiền.',
  },
];

export default function FaqPage() {
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-stone-100 flex flex-col">
      <SiteHeader />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <main className="flex-1 pt-28 pb-24 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto space-y-10">
          <div className="text-center space-y-3">
            <span className="text-xs uppercase tracking-widest text-rose-600 font-bold">
              Hỗ Trợ Khách Hàng
            </span>
            <h1 className="text-4xl font-serif font-bold text-stone-900 dark:text-white">
              Câu Hỏi Thường Gặp (FAQ)
            </h1>
            <p className="text-sm text-stone-600 dark:text-stone-400">
              Tổng hợp các thắc mắc phổ biến về tạo thiệp cưới online, bảng giá, VietQR và vòng đời lưu trữ trên LoveStory.
            </p>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => (
              <details
                key={idx}
                open={idx < 3}
                className="group p-5 sm:p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 shadow-xs"
              >
                <summary className="font-serif font-bold text-base text-stone-900 dark:text-white cursor-pointer list-none flex items-center justify-between gap-4">
                  <span>{item.q}</span>
                  <span className="text-rose-600 text-lg font-sans shrink-0 group-open:rotate-45 transition-transform">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                  {item.a}
                </p>
              </details>
            ))}
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
            <div className="space-y-1">
              <p className="font-bold text-sm text-stone-900 dark:text-white">
                Sẵn sàng tự tay thiết kế tấm thiệp của riêng hai bạn?
              </p>
              <p className="text-stone-500">
                Chọn mẫu miễn phí trong kho giao diện hoặc xem chi tiết bảng giá nâng cấp.
              </p>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <Link
                href="/bang-gia"
                className="px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 font-semibold hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                Xem Bảng Giá
              </Link>
              <Link
                href="/templates"
                className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold"
              >
                Chọn Mẫu Thiệp
              </Link>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
