# Kế hoạch nâng cấp thương mại LoveStory (Nhánh thiệp cưới online)

> Ngày lập: 23/12/2026
> Phạm vi: định vị, bảng giá, tính năng cần bổ sung, kênh đối tác, in ấn, lộ trình 90 ngày và KPI.
> Ràng buộc: giữ nguyên **Zero-Mock Policy**, thương hiệu **LoveStory** (không dùng "CineLove"), không phá vỡ dữ liệu/đơn hàng cũ.
> Các con số doanh thu/chi phí là **giả định để kiểm chứng**, không phải cam kết.

---

## 1. Chẩn đoán hiện trạng

### 1.1 Đang có (điểm mạnh cần giữ)

| Nhóm | Hiện trạng trong code |
|---|---|
| Trình thiết kế | LoveStory Studio kéo-thả, undo/redo, mobile/desktop, widget cưới (đĩa than, cánh hoa, đếm ngược, bản đồ, VietQR, cá nhân hóa `?to=`/`?guest=`, RSVP, lưu bút) |
| Thương mại | Free (300 view / 30 ngày) → Backup 30 ngày → Archive; `PLAN_ANNUAL_50K` (50.000đ), `PLAN_LIFETIME_VIP_200K` (200.000đ), `SINGLE_TEMPLATE_VIP` (30.000đ); add-on: tên miền riêng 150k, xuất PDF in 30k, video MP4 100k, album 20k, hỗ trợ thiết kế 300k (`src/lib/payments/config.ts`) |
| Đối tác & giới thiệu | `Coupon.partnerName` (studio/planner/nhà hàng), referral 10% (`src/lib/payments/coupons.ts`) |
| Hạ tầng | SePay VietQR webhook + idempotency, cron vòng đời (`/api/cron/daily`, `/api/cron/sites-sweep`), email Resend/Zalo ZNS, R2, Tauri desktop, guest-viewer Astro, SEO `/mau-thiep/[slug]`, blog, trang pháp lý |
| Quản trị | Admin zero-mock: đơn hàng, user, site, template, coupon, review, session, backup |
| Chất lượng | `bun test`: 37 pass / 9 skip / 0 fail; không còn chuỗi "CineLove" trong `src` |

### 1.2 Vấn đề thương mại (lý do cần nâng cấp)

1. **Giá quá thấp so với giá trị**: 50k/năm và 200k trọn đời là giá "mẫu thiệp", không phải giá "giải pháp thiệp cưới + quản lý khách mời". Hoa hồng đối tác 20% của đơn 200k chỉ còn 40k — không đủ bù công chăm sóc.
2. **Nặng trình thiết kế, nhẹ quản lý khách mời**: `StudioRightInspector.tsx` ~419KB, `StudioMobileBottomSheet.tsx` ~265KB, `StudioWidgetRenderer.tsx` ~165KB; trong khi schema chỉ có `RsvpResponse` (tên, SĐT, tham dự, số người, eventTarget) và `WishMessage`. **Chưa có** bảng `Guest` (danh sách khách chủ động), theo dõi đã xem/chưa xem, sơ đồ bàn, check-in, sổ tiền mừng.
3. **Công cụ khách mời mới ở mức tiện ích admin**: `admin/guests/GuestsManagerClient.tsx` tạo link cá nhân hóa từ textarea dán tay (có sẵn vài tên mẫu mặc định — nên bỏ để đúng tinh thần zero-mock), không lưu DB, không theo dõi trạng thái.
4. **Chưa có kênh phân phối thật**: coupon đối tác có nhưng chưa có trang `/doi-tac`, media kit, portal đối tác, báo cáo hoa hồng.
5. **Chưa có in ấn**: chỉ có "Xuất thiệp in PDF/HD 30k" — không phải đặt in & giao thiệp. Đây là khác biệt lớn nhất giữa gói 200k và gói 1–2 triệu của đối thủ.
6. **Thông điệp trang chủ** đang bán "cảm xúc / thành phim" (`src/app/page.tsx`), chưa nói lý do trả tiền: không sót khách, đặt bàn chuẩn, tiết kiệm tiền nhà hàng, xong trong 24h.
7. **Chưa xác nhận có doanh thu thật**: `.env` đang `NEXT_PUBLIC_APP_URL=http://localhost:3000`, app chưa chạy. Trước khi thêm feature phải biết đã có bao nhiêu đơn trả tiền thật.

