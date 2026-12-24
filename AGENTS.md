<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# LUẬT VÀ QUY TẮC PHÁT TRIỂN DỰ ÁN LOVESTORY (PROJECT RULES)

## 1. TUYỆT ĐỐI KHÔNG SỬ DỤNG DỮ LIỆU ẢO TRONG TOÀN BỘ DỰ ÁN (ZERO-MOCK POLICY)
- **Dữ liệu thật 100% từ Database**: Mọi trang trong dự án — đặc biệt là Bảng Điều Khiển Quản Trị `http://localhost:3000/admin`, Quản lý đơn hàng `/admin/orders`, Quản lý thành viên `/admin/users`, Quản lý thiệp cưới `/admin/sites`, Quản lý templates `/admin/templates` — BẮT BUỘC phải lấy số liệu thực tế được truy vấn trực tiếp từ cơ sở dữ liệu (PostgreSQL qua Prisma ORM).
- **Nghiêm cấm bịa đặt số liệu (No Fake / Hardcoded / Random Metrics)**:
  * Tuyệt đối không hardcode mảng dữ liệu ảo, số doanh thu ảo, số lượng views ảo, số lượng user ảo.
  * Tuyệt đối không sử dụng `Math.random` để sinh số lượt xem (views), số lượt thích (likes), hay số đơn hàng giả lập. Khi tạo mẫu mới hoặc tạo thiệp mới, lượt xem và lượt thích phải khởi tạo bằng 0.
- **Xử lý trung thực trạng thái rỗng (Honest Empty State)**:
  * Khi cơ sở dữ liệu chưa có bản ghi (ví dụ: chưa có đơn hàng, chưa có thiệp cưới, chưa có lời chúc), hệ thống PHẢI hiển thị giao diện trạng thái rỗng (Empty State) rõ ràng: *"Chưa có đơn hàng nào trong cơ sở dữ liệu"*, tuyệt đối KHÔNG render danh sách ảo để che mắt người dùng.

## 2. QUY CHUẨN THƯƠNG HIỆU (BRANDING)
- Tuyệt đối cấm sử dụng tên thương hiệu "CineLove" trong bất kỳ văn bản giao diện, thông báo, code hay database.
- Tên thương hiệu duy nhất của dự án là **LoveStory** (LoveStory Wedding & Events).

## 3. CHÍNH SÁCH BẢNG GIÁ & VÒNG ĐỜI LƯU TRỮ (PRICING & DATA LIFECYCLE)
- **Gói Miễn Phí (Free)**: Tối đa 300 lượt xem (views), lưu trữ mở công khai 1 tháng (30 ngày). Sau 30 ngày (hoặc khi vượt 300 views), tự động chuyển sang trạng thái Backup trong cơ sở dữ liệu thêm 1 tháng cho khách hàng trước khi lưu kho (Archive). Có watermark "Tạo bởi LoveStory".
- **Gói Thiệp Xinh (`PLAN_PREMIUM_399K`, 399.000 đ / 12 tháng)**: Thời hạn 365 ngày (+30 ngày backup), KHÔNG GIỚI HẠN lượt xem (`maxViews: -1`), gỡ watermark, RSVP cơ bản, tối đa 12 ảnh, kho mẫu Basic.
- **Gói Trọn Vẹn (`PLAN_COMPLETE_899K`, 899.000 đ / 12 tháng)**: Thời hạn 365 ngày (+30 ngày backup), KHÔNG GIỚI HẠN lượt xem & số ảnh, mở khóa toàn bộ kho template VIP, sổ khách + xuất Excel, RSVP nâng cao, QR mừng cưới, tên miền phụ, hỗ trợ ưu tiên.
- **Gói Trọn Gói (`PLAN_FULLSERVICE_1990K`, 1.990.000 đ)**: Toàn bộ quyền lợi Gói Trọn Vẹn + thiết kế riêng, in 100–200 thiệp giấy, thiệp cảm ơn, sơ đồ chỗ ngồi, QR check-in (phần in ấn/thiết kế xử lý thủ công).
- **Mua Lẻ Template VIP (30.000 đ)**: Mở quyền sử dụng trọn đời 1 template VIP cụ thể cho tài khoản.
- **Dịch vụ thêm đang bán**: Tên miền riêng 150.000 đ/năm, Xuất file in PDF/HD 30.000 đ, Video thiệp MP4 150.000 đ, Gói đồng hành thiết kế 499.000 đ.
- **Gói cũ (grandfathering — KHÔNG bán mới, vẫn tôn trọng)**: `PLAN_ANNUAL_50K` / `ANNUAL_50K` (50.000 đ, 365 ngày) và `PLAN_LIFETIME_VIP_200K` / `LIFETIME_VIP_200K` (200.000 đ, vĩnh viễn, toàn bộ mẫu VIP) vẫn được xử lý trong fulfillment, hiển thị nhãn và giữ nguyên quyền lợi cho đơn hàng/tài khoản lịch sử. Add-on `ADDON_EXTRA_ALBUM` (20.000 đ) đã ngừng bán nhưng vẫn nhận diện được. API tạo đơn hàng từ chối các gói/add-on legacy.
- **Nguồn sự thật duy nhất**: `src/lib/payments/config.ts` (`PLAN_DEFINITIONS`, `PUBLIC_PRICES`, `ADDONS`, `LEGACY_ADDONS`). Mã đơn: `LS399_`, `LS899_`, `LS1990_`, `LSTP_`, `LSAD_` (legacy: `LS50_`, `LS200_`).

## 4. BẢO VỆ HIỆU NĂNG & TÀI NGUYÊN HỆ THỐNG
- Không sử dụng `will-change: transform` trên các ảnh danh mục dài nhằm tránh tràn bộ nhớ VRAM của GPU.
- Mọi hiệu ứng hoạt họa (như cánh hoa rơi FallingPetals) phải được tối ưu FPS (tối đa 30-35 FPS) và tự động tạm dừng khi tab trình duyệt bị ẩn (`document.hidden`).
