'use client';

export const ANALYTICS_EVENTS = {
  SIGN_UP: 'sign_up',
  LOGIN: 'login',
  BEGIN_DESIGN: 'begin_design',
  PUBLISH_SITE: 'publish_site',
  BEGIN_CHECKOUT: 'begin_checkout',
  PURCHASE: 'purchase',
} as const;

export interface AnalyticsIds {
  gaId: string;
  fbPixelId: string;
  tiktokPixelId: string;
}

export function getAnalyticsIds(): AnalyticsIds {
  return {
    gaId: (process.env.NEXT_PUBLIC_GA_ID || '').trim(),
    fbPixelId: (process.env.NEXT_PUBLIC_FB_PIXEL_ID || '').trim(),
    tiktokPixelId: (process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID || '').trim(),
  };
}

export function hasConfiguredAnalytics(): boolean {
  const ids = getAnalyticsIds();
  return Boolean(ids.gaId || ids.fbPixelId || ids.tiktokPixelId);
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    ttq?: {
      track: (event: string, params?: Record<string, unknown>) => void;
      page?: () => void;
    };
  }
}

const FB_STANDARD_EVENTS: Record<string, string> = {
  sign_up: 'CompleteRegistration',
  begin_checkout: 'InitiateCheckout',
  purchase: 'Purchase',
};

const TTQ_EVENTS: Record<string, string> = {
  sign_up: 'CompleteRegistration',
  begin_checkout: 'InitiateCheckout',
  purchase: 'CompletePayment',
};

/**
 * Ghi nhận sự kiện phễu chuyển đổi sang GA4 / Facebook Pixel / TikTok Pixel
 * khi đang ở trình duyệt và có cấu hình ID đo lường.
 */
export function track(event: string, params?: Record<string, unknown>): void {
  if (typeof window === 'undefined') return;
  if (!hasConfiguredAnalytics()) return;

  try {
    if (typeof window.gtag === 'function') {
      window.gtag('event', event, params || {});
    }

    if (typeof window.fbq === 'function') {
      const fbStandard = FB_STANDARD_EVENTS[event];
      if (fbStandard) {
        window.fbq('track', fbStandard, params || {});
      } else {
        window.fbq('trackCustom', event, params || {});
      }
    }

    if (window.ttq && typeof window.ttq.track === 'function') {
      const ttEvent = TTQ_EVENTS[event] || event;
      window.ttq.track(ttEvent, params || {});
    }
  } catch {
    // Never let analytics break user flows
  }
}
