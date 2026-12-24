# LoveStory — Nền Tảng Thiệp Cưới & Sự Kiện Tương Tác (LoveStory Wedding & Events)

Nền tảng thiết kế, xuất bản và quản trị thiệp cưới online hiện đại với **LoveStory Studio** kéo-thả trực quan, thanh toán **VietQR + SePay** tự động, quản trị **Zero-Mock 100% dữ liệu thật từ PostgreSQL (Prisma)**, thông báo Email/Zalo và ứng dụng desktop **Tauri v2**.

---

## Tính năng chính

### 1. LoveStory Studio (`/editor/studio` & `/admin/studio`)
- Trình thiết kế canvas kéo-thả (`react-moveable`, `zustand`) hỗ trợ bố cục Mobile & Desktop, lịch sử Undo/Redo, căn lề thông minh và tự động đẩy phần tử.
- **Kho mẫu đa dạng**: Quản lý mẫu thiết kế từ cơ sở dữ liệu (`Template`), hỗ trợ phân loại Cưới, Sinh nhật, Tốt nghiệp, Sự kiện và phân hạng `FREE / BASIC / VIP`.
- **Khối mẫu tái sử dụng (Component Blocks)**: Lưu và chèn nhanh các cụm thiết kế (Tên Dâu Rể, Lời Mời, Lịch Trình, Hộp Mừng...) qua bảng `ComponentBlock`, API `/api/component-blocks` và đồng bộ realtime `/api/realtime/sync`.
- **Phông chữ & Đồ họa**: Hỗ trợ tải tệp font (`.ttf`, `.otf`, `.woff2`), quét font hệ thống trên Chrome/Edge (`Local Font Access`, có fallback hướng dẫn trên trình duyệt khác), kho sticker/khung ảnh và tách nền ảnh AI.
- **Studio Engine Pro (AI nội bộ, không cần API key)**: Toàn bộ luồng AI Studio (`/api/ai/studio-design`) có fallback thuật toán khi Gemini hết quota/chưa cấu hình — phân tích bảng màu ảnh mẫu ngay trên trình duyệt (canvas) để tạo biến thể tiện ích, tái tạo thiệp từ ảnh/đường dẫn, chỉnh sửa canvas theo từ khóa (bảng màu, hiệu ứng rơi, căn giữa), gợi ý lời mời và thiết kế màn hình.
- **Tiện ích thiệp cưới**: Đĩa than phát nhạc, cánh hoa rơi Canvas tối ưu 30-35 FPS (tự tạm dừng khi ẩn tab), đồng hồ đếm ngược, bản đồ Google Maps, hộp mừng cưới VietQR, cá nhân hóa tên khách mời (`?guest=...`), RSVP & sổ lưu bút.

### 2. Bảng giá & Vòng đời lưu trữ tự động
- **Gói Miễn Phí (Free)**: Tối đa **300 lượt xem**, hiển thị công khai **30 ngày**, có watermark. Khi hết 30 ngày hoặc chạm 300 lượt xem, thiệp tự động chuyển sang **EXPIRED_BACKUP** (lưu trữ 30 ngày) rồi sang **ARCHIVED**.
- **Gói Thiệp Xinh (399.000đ / 12 tháng)**: Thời hạn **365 ngày** (+30 ngày backup), **không giới hạn lượt xem**, gỡ watermark, RSVP cơ bản, tối đa 12 ảnh, kho mẫu Basic.
- **Gói Trọn Vẹn (899.000đ / 12 tháng)**: Thời hạn **365 ngày** (+30 ngày backup), **không giới hạn lượt xem & số ảnh**, mở khóa toàn bộ kho template VIP, sổ khách + xuất Excel, RSVP nâng cao, QR mừng cưới, tên miền phụ, hỗ trợ ưu tiên.
- **Gói Trọn Gói (1.990.000đ)**: Toàn bộ quyền lợi Gói Trọn Vẹn + thiết kế riêng, in 100–200 thiệp giấy, thiệp cảm ơn, sơ đồ chỗ ngồi, QR check-in.
- **Mua lẻ Template VIP (30.000đ)**: Mở quyền sử dụng trọn đời 1 mẫu VIP cụ thể.
- **Dịch vụ thêm**: Tên miền riêng 150.000đ/năm, Xuất file in PDF/HD 30.000đ, Video thiệp MP4 150.000đ, Gói đồng hành thiết kế 499.000đ.
- **Gói cũ (grandfathering)**: `PLAN_ANNUAL_50K` (50.000đ, 365 ngày) và `PLAN_LIFETIME_VIP_200K` (200.000đ, vĩnh viễn, toàn bộ mẫu VIP) không còn bán mới nhưng vẫn được fulfillment xử lý và giữ nguyên quyền lợi cho đơn hàng/tài khoản lịch sử.
- **Cron dọn thiệp tự động**: Trên Vercel chạy hàng ngày lúc `01:00 UTC` qua `vercel.json` (`/api/cron/daily`, gọi lại `/api/cron/sites-sweep`); trên máy chủ Node.js tự quản lý (khi `VERCEL !== '1'`) chạy qua `src/instrumentation.ts` mỗi 6 giờ mặc định (tùy chỉnh bằng `SWEEP_INTERVAL_MINUTES` hoặc tắt bằng `DISABLE_INTERNAL_CRON=true`).

