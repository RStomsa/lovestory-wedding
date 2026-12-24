const isProduction = process.env.NODE_ENV === 'production';

/**
 * Account plans stored in User.plan.
 * ANNUAL_50K and LIFETIME_VIP_200K are legacy plans: no longer sold to new
 * customers, but still honored for existing users and historical orders.
 */
export type AccountPlan =
  | 'FREE'
  | 'ANNUAL_50K'
  | 'LIFETIME_VIP_200K'
  | 'PREMIUM_399K'
  | 'COMPLETE_899K'
  | 'FULLSERVICE_1990K';

export type AddonOrderType =
  | 'ADDON_CUSTOM_DOMAIN'
  | 'ADDON_PRINT_EXPORT'
  | 'ADDON_VIDEO'
  | 'ADDON_EXTRA_ALBUM'
  | 'ADDON_DESIGN_SUPPORT';

export type PlanOrderType =
  | 'PLAN_ANNUAL_50K'
  | 'PLAN_LIFETIME_VIP_200K'
  | 'PLAN_PREMIUM_399K'
  | 'PLAN_COMPLETE_899K'
  | 'PLAN_FULLSERVICE_1990K'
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

/**
 * Add-ons currently on sale (rendered on /bang-gia and in UpgradeModal).
 */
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
    price: 150000,
    unitLabel: '/ video',
    deliveryNote: 'Hoàn thiện và gửi link tải MP4 trong 24–48 giờ.',
  },
  {
    type: 'ADDON_DESIGN_SUPPORT',
    name: 'Gói Đồng Hành Thiết Kế',
    shortName: 'Gói đồng hành',
    description:
      'Chuyên viên thiết kế LoveStory hỗ trợ căn chỉnh bố cục, cắt ghép ảnh, nhập lời mời và hoàn thiện thiệp 1-1.',
    price: 499000,
    unitLabel: '/ trọn gói',
    deliveryNote: 'Liên hệ làm việc 1-1 qua Zalo/Email trong vòng 2 giờ.',
  },
];

/**
 * Add-ons retired from sale. Kept only so historical orders/coupons still
 * resolve a human-readable label and are recognized as add-ons.
 */
export const LEGACY_ADDONS: AddonItem[] = [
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
];

export interface PlanDefinition {
  orderType: PlanOrderType;
  plan: AccountPlan;
  name: string;
  shortLabel: string;
  price: number;
  codePrefix: string;
  /** Active duration in days; null = permanent (lifetime). */
  durationDays: number | null;
  /** Whether the plan unlocks every VIP template without buying it separately. */
  includesVipTemplates: boolean;
  /** Legacy plans are honored for existing orders/users but are no longer sold. */
  legacy: boolean;
}

export const PLAN_DEFINITIONS: PlanDefinition[] = [
  {
    orderType: 'PLAN_PREMIUM_399K',
    plan: 'PREMIUM_399K',
    name: 'Gói Thiệp Xinh',
    shortLabel: 'Thiệp Xinh (399k)',
    price: 399000,
    codePrefix: 'LS399',
    durationDays: 365,
    includesVipTemplates: false,
    legacy: false,
  },
  {
    orderType: 'PLAN_COMPLETE_899K',
    plan: 'COMPLETE_899K',
    name: 'Gói Trọn Vẹn',
    shortLabel: 'Trọn Vẹn (899k)',
    price: 899000,
    codePrefix: 'LS899',
    durationDays: 365,
    includesVipTemplates: true,
    legacy: false,
  },
  {
    orderType: 'PLAN_FULLSERVICE_1990K',
    plan: 'FULLSERVICE_1990K',
    name: 'Gói Trọn Gói',
    shortLabel: 'Trọn Gói (1.990k)',
    price: 1990000,
    codePrefix: 'LS1990',
    durationDays: 365,
    includesVipTemplates: true,
    legacy: false,
  },
  {
    orderType: 'PLAN_ANNUAL_50K',
    plan: 'ANNUAL_50K',
    name: 'Gói Chuẩn 1 Năm',
    shortLabel: 'Chuẩn 1 Năm (50k)',
    price: 50000,
    codePrefix: 'LS50',
    durationDays: 365,
    includesVipTemplates: false,
    legacy: true,
  },
  {
    orderType: 'PLAN_LIFETIME_VIP_200K',
    plan: 'LIFETIME_VIP_200K',
    name: 'Gói VIP Trọn Đời',
    shortLabel: 'VIP Trọn Đời (200k)',
    price: 200000,
    codePrefix: 'LS200',
    durationDays: null,
    includesVipTemplates: true,
    legacy: true,
  },
];

