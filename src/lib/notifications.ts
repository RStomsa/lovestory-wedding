import prisma from '@/lib/prisma';
import { getOrderTypeLabel } from '@/lib/payments/config';

export type NotificationEventType =
  | 'ORDER_PAID'
  | 'SITE_EXPIRING_SOON'
  | 'SITE_NEAR_VIEW_LIMIT'
  | 'SITE_EXPIRED_BACKUP'
  | 'SITE_ARCHIVED'
  | 'NEW_RSVP'
  | 'NEW_WISH';

export interface NotificationDispatchResult {
  email: 'SENT' | 'SKIPPED' | 'FAILED' | 'DEDUPED';
  zalo: 'SENT' | 'SKIPPED' | 'FAILED' | 'DEDUPED';
}

const APP_BASE_URL =
  process.env.NEXT_PUBLIC_APP_URL ||
  process.env.APP_URL ||
  'https://lovestory.vn';

const EMAIL_FROM =
  process.env.NOTIFICATION_EMAIL_FROM || 'LoveStory <noreply@lovestory.vn>';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildEmailHtml(params: {
  title: string;
  greeting: string;
  bodyLines: string[];
  ctaLabel?: string;
  ctaUrl?: string;
}): string {
  const paragraphs = params.bodyLines
    .map(
      (line) =>
        `<p style="margin:0 0 12px;color:#44403c;font-size:14px;line-height:1.6;">${escapeHtml(line)}</p>`
    )
    .join('');

  const cta =
    params.ctaLabel && params.ctaUrl
      ? `<div style="margin:24px 0 8px;">
          <a href="${escapeHtml(params.ctaUrl)}" style="display:inline-block;background:#e11d48;color:#ffffff;text-decoration:none;font-weight:700;font-size:13px;padding:12px 22px;border-radius:10px;">
            ${escapeHtml(params.ctaLabel)}
          </a>
        </div>`
      : '';

  return `<!DOCTYPE html>
<html lang="vi">
<body style="margin:0;padding:24px;background:#fafaf9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e7e5e4;border-radius:16px;overflow:hidden;">
    <div style="background:linear-gradient(135deg,#881337,#be123c);padding:20px 24px;color:#ffffff;">
      <div style="font-size:11px;letter-spacing:1.2px;text-transform:uppercase;opacity:0.85;">LoveStory Wedding &amp; Events</div>
      <h1 style="margin:6px 0 0;font-size:19px;font-weight:700;">${escapeHtml(params.title)}</h1>
    </div>
    <div style="padding:24px;">
      <p style="margin:0 0 14px;color:#1c1917;font-size:14px;font-weight:600;">${escapeHtml(params.greeting)}</p>
      ${paragraphs}
      ${cta}
    </div>
    <div style="padding:14px 24px;background:#f5f5f4;border-top:1px solid #e7e5e4;font-size:11px;color:#78716c;">
      Email tự động từ hệ thống LoveStory. Vui lòng không trả lời trực tiếp email này.
    </div>
  </div>
</body>
</html>`;
}

async function isAlreadyLogged(dedupeKey?: string): Promise<boolean> {
  if (!dedupeKey) return false;
  try {
    const existing = await prisma.notificationLog.findUnique({
      where: { dedupeKey },
      select: { id: true },
    });
    return Boolean(existing);
  } catch {
    return false;
  }
}

async function recordLog(data: {
  userId?: string | null;
  siteId?: string | null;
  orderId?: string | null;
  eventType: NotificationEventType;
  channel: 'EMAIL' | 'ZALO';
  recipient: string;
  subject?: string;
  dedupeKey?: string;
  status: 'SENT' | 'SKIPPED' | 'FAILED';
  errorMessage?: string;
}): Promise<void> {
  try {
    await prisma.notificationLog.create({
      data: {
        userId: data.userId ?? null,
        siteId: data.siteId ?? null,
        orderId: data.orderId ?? null,
        eventType: data.eventType,
        channel: data.channel,
        recipient: data.recipient,
        subject: data.subject ?? null,
        dedupeKey: data.dedupeKey ?? null,
        status: data.status,
        errorMessage: data.errorMessage ?? null,
      },
    });
  } catch (err) {
    // Ignore unique constraint race on dedupeKey
    console.warn('[notifications] log write note:', err instanceof Error ? err.message : err);
  }
}