---

## 2. Định vị & thông điệp mới

**Câu định vị:**
> LoveStory — Thiệp cưới online cao cấp, giao trong 24 giờ, kèm quản lý khách mời và thiệp in đồng bộ.

**3 lý do mua (dùng xuyên suốt landing, bảng giá, Zalo, TikTok):**
1. **Không sót khách** — danh sách khách mời + RSVP + theo dõi đã xem/chưa xem + nhắc khách tự động.
2. **Đặt bàn chuẩn, tiết kiệm tiền nhà hàng** — tổng hợp số người tham dự, sơ đồ bàn, check-in QR.
3. **Đẹp và nhanh** — thiệp được thiết kế riêng/duyệt trong 24–48h, đồng bộ với ảnh pre-wedding và thiệp in.

**Không làm:** đừng định vị bằng "kho mẫu miễn phí" hay "AI tạo thiệp" — đó là nơi Canva/AI thắng.

---

## 3. Bảng giá mới (đề xuất test 60–90 ngày)

> **Trạng thái:** Phase 1 (bảng giá 399k / 899k / 1.990k, add-on mới, grandfathering gói cũ) đã được triển khai trong code — nguồn sự thật tại `src/lib/payments/config.ts`. Các mục P0 về sổ khách/RSVP nâng cao/in ấn vẫn là việc của các phase sau.

### 3.1 Ba gói chính

| | **Khám Phá (Free)** | **Thiệp Xinh** | **Trọn Vẹn** ⭐ | **Trọn Gói** |
|---|---|---|---|---|
| Giá | 0đ | **399.000đ** / 12 tháng | **899.000đ** / 12 tháng | **1.990.000đ** / trọn gói |
| Đối tượng | Dùng thử, viral | Cặp đôi tiết kiệm, đám nhỏ | **Best-seller** — đa số cặp đôi đô thị | Cần làm hộ + in ấn |
| Lượt xem | 300 | Không giới hạn | Không giới hạn | Không giới hạn |
| Thời gian công khai | 30 ngày (+30 backup) | 12 tháng | 12 tháng | 12 tháng + lưu trữ kỷ niệm |
| Watermark "Tạo bởi LoveStory" | Có | Không | Không | Không |
| Mẫu | Free + Basic | 1 mẫu (Free/Basic) | Toàn bộ Basic + VIP | Thiết kế riêng theo ý tưởng |
| Ảnh | Tối đa 6 | Tối đa 12 | Không giới hạn (nén tự động) | Không giới hạn |
| RSVP | Cơ bản (tên, tham dự, số người) | Cơ bản | **Nâng cao** (người đi cùng, ăn chay, lời chúc, nhóm khách) | Nâng cao |
| Sổ khách + xuất Excel/CSV | Không | Không | **Có** | **Có** + sơ đồ bàn |
| Theo dõi đã xem/chưa xem | Không | Không | **Có** (link cá nhân hóa) | **Có** |
| QR mừng cưới | Có (widget) | Có | Có + **sổ ghi nhận tiền mừng** | Có + sổ ghi nhận |
| Tên miền phụ riêng | Không | Không | **Có** (miễn phí) | Có (hoặc tên miền riêng) |
| Số lần sửa | — | 3 | 5 | Không giới hạn trong phạm vi concept |
| Hỗ trợ | FAQ | Zalo (giờ hành chính) | Zalo ưu tiên (< 2h) | 1-1 qua Zalo, hỗ trợ ngày cưới |
| Thiệp in đồng bộ | Không | Đặt thêm | Đặt thêm (ưu đãi) | **100–200 thiệp in** (hoặc voucher) |
| QR check-in | Không | Không | Không | **Có** |
| Thiệp báo hỷ sau cưới | Không | Add-on | Add-on | **Tặng kèm** |