export const PUBLIC_PRICES = {
  FREE: 0,
  ANNUAL_50K: 50000,
  LIFETIME_VIP_200K: 200000,
  SINGLE_TEMPLATE_VIP: 30000,
  PREMIUM_399K: 399000,
  COMPLETE_899K: 899000,
  FULLSERVICE_1990K: 1990000,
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
    PREMIUM_399K: PUBLIC_PRICES.PREMIUM_399K,
    COMPLETE_899K: PUBLIC_PRICES.COMPLETE_899K,
    FULLSERVICE_1990K: PUBLIC_PRICES.FULLSERVICE_1990K,
  },
};

const PLAN_RANK: Record<AccountPlan, number> = {
  FREE: 0,
  ANNUAL_50K: 1,
  PREMIUM_399K: 2,
  COMPLETE_899K: 3,
  FULLSERVICE_1990K: 4,
  LIFETIME_VIP_200K: 5,
};

export function isAccountPlan(value: unknown): value is AccountPlan {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(PLAN_RANK, value);
}

export function getAccountPlanRank(plan: string): number {
  return isAccountPlan(plan) ? PLAN_RANK[plan] : 0;
}

export function isPaidAccountPlan(plan: string): boolean {
  return isAccountPlan(plan) && plan !== 'FREE';
}

export function getPlanDefinitionByOrderType(orderType: string): PlanDefinition | undefined {
  return PLAN_DEFINITIONS.find((d) => d.orderType === orderType);
}

export function getPlanDefinitionByPlan(plan: string): PlanDefinition | undefined {
  return PLAN_DEFINITIONS.find((d) => d.plan === plan);
}

/**
 * A paid plan is active when it is lifetime, or its planExpiresAt is unset
 * (treated as freshly activated, mirroring computeSiteLifecycleForPlan), or
 * its planExpiresAt is still in the future.
 */
export function isPlanActive(
  plan: string,
  planExpiresAt?: Date | string | null,
  now: Date = new Date()
): boolean {
  if (!isPaidAccountPlan(plan)) return false;
  const def = getPlanDefinitionByPlan(plan);
  if (!def) return false;
  if (def.durationDays === null) return true;
  if (!planExpiresAt) return true;
  return new Date(planExpiresAt).getTime() > now.getTime();
}

export function planIncludesVipTemplates(
  plan: string,
  planExpiresAt?: Date | string | null,
  now: Date = new Date()
): boolean {
  const def = getPlanDefinitionByPlan(plan);
  if (!def || !def.includesVipTemplates) return false;
  return isPlanActive(plan, planExpiresAt, now);
}

export function getAccountPlanLabel(plan: string): string {
  if (plan === 'FREE') return 'Miễn Phí';
  const def = getPlanDefinitionByPlan(plan);
  return def ? def.shortLabel : plan;
}

export function getPurchasableAddonByType(type: string): AddonItem | undefined {
  return ADDONS.find((a) => a.type === type);
}

export function getAddonByType(type: string): AddonItem | undefined {
  return ADDONS.find((a) => a.type === type) ?? LEGACY_ADDONS.find((a) => a.type === type);
}

export function isAddonOrderType(type: string): type is AddonOrderType {
  return ADDONS.some((a) => a.type === type) || LEGACY_ADDONS.some((a) => a.type === type);
}

export function getOrderTypeLabel(type: string): string {
  if (type === 'PLAN_LIFETIME_VIP_200K') return 'Gói VIP Trọn Đời (200.000 đ)';
  if (type === 'PLAN_ANNUAL_50K') return 'Gói Chuẩn 1 Năm (50.000 đ)';
  if (type === 'SINGLE_TEMPLATE_VIP') return 'Mua Lẻ Template VIP (30.000 đ)';
  const planDef = getPlanDefinitionByOrderType(type);
  if (planDef) return `${planDef.name} (${planDef.price.toLocaleString('vi-VN')} đ)`;
  const addon = getAddonByType(type);
  if (addon) return `${addon.name} (${addon.price.toLocaleString('vi-VN')} đ)`;
  return type;
}
