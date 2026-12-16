const isProduction = process.env.NODE_ENV === 'production';

export type AddonOrderType =
  | 'ADDON_CUSTOM_DOMAIN'
  | 'ADDON_PRINT_EXPORT'
  | 'ADDON_VIDEO'
  | 'ADDON_EXTRA_ALBUM'
  | 'ADDON_DESIGN_SUPPORT';

export type PlanOrderType =
  | 'PLAN_ANNUAL_50K'
  | 'PLAN_LIFETIME_VIP_200K'
  | 'SINGLE_TEMPLATE_VIP';

export type OrderType = PlanOrderType | AddonOrderType;

export interface AddonItem {
  type: AddonOrderType;
  name: string;
  shortName: string;
  description: string;
  price: number;
  unitLabel: string;
  deliveryNote: string;
}

export const ADDONS: AddonItem[] = [
  {
    type: 'ADDON_CUSTOM_DOMAIN',
    name: 'Tên Miền Riêng Cho Thiệp',
    shortName: 'Tên miền riêng',
    description:
      'Gắn tên miền riêng (ví dụ: minh-lan.vn) trỏ thẳng vào thiệp cưới thay cho đường dẫn mặc định.',
    price: 150000,
    unitLabel: '/ 1 năm',
    deliveryNote: 'Đội ngũ hỗ trợ cấu hình DNS sau khi thanh toán.',
  },
  {
    type: 'ADDON_PRINT_EXPORT',
    name: 'Xuất Thiệp In PDF / Ảnh HD',
    shortName: 'Xuất file in PDF/HD',
    description:
      'Xuất bản thiết kế từ Studio sang file PDF & ảnh độ phân giải cao chuẩn in ấn thiệp giấy.',
    price: 30000,
    unitLabel: '/ lượt',
    deliveryNote: 'Bàn giao file in qua email trong vòng 24 giờ.',
  },
  {
    type: 'ADDON_VIDEO',
    name: 'Video Thiệp Cưới Dọc (MP4)',
    shortName: 'Video thiệp MP4',
    description:
      'Dựng video thiệp cưới tỷ lệ 9:16 kèm nhạc nền và hiệu ứng để gửi nhanh qua Zalo, TikTok, Reels.',
    price: 100000,
    unitLabel: '/ video',
    deliveryNote: 'Hoàn thiện và gửi link tải MP4 trong 24–48 giờ.',
  },
  {
    type: 'ADDON_EXTRA_ALBUM',
    name: 'Mở Rộng Album Ảnh Cưới',
    shortName: 'Thêm album ảnh',
    description:
      'Tăng dung lượng và bổ sung thêm nhiều khung trình diễn ảnh chất lượng cao vào thiệp của bạn.',
    price: 20000,
    unitLabel: '/ thiệp',
    deliveryNote: 'Kích hoạt thủ công trên thiệp sau khi xác nhận đơn.',
  },
  {
    type: 'ADDON_DESIGN_SUPPORT',
    name: 'Gói Đồng Hành Thiết Kế',
    shortName: 'Gói đồng hành',
    description:
      'Chuyên viên thiết kế LoveStory hỗ trợ căn chỉnh bố cục, cắt ghép ảnh, nhập lời mời và hoàn thiện thiệp 1-1.',
    price: 300000,
    unitLabel: '/ trọn gói',
    deliveryNote: 'Liên hệ làm việc 1-1 qua Zalo/Email trong vòng 2 giờ.',
  },
];

export const PUBLIC_PRICES = {
  FREE: 0,
  ANNUAL_50K: 50000,
  LIFETIME_VIP_200K: 200000,
  SINGLE_TEMPLATE_VIP: 30000,
} as const;

export function resolveSingleTemplatePrice(dbPrice?: number | null): number {
  if (
    typeof dbPrice === 'number' &&
    Number.isFinite(dbPrice) &&
    dbPrice > 0 &&
    dbPrice < PUBLIC_PRICES.LIFETIME_VIP_200K
  ) {
    return Math.round(dbPrice);
  }
  return PUBLIC_PRICES.SINGLE_TEMPLATE_VIP;
}

export const PAYMENT_CONFIG = {
  bankId: process.env.ADMIN_BANK_ID || 'MB',
  bankAccount: process.env.ADMIN_BANK_ACCOUNT || (isProduction ? '' : '0388999999'),
  bankName: process.env.ADMIN_BANK_NAME || 'LOVESTORY VIETNAM',
  sepayApiKey: process.env.SEPAY_API_KEY || (isProduction ? '' : 'lovestory_dev_sepay_webhook_key'),
  hasConfiguredBank: Boolean(process.env.ADMIN_BANK_ID && process.env.ADMIN_BANK_ACCOUNT),
  prices: {
    ANNUAL_50K: PUBLIC_PRICES.ANNUAL_50K,
    LIFETIME_VIP_200K: PUBLIC_PRICES.LIFETIME_VIP_200K,
    DEFAULT_TEMPLATE_VIP: PUBLIC_PRICES.SINGLE_TEMPLATE_VIP,
  },
};

export function isAddonOrderType(type: string): type is AddonOrderType {
  return ADDONS.some((a) => a.type === type);
}

export function getAddonByType(type: string): AddonItem | undefined {
  return ADDONS.find((a) => a.type === type);
}

export function getOrderTypeLabel(type: string): string {
  if (type === 'PLAN_LIFETIME_VIP_200K') return 'Gói VIP Trọn Đời (200.000 đ)';
  if (type === 'PLAN_ANNUAL_50K') return 'Gói Chuẩn 1 Năm (50.000 đ)';
  if (type === 'SINGLE_TEMPLATE_VIP') return 'Mua Lẻ Template VIP (30.000 đ)';
  const addon = getAddonByType(type);
  if (addon) return `${addon.name} (${addon.price.toLocaleString('vi-VN')} đ)`;
  return type;
}