async function sendEmailChannel(params: {
  to?: string | null;
  subject: string;
  html: string;
  text: string;
  eventType: NotificationEventType;
  dedupeKey?: string;
  userId?: string | null;
  siteId?: string | null;
  orderId?: string | null;
}): Promise<'SENT' | 'SKIPPED' | 'FAILED' | 'DEDUPED'> {
  if (!params.to) return 'SKIPPED';

  const emailDedupeKey = params.dedupeKey ? `EMAIL:${params.dedupeKey}` : undefined;
  if (await isAlreadyLogged(emailDedupeKey)) {
    return 'DEDUPED';
  }

  const resendKey = process.env.RESEND_API_KEY;
  const webhookUrl = process.env.EMAIL_WEBHOOK_URL;

  if (!resendKey && !webhookUrl) {
    await recordLog({
      userId: params.userId,
      siteId: params.siteId,
      orderId: params.orderId,
      eventType: params.eventType,
      channel: 'EMAIL',
      recipient: params.to,
      subject: params.subject,
      dedupeKey: emailDedupeKey,
      status: 'SKIPPED',
      errorMessage: 'Chưa cấu hình RESEND_API_KEY hoặc EMAIL_WEBHOOK_URL',
    });
    return 'SKIPPED';
  }

  try {
    if (resendKey) {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: EMAIL_FROM,
          to: [params.to],
          subject: params.subject,
          html: params.html,
          text: params.text,
        }),
      });
      if (!res.ok) {
        const errText = await res.text().catch(() => `HTTP ${res.status}`);
        throw new Error(`Resend API error (${res.status}): ${errText}`);
      }
    } else if (webhookUrl) {
      const res = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(process.env.EMAIL_WEBHOOK_SECRET
            ? { Authorization: `Bearer ${process.env.EMAIL_WEBHOOK_SECRET}` }
            : {}),
        },
        body: JSON.stringify({
          from: EMAIL_FROM,
          to: params.to,
          subject: params.subject,
          html: params.html,
          text: params.text,
          eventType: params.eventType,
        }),
      });
      if (!res.ok) {
        const errText = await res.text().catch(() => `HTTP ${res.status}`);
        throw new Error(`Email webhook error (${res.status}): ${errText}`);
      }
    }

    await recordLog({
      userId: params.userId,
      siteId: params.siteId,
      orderId: params.orderId,
      eventType: params.eventType,
      channel: 'EMAIL',
      recipient: params.to,
      subject: params.subject,
      dedupeKey: emailDedupeKey,
      status: 'SENT',
    });
    return 'SENT';
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown email error';
    await recordLog({
      userId: params.userId,
      siteId: params.siteId,
      orderId: params.orderId,
      eventType: params.eventType,
      channel: 'EMAIL',
      recipient: params.to,
      subject: params.subject,
      status: 'FAILED',
      errorMessage: message,
    });
    return 'FAILED';
  }
}

function normalizeVietnamPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('0') && digits.length === 10) {
    return `84${digits.slice(1)}`;
  }
  return digits;
}