### 3. Thanh toán VietQR + SePay & Thông báo Email / Zalo
- Tạo đơn hàng & mã VietQR tự động (`/api/payments/create-order`), kích hoạt gói nguyên tử qua webhook SePay (`/api/payments/sepay/webhook`) kèm kiểm tra idempotency theo `providerTxnId`.
- Hệ thống thông báo đa kênh (`src/lib/notifications.ts`) với chống gửi trùng qua bảng `NotificationLog`:
  - Thanh toán đơn hàng thành công (`ORDER_PAID`)
  - Thiệp sắp hết hạn trong 3 ngày (`SITE_EXPIRING_SOON`)
  - Thiệp sắp chạm giới hạn 300 lượt xem (`SITE_NEAR_VIEW_LIMIT`)
  - Thiệp chuyển sang Backup / Lưu kho (`SITE_EXPIRED_BACKUP`, `SITE_ARCHIVED`)
  - Có RSVP hoặc lời chúc mới (`NEW_RSVP`, `NEW_WISH`)

### 4. Bảng điều khiển Quản trị (`/admin`)
- Tuân thủ tuyệt đối chính sách **Zero-Mock**: 100% số liệu (đơn hàng, doanh thu, người dùng, thiệp cưới, mẫu thiết kế, phiên đăng nhập) truy vấn trực tiếp từ PostgreSQL qua Prisma ORM.
- Hỗ trợ quét vòng đời thủ công (`/api/admin/sites/sweep`), duyệt đơn, quản lý kho mẫu, thùng rác mẫu, font chữ, đồ họa và tiện ích.

### 5. Ứng dụng Desktop Tauri v2 (`src-tauri/`)
- WebView native Tauri v2 (`src-tauri/src/main.rs`) có màn hình chờ khởi động (`src-tauri/dist/index.html`).
- Tự động phát hiện và khởi chạy máy chủ LoveStory cục bộ nếu cổng `3000` chưa bật, đồng thời tự tắt tiến trình con khi đóng ứng dụng. Hỗ trợ trỏ tới server production qua biến môi trường `LOVESTORY_STUDIO_URL`.

---

## Khởi chạy & Kiểm thử

### 1. Cài đặt & chạy Web Development
```bash
bun install
bunx prisma generate
bunx prisma db push
bun dev
```

Các đường dẫn chính:
- **Trang chủ:** `http://localhost:3000`
- **Kho mẫu:** `http://localhost:3000/templates`
- **LoveStory Studio:** `http://localhost:3000/editor/studio`
- **Bảng điều khiển Admin:** `http://localhost:3000/admin`
- **Admin Studio:** `http://localhost:3000/admin/studio`

### 2. Chạy Unit Tests & Build Production
```bash
bun test          # Chạy bộ test thanh toán, vòng đời thiệp, khối mẫu & thông báo
bun run lint      # Kiểm tra ESLint
bun run build     # Build Next.js production
bun run start     # Chạy bản production
```

### 3. Chạy & Đóng gói Desktop App (Tauri)
```bash
bun run desktop:dev    # Chạy ứng dụng Desktop Tauri
bun run desktop:build  # Build binary release tại src-tauri/target/release/lovestory-studio-desktop.exe
```

---

## Biến môi trường quan trọng (`.env`)

| Nhóm | Biến môi trường | Mô tả |
| :--- | :--- | :--- |
| **Database** | `DATABASE_URL`, `DIRECT_URL` | Kết nối PostgreSQL (Prisma) |
| **Thanh toán** | `SEPAY_API_KEY`, `PAYMENT_BANK_ID`, `PAYMENT_BANK_ACCOUNT`, `PAYMENT_BANK_NAME` | Xác thực webhook SePay & tạo mã VietQR |
| **Cron** | `CRON_SECRET`, `SWEEP_INTERVAL_MINUTES`, `DISABLE_INTERNAL_CRON` | Bảo mật endpoint `/api/cron/daily` & `/api/cron/sites-sweep` và chu kỳ quét nội bộ trên server Node.js |
| **Email** | `RESEND_API_KEY` (hoặc `EMAIL_WEBHOOK_URL`), `NOTIFICATION_EMAIL_FROM` | Gửi email thông báo tự động |
| **Zalo** | `ZALO_OA_ACCESS_TOKEN`, `ZALO_ZNS_TEMPLATE_*` (hoặc `ZALO_WEBHOOK_URL`) | Gửi thông báo Zalo ZNS / webhook |
| **Desktop** | `LOVESTORY_STUDIO_URL`, `LOVESTORY_APP_DIR` | Tùy chỉnh URL Studio hoặc thư mục gốc cho app Tauri |