### 3.2 Add-on (điều chỉnh)

| Add-on | Giá hiện tại | Đề xuất | Ghi chú |
|---|---|---|---|
| Tên miền riêng | 150k/năm | Giữ 150k (đã gồm trong Trọn Vẹn) | Chỉ bán cho gói thấp hơn |
| Xuất thiệp in PDF/HD | 30k | Giữ 30k | Phễu dẫn tới dịch vụ in |
| Video thiệp MP4 | 100k | 150k | Biên tốt, dễ bán kèm |
| Mở rộng album | 20k | Bỏ (đã unlimited ở gói trả phí) | Giảm rối |
| Gói đồng hành thiết kế | 300k | **499k** | Hoặc nâng cấp lên Trọn Vẹn (899k) |
| **In thiệp (mới)** | — | Báo giá theo SL, VD 100 thiệp từ 1,2–2,5tr | Hợp tác xưởng in, không tồn kho |
| Thiệp báo hỷ | — | 299k | Bán sau cưới, tận dụng dữ liệu |
| Sơ đồ bàn | — | 299k | Add-on cho gói Trọn Vẹn |

### 3.3 Nguyên tắc chuyển đổi giá (không phá dữ liệu cũ)

- **Grandfathering**: user đã mua `PLAN_ANNUAL_50K` / `PLAN_LIFETIME_VIP_200K` / `SINGLE_TEMPLATE_VIP` giữ nguyên quyền lợi đã mua; không đổi tên order type cũ trong DB.
- **Thêm order type mới** thay vì sửa type cũ, ví dụ: `PLAN_PREMIUM_399K`, `PLAN_COMPLETE_899K`, `PLAN_FULLSERVICE_1990K`, `ADDON_PRINTING`, `ADDON_SEATING_MAP`, `ADDON_THANKYOU_CARD`. Giữ các type cũ trong `getOrderTypeLabel` và fulfillment để đọc đơn lịch sử.
- **Giá lấy từ một nguồn duy nhất**: `src/lib/payments/config.ts` (`PUBLIC_PRICES`, `ADDONS`, `PAYMENT_CONFIG`). Không hardcode giá ở page/component.
- **Cập nhật tài liệu luật**: mục 3 trong `AGENTS.md` và `CLAUDE.md` (chính sách bảng giá) phải sửa cùng lúc với code để agent sau không làm ngược.
- **Gói VIP trọn đời 200k**: rút khỏi trang bán (hoặc đổi thành "Trọn đời cho 1 thiệp" = 599k) sau khi đã có gói mới; không quảng bá "trọn đời toàn nền tảng" nữa.
- **Đo lường**: trước khi đổi, ghi lại baseline (số đơn, AOV, tỷ lệ chốt nếu có) để so sánh sau 30/60/90 ngày.

### 3.4 Tác động kỹ thuật khi đổi giá (danh sách file cần rà)

- `src/lib/payments/config.ts` — nguồn giá, ADDONS, nhãn order type.
- `src/lib/payments/fulfillment.ts` — kích hoạt gói mới, quyền lợi theo gói.
- `src/app/api/payments/create-order/route.ts` — nhận order type mới, tính giá, validate coupon.
- `src/app/api/payments/sepay/webhook/route.ts` — không cần đổi logic nếu fulfillment tách đúng.
- `src/app/bang-gia/page.tsx` — bảng giá, bảng so sánh, CTA.
- `src/components/**/UpgradeModal.tsx`, `src/app/dashboard/DashboardClient.tsx`, `src/app/(admin)/admin/AdminDashboardClient.tsx`, `UsersManagerClient.tsx`, `src/context/AuthContext.tsx`, `UserDropdown.tsx`, `EditorSidebar.tsx`, `StudioTopBar.tsx` — nhãn gói, logic hiển thị quyền lợi.
- `src/lib/notifications.ts` — nội dung email/Zalo nhắc nâng cấp (đang nhắc "50.000đ", "200.000đ").
- `src/lib/siteLifecycleSweep.ts` — kiểm tra logic giới hạn view/thời hạn theo gói mới (Free giữ nguyên).
- `tests/payment-fulfillment.integration.test.ts`, `tests/payment-webhook.test.ts`, `tests/site-lifecycle.test.ts`, `tests/e2e-journey-and-security.test.ts`, `tests/security-and-coupons.test.ts` — cập nhật kỳ vọng giá/order type.
- `prisma/seed.ts` — dữ liệu mẫu (nếu có giá).
- `README.md`, `AGENTS.md`, `CLAUDE.md` — tài liệu bảng giá.