async function sendZaloChannel(params: {
  phone?: string | null;
  eventType: NotificationEventType;
  templateData: Record<string, string | number>;
  summaryText: string;
  dedupeKey?: string;
  userId?: string | null;
  siteId?: string | null;
  orderId?: string | null;
}): Promise<'SENT' | 'SKIPPED' | 'FAILED' | 'DEDUPED'> {
  if (!params.phone) return 'SKIPPED';

  const zaloDedupeKey = params.dedupeKey ? `ZALO:${params.dedupeKey}` : undefined;
  if (await isAlreadyLogged(zaloDedupeKey)) {
    return 'DEDUPED';
  }

  const normalizedPhone = normalizeVietnamPhone(params.phone);
  const zaloWebhook = process.env.ZALO_WEBHOOK_URL;
  const zaloToken = process.env.ZALO_OA_ACCESS_TOKEN;
  const templateId = process.env[`ZALO_ZNS_TEMPLATE_${params.eventType}`];

  if (!zaloWebhook && (!zaloToken || !templateId)) {
    await recordLog({
      userId: params.userId,
      siteId: params.siteId,
      orderId: params.orderId,
      eventType: params.eventType,
      channel: 'ZALO',
      recipient: normalizedPhone,
      subject: params.summaryText.slice(0, 120),
      dedupeKey: zaloDedupeKey,
      status: 'SKIPPED',
      errorMessage: 'Chưa cấu hình ZALO_WEBHOOK_URL hoặc ZALO_OA_ACCESS_TOKEN/ZNS template',
    });
    return 'SKIPPED';
  }

  try {
    if (zaloToken && templateId) {
      const res = await fetch('https://business.openapi.zalo.me/message/template', {
        method: 'POST',
        headers: {
          access_token: zaloToken,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phone: normalizedPhone,
          template_id: templateId,
          template_data: params.templateData,
          tracking_id: params.dedupeKey || `${params.eventType}_${Date.now()}`,
        }),
      });
      if (!res.ok) {
        const errText = await res.text().catch(() => `HTTP ${res.status}`);
        throw new Error(`Zalo ZNS error (${res.status}): ${errText}`);
      }
    } else if (zaloWebhook) {
      const res = await fetch(zaloWebhook, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(process.env.ZALO_WEBHOOK_SECRET
            ? { Authorization: `Bearer ${process.env.ZALO_WEBHOOK_SECRET}` }
            : {}),
        },
        body: JSON.stringify({
          phone: normalizedPhone,
          eventType: params.eventType,
          message: params.summaryText,
          templateData: params.templateData,
        }),
      });
      if (!res.ok) {
        const errText = await res.text().catch(() => `HTTP ${res.status}`);
        throw new Error(`Zalo webhook error (${res.status}): ${errText}`);
      }
    }

    await recordLog({
      userId: params.userId,
      siteId: params.siteId,
      orderId: params.orderId,
      eventType: params.eventType,
      channel: 'ZALO',
      recipient: normalizedPhone,
      subject: params.summaryText.slice(0, 120),
      dedupeKey: zaloDedupeKey,
      status: 'SENT',
    });
    return 'SENT';
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown Zalo error';
    await recordLog({
      userId: params.userId,
      siteId: params.siteId,
      orderId: params.orderId,
      eventType: params.eventType,
      channel: 'ZALO',
      recipient: normalizedPhone,
      subject: params.summaryText.slice(0, 120),
      status: 'FAILED',
      errorMessage: message,
    });
    return 'FAILED';
  }
}

export async function notifyOrderPaid(params: {
  userId: string;
  email?: string | null;
  phone?: string | null;
  userName: string;
  orderId: string;
  orderCode: string;
  orderType: string;
  amount: number;
}): Promise<NotificationDispatchResult> {
  const planLabel = getOrderTypeLabel(params.orderType);

  const subject = `[LoveStory] Thanh toán thành công đơn hàng ${params.orderCode}`;
  const bodyLines = [
    `Đơn hàng ${params.orderCode} (${planLabel}) với số tiền ${params.amount.toLocaleString('vi-VN')} đ đã được xác nhận thanh toán thành công.`,
    'Quyền lợi gói dịch vụ và trạng thái các thiệp cưới của bạn đã được kích hoạt tự động trên hệ thống LoveStory.',
  ];
  const html = buildEmailHtml({
    title: 'Thanh Toán Thành Công',
    greeting: `Xin chào ${params.userName},`,
    bodyLines,
    ctaLabel: 'Mở Trang Quản Lý Thiệp',
    ctaUrl: `${APP_BASE_URL}/dashboard`,
  });

  const dedupeKey = `ORDER_PAID:${params.orderId}`;
  const [email, zalo] = await Promise.all([
    sendEmailChannel({
      to: params.email,
      subject,
      html,
      text: bodyLines.join('\n'),
      eventType: 'ORDER_PAID',
      dedupeKey,
      userId: params.userId,
      orderId: params.orderId,
    }),
    sendZaloChannel({
      phone: params.phone,
      eventType: 'ORDER_PAID',
      summaryText: `LoveStory: Đơn hàng ${params.orderCode} (${planLabel}) đã thanh toán thành công.`,
      templateData: {
        customer_name: params.userName,
        order_code: params.orderCode,
        plan_name: planLabel,
        amount: params.amount,
      },
      dedupeKey,
      userId: params.userId,
      orderId: params.orderId,
    }),
  ]);

  return { email, zalo };
}

