# Cron Dọn Vòng Đời Thiệp, Email Nhắc Nâng Cấp & Đo Lường

## 1. Biến môi trường cần cấu hình

### Cron bảo mật
- `CRON_SECRET`: Chuỗi bí mật để xác thực `Authorization: Bearer <CRON_SECRET>` khi gọi `/api/cron/daily` hoặc `/api/cron/sites-sweep` trên môi trường production.

### Email thông báo (Resend hoặc Webhook riêng)
- `RESEND_API_KEY`: API key của Resend (gửi email thật qua `https://api.resend.com/emails`).
- `NOTIFICATION_EMAIL_FROM`: Địa chỉ người gửi, ví dụ `LoveStory <noreply@tenmiencuaban.vn>`.
- `EMAIL_WEBHOOK_URL` & `EMAIL_WEBHOOK_SECRET` *(tùy chọn thay thế Resend)*: Endpoint HTTP nhận payload `{ from, to, subject, html, text, eventType }`.
- Nếu chưa cấu hình `RESEND_API_KEY` và `EMAIL_WEBHOOK_URL`, hệ thống sẽ ghi trạng thái `SKIPPED` vào bảng `NotificationLog` và **không** đánh dấu `viewWarningSentAt` / `expiryWarningSentAt` để có thể gửi lại sau khi cấu hình.

### Zalo OA / ZNS *(tùy chọn)*
- `ZALO_OA_ACCESS_TOKEN` và `ZALO_ZNS_TEMPLATE_<EVENT_TYPE>` (ví dụ `ZALO_ZNS_TEMPLATE_ORDER_PAID`), hoặc `ZALO_WEBHOOK_URL` + `ZALO_WEBHOOK_SECRET`.

### Đo lường & Pixel (nạp trực tiếp trên các trang nền tảng khi cấu hình)
- `NEXT_PUBLIC_GA_ID`: Google Analytics 4 (`G-XXXXXXXXXX`)
- `NEXT_PUBLIC_FB_PIXEL_ID`: Facebook Pixel ID
- `NEXT_PUBLIC_TIKTOK_PIXEL_ID`: TikTok Pixel ID

---

## 2. Chạy tự động trên Vercel vs Server riêng (VPS / Windows)

- **Trên Vercel:** [vercel.json](../vercel.json) đã cấu hình chạy `/api/cron/daily` lúc `01:00 UTC` (tức `08:00` giờ Việt Nam) mỗi ngày và `/api/cron/sites-sweep` mỗi 6 giờ.
- **Trên Linux VPS (crontab):**
  ```bash
  0 1 * * * curl -fsS -H "Authorization: Bearer YOUR_CRON_SECRET" https://tenmiencuaban.vn/api/cron/daily >/dev/null
  ```
- **Trên Windows Server (Task Scheduler / PowerShell):**
  ```powershell
  powershell.exe -NoProfile -Command "Invoke-RestMethod -Uri 'https://tenmiencuaban.vn/api/cron/daily' -Headers @{ Authorization = 'Bearer YOUR_CRON_SECRET' }"
  ```