> Cách rà nhanh: `grep -rn "ANNUAL_50K\|LIFETIME_VIP_200K\|SINGLE_TEMPLATE_VIP\|50\.000\|200\.000" src tests prisma`.

---

## 4. Tính năng cần bổ sung

### P0 — Làm ngay (1–2 tuần) để bán được gói 899k

| # | Tính năng | Mô tả | Chạm vào đâu |
|---|---|---|---|
| 1 | **Sổ khách mời (Guest list)** | Chủ thiệp thêm/sửa/xóa khách, nhập hàng loạt từ textarea/CSV, gán nhóm (gia đình, bạn bè, đồng nghiệp, họ hàng), ghi chú. Lưu DB thật. | Schema mới `Guest`; API `/api/sites/[slug]/guests`; UI trong dashboard |
| 2 | **Link cá nhân hóa + theo dõi** | Mỗi khách có link riêng (`?to=...&g=token`), ghi nhận `firstViewedAt`, `viewCount`, trạng thái RSVP. Dashboard hiển thị: đã xem / chưa xem / đã xác nhận / từ chối. | `Guest`, viewer `src/app/[slug]/page.tsx` hoặc `apps/guest-viewer` |
| 3 | **Xuất danh sách khách + RSVP (Excel/CSV)** | Xuất từ DB (không phải từ state tạm), gồm: tên, nhóm, SĐT, số người, tham dự, lời chúc, đã xem/chưa. | API export + UI dashboard/admin |
| 4 | **RSVP nâng cao** | Thêm trường: người đi cùng, ăn chay/kiêng, lời chúc, ai mời (nhà trai/nhà gái). Tổng hợp số người dự kiến theo nhóm. | `RsvpResponse` + form RSVP + dashboard |
| 5 | **Sổ tiền mừng** | Ghi nhận tiền mặt/chuyển khoản theo khách, tổng thu, đối chiếu QR. Tôn trọng phong tục: chỉ là sổ nội bộ của chủ thiệp, không công khai. | Schema `GiftRecord`; UI dashboard |
| 6 | **Bỏ dữ liệu mẫu trong admin guests** | Xóa default names `Anh Nam / Chị Lan...` trong `GuestsManagerClient.tsx` để đúng Zero-Mock. | `src/app/(admin)/admin/guests/GuestsManagerClient.tsx` |
| 7 | **Chặn tính năng theo gói** | Gói Thiệp Xinh: RSVP cơ bản; Trọn Vẹn: sổ khách, QR mừng cưới, tên miền phụ, RSVP nâng cao. Free: watermark + giới hạn như hiện tại. | `Site`/`User` entitlements + API guards |

**Schema gợi ý (Prisma, thêm mới — không sửa bảng cũ theo cách phá vỡ):**

```prisma
model Guest {
  id             String    @id @default(cuid())
  siteId         String
  name           String
  phone          String?
  group          String?   // Nhà trai | Nhà gái | Bạn bè | Đồng nghiệp...
  partySize      Int?      // số người dự kiến
  note           String?
  personalToken  String    @unique
  linkFirstViewedAt DateTime?
  linkViewCount  Int       @default(0)
  rsvpStatus     String    @default("PENDING") // PENDING | ATTENDING | DECLINED
  tableName      String?
  checkedInAt    DateTime?
  createdAt      DateTime  @default(now())

  site Site @relation(fields: [siteId], references: [id], onDelete: Cascade)

  @@index([siteId])
  @@index([siteId, rsvpStatus])
}

model GiftRecord {
  id          String   @id @default(cuid())
  siteId      String
  guestName   String?
  amount      Int
  method      String   @default("CASH") // CASH | TRANSFER
  note        String?
  receivedAt  DateTime @default(now())

  site Site @relation(fields: [siteId], references: [id], onDelete: Cascade)

  @@index([siteId])
}
```