export async function notifySiteExpiringSoon(params: {
  userId: string;
  email?: string | null;
  phone?: string | null;
  userName: string;
  siteId: string;
  siteTitle: string;
  slug: string;
  expiresAt: Date;
  daysLeft: number;
}): Promise<NotificationDispatchResult> {
  const dateStr = params.expiresAt.toLocaleDateString('vi-VN');
  const subject = `[LoveStory] Thiệp "${params.siteTitle}" sắp hết hạn sau ${params.daysLeft} ngày`;
  const bodyLines = [
    `Thiệp cưới "${params.siteTitle}" sẽ kết thúc thời hạn hiển thị công khai vào ngày ${dateStr} (còn khoảng ${params.daysLeft} ngày).`,
    'Sau thời điểm này, thiệp sẽ tự động chuyển sang trạng thái Backup lưu trữ 30 ngày trong cơ sở dữ liệu.',
    'Bạn có thể nâng cấp Gói Thiệp Xinh (399.000đ), Gói Trọn Vẹn (899.000đ) hoặc Gói Trọn Gói (1.990.000đ) để giữ thiệp mở không giới hạn lượt xem.',
  ];
  const html = buildEmailHtml({
    title: 'Thiệp Cưới Sắp Hết Hạn Hiển Thị',
    greeting: `Xin chào ${params.userName},`,
    bodyLines,
    ctaLabel: 'Gia Hạn Thiệp Ngay',
    ctaUrl: `${APP_BASE_URL}/dashboard?upgrade=1&site=${encodeURIComponent(
      params.slug
    )}&utm_source=email&utm_medium=lifecycle&utm_campaign=upgrade_reminder`,
  });

  const dedupeKey = `SITE_EXPIRING_SOON:${params.siteId}:${params.expiresAt.toISOString().slice(0, 10)}`;
  const [email, zalo] = await Promise.all([
    sendEmailChannel({
      to: params.email,
      subject,
      html,
      text: bodyLines.join('\n'),
      eventType: 'SITE_EXPIRING_SOON',
      dedupeKey,
      userId: params.userId,
      siteId: params.siteId,
    }),
    sendZaloChannel({
      phone: params.phone,
      eventType: 'SITE_EXPIRING_SOON',
      summaryText: `LoveStory: Thiệp "${params.siteTitle}" sắp hết hạn vào ${dateStr}.`,
      templateData: {
        customer_name: params.userName,
        site_title: params.siteTitle,
        expires_at: dateStr,
        days_left: params.daysLeft,
      },
      dedupeKey,
      userId: params.userId,
      siteId: params.siteId,
    }),
  ]);

  return { email, zalo };
}

