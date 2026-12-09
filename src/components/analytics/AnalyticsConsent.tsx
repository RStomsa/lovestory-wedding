'use client';

import React from 'react';
import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { getAnalyticsIds, hasConfiguredAnalytics } from '@/lib/analytics';

const PLATFORM_EXACT_PATHS = new Set([
  '/',
  '/templates',
  '/mau-thiep',
  '/bang-gia',
  '/faq',
  '/blog',
  '/chinh-sach-bao-mat',
  '/dieu-khoan-su-dung',
  '/chinh-sach-hoan-tien',
  '/login',
  '/dashboard',
  '/editor',
]);

const PLATFORM_PREFIXES = [
  '/templates/',
  '/mau-thiep/',
  '/blog/',
  '/editor/',
  '/dashboard/',
];

function isPlatformRoute(pathname: string | null): boolean {
  if (!pathname) return false;
  if (pathname.startsWith('/admin') || pathname.startsWith('/thiep/')) {
    return false;
  }
  if (PLATFORM_EXACT_PATHS.has(pathname)) return true;
  return PLATFORM_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

export default function AnalyticsConsent() {
  const pathname = usePathname();

  if (!hasConfiguredAnalytics() || !isPlatformRoute(pathname)) {
    return null;
  }

  const ids = getAnalyticsIds();

  return (
    <>
      {ids.gaId && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ids.gaId)}`}
            strategy="afterInteractive"
          />
          <Script id="ls-ga4-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              window.gtag = gtag;
              gtag('js', new Date());
              gtag('config', ${JSON.stringify(ids.gaId)});
            `}
          </Script>
        </>
      )}

      {ids.fbPixelId && (
        <Script id="ls-fb-pixel-init" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', ${JSON.stringify(ids.fbPixelId)});
            fbq('track', 'PageView');
          `}
        </Script>
      )}

      {ids.tiktokPixelId && (
        <Script id="ls-tt-pixel-init" strategy="afterInteractive">
          {`
            !function (w, d, t) {
              w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var i="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=i,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};var o=document.createElement("script");o.type="text/javascript",o.async=!0,o.src=i+"?sdkid="+e+"&lib="+t;var a=document.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};
              ttq.load(${JSON.stringify(ids.tiktokPixelId)});
              ttq.page();
            }(window, document, 'ttq');
          `}
        </Script>
      )}
    </>
  );
}