> `RsvpResponse` có thể thêm `guestId String?` và `dietaryNote String?`; giữ nguyên các cột cũ để tương thích.
> Gói "Trọn Gói" cần quyền lợi theo từng thiệp → thêm `Site.tier String @default("FREE")` (hoặc bảng `SiteEntitlement`) thay vì chỉ dựa vào `User.plan`.

### P1 — Sau khi có 10 đơn đầu (tuần 3–6)

| # | Tính năng | Mô tả |
|---|---|---|
| 8 | **Sơ đồ bàn** | Gán khách vào bàn, kéo-thả hoặc nhập số bàn, xuất danh sách bàn cho nhà hàng. Bán add-on 299k / gói Trọn Gói. |
| 9 | **QR check-in** | Trang check-in đơn giản trên điện thoại (quét QR/link của khách hoặc tìm tên), đếm số đã đến theo bàn. |
| 10 | **Thiệp báo hỷ** | Nhân bản thiệp sau cưới, đăng ảnh cưới, gửi lời cảm ơn. Add-on 299k. |
| 11 | **Trang đối tác `/doi-tac`** | Giới thiệu chương trình, form đăng ký, media kit, mã giới thiệu riêng, chính sách hoa hồng 15–25%. |
| 12 | **Báo cáo đối tác** | Thống kê đơn theo `Coupon.partnerName`/mã giới thiệu, số tiền hoa hồng phải trả. Có thể làm báo cáo admin trước, portal sau. |
| 13 | **Quy trình in ấn** | Form đặt in (số lượng, chất liệu, địa chỉ), trạng thái đơn in, đối tác xưởng in. Bảng `PrintOrder`. |
| 14 | **Nhắc khách tự động** | Email/Zalo nhắc khách chưa xác nhận trước ngày cưới 7/3 ngày (dùng hạ tầng `notifications.ts` sẵn có). |

### P2 — Khi đã ổn định (sau 90 ngày)

- Zalo Mini App / Zalo OA gửi thiệp trực tiếp.
- Cổng đối tác tự phục vụ (đăng nhập, xem hoa hồng, tạo mã).
- Gợi ý lời mời bằng AI (không phải trọng tâm bán hàng).
- Mở rộng sang sự kiện khác (sinh nhật, tốt nghiệp) **chỉ khi** nhánh cưới đã có lãi ổn định.

### Không làm ở giai đoạn này

- Không thêm widget/editor feature (trừ bugfix).
- Không build thêm AI design, không làm app mobile native mới.
- Không làm marketplace mẫu cho designer.
- Không chạy quảng cáo đại trà trước khi landing + gói 899k + sổ khách sẵn sàng.

---

## 5. Kênh phân phối & in ấn

### 5.1 Đối tác (ưu tiên số 1)

- **Đối tượng**: photographer cưới, wedding planner, tiệm áo cưới, tiệm in thiệp, nhà hàng tiệc cưới.
- **Đề nghị**: hoa hồng 15–25% (hoặc giá sỉ), mã coupon riêng có `partnerName`, media kit (2 link demo + bảng giá + mẫu thiệp thật), làm miễn phí 2–3 đám đầu để lấy case study.
- **Việc cần làm trong code**: trang `/doi-tac`; mã coupon đã có sẵn ở admin (`CouponsManagerClient`); bổ sung báo cáo theo đối tác; hiển thị `partnerName` trong đơn hàng admin (đã có trong schema `Coupon`).
- **KPI kênh**: số đối tác ký, số đơn/đối tác/tháng, % doanh thu từ đối tác.

### 5.2 In ấn