export async function notifySiteNearViewLimit(params: {
  userId: string;
  email?: string | null;
  phone?: string | null;
  userName: string;
  siteId: string;
  siteTitle: string;
  slug: string;
  viewCount: number;
  maxViews: number;
}): Promise<NotificationDispatchResult> {
  const subject = `[LoveStory] Thiệp "${params.siteTitle}" đã đạt ${params.viewCount}/${params.maxViews} lượt xem`;
  const bodyLines = [
    `Thiệp cưới "${params.siteTitle}" đã ghi nhận ${params.viewCount} trên tối đa ${params.maxViews} lượt xem của gói Miễn Phí.`,
    'Khi chạm giới hạn 300 lượt xem, thiệp sẽ tự động chuyển sang trạng thái Backup 30 ngày.',
    'Nâng cấp Gói Thiệp Xinh (399.000đ), Gói Trọn Vẹn (899.000đ) hoặc Gói Trọn Gói (1.990.000đ) để mở không giới hạn lượt xem cho khách mời.',
  ];
  const html = buildEmailHtml({
    title: 'Thiệp Sắp Chạm Giới Hạn Lượt Xem',
    greeting: `Xin chào ${params.userName},`,
    bodyLines,
    ctaLabel: 'Mở Khóa Không Giới Hạn Lượt Xem',
    ctaUrl: `${APP_BASE_URL}/dashboard?upgrade=1&site=${encodeURIComponent(
      params.slug
    )}&utm_source=email&utm_medium=lifecycle&utm_campaign=upgrade_reminder`,
  });

  const dedupeKey = `SITE_NEAR_VIEW_LIMIT:${params.siteId}:${params.maxViews}`;
  const [email, zalo] = await Promise.all([
    sendEmailChannel({
      to: params.email,
      subject,
      html,
      text: bodyLines.join('\n'),
      eventType: 'SITE_NEAR_VIEW_LIMIT',
      dedupeKey,
      userId: params.userId,
      siteId: params.siteId,
    }),
    sendZaloChannel({
      phone: params.phone,
      eventType: 'SITE_NEAR_VIEW_LIMIT',
      summaryText: `LoveStory: Thiệp "${params.siteTitle}" đã đạt ${params.viewCount}/${params.maxViews} lượt xem.`,
      templateData: {
        customer_name: params.userName,
        site_title: params.siteTitle,
        view_count: params.viewCount,
        max_views: params.maxViews,
      },
      dedupeKey,
      userId: params.userId,
      siteId: params.siteId,
    }),
  ]);

  return { email, zalo };
}

export async function notifySiteLifecycleChanged(params: {
  userId: string;
  email?: string | null;
  phone?: string | null;
  userName: string;
  siteId: string;
  siteTitle: string;
  slug: string;
  newStatus: 'EXPIRED_BACKUP' | 'ARCHIVED';
  backupExpiresAt?: Date | null;
}): Promise<NotificationDispatchResult> {
  const isBackup = params.newStatus === 'EXPIRED_BACKUP';
  const eventType: NotificationEventType = isBackup ? 'SITE_EXPIRED_BACKUP' : 'SITE_ARCHIVED';
  const backupDateStr = params.backupExpiresAt
    ? params.backupExpiresAt.toLocaleDateString('vi-VN')
    : '';

  const subject = isBackup
    ? `[LoveStory] Thiệp "${params.siteTitle}" đã chuyển sang chế độ Backup 30 ngày`
    : `[LoveStory] Thiệp "${params.siteTitle}" đã được chuyển vào kho lưu trữ (Archived)`;

  const bodyLines = isBackup
    ? [
        `Thiệp cưới "${params.siteTitle}" đã kết thúc thời hạn công khai hoặc đạt giới hạn lượt xem và được chuyển sang chế độ Backup trong cơ sở dữ liệu${backupDateStr ? ` đến ngày ${backupDateStr}` : ''}.`,
        'Dữ liệu thiệp, RSVP và sổ lưu bút của bạn vẫn được giữ nguyên. Bạn có thể nâng cấp gói bất cứ lúc nào để mở lại ngay.',
      ]
    : [
        `Thời gian lưu trữ Backup 30 ngày của thiệp "${params.siteTitle}" đã kết thúc. Thiệp hiện đã chuyển sang trạng thái Lưu kho (Archived).`,
        'Đăng nhập vào trang quản lý LoveStory nếu bạn muốn khôi phục và gia hạn lại thiệp.',
      ];

  const html = buildEmailHtml({
    title: isBackup ? 'Thiệp Đã Chuyển Sang Backup' : 'Thiệp Đã Chuyển Vào Lưu Kho',
    greeting: `Xin chào ${params.userName},`,
    bodyLines,
    ctaLabel: 'Quản Lý & Khôi Phục Thiệp',
    ctaUrl: `${APP_BASE_URL}/dashboard?upgrade=1&site=${encodeURIComponent(
      params.slug
    )}&utm_source=email&utm_medium=lifecycle&utm_campaign=upgrade_reminder`,
  });

  const dedupeKey = `${eventType}:${params.siteId}`;
  const [email, zalo] = await Promise.all([
    sendEmailChannel({
      to: params.email,
      subject,
      html,
      text: bodyLines.join('\n'),
      eventType,
      dedupeKey,
      userId: params.userId,
      siteId: params.siteId,
    }),
    sendZaloChannel({
      phone: params.phone,
      eventType,
      summaryText: subject,
      templateData: {
        customer_name: params.userName,
        site_title: params.siteTitle,
        status: params.newStatus,
      },
      dedupeKey,
      userId: params.userId,
      siteId: params.siteId,
    }),
  ]);

  return { email, zalo };
}