- Hợp tác 1–2 xưởng in (không tồn kho): khách đặt trên LoveStory → xưởng in & giao.
- Gói "Trọn Gói" 1.990k gồm 100–200 thiệp in; gói thấp hơn mua add-on.
- Cần: form đặt in, bảng giá theo số lượng/chất liệu, trạng thái đơn, xác nhận mẫu in (proof) qua Zalo/email.

### 5.3 Nội dung & phễu

- **Thông điệp**: "không sót khách", "đặt bàn chuẩn", "xong trong 24h".
- **SEO**: giữ `/mau-thiep/[slug]`; thêm trang so sánh "thiệp in vs thiệp online", "checklist khách mời", "cách tính số bàn tiệc cưới" dẫn về gói 899k.
- **TikTok/Reels**: quay quá trình làm thiệp thật, before/after, mẹo khách mời.
- **Referral** (đã có 10%): hiển thị "Powered by LoveStory" ở gói Free; mã giới thiệu cho cặp đôi; voucher cả hai bên.
- **Social proof**: chỉ dùng review thật từ bảng `Review` (đã có `Testimonials.tsx` đọc DB — đúng Zero-Mock).

---

## 6. Lộ trình 90 ngày

Giả định: 1–2 người, có AI hỗ trợ code, ngân sách marketing test 3–5tr/tháng.

| Tuần | Việc chính | Đầu ra kiểm tra được |
|---|---|---|
| 1 | Chốt giá & gói; cập nhật `config.ts` + fulfillment + bảng giá + tài liệu luật; sửa nhanh toàn bộ nhãn giá; thêm gói mới nhưng **giữ** order type cũ | Trang `/bang-gia` hiển thị gói mới; test cũ pass; đơn cũ vẫn đọc được |
| 1–2 | Phỏng vấn 10 cặp đôi sắp cưới + 5 photographer/planner/tiệm in; khảo sát giá 10 đối thủ; ghi lại baseline | Báo cáo 1 trang: giá thị trường, nỗi đau, mức sẵn sàng trả |
| 2–3 | Làm P0: `Guest` + sổ khách + link cá nhân hóa theo dõi + RSVP nâng cao + xuất CSV + sổ tiền mừng; bỏ dữ liệu mẫu admin guests | 1 thiệp thật chạy trọn luồng: thêm 50 khách → gửi link → xem ai đã xem → RSVP → xuất Excel |
| 3–4 | Trang `/doi-tac` + media kit; liên hệ 20–30 đối tác; chốt 3–5 đối tác thử | 3–5 mã coupon đối tác được tạo; 2–3 đám cưới beta |
| 4–5 | Landing page bán gói 899k (hoặc cập nhật trang chủ) với thông điệp mới; form đặt cọc/đặt hàng | Landing có CTA thanh toán thật (VietQR/SePay) |
| 5–6 | Chạy beta giá ưu đãi cho 5–10 đám cưới thật; thu feedback; sửa UX; xin testimonial + ảnh thật | 5–10 đơn thật (có thể giá ưu đãi), 3 testimonial |
| 6–8 | P1: sơ đồ bàn, QR check-in, thiệp báo hỷ, báo cáo đối tác, quy trình in ấn với 1 xưởng in | Đơn in đầu tiên giao đúng hẹn; báo cáo hoa hồng chạy |
| 8–10 | Đẩy kênh: content TikTok/Reels, group cưới, SEO; tối ưu tỷ lệ chuyển đổi landing; test ads 3–5tr | CAC, tỷ lệ chốt, AOV theo nguồn |
| 10–12 | Đánh giá 90 ngày theo KPI; quyết định scale/điều chỉnh; chuẩn bị Tết 2028 và mùa cưới | Báo cáo go/no-go |

---

## 7. KPI & tiêu chí go/no-go

### 7.1 Chỉ số theo dõi (bắt buộc có số thật từ DB, không ước lượng)

- Lead/tuần theo nguồn (đối tác, SEO, TikTok, referral, ads).
- Tỷ lệ chốt = đơn PAID / lead.
- AOV (giá trị đơn trung bình).
- Doanh thu theo gói và theo add-on.
- CAC theo kênh; % đơn từ đối tác.
- Tỷ lệ referral (đơn có mã giới thiệu).
- Thời gian draft → giao; số lần sửa/đơn.
- Tỷ lệ khách quay lại giới thiệu (hoặc số voucher được dùng).

### 7.2 Mốc 90 ngày

| Mốc | Mục tiêu tối thiểu | Nếu không đạt |
|---|---|---|
| 30 ngày | 10 đơn trả phí đầu tiên; 3 đối tác ký; 5 testimonial | Xem lại thông điệp/giá/kênh, chưa scale ads |
| 60 ngày | AOV ≥ 700k; CAC ≤ 150k; 20–25 đơn/tháng; 30% đơn từ đối tác | Cắt kênh kém, dồn vào đối tác + referral |
| 90 ngày | 30–40 đơn/tháng; NPS ≥ 8; lợi nhuận gộp dương sau chi phí cố định | Cân nhắc pivot sang white-label/B2B hoặc thu hẹp phạm vi |

> Lưu ý mùa vụ: Tết Đinh Mùi 2027 (mùng 1 khoảng 06/02/2027) đã quá gần để làm chiến dịch Tết tử tế. Mục tiêu thực tế là **mùa cưới tháng 3–5/2027**, sau đó chuẩn bị Tết 2028.

---

## 8. Rủi ro & giảm thiểu

| Rủi ro | Giảm thiểu |
|---|---|
| Đổi giá làm mất khách cũ / lỗi đơn cũ | Grandfathering; thêm order type mới; test kỹ fulfillment; backup DB trước migration (`/api/admin/backup` đã có) |
| Khách so giá với mẫu 50k ngoài thị trường | Bán gói + kết quả (sổ khách, RSVP, tiết kiệm tiền bàn); không bán "mẫu" |
| Chưa có đơn thật, đổ tiền vào ads sớm | Chỉ scale ads khi CAC < 30% AOV trong 2 tuần liên tiếp |
| Đối tác hứa nhưng không giới thiệu khách | Hợp đồng thử 1 tháng, mã riêng, hoa hồng minh bạch; làm miễn phí đám đầu để tạo niềm tin |
| In ấn giao trễ | Chọn xưởng có SLA, chốt proof trước khi in, dự phòng 5–7 ngày trước cưới |
| Dữ liệu khách mời nhạy cảm | Chỉ thu thập tối thiểu; chính sách riêng tư; xóa theo yêu cầu; tuân thủ Luật BVDLCN 2025 / NĐ 356/2025/NĐ-CP |
| Bản quyền ảnh pre-wedding | Điều khoản yêu cầu khách xác nhận quyền sử dụng ảnh |
| Khối lượng code lớn, file 400KB+ | Không thêm feature vào file khổng lồ; tách dần khi sửa; giữ test xanh trước mỗi lần deploy |
| 9 test đang skip | Rà lại lý do skip trước khi đổi pricing; bật lại nếu môi trường cho phép |

---

## 9. Việc cần chủ dự án quyết trước khi triển khai

1. **Giá**: chốt 399k / 899k / 1.990k hay test 499k / 999k / 2.490k? (Đề xuất: bắt đầu 399/899/1.990, A/B sau 60 ngày.)
2. **Có làm in ấn ngay không** hay chỉ bán online + "xuất PDF" trong 60 ngày đầu?
3. **Ngân sách marketing test** hàng tháng (đề xuất 3–5tr) và thời gian bạn có thể bỏ ra mỗi tuần cho sales/đối tác.
4. **Có giữ gói 200k trọn đời** cho user cũ không? (Đề xuất: giữ quyền lợi user cũ, ngừng bán mới.)
5. **Ai làm vận hành** (trả lời Zalo, duyệt thiệp, làm proof in) trong mùa cao điểm?

---

## 10. Tóm tắt 1 dòng

Nền tảng đã đủ mạnh về kỹ thuật; đòn bẩy lớn nhất trong 90 ngày tới là **tái định giá + bổ sung sổ khách/RSVP nâng cao + mở kênh đối tác + in ấn**, chứ không phải thêm tính năng thiết kế.