export async function notifyNewRsvp(params: {
  userId: string;
  email?: string | null;
  phone?: string | null;
  userName: string;
  siteId: string;
  siteTitle: string;
  rsvpId: string;
  guestName: string;
  attending: boolean;
  partySize: number;
}): Promise<NotificationDispatchResult> {
  const attendText = params.attending
    ? `Sẽ tham dự (${params.partySize} khách)`
    : 'Rất tiếc không thể tham dự';

  const subject = `[LoveStory] Xác nhận tham dự mới từ ${params.guestName}`;
  const bodyLines = [
    `Khách mời "${params.guestName}" vừa gửi xác nhận RSVP trên thiệp "${params.siteTitle}".`,
    `Trạng thái: ${attendText}.`,
  ];
  const html = buildEmailHtml({
    title: 'Có Xác Nhận Tham Dự (RSVP) Mới',
    greeting: `Xin chào ${params.userName},`,
    bodyLines,
    ctaLabel: 'Xem Danh Sách Khách Mời',
    ctaUrl: `${APP_BASE_URL}/dashboard`,
  });

  const dedupeKey = `NEW_RSVP:${params.rsvpId}`;
  const [email, zalo] = await Promise.all([
    sendEmailChannel({
      to: params.email,
      subject,
      html,
      text: bodyLines.join('\n'),
      eventType: 'NEW_RSVP',
      dedupeKey,
      userId: params.userId,
      siteId: params.siteId,
    }),
    sendZaloChannel({
      phone: params.phone,
      eventType: 'NEW_RSVP',
      summaryText: `LoveStory: ${params.guestName} vừa gửi RSVP (${attendText}) trên thiệp "${params.siteTitle}".`,
      templateData: {
        customer_name: params.userName,
        guest_name: params.guestName,
        status: attendText,
        site_title: params.siteTitle,
      },
      dedupeKey,
      userId: params.userId,
      siteId: params.siteId,
    }),
  ]);

  return { email, zalo };
}

export async function notifyNewWish(params: {
  userId: string;
  email?: string | null;
  phone?: string | null;
  userName: string;
  siteId: string;
  siteTitle: string;
  wishId: string;
  author: string;
  content: string;
}): Promise<NotificationDispatchResult> {
  const preview =
    params.content.length > 160 ? `${params.content.slice(0, 157)}...` : params.content;
  const subject = `[LoveStory] Lời chúc mới từ ${params.author}`;
  const bodyLines = [
    `"${params.author}" vừa gửi lời chúc mừng trên thiệp "${params.siteTitle}":`,
    `"${preview}"`,
  ];
  const html = buildEmailHtml({
    title: 'Có Lời Chúc Mừng Mới',
    greeting: `Xin chào ${params.userName},`,
    bodyLines,
    ctaLabel: 'Đọc Sổ Lưu Bút',
    ctaUrl: `${APP_BASE_URL}/dashboard`,
  });

  const dedupeKey = `NEW_WISH:${params.wishId}`;
  const [email, zalo] = await Promise.all([
    sendEmailChannel({
      to: params.email,
      subject,
      html,
      text: bodyLines.join('\n'),
      eventType: 'NEW_WISH',
      dedupeKey,
      userId: params.userId,
      siteId: params.siteId,
    }),
    sendZaloChannel({
      phone: params.phone,
      eventType: 'NEW_WISH',
      summaryText: `LoveStory: ${params.author} vừa gửi lời chúc mới trên thiệp "${params.siteTitle}".`,
      templateData: {
        customer_name: params.userName,
        author: params.author,
        site_title: params.siteTitle,
      },
      dedupeKey,
      userId: params.userId,
      siteId: params.siteId,
    }),
  ]);

  return { email, zalo };
}
