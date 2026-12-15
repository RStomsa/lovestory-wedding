'use client';

import React, { useState, useEffect } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  Navigation,
  Phone,
  Bell,
  CheckCircle2,
  Copy,
  QrCode,
  Heart,
  User,
  Users,
  Image as ImageIcon,
  MessageSquare,
  Music,
  Play,
  Volume2,
  Film,
  Send,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Disc,
  Gift,
  Mail,
  Compass,
  Star,
  Radio,
} from 'lucide-react';
import { CanvasElement, WeddingProfileData } from './studioTypes';
import { resolveStudioAssetUrl } from '@/lib/studioUtils';
import StudioAlbumGallery from './StudioAlbumGallery';
import StudioVideoPlayer from './StudioVideoPlayer';

function resolveWidgetStyle(
  widgetConfig: Record<string, any>,
  knownStyles: string[],
  fallback: string
): string {
  const s = String(widgetConfig.style || '').trim();
  if (knownStyles.includes(s)) return s;
  const base = String(widgetConfig.baseLayout || widgetConfig.layout || '').trim();
  if (knownStyles.includes(base)) return base;
  return s || fallback;
}

export interface FreeOrnamentItem {
  id: string;
  src: string;
  x: number; // % (0..100) from left
  y: number; // % (0..100) from top
  size: number; // px
  rotation: number; // degrees
  opacity: number; // 0..1
  flipX?: boolean;
  layer?: 'front' | 'back';
}

function FreeOrnamentsLayer({
  items,
  targetLayer,
}: {
  items?: FreeOrnamentItem[];
  targetLayer: 'back' | 'front';
}) {
  if (!Array.isArray(items) || items.length === 0) return null;
  const filtered = items.filter((it) => (it?.layer || 'back') === targetLayer && it?.src);
  if (filtered.length === 0) return null;

  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden ${
        targetLayer === 'front' ? 'z-20' : 'z-[1]'
      }`}
    >
      {filtered.map((item) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={item.id}
          src={resolveStudioAssetUrl(item.src)}
          alt=""
          className="absolute object-contain select-none"
          style={{
            left: `${item.x ?? 50}%`,
            top: `${item.y ?? 50}%`,
            width: `${item.size ?? 64}px`,
            height: `${item.size ?? 64}px`,
            opacity: typeof item.opacity === 'number' ? item.opacity : 0.85,
            transform: `translate(-50%, -50%) rotate(${item.rotation ?? 0}deg) scaleX(${item.flipX ? -1 : 1})`,
          }}
        />
      ))}
    </div>
  );
}

const WIDGET_PAPER_TEXTURES: Record<string, string> = {
  cotton: '/assets/backgrounds/curated/giay-my-thuat-kem-soi.jpg',
  'do-paper': '/assets/backgrounds/curated/giay-do-nga.svg',
  linen: '/assets/backgrounds/curated/giay-linen-lua-kem.svg',
  'gold-speckle': '/assets/backgrounds/curated/cham-kim-tuyen-nhu-vang.svg',
  'rose-emboss': '/assets/backgrounds/curated/van-hoa-hong-chim-kem.svg',
};

function isDarkGradientString(grad?: string): boolean {
  if (!grad) return false;
  const lower = grad.toLowerCase();
  return (
    lower.includes('#0f172a') ||
    lower.includes('#18181b') ||
    lower.includes('#1c1917') ||
    lower.includes('#111827') ||
    lower.includes('#2e0b16') ||
    lower.includes('#4c0519') ||
    lower.includes('#1e293b') ||
    lower.includes('#14251e')
  );
}

function WidgetCreativeSurfaceAndFrame({
  paperTexture,
  framePreset,
  accentColor,
}: {
  paperTexture?: string;
  framePreset?: string;
  accentColor: string;
}) {
  const textureUrl = paperTexture ? WIDGET_PAPER_TEXTURES[paperTexture] : undefined;

  return (
    <>
      {textureUrl && (
        <div
          className="pointer-events-none absolute inset-0 z-0 opacity-45"
          style={{
            backgroundImage: `url("${textureUrl}")`,
            backgroundSize: paperTexture === 'cotton' ? 'cover' : '220px auto',
            backgroundRepeat: paperTexture === 'cotton' ? 'no-repeat' : 'repeat',
            backgroundPosition: 'center center',
          }}
        />
      )}

      {framePreset === 'double-gold' && (
        <div
          className="pointer-events-none absolute inset-2 z-[1] rounded-[inherit] border"
          style={{ borderColor: `${accentColor}73` }}
        />
      )}

      {framePreset === 'arch-top' && (
        <div
          className="pointer-events-none absolute inset-2 z-[1] rounded-t-[132px] rounded-b-xl border"
          style={{ borderColor: `${accentColor}73` }}
        />
      )}

      {framePreset === 'corner-brackets' && (
        <div className="pointer-events-none absolute inset-2 z-[1]">
          <span className="absolute top-0 left-0 w-3.5 h-3.5 border-t-2 border-l-2 rounded-tl-xs" style={{ borderColor: accentColor }} />
          <span className="absolute top-0 right-0 w-3.5 h-3.5 border-t-2 border-r-2 rounded-tr-xs" style={{ borderColor: accentColor }} />
          <span className="absolute bottom-0 left-0 w-3.5 h-3.5 border-b-2 border-l-2 rounded-bl-xs" style={{ borderColor: accentColor }} />
          <span className="absolute bottom-0 right-0 w-3.5 h-3.5 border-b-2 border-r-2 rounded-br-xs" style={{ borderColor: accentColor }} />
        </div>
      )}

      {framePreset === 'stitched' && (
        <div
          className="pointer-events-none absolute inset-2 z-[1] rounded-[inherit] border border-dashed"
          style={{ borderColor: `${accentColor}8C` }}
        />
      )}

      {framePreset === 'frosted-glow' && (
        <div className="pointer-events-none absolute inset-0 z-[1] rounded-[inherit] ring-1 ring-inset ring-white/55 shadow-[inset_0_1px_12px_rgba(255,255,255,0.45)]" />
      )}

      {framePreset === 'editorial-bar' && (
        <div className="pointer-events-none absolute inset-0 z-[1]">
          <span
            className="absolute top-2 inset-x-5 h-px opacity-55"
            style={{ backgroundColor: accentColor }}
          />
          <span
            className="absolute bottom-2 inset-x-5 h-px opacity-55"
            style={{ backgroundColor: accentColor }}
          />
        </div>
      )}
    </>
  );
}

function WidgetOrnamentOverlay({
  ornament,
  ornamentSrc,
  ornamentPosition = 'corners',
  ornamentOpacity,
  ornamentSize = 56,
  freeOrnaments,
  accentColor,
}: {
  ornament?: string;
  ornamentSrc?: string;
  ornamentPosition?: string;
  ornamentOpacity?: number;
  ornamentSize?: number;
  freeOrnaments?: FreeOrnamentItem[];
  accentColor: string;
}) {
  const resolvedGraphic = ornamentSrc ? resolveStudioAssetUrl(ornamentSrc) : '';
  const graphicOpacity =
    typeof ornamentOpacity === 'number'
      ? ornamentOpacity
      : ornamentPosition === 'watermark'
      ? 0.14
      : 0.42;

  return (
    <>
      <FreeOrnamentsLayer items={freeOrnaments} targetLayer="back" />

      {resolvedGraphic && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-0">
          {ornamentPosition === 'watermark' ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={resolvedGraphic}
              alt=""
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 object-contain"
              style={{
                width: `${Math.max(88, ornamentSize * 2)}px`,
                height: `${Math.max(88, ornamentSize * 2)}px`,
                opacity: graphicOpacity,
              }}
            />
          ) : ornamentPosition === 'top' ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={resolvedGraphic}
              alt=""
              className="absolute top-1.5 left-1/2 -translate-x-1/2 object-contain"
              style={{
                width: `${ornamentSize}px`,
                height: `${ornamentSize}px`,
                opacity: graphicOpacity,
              }}
            />
          ) : ornamentPosition === 'top-right' ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={resolvedGraphic}
              alt=""
              className="absolute top-1.5 right-1.5 object-contain"
              style={{
                width: `${ornamentSize}px`,
                height: `${ornamentSize}px`,
                opacity: graphicOpacity,
              }}
            />
          ) : (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={resolvedGraphic}
                alt=""
                className="absolute -top-1 -left-1 object-contain"
                style={{
                  width: `${ornamentSize}px`,
                  height: `${ornamentSize}px`,
                  opacity: graphicOpacity,
                }}
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={resolvedGraphic}
                alt=""
                className="absolute -bottom-1 -right-1 object-contain rotate-180"
                style={{
                  width: `${ornamentSize}px`,
                  height: `${ornamentSize}px`,
                  opacity: graphicOpacity,
                }}
              />
            </>
          )}
        </div>
      )}

      {ornament === 'floral_corners' && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-0">
          <svg viewBox="0 0 120 120" className="absolute -top-2 -left-2 w-24 h-24 opacity-35" fill="none">
            <path d="M8 78C14 48 34 22 68 12" stroke="#6B8E78" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M26 42C18 35 16 24 22 18C28 24 30 33 26 42Z" fill="#84A98C" fillOpacity="0.55" />
            <path d="M44 26C38 18 42 8 50 7C53 14 50 22 44 26Z" fill="#6B8E78" fillOpacity="0.5" />
            <circle cx="28" cy="24" r="9" fill={accentColor} fillOpacity="0.28" />
            <circle cx="26" cy="22" r="5" fill={accentColor} fillOpacity="0.5" />
            <circle cx="15" cy="48" r="5" fill={accentColor} fillOpacity="0.32" />
          </svg>
          <svg viewBox="0 0 120 120" className="absolute -bottom-2 -right-2 w-24 h-24 opacity-35 rotate-180" fill="none">
            <path d="M8 78C14 48 34 22 68 12" stroke="#6B8E78" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M26 42C18 35 16 24 22 18C28 24 30 33 26 42Z" fill="#84A98C" fillOpacity="0.55" />
            <path d="M44 26C38 18 42 8 50 7C53 14 50 22 44 26Z" fill="#6B8E78" fillOpacity="0.5" />
            <circle cx="28" cy="24" r="9" fill={accentColor} fillOpacity="0.28" />
            <circle cx="26" cy="22" r="5" fill={accentColor} fillOpacity="0.5" />
          </svg>
        </div>
      )}

      {ornament === 'botanical_branch' && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-0">
          <svg viewBox="0 0 300 40" className="absolute top-1 left-1/2 -translate-x-1/2 w-52 h-5 opacity-45" fill="none">
            <path d="M20 22C80 10 220 10 280 22" stroke="#6B8E78" strokeWidth="1.1" strokeLinecap="round" />
            <ellipse cx="75" cy="14" rx="8" ry="3.5" transform="rotate(-18 75 14)" fill="#84A98C" fillOpacity="0.55" />
            <ellipse cx="115" cy="11" rx="7" ry="3" transform="rotate(14 115 11)" fill="#6B8E78" fillOpacity="0.5" />
            <ellipse cx="185" cy="11" rx="7" ry="3" transform="rotate(-14 185 11)" fill="#6B8E78" fillOpacity="0.5" />
            <ellipse cx="225" cy="14" rx="8" ry="3.5" transform="rotate(18 225 14)" fill="#84A98C" fillOpacity="0.55" />
            <circle cx="150" cy="13" r="3.2" fill={accentColor} fillOpacity="0.7" />
          </svg>
        </div>
      )}

      {ornament === 'arch_gold' && (
        <div
          className="pointer-events-none absolute inset-2.5 rounded-t-[80px] rounded-b-xl border opacity-35 z-0"
          style={{ borderColor: accentColor }}
        />
      )}

      {ornament === 'editorial_crest' && (
        <div className="pointer-events-none absolute inset-2 border opacity-25 z-0" style={{ borderColor: accentColor }}>
          <span
            className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rotate-45 border bg-white/80"
            style={{ borderColor: accentColor }}
          />
        </div>
      )}

      {ornament === 'sakura_drift' && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-0">
          <svg viewBox="0 0 80 80" className="absolute top-2 right-2 w-14 h-14 opacity-40" fill="none">
            <circle cx="52" cy="22" r="5" fill={accentColor} fillOpacity="0.35" />
            <circle cx="59" cy="25" r="4" fill={accentColor} fillOpacity="0.25" />
            <circle cx="34" cy="14" r="3" fill={accentColor} fillOpacity="0.3" />
            <circle cx="64" cy="40" r="2.5" fill={accentColor} fillOpacity="0.35" />
          </svg>
          <svg viewBox="0 0 80 80" className="absolute bottom-2 left-2 w-14 h-14 opacity-35" fill="none">
            <circle cx="20" cy="56" r="5.5" fill={accentColor} fillOpacity="0.3" />
            <circle cx="29" cy="61" r="3.5" fill={accentColor} fillOpacity="0.25" />
          </svg>
        </div>
      )}
    </>
  );
}

const ENGLISH_MONTHS = [
  'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
  'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER',
] as const;

function renderCalendarDayMarker(
  day: number,
  isWedding: boolean,
  markerShape: string,
  markerColor: string,
  bodyTextClass: string,
  cellSizeClass = 'h-7'
) {
  if (!isWedding) {
    return (
      <div key={`cal-d-${day}`} className={`${cellSizeClass} flex items-center justify-center font-medium ${bodyTextClass}`}>
        <span className="tabular-nums">{day}</span>
      </div>
    );
  }

  if (markerShape === 'heart-sketch') {
    return (
      <div key={`cal-w-${day}`} className={`${cellSizeClass} flex items-center justify-center relative font-bold`} style={{ color: markerColor }}>
        <svg viewBox="0 0 36 34" className="absolute inset-0 m-auto w-8 h-8 pointer-events-none" fill="none">
          <path
            d="M18 30C12 25.5 4.5 19.5 4.5 12.2C4.5 7.8 8 4.8 12.1 5.1C15 5.3 17.1 7.2 18 9.2C19.2 6.8 21.5 4.9 24.4 5C28.8 5.1 31.8 8.4 31.5 12.8C31.1 19.8 23.2 25.6 17.5 30.2"
            stroke={markerColor}
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="relative z-10 text-[11px] font-bold tabular-nums">{day}</span>
      </div>
    );
  }

  if (markerShape === 'circle-ink') {
    return (
      <div key={`cal-w-${day}`} className={`${cellSizeClass} flex items-center justify-center relative font-bold`} style={{ color: markerColor }}>
        <svg viewBox="0 0 36 32" className="absolute inset-0 m-auto w-8 h-7 pointer-events-none" fill="none">
          <path
            d="M27 8.5C22 4.5 10.5 4.8 6.5 12C2.5 19.2 8.2 26.8 18 26.8C27.8 26.8 32.5 20.4 30.5 13.5C29.1 8.8 23 6.2 15.5 6.8"
            stroke={markerColor}
            strokeWidth="1.85"
            strokeLinecap="round"
          />
        </svg>
        <span className="relative z-10 text-[11px] font-bold tabular-nums">{day}</span>
      </div>
    );
  }

  if (markerShape === 'heart-fill') {
    return (
      <div key={`cal-w-${day}`} className={`${cellSizeClass} flex items-center justify-center relative`}>
        <span
          className="px-2 py-0.5 rounded-full text-white font-bold text-[10.5px] inline-flex items-center gap-0.5 shadow-xs tabular-nums"
          style={{ backgroundColor: markerColor }}
        >
          <Heart className="w-2.5 h-2.5 fill-white text-white" />
          {day}
        </span>
      </div>
    );
  }

  if (markerShape === 'badge') {
    return (
      <div key={`cal-w-${day}`} className={`${cellSizeClass} flex items-center justify-center`}>
        <span
          className="w-7 h-7 rounded-lg text-white font-bold text-[11px] flex items-center justify-center shadow-sm tabular-nums"
          style={{ backgroundColor: markerColor }}
        >
          {day}
        </span>
      </div>
    );
  }

  if (markerShape === 'sparkle') {
    return (
      <div key={`cal-w-${day}`} className={`${cellSizeClass} flex items-center justify-center relative font-bold`} style={{ color: markerColor }}>
        <span
          className="w-7 h-7 rounded-full flex items-center justify-center font-bold text-[11px] relative tabular-nums"
          style={{
            backgroundColor: `${markerColor}20`,
            boxShadow: `0 0 0 1.5px ${markerColor}`,
          }}
        >
          {day}
          <Sparkles className="w-2.5 h-2.5 absolute -top-1 -right-1" style={{ color: markerColor }} />
        </span>
      </div>
    );
  }

  // Default: 'ring'
  return (
    <div key={`cal-w-${day}`} className={`${cellSizeClass} flex items-center justify-center`}>
      <span
        className="w-7 h-7 rounded-full flex items-center justify-center font-bold text-[11px] tabular-nums"
        style={{
          backgroundColor: `${markerColor}1C`,
          border: `1.5px solid ${markerColor}`,
          color: markerColor,
        }}
      >
        {day}
      </span>
    </div>
  );
}

const VIETNAMESE_WEEKDAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'] as const;

function parseDateParts(isoDate?: string, fallbackYear = 2026, fallbackMonth = 11, fallbackDay = 28) {
  if (isoDate) {
    const m = isoDate.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (m) {
      return {
        year: parseInt(m[1], 10) || fallbackYear,
        month: parseInt(m[2], 10) || fallbackMonth,
        day: parseInt(m[3], 10) || fallbackDay,
      };
    }
  }
  return { year: fallbackYear, month: fallbackMonth, day: fallbackDay };
}

function parseMonthYearText(monthYearStr?: string): { month?: number; year?: number } {
  if (!monthYearStr) return {};
  const match = monthYearStr.match(/(\d{1,2})\s*[\/\-]\s*(\d{4})/);
  if (match) {
    return {
      month: parseInt(match[1], 10),
      year: parseInt(match[2], 10),
    };
  }
  return {};
}

function computeCountdownTimeLeft(targetIso: string) {
  let targetMs = NaN;
  const isoMatch = targetIso.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T\s](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/);
  if (isoMatch) {
    const yr = parseInt(isoMatch[1], 10);
    const mo = parseInt(isoMatch[2], 10) - 1;
    const dy = parseInt(isoMatch[3], 10);
    const hr = parseInt(isoMatch[4] ?? '11', 10);
    const mn = parseInt(isoMatch[5] ?? '0', 10);
    const sc = parseInt(isoMatch[6] ?? '0', 10);
    targetMs = new Date(yr, mo, dy, hr, mn, sc).getTime();
  } else {
    targetMs = new Date(targetIso).getTime();
  }
  if (Number.isNaN(targetMs)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const diff = Math.max(0, targetMs - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

function isDarkColor(color?: string): boolean {
  if (!color || color === 'transparent') return false;
  if (color.startsWith('#')) {
    const hex = color.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16) || 0;
    const g = parseInt(hex.substring(2, 4), 16) || 0;
    const b = parseInt(hex.substring(4, 6), 16) || 0;
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    return brightness < 135;
  }
  if (color.includes('rgba') || color.includes('rgb')) {
    const match = color.match(/\d+/g);
    if (match && match.length >= 3) {
      const r = parseInt(match[0], 10);
      const g = parseInt(match[1], 10);
      const b = parseInt(match[2], 10);
      const brightness = (r * 299 + g * 587 + b * 114) / 1000;
      return brightness < 135;
    }
  }
  return false;
}

interface Props {
  element: CanvasElement;
  isSelected?: boolean;
  canvasBackground?: string;
  weddingProfile?: WeddingProfileData;
}

export default function StudioWidgetRenderer({ element, isSelected = false, canvasBackground, weddingProfile }: Props) {
  const { widgetType, widgetConfig = {} } = element;

  const mainCeremony =
    weddingProfile?.ceremonies?.find((c) => c.isMain) || weddingProfile?.ceremonies?.[0];
  const syncWithProfile = widgetConfig.syncWithProfile !== false;
  const effectiveTargetDate =
    syncWithProfile && mainCeremony?.date
      ? `${mainCeremony.date}T${mainCeremony.time || '11:00'}:00`
      : widgetConfig.targetDate ||
        (mainCeremony?.date ? `${mainCeremony.date}T${mainCeremony.time || '11:00'}:00` : '2026-11-28T11:00:00');

  // Live countdown state synced with wedding profile / targetDate (initialized deterministically for SSR hydration)
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    if (widgetType !== 'countdown') return;

    setTimeLeft(computeCountdownTimeLeft(effectiveTargetDate));
    const timer = setInterval(() => {
      setTimeLeft(computeCountdownTimeLeft(effectiveTargetDate));
    }, 1000);

    return () => clearInterval(timer);
  }, [widgetType, effectiveTargetDate]);

  // Dynamic calendar grid synced with wedding profile / selected date
  const profileDateParts = parseDateParts(mainCeremony?.date, 2026, 11, 28);
  const manualDateParts = parseDateParts(widgetConfig.date, profileDateParts.year, profileDateParts.month, profileDateParts.day);
  const parsedMonthYear = parseMonthYearText(widgetConfig.monthYear);

  const calYear =
    syncWithProfile && mainCeremony?.date
      ? profileDateParts.year
      : widgetConfig.selectedYear ?? parsedMonthYear.year ?? manualDateParts.year;
  const calMonth =
    syncWithProfile && mainCeremony?.date
      ? profileDateParts.month
      : widgetConfig.selectedMonth ?? parsedMonthYear.month ?? manualDateParts.month;
  const rawWeddingDay =
    syncWithProfile && mainCeremony?.date
      ? profileDateParts.day
      : widgetConfig.selectedDay ?? manualDateParts.day;

  const safeMonth = Math.min(12, Math.max(1, calMonth || 11));
  const safeYear = calYear || 2026;
  const daysInMonth = new Date(safeYear, safeMonth, 0).getDate();
  const firstDayWeekdaySun = new Date(safeYear, safeMonth - 1, 1).getDay();
  const weekStartsOn = widgetConfig.weekStartsOn === 'monday' ? 'monday' : 'sunday';
  const leadingBlankCount = weekStartsOn === 'monday' ? (firstDayWeekdaySun + 6) % 7 : firstDayWeekdaySun;
  const weekdayLabels =
    weekStartsOn === 'monday'
      ? ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']
      : ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const weddingDay = Math.min(Math.max(1, rawWeddingDay || 28), daysInMonth);

  const calendarDays: (number | null)[] = [
    ...Array(leadingBlankCount).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (calendarDays.length % 7 !== 0) {
    calendarDays.push(null);
  }

  const bgGradient =
    typeof widgetConfig.backgroundGradient === 'string' && widgetConfig.backgroundGradient.trim()
      ? widgetConfig.backgroundGradient.trim()
      : '';
  const hasPaperTexture = Boolean(
    typeof widgetConfig.paperTexture === 'string' && WIDGET_PAPER_TEXTURES[widgetConfig.paperTexture]
  );
  const isTransparent =
    !bgGradient &&
    (!widgetConfig.backgroundColor || widgetConfig.backgroundColor === 'transparent');
  const hasCustomBg = Boolean(bgGradient) || (!!widgetConfig.backgroundColor && widgetConfig.backgroundColor !== 'transparent');
  const isBorderless = !widgetConfig.borderWidth || widgetConfig.borderWidth === 0;
  const hasCustomBorder = widgetConfig.borderWidth !== undefined && widgetConfig.borderWidth > 0;
  const hasCustomText = !!widgetConfig.textColor;
  const effectiveBg = isTransparent ? canvasBackground : widgetConfig.backgroundColor;
  const isDarkBg = bgGradient ? isDarkGradientString(bgGradient) : isDarkColor(effectiveBg);

  const accentColor = widgetConfig.accentColor || widgetConfig.markerColor || '#e11d48';

  const shadowStyleMap: Record<string, string> = {
    soft: '0 6px 24px -4px rgba(15, 23, 42, 0.08), 0 2px 6px -1px rgba(15, 23, 42, 0.04)',
    elevated: '0 14px 36px -8px rgba(15, 23, 42, 0.16), 0 4px 12px -2px rgba(15, 23, 42, 0.06)',
    glow: `0 12px 32px -6px ${accentColor}40, 0 0 0 1px ${accentColor}22`,
  };
  const resolvedShadow =
    widgetConfig.shadowStyle && widgetConfig.shadowStyle !== 'none'
      ? shadowStyleMap[widgetConfig.shadowStyle]
      : isTransparent || isBorderless
      ? 'none'
      : undefined;

  const isArchFrame = widgetConfig.framePreset === 'arch-top';

  const customWrapperStyle: React.CSSProperties = {
    backgroundColor: isTransparent
      ? hasPaperTexture
        ? '#FAF6EE'
        : 'transparent'
      : widgetConfig.backgroundColor || 'transparent',
    ...(bgGradient ? { backgroundImage: bgGradient } : {}),
    ...(widgetConfig.backdropBlur
      ? {
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
        }
      : {}),
    ...(widgetConfig.textColor ? { color: widgetConfig.textColor } : {}),
    ...(isArchFrame
      ? {
          borderTopLeftRadius: '140px',
          borderTopRightRadius: '140px',
          borderBottomLeftRadius: `${widgetConfig.borderRadius ?? 16}px`,
          borderBottomRightRadius: `${widgetConfig.borderRadius ?? 16}px`,
        }
      : widgetConfig.borderRadius !== undefined
      ? { borderRadius: `${widgetConfig.borderRadius}px` }
      : hasCustomBg || hasCustomBorder
      ? { borderRadius: '16px' }
      : {}),
    ...(hasCustomBorder
      ? {
          borderWidth: `${widgetConfig.borderWidth}px`,
          borderColor: widgetConfig.borderColor || '#e5e7eb',
          borderStyle: widgetConfig.borderStyle || 'solid',
        }
      : {
          border: 'none',
        }),
    ...(widgetConfig.fontFamily ? { fontFamily: widgetConfig.fontFamily } : {}),
    ...(typeof widgetConfig.letterSpacing === 'number' && widgetConfig.letterSpacing !== 0
      ? { letterSpacing: `${widgetConfig.letterSpacing}px` }
      : {}),
    ...(typeof widgetConfig.innerPadding === 'number' && widgetConfig.innerPadding > 0
      ? { padding: `${widgetConfig.innerPadding}px` }
      : {}),
    ...(resolvedShadow ? { boxShadow: resolvedShadow } : {}),
  };

  const showTitle = widgetConfig.showTitle !== false;

  // Semantic transparent & adaptive surface helpers so widgets blend seamlessly into any canvas background
  const headingTextClass = isDarkBg ? 'text-white' : 'text-stone-900 dark:text-stone-100';
  const subHeadingTextClass = isDarkBg ? 'text-amber-200' : 'text-[#8C7355] dark:text-amber-300';
  const bodyTextClass = isDarkBg ? 'text-white/85' : 'text-stone-600 dark:text-stone-300';
  const mutedTextClass = isDarkBg ? 'text-white/60' : 'text-stone-500 dark:text-stone-400';
  const dividerClass = isDarkBg ? 'border-white/15' : 'border-stone-900/10 dark:border-stone-800';
  const subCardClass = isDarkBg
    ? 'bg-white/10 border border-white/20 text-white'
    : 'bg-white/35 dark:bg-stone-800/40 border border-stone-900/12 dark:border-stone-700/60';
  const inputSurfaceClass = isDarkBg
    ? 'bg-white/10 border border-white/25 text-white placeholder:text-white/50'
    : 'bg-white/40 dark:bg-stone-800/45 border border-stone-900/15 dark:border-stone-700/60 text-stone-800 dark:text-stone-200 placeholder:text-stone-500/70';
  const neutralButtonClass = isDarkBg
    ? 'bg-white/10 border border-white/20 text-white/85 hover:bg-white/15'
    : 'bg-white/30 dark:bg-stone-800/40 border border-stone-900/12 dark:border-stone-700/60 text-stone-600 dark:text-stone-300';

  const renderContent = () => {
    // Style 1: COUNTDOWN TIMER WIDGET
    if (widgetType === 'countdown') {
    const style = widgetConfig.layout || widgetConfig.baseLayout || widgetConfig.style || 'boxes';
    const quote = widgetConfig.quote ?? 'Cùng đếm ngược đến khoảnh khắc trọng đại của chúng mình';
    const hasQuote = showTitle && quote.trim().length > 0;

    // Style NEW: EDITORIAL VOGUE SPLIT (Số lớn tạp chí + gạch dọc)
    if (style === 'editorial-split') {
      return (
        <div className="w-full h-full p-3 flex flex-col justify-center items-center select-none">
          <div className={`grid grid-cols-4 divide-x w-full max-w-[390px] text-center ${dividerClass}`}>
            {[
              { val: timeLeft.days, label: 'DAYS' },
              { val: timeLeft.hours, label: 'HOURS' },
              { val: timeLeft.minutes, label: 'MINS' },
              { val: timeLeft.seconds < 10 ? `0${timeLeft.seconds}` : timeLeft.seconds, label: 'SECS' },
            ].map((item, i) => (
              <div key={i} className="px-1.5 flex flex-col items-center">
                <span className="text-3xl font-serif font-light tabular-nums leading-none" style={{ color: accentColor }}>
                  {item.val}
                </span>
                <span className={`text-[8.5px] font-mono uppercase tracking-[0.24em] mt-1.5 ${mutedTextClass}`}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>
          {hasQuote && (
            <p className={`text-[10px] font-serif italic mt-2 text-center ${subHeadingTextClass}`}>
              &ldquo;{quote}&rdquo;
            </p>
          )}
        </div>
      );
    }

    // Style 2: KÍNH MỜ HIỆN ĐẠI (Frosted Glass)
    if (style === 'glass' || style === 'frosted-glass' || style.includes('glass')) {
      return (
        <div className="w-full h-full backdrop-blur-md bg-white/40 dark:bg-stone-900/50 rounded-2xl p-3 border border-white/60 dark:border-stone-700/60 shadow-lg flex flex-col justify-center items-center select-none">
          <div className="grid grid-cols-4 gap-2 w-full max-w-[380px]">
            {[
              { val: timeLeft.days, label: 'NGÀY' },
              { val: timeLeft.hours, label: 'GIỜ' },
              { val: timeLeft.minutes, label: 'PHÚT' },
              { val: timeLeft.seconds < 10 ? `0${timeLeft.seconds}` : timeLeft.seconds, label: 'GIÂY' },
            ].map((item, i) => (
              <div key={i} className="bg-white/70 dark:bg-stone-800/80 backdrop-blur-md rounded-xl p-2.5 shadow-xs border border-white/80 dark:border-stone-600/50 text-center">
                <span className="block text-2xl md:text-3xl font-sans font-black text-stone-900 dark:text-white tabular-nums leading-none tracking-tight">
                  {item.val}
                </span>
                <span className="text-[9px] font-bold uppercase tracking-widest block mt-1" style={{ color: accentColor }}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>
          {hasQuote && (
            <p className="text-[11px] text-stone-600 dark:text-stone-300 font-sans font-medium mt-2 text-center">
              &ldquo;{quote}&rdquo;
            </p>
          )}
        </div>
      );
    }

    // Style 3: HUY HIỆU TRÒN THANH LỊCH (Circular Badges)
    if (style === 'circle' || style === 'circles' || style.includes('circle')) {
      return (
        <div className="w-full h-full bg-transparent border-0 shadow-none rounded-2xl p-3 flex flex-col justify-center items-center select-none">
          <div className="grid grid-cols-4 gap-2 w-full max-w-[360px]">
            {[
              { val: timeLeft.days, label: 'Ngày' },
              { val: timeLeft.hours, label: 'Giờ' },
              { val: timeLeft.minutes, label: 'Phút' },
              { val: timeLeft.seconds < 10 ? `0${timeLeft.seconds}` : timeLeft.seconds, label: 'Giây' },
            ].map((item, i) => (
              <div key={i} className="flex flex-col items-center">
                <div
                  className={`w-14 h-14 md:w-16 md:h-16 rounded-full border-2 flex items-center justify-center ${
                    isDarkBg ? 'bg-white/10' : 'bg-amber-50/40 dark:bg-stone-800/60'
                  }`}
                  style={{ borderColor: `${accentColor}80` }}
                >
                  <span className={`text-xl md:text-2xl font-serif font-bold tabular-nums ${isDarkBg ? 'text-white' : 'text-[#42342D] dark:text-amber-200'}`}>
                    {item.val}
                  </span>
                </div>
                <span className={`text-[10px] font-serif italic mt-1 ${mutedTextClass}`}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>
          {hasQuote && (
            <p className={`text-[10px] font-serif italic mt-2 text-center ${subHeadingTextClass}`}>
              &ldquo;{quote}&rdquo;
            </p>
          )}
        </div>
      );
    }

    // Style 4: ĐỒNG HỒ LẬT 3D CỔ ĐIỂN (Retro Flip Clock)
    if (style === 'flip' || style === 'flip-card' || style.includes('flip')) {
      return (
        <div className="w-full h-full bg-transparent border-0 shadow-none rounded-2xl p-3 flex flex-col justify-center items-center select-none">
          <div className="grid grid-cols-4 gap-2 w-full max-w-[380px]">
            {[
              { val: timeLeft.days, label: 'NGÀY' },
              { val: timeLeft.hours, label: 'GIỜ' },
              { val: timeLeft.minutes, label: 'PHÚT' },
              { val: timeLeft.seconds < 10 ? `0${timeLeft.seconds}` : timeLeft.seconds, label: 'GIÂY' },
            ].map((item, i) => (
              <div key={i} className="relative rounded-xl overflow-hidden bg-gradient-to-b from-stone-800 to-stone-900 border border-stone-700 shadow-inner p-2 text-center">
                <span className="block text-2xl md:text-3xl font-mono font-bold text-amber-300 tabular-nums leading-none">
                  {item.val}
                </span>
                <div className="h-px w-full bg-stone-950/80 my-1 shadow-xs" />
                <span className="text-[9px] font-semibold text-stone-300 uppercase tracking-widest block">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
          {hasQuote && (
            <p className={`text-[11px] font-serif italic mt-2 text-center ${isDarkBg ? 'text-amber-200/85' : 'text-stone-700 dark:text-stone-300'}`}>
              &ldquo;{quote}&rdquo;
            </p>
          )}
        </div>
      );
    }

    // Style 5: TỐI GIẢN TINH TẾ (Minimalist Clean Numbers)
    if (style === 'minimal' || style === 'minimalist' || style.includes('minimal')) {
      return (
        <div className="w-full h-full bg-transparent border-0 shadow-none rounded-2xl p-3 flex flex-col justify-center items-center select-none">
          <div className="grid grid-cols-4 gap-2 w-full max-w-[380px] text-center">
            {[
              { val: timeLeft.days, label: 'NGÀY' },
              { val: timeLeft.hours, label: 'GIỜ' },
              { val: timeLeft.minutes, label: 'PHÚT' },
              { val: timeLeft.seconds < 10 ? `0${timeLeft.seconds}` : timeLeft.seconds, label: 'GIÂY' },
            ].map((item, i) => (
              <div key={i} className="flex flex-col items-center">
                <span className={`block text-3xl md:text-4xl font-sans font-light tracking-tight tabular-nums leading-none ${headingTextClass}`}>
                  {item.val}
                </span>
                <span className={`text-[9px] font-mono tracking-widest uppercase mt-1.5 ${mutedTextClass}`}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>
          {hasQuote && (
            <p className={`text-[10px] font-sans tracking-wide mt-2 text-center ${mutedTextClass}`}>
              &ldquo;{quote}&rdquo;
            </p>
          )}
        </div>
      );
    }

    // Style 6: TRÁI TIM LÃNG MẠN (Romantic Hearts)
    if (style === 'romantic' || style === 'heart' || style.includes('heart')) {
      return (
        <div className="w-full h-full bg-transparent border-0 shadow-none rounded-2xl p-3 flex flex-col justify-center items-center select-none">
          <div className="flex items-center justify-center gap-1.5 md:gap-3 w-full max-w-[380px]">
            {[
              { val: timeLeft.days, label: 'Ngày' },
              { val: timeLeft.hours, label: 'Giờ' },
              { val: timeLeft.minutes, label: 'Phút' },
              { val: timeLeft.seconds < 10 ? `0${timeLeft.seconds}` : timeLeft.seconds, label: 'Giây' },
            ].map((item, i, arr) => (
              <React.Fragment key={i}>
                <div className={`text-center px-2 py-1.5 rounded-xl min-w-[58px] ${
                  isDarkBg ? 'bg-white/10 border border-white/20' : 'bg-white/45 dark:bg-stone-900/60 border border-rose-300/40'
                }`}>
                  <span className="block text-xl md:text-2xl font-serif font-bold text-rose-600 dark:text-rose-400 tabular-nums">
                    {item.val}
                  </span>
                  <span className={`text-[9px] font-medium uppercase tracking-wider block ${mutedTextClass}`}>
                    {item.label}
                  </span>
                </div>
                {i < arr.length - 1 && (
                  <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-300 animate-pulse shrink-0" />
                )}
              </React.Fragment>
            ))}
          </div>
          {hasQuote && (
            <p className={`text-[11px] font-serif italic mt-2 text-center ${isDarkBg ? 'text-rose-200' : 'text-rose-700/80 dark:text-rose-300/80'}`}>
              &ldquo;{quote}&rdquo;
            </p>
          )}
        </div>
      );
    }

    // Default Style 1: HỘP VÀNG HOÀNG GIA (Classic Gold Boxes)
    const countdownBoxClass = isDarkBg
      ? 'bg-white/12 rounded-xl p-2.5 border border-white/20 text-center'
      : 'bg-[#E4D1B9]/75 dark:bg-stone-800/80 rounded-xl p-2.5 border border-[#D5BF9E]/40 text-center';
    const countdownNumClass = isDarkBg ? 'text-amber-200' : 'text-[#42342D] dark:text-amber-200';
    const countdownLblClass = isDarkBg ? 'text-white/70' : 'text-[#6B5A51] dark:text-stone-400';

    return (
      <div className="w-full h-full flex flex-col justify-center items-center p-3 select-none">
        <div className="grid grid-cols-4 gap-2 w-full max-w-[380px]">
          <div className={countdownBoxClass}>
            <span className={`block text-2xl md:text-3xl font-serif font-bold tabular-nums leading-none ${countdownNumClass}`}>
              {timeLeft.days}
            </span>
            <span className={`text-[10px] font-semibold uppercase tracking-wider block mt-1 ${countdownLblClass}`}>
              ngày
            </span>
          </div>

          <div className={countdownBoxClass}>
            <span className={`block text-2xl md:text-3xl font-serif font-bold tabular-nums leading-none ${countdownNumClass}`}>
              {timeLeft.hours}
            </span>
            <span className={`text-[10px] font-semibold uppercase tracking-wider block mt-1 ${countdownLblClass}`}>
              giờ
            </span>
          </div>

          <div className={countdownBoxClass}>
            <span className={`block text-2xl md:text-3xl font-serif font-bold tabular-nums leading-none ${countdownNumClass}`}>
              {timeLeft.minutes}
            </span>
            <span className={`text-[10px] font-semibold uppercase tracking-wider block mt-1 ${countdownLblClass}`}>
              phút
            </span>
          </div>

          <div className={countdownBoxClass}>
            <span className={`block text-2xl md:text-3xl font-serif font-bold tabular-nums leading-none ${countdownNumClass}`}>
              {timeLeft.seconds < 10 ? `0${timeLeft.seconds}` : timeLeft.seconds}
            </span>
            <span className={`text-[10px] font-semibold uppercase tracking-wider block mt-1 ${countdownLblClass}`}>
              giây
            </span>
          </div>
        </div>
        {hasQuote && (
          <p className={`text-[11px] font-serif italic mt-2 text-center ${isDarkBg ? 'text-white/75' : 'text-[#7A6A61] dark:text-stone-400'}`}>
            &ldquo;{quote}&rdquo;
          </p>
        )}
      </div>
    );
  }

  // 2. CALENDAR WIDGET (12 kiến trúc: 6 mẫu Hot Trend trên mạng + 6 mẫu chuẩn mực + Tùy biến linh hoạt không cố định)
  if (widgetType === 'calendar') {
    const style = resolveWidgetStyle(
      widgetConfig,
      [
        'heart-handdrawn',
        'swiss-minimal',
        'ticket-pass',
        'polaroid-torn',
        'arch-mirror',
        'floating-pill',
        'editorial-poster',
        'botanical-arch',
        'mini-strip',
        'card-pin',
        'vintage-postcard',
        'frosted-glass',
        'glass-crystal',
        'classic-grid',
      ],
      'classic-grid'
    );
    const headerFormat = widgetConfig.headerFormat || 'vi';
    const defaultFormattedMonth =
      headerFormat === 'en'
        ? `${ENGLISH_MONTHS[safeMonth - 1]} ${safeYear}`
        : headerFormat === 'numeric'
        ? `${safeMonth < 10 ? `0${safeMonth}` : safeMonth} . ${safeYear}`
        : `Tháng ${safeMonth} / ${safeYear}`;
    const rawCustomMonth = widgetConfig.monthYear ?? widgetConfig.monthTitle;
    const monthYear =
      syncWithProfile && mainCeremony?.date
        ? defaultFormattedMonth
        : headerFormat !== 'vi'
        ? defaultFormattedMonth
        : rawCustomMonth || defaultFormattedMonth;

    const showMonthYear = widgetConfig.showMonthYear !== false;
    const showNote = widgetConfig.showNote !== false;
    const showAddCalendarBtn = Boolean(widgetConfig.showAddCalendarBtn);
    const markerColor = widgetConfig.markerColor || accentColor || '#9F1239';
    const markerShape = widgetConfig.markerShape || (style === 'heart-handdrawn' ? 'heart-sketch' : style === 'polaroid-torn' ? 'circle-ink' : 'ring');
    const calTypoFont = `'${widgetConfig.typoFont || 'Corinthia'}', 'Great Vibes', cursive`;
    const weddingTitle = widgetConfig.weddingTitle ?? mainCeremony?.name ?? 'Ngày Trọng Đại';
    const scriptHeader = widgetConfig.scriptHeader ?? '';
    const note = widgetConfig.invitationNote ?? 'Trân trọng kính mời quý khách tới tham dự buổi tiệc thành hôn';
    const hasCalTitle = showTitle && weddingTitle.trim().length > 0;
    const hasMonthYear = showMonthYear && monthYear.trim().length > 0;
    const hasCalHeader = hasCalTitle || hasMonthYear;
    const hasCalNote = showNote && note.trim().length > 0;
    const calJustifyClass = hasCalHeader || hasCalNote ? 'justify-between' : 'justify-center';
    const weekdayNameFull = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'][
      new Date(safeYear, safeMonth - 1, weddingDay).getDay()
    ];

    const openGoogleCalendar = () => {
      if (typeof window === 'undefined') return;
      const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
      const d = `${safeYear}${pad(safeMonth)}${pad(weddingDay)}`;
      const title = encodeURIComponent(`${weddingTitle || 'Lễ Cưới'} - Save the Date`);
      const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${d}/${d}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    };

    const renderWeekdayRow = (extraClass = '') => (
      <div className={`grid grid-cols-7 gap-1 text-[10px] font-semibold pb-1 text-center ${mutedTextClass} ${extraClass}`}>
        {weekdayLabels.map((lbl) => (
          <span key={lbl}>{lbl}</span>
        ))}
      </div>
    );

    const renderCalendarGrid = (cellHeight = 'h-7') => (
      <div className="grid grid-cols-7 gap-1 text-xs mt-1 text-center">
        {calendarDays.map((day, idx) => {
          if (!day) return <div key={`empty-${idx}`} className={cellHeight} />;
          return renderCalendarDayMarker(day, day === weddingDay, markerShape, markerColor, bodyTextClass, cellHeight);
        })}
      </div>
    );

    const addCalChip = showAddCalendarBtn ? (
      <div className="pt-1.5 flex justify-center">
        <button
          type="button"
          onClick={openGoogleCalendar}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold tracking-wide border transition-opacity hover:opacity-85 cursor-pointer"
          style={{
            borderColor: `${markerColor}45`,
            backgroundColor: `${markerColor}12`,
            color: markerColor,
          }}
        >
          <CalendarIcon className="w-3 h-3" />
          <span>Lưu vào Lịch</span>
        </button>
      </div>
    ) : null;

    // Style HOT 1: KHOANH TRÁI TIM VIẾT TAY (Pinterest / Korean Trend)
    if (style === 'heart-handdrawn') {
      return (
        <div className={`w-full h-full px-5 py-4 flex flex-col ${calJustifyClass} select-none relative z-10`}>
          <div className="text-center space-y-0.5">
            <span className="text-2xl block leading-tight" style={{ fontFamily: calTypoFont, color: markerColor }}>
              {scriptHeader || "We're Getting Married"}
            </span>
            {hasMonthYear && (
              <p className={`text-[10.5px] uppercase tracking-[0.28em] font-semibold ${subHeadingTextClass}`}>
                {monthYear}
              </p>
            )}
          </div>

          <div className="my-2">
            {renderWeekdayRow(`border-b ${dividerClass}`)}
            {renderCalendarGrid('h-7')}
          </div>

          <div className="text-center space-y-1">
            {hasCalNote && (
              <p className={`text-[10px] font-serif italic ${subHeadingTextClass}`}>{note}</p>
            )}
            {addCalChip}
          </div>
        </div>
      );
    }

    // Style HOT 2: TỐI GIẢN THỤY SĨ (Bliss & Bone / Vogue Split 2026)
    if (style === 'swiss-minimal') {
      const mmStr = safeMonth < 10 ? `0${safeMonth}` : `${safeMonth}`;
      const ddStr = weddingDay < 10 ? `0${weddingDay}` : `${weddingDay}`;
      return (
        <div className={`w-full h-full p-4 flex flex-col ${calJustifyClass} select-none relative z-10`}>
          <div className={`flex items-end justify-between border-b-2 pb-2 ${dividerClass}`} style={{ borderColor: `${markerColor}40` }}>
            <div className="leading-none">
              <span className={`text-[9px] uppercase tracking-[0.3em] font-bold block mb-1 ${mutedTextClass}`}>
                {weekdayNameFull}
              </span>
              <div className="flex items-baseline gap-1 font-sans font-black tracking-tight tabular-nums">
                <span className="text-4xl leading-none" style={{ color: markerColor }}>{ddStr}</span>
                <span className={`text-xl font-light ${mutedTextClass}`}>.{mmStr}</span>
                <span className={`text-sm font-medium ${mutedTextClass}`}>.{safeYear}</span>
              </div>
            </div>
            <div className="text-right">
              {scriptHeader && (
                <span className="text-lg block leading-none" style={{ fontFamily: calTypoFont, color: markerColor }}>
                  {scriptHeader}
                </span>
              )}
              {hasCalTitle && (
                <span className={`text-[9px] uppercase tracking-[0.2em] font-bold block mt-0.5 ${headingTextClass}`}>
                  {weddingTitle}
                </span>
              )}
            </div>
          </div>

          <div className="my-1.5">
            {renderWeekdayRow()}
            {renderCalendarGrid('h-6')}
          </div>

          {(hasCalNote || showAddCalendarBtn) && (
            <div className="flex items-center justify-between gap-2 pt-1">
              {hasCalNote ? (
                <p className={`text-[9.5px] tracking-wide truncate ${mutedTextClass}`}>{note}</p>
              ) : <span />}
              {addCalChip}
            </div>
          )}
        </div>
      );
    }

    // Style HOT 3: VÉ CƯỚI BOARDING PASS / CONCERT TICKET
    if (style === 'ticket-pass') {
      const ddStr = weddingDay < 10 ? `0${weddingDay}` : `${weddingDay}`;
      const mmStr = safeMonth < 10 ? `0${safeMonth}` : `${safeMonth}`;
      return (
        <div className={`w-full h-full p-3.5 flex flex-col ${calJustifyClass} select-none relative z-10`}>
          <div
            className="flex-1 rounded-xl border relative overflow-hidden flex flex-col justify-between p-3"
            style={{ borderColor: `${markerColor}38`, backgroundColor: isDarkBg ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.5)' }}
          >
            {/* Ticket Top Bar */}
            <div className={`flex items-center justify-between text-[9px] font-mono uppercase tracking-widest border-b border-dashed pb-1.5 ${mutedTextClass}`} style={{ borderColor: `${markerColor}35` }}>
              <span>WEDDING PASS • {safeYear}</span>
              <span style={{ color: markerColor }} className="font-bold">VIP INVITE</span>
            </div>

            {/* Hero Date Row */}
            <div className="grid grid-cols-12 gap-2 items-center my-1.5">
              <div className="col-span-4 text-center border-r border-dashed pr-2 flex flex-col items-center justify-center" style={{ borderColor: `${markerColor}35` }}>
                <span className="text-[9px] uppercase tracking-widest font-semibold block" style={{ color: markerColor }}>
                  {ENGLISH_MONTHS[safeMonth - 1].slice(0, 3)}
                </span>
                <span className={`text-4xl font-serif font-bold leading-none my-0.5 tabular-nums ${headingTextClass}`} style={{ color: markerColor }}>
                  {ddStr}
                </span>
                <span className={`text-[9px] font-mono ${mutedTextClass}`}>{ddStr}.{mmStr}.{safeYear}</span>
              </div>
              <div className="col-span-8">
                {renderWeekdayRow('!text-[8.5px] !pb-0.5')}
                {renderCalendarGrid('h-5')}
              </div>
            </div>

            {/* Ticket Bottom Stub */}
            <div className={`flex items-center justify-between pt-1.5 border-t border-dashed text-[9.5px] ${dividerClass}`} style={{ borderColor: `${markerColor}35` }}>
              <span className="text-base leading-none" style={{ fontFamily: calTypoFont, color: markerColor }}>
                {scriptHeader || weddingTitle}
              </span>
              {addCalChip || <span className={`font-mono text-[8.5px] tracking-widest ${mutedTextClass}`}>NO. {ddStr}{mmStr}</span>}
            </div>
          </div>
        </div>
      );
    }

    // Style HOT 4: BƯU ẢNH POLAROID / BĂNG DÍNH WASHI TAPE
    if (style === 'polaroid-torn') {
      return (
        <div className={`w-full h-full px-4 pt-5 pb-3.5 flex flex-col ${calJustifyClass} select-none relative z-10`}>
          {/* Translucent Washi Tape Strip at Top */}
          <div
            className="absolute top-1.5 left-1/2 -translate-x-1/2 w-20 h-4 -rotate-2 rounded-xs opacity-60 pointer-events-none"
            style={{ backgroundColor: `${markerColor}45` }}
          />
          <div className="text-center space-y-0.5">
            {scriptHeader && (
              <span className="text-xl block leading-none" style={{ fontFamily: calTypoFont, color: markerColor }}>
                {scriptHeader}
              </span>
            )}
            {hasMonthYear && (
              <h4 className={`font-serif text-sm font-bold tracking-wide uppercase ${headingTextClass}`}>
                {monthYear}
              </h4>
            )}
          </div>

          <div className="my-1.5 px-1">
            {renderWeekdayRow(`border-b ${dividerClass}`)}
            {renderCalendarGrid('h-6')}
          </div>

          <div className="text-center space-y-1">
            {hasCalTitle && (
              <p className="text-base leading-none" style={{ fontFamily: calTypoFont, color: markerColor }}>
                {weddingTitle}
              </p>
            )}
            {hasCalNote && (
              <p className={`text-[9.5px] font-serif italic ${subHeadingTextClass}`}>{note}</p>
            )}
            {addCalChip}
          </div>
        </div>
      );
    }

    // Style HOT 5: KHUNG VÒM GƯƠNG HOÀNG GIA (Arch Mirror Glow)
    if (style === 'arch-mirror') {
      return (
        <div className={`w-full h-full p-4 flex flex-col ${calJustifyClass} select-none relative z-10`}>
          <div
            className="mx-auto w-full max-w-[300px] rounded-t-[110px] rounded-b-xl border px-4 pt-4 pb-2 text-center"
            style={{ borderColor: `${markerColor}45`, backgroundColor: `${markerColor}08` }}
          >
            <span className={`text-[9px] uppercase tracking-[0.28em] font-semibold block ${mutedTextClass}`}>
              {monthYear}
            </span>
            <span className="text-2xl block leading-tight mt-0.5" style={{ fontFamily: calTypoFont, color: markerColor }}>
              {scriptHeader || 'Save the Date'}
            </span>
            {hasCalTitle && (
              <p className={`text-[10px] font-serif font-bold uppercase tracking-widest ${headingTextClass}`}>
                {weddingTitle}
              </p>
            )}
          </div>

          <div className="my-1.5">
            {renderWeekdayRow()}
            {renderCalendarGrid('h-6')}
          </div>

          {addCalChip || (hasCalNote ? <p className={`text-[9.5px] font-serif italic text-center ${subHeadingTextClass}`}>{note}</p> : null)}
        </div>
      );
    }

    // Style HOT 6: KÍNH LỎNG DIGITAL UI (Dribbble 2026 Floating Pill)
    if (style === 'floating-pill') {
      return (
        <div className={`w-full h-full p-4 flex flex-col ${calJustifyClass} select-none relative z-10`}>
          <div className="flex items-center justify-between gap-2 mb-1">
            <div
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase"
              style={{ backgroundColor: `${markerColor}16`, color: markerColor }}
            >
              <Sparkles className="w-3 h-3" />
              <span>{monthYear}</span>
            </div>
            {scriptHeader && (
              <span className="text-lg leading-none" style={{ fontFamily: calTypoFont, color: markerColor }}>
                {scriptHeader}
              </span>
            )}
          </div>

          <div className="my-1">
            {renderWeekdayRow()}
            {renderCalendarGrid('h-7')}
          </div>

          <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-black/5">
            <span className={`text-[10px] font-medium truncate ${subHeadingTextClass}`}>
              {hasCalTitle ? `${weekdayNameFull}, ${weddingDay}/${safeMonth} • ${weddingTitle}` : note}
            </span>
            <button
              type="button"
              onClick={openGoogleCalendar}
              className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[9.5px] font-bold text-white cursor-pointer hover:opacity-90"
              style={{ backgroundColor: markerColor }}
            >
              <CalendarIcon className="w-2.5 h-2.5" />
              <span>Lưu Lịch</span>
            </button>
          </div>
        </div>
      );
    }

    // Style A: TẠP CHÍ EDITORIAL POSTER (Số ngày lớn nghệ thuật bên trái + Typo + Lịch mini bên phải)
    if (style === 'editorial-poster') {
      return (
        <div className={`w-full h-full p-4 flex flex-col ${calJustifyClass} select-none relative z-10`}>
          <div className={`flex items-baseline justify-between border-b pb-1.5 ${dividerClass}`}>
            <span
              className="text-xl leading-none"
              style={{ fontFamily: calTypoFont, color: markerColor }}
            >
              {scriptHeader || 'Save the Date'}
            </span>
            {hasMonthYear && (
              <span className={`text-[10px] uppercase tracking-[0.22em] font-semibold ${subHeadingTextClass}`}>
                {monthYear}
              </span>
            )}
          </div>

          <div className="grid grid-cols-12 gap-3 items-center my-auto py-2">
            <div className={`col-span-5 pr-2 border-r text-center flex flex-col items-center justify-center ${dividerClass}`}>
              <span className={`text-[9px] uppercase tracking-[0.25em] font-bold ${mutedTextClass}`}>
                {weekdayNameFull}
              </span>
              <span
                className={`text-5xl font-serif font-bold leading-none my-1 tabular-nums ${headingTextClass}`}
                style={{ color: markerColor }}
              >
                {weddingDay < 10 ? `0${weddingDay}` : weddingDay}
              </span>
              {hasCalTitle && (
                <span className={`text-[10px] font-serif italic line-clamp-2 leading-tight ${subHeadingTextClass}`}>
                  {weddingTitle}
                </span>
              )}
            </div>

            <div className="col-span-7">
              {renderWeekdayRow('!text-[9px] !font-bold')}
              {renderCalendarGrid('h-5')}
            </div>
          </div>

          {hasCalNote && (
            <p className={`text-[10px] font-serif italic text-center border-t pt-1.5 ${dividerClass} ${subHeadingTextClass}`}>
              {note}
            </p>
          )}
          {addCalChip}
        </div>
      );
    }

    // Style B: VÒM HOA BOTANICAL ARCH (Thư pháp nghệ thuật + Khung vòm mềm + Ngày cưới vòng tim)
    if (style === 'botanical-arch') {
      return (
        <div className={`w-full h-full px-5 py-4 flex flex-col ${calJustifyClass} select-none relative z-10`}>
          <div className="text-center space-y-0.5 pt-1">
            <span
              className="text-2xl block leading-tight"
              style={{ fontFamily: calTypoFont, color: markerColor }}
            >
              {scriptHeader || 'Ngày Chung Đôi'}
            </span>
            {hasCalTitle && (
              <h4 className={`font-serif text-sm font-bold tracking-wide uppercase ${headingTextClass}`}>
                {weddingTitle}
              </h4>
            )}
            {hasMonthYear && (
              <span className={`text-[10px] tracking-[0.25em] uppercase block ${mutedTextClass}`}>
                {monthYear}
              </span>
            )}
          </div>

          <div className="my-2 px-1">
            {renderWeekdayRow(`border-b ${dividerClass}`)}
            {renderCalendarGrid('h-7')}
          </div>

          {hasCalNote && (
            <p className={`text-[10px] font-serif italic text-center pt-1.5 border-t ${dividerClass} ${subHeadingTextClass}`}>
              {note}
            </p>
          )}
          {addCalChip}
        </div>
      );
    }

    // Style 2: THANH NGANG TỐI GIẢN (Horizontal Week Mini Strip)
    if (style === 'mini-strip') {
      const startDay = Math.min(Math.max(1, weddingDay - 3), Math.max(1, daysInMonth - 6));
      const weekDates = Array.from({ length: Math.min(7, daysInMonth) }, (_, i) => startDay + i);
      const vnDays = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

      return (
        <div className={`w-full h-full bg-transparent border-0 shadow-none rounded-2xl p-3 flex flex-col ${calJustifyClass} select-none relative z-10`}>
          {hasCalHeader && (
            <div className={`flex items-center justify-between border-b pb-1.5 ${dividerClass}`}>
              {hasMonthYear ? (
                <div className="flex items-center gap-1.5">
                  <CalendarIcon className="w-3.5 h-3.5" style={{ color: markerColor }} />
                  <span className={`text-xs font-serif font-bold ${headingTextClass}`}>{monthYear}</span>
                </div>
              ) : (
                <span />
              )}
              {hasCalTitle && (
                <span
                  className="text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider"
                  style={{ backgroundColor: `${markerColor}1A`, color: markerColor }}
                >
                  {weddingTitle}
                </span>
              )}
            </div>
          )}

          <div className="grid grid-cols-7 gap-1.5 text-center my-1.5">
            {weekDates.map((dayNum, i) => {
              const isW = dayNum === weddingDay;
              const weekdayLabel = vnDays[new Date(safeYear, safeMonth - 1, dayNum).getDay()];
              return (
                <div
                  key={i}
                  className={`flex flex-col items-center justify-center p-1 rounded-xl transition-transform ${
                    isW ? 'text-white font-bold scale-105 shadow-sm' : `${bodyTextClass} hover:bg-black/5`
                  }`}
                  style={isW ? { backgroundColor: markerColor } : undefined}
                >
                  <span className={`text-[9px] block ${isW ? 'text-white/85' : mutedTextClass}`}>
                    {weekdayLabel}
                  </span>
                  <span className="text-xs font-bold tabular-nums block mt-0.5">
                    {dayNum}
                  </span>
                  {isW && <Heart className="w-2 h-2 fill-white text-white mt-0.5" />}
                </div>
              );
            })}
          </div>

          {hasCalNote && (
            <p className={`text-[9px] font-serif italic text-center truncate ${subHeadingTextClass}`}>
              {note}
            </p>
          )}
          {addCalChip}
        </div>
      );
    }

    // Style 3: BƯU THIẾP VINTAGE / WABI-SABI (Craft Paper & Stamp)
    if (style === 'card-pin' || style === 'vintage-postcard') {
      return (
        <div className={`w-full h-full bg-transparent border-0 shadow-none rounded-2xl p-4 flex flex-col ${calJustifyClass} select-none relative overflow-hidden z-10`}>
          {hasCalHeader && (
            <div
              className="absolute top-2.5 right-2.5 px-2 py-1 rounded border text-[8px] font-bold uppercase tracking-widest rotate-6 pointer-events-none"
              style={{ borderColor: `${markerColor}70`, backgroundColor: `${markerColor}12`, color: markerColor }}
            >
              SAVE THE DATE
            </div>
          )}

          {hasCalHeader && (
            <div className="text-center">
              {scriptHeader && (
                <span
                  className="text-xl block leading-none mb-0.5"
                  style={{ fontFamily: calTypoFont, color: markerColor }}
                >
                  {scriptHeader}
                </span>
              )}
              {hasCalTitle && (
                <span className={`text-[10px] uppercase tracking-[0.25em] font-bold block ${subHeadingTextClass}`}>
                  {weddingTitle}
                </span>
              )}
              {hasMonthYear && (
                <h4 className={`font-serif text-base font-bold mt-0.5 ${headingTextClass}`}>
                  {monthYear}
                </h4>
              )}
            </div>
          )}

          <div className="my-1.5">
            {renderWeekdayRow(`border-b ${dividerClass}`)}
            {renderCalendarGrid('h-6')}
          </div>

          {hasCalNote && (
            <div className={`text-center pt-1 border-t ${dividerClass}`}>
              <p className={`text-[9px] font-serif italic ${subHeadingTextClass}`}>
                {note}
              </p>
            </div>
          )}
          {addCalChip}
        </div>
      );
    }

    // Style 4: PHA LÊ KÍNH MỜ (Luxury Frosted Glass - tôn trọng màu & backdropBlur từ wrapper)
    if (style === 'frosted-glass' || style === 'glass-crystal') {
      return (
        <div className={`w-full h-full p-4 flex flex-col ${calJustifyClass} select-none relative z-10`}>
          {hasCalHeader && (
            <div className="text-center space-y-0.5">
              {scriptHeader && (
                <span
                  className="text-xl block leading-none"
                  style={{ fontFamily: calTypoFont, color: markerColor }}
                >
                  {scriptHeader}
                </span>
              )}
              {hasCalTitle && (
                <div
                  className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full border text-[10px] uppercase font-bold tracking-widest mb-0.5"
                  style={{
                    backgroundColor: `${markerColor}14`,
                    borderColor: `${markerColor}40`,
                    color: markerColor,
                  }}
                >
                  <Sparkles className="w-2.5 h-2.5" style={{ color: markerColor }} />
                  <span>{weddingTitle}</span>
                </div>
              )}
              {hasMonthYear && (
                <h4 className={`font-serif text-base font-bold ${headingTextClass}`}>
                  {monthYear}
                </h4>
              )}
            </div>
          )}

          <div className="my-1.5">
            {renderWeekdayRow('!text-[10.5px]')}
            {renderCalendarGrid('h-7')}
          </div>

          {hasCalNote && (
            <p className={`text-[9.5px] font-serif italic text-center ${mutedTextClass}`}>
              {note}
            </p>
          )}
          {addCalChip}
        </div>
      );
    }

    // Default Style 1: LƯỚI THÁNG CỔ ĐIỂN (Classic Grid - tinh tế với vòng tròn hoa văn)
    return (
      <div className={`w-full h-full bg-transparent border-0 shadow-none rounded-2xl p-4 flex flex-col ${calJustifyClass} select-none relative z-10`}>
        {hasCalHeader && (
          <div className="text-center">
            {scriptHeader && (
              <span
                className="text-xl block leading-none mb-0.5"
                style={{ fontFamily: calTypoFont, color: markerColor }}
              >
                {scriptHeader}
              </span>
            )}
            {hasMonthYear && (
              <div className={`flex items-center justify-center gap-1.5 text-xs uppercase tracking-[0.2em] font-semibold mb-1 ${subHeadingTextClass}`}>
                <CalendarIcon className="w-3.5 h-3.5" style={{ color: markerColor }} />
                <span>{monthYear}</span>
              </div>
            )}
            {hasCalTitle && (
              <h4 className={`font-serif text-lg font-bold ${headingTextClass}`}>
                {weddingTitle}
              </h4>
            )}
          </div>
        )}

        <div className="my-2">
          {renderWeekdayRow(`!text-[11px] pb-1.5 border-b ${dividerClass}`)}
          {renderCalendarGrid('h-7')}
        </div>

        {hasCalNote && (
          <div className={`text-center pt-1 border-t ${dividerClass}`}>
            <p className={`text-[10px] font-serif italic ${subHeadingTextClass}`}>
              {note}
            </p>
          </div>
        )}
        {addCalChip}
      </div>
    );
  }

  // 3. RSVP FORM WIDGET (Full interactive wedding attendance card)
  if (widgetType === 'rsvp' || widgetType === 'custom_form') {
    const rsvpStyle = resolveWidgetStyle(
      widgetConfig,
      ['elegant-form', 'compact-modal', 'classic-card', 'glass-morphism'],
      'elegant-form'
    );
    const title = widgetConfig.title ?? 'Xác Nhận Tham Dự Tiệc Cưới';
    const subtitle = widgetConfig.subtitle ?? 'Sự hiện diện của quý khách là niềm vinh hạnh lớn của gia đình';
    const hasRsvpTitle = showTitle && title.trim().length > 0;
    const hasRsvpSubtitle = showTitle && subtitle.trim().length > 0;
    const showRsvpHeader = hasRsvpTitle || hasRsvpSubtitle;

    // Style 2: THANH NÚT BẬT NHANH (Compact Modal Bar)
    if (rsvpStyle === 'compact-modal') {
      return (
        <div className="w-full h-full bg-transparent border-0 shadow-none rounded-2xl p-4 flex items-center justify-between gap-3 select-none">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
              style={{ backgroundColor: `${accentColor}18` }}
            >
              <Bell className="w-5 h-5" style={{ color: accentColor }} />
            </div>
            {showRsvpHeader && (
              <div className="min-w-0">
                {hasRsvpTitle && (
                  <h4 className={`text-xs font-bold truncate ${headingTextClass}`}>
                    {title}
                  </h4>
                )}
                {hasRsvpSubtitle && (
                  <p className={`text-[10px] truncate ${mutedTextClass}`}>
                    {subtitle}
                  </p>
                )}
              </div>
            )}
          </div>
          <button
            type="button"
            style={{ backgroundColor: accentColor }}
            className="px-3.5 py-2 rounded-xl text-white font-bold text-xs shrink-0 shadow-xs hover:brightness-110 flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Xác Nhận Ngay</span>
          </button>
        </div>
      );
    }

    // Style 3: THẺ CỔ ĐIỂN VIỀN VÀNG (Classic Card)
    if (rsvpStyle === 'classic-card') {
      return (
        <div className="w-full h-full bg-transparent border-0 shadow-none rounded-2xl p-4 flex flex-col justify-between select-none font-serif text-center">
          {showRsvpHeader && (
            <div className={`pb-1.5 border-b ${dividerClass}`}>
              <span className={`text-[10px] uppercase tracking-[0.25em] font-bold block ${subHeadingTextClass}`}>
                — R.S.V.P —
              </span>
              {hasRsvpTitle && (
                <h4 className={`text-sm font-bold italic mt-0.5 ${headingTextClass}`}>
                  {title}
                </h4>
              )}
              {hasRsvpSubtitle && (
                <p className={`text-[10px] italic mt-0.5 ${mutedTextClass}`}>
                  {subtitle}
                </p>
              )}
            </div>
          )}

          <div className="space-y-2 my-2 text-xs text-left">
            <div className={`p-2 rounded-lg ${subCardClass}`}>
              <span className={`text-[10px] block ${mutedTextClass}`}>Kính mời Quý khách:</span>
              <span className={`text-xs font-serif font-bold ${headingTextClass}`}>Nguyễn Văn A & Người Thương</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div
                className="p-2 rounded-lg text-center text-xs font-serif font-semibold border"
                style={{ borderColor: accentColor, backgroundColor: `${accentColor}15`, color: accentColor }}
              >
                ✓ Sẽ Tham Dự
              </div>
              <div className={`p-2 rounded-lg text-center text-xs font-serif ${neutralButtonClass}`}>
                Không Thể Đến
              </div>
            </div>
          </div>

          <button
            type="button"
            style={{ backgroundColor: accentColor }}
            className="w-full py-2 rounded-xl text-white font-serif font-bold text-xs shadow-xs hover:brightness-110 tracking-wider"
          >
            Phản Hồi Lời Mời
          </button>
        </div>
      );
    }

    // Style 4: KÍNH MỜ HIỆN ĐẠI (Glass Morphism)
    if (rsvpStyle === 'glass-morphism') {
      return (
        <div className="w-full h-full backdrop-blur-md bg-white/25 dark:bg-stone-900/35 rounded-2xl p-4 border border-white/40 dark:border-white/15 flex flex-col justify-between select-none">
          {showRsvpHeader && (
            <div className="text-center pb-2 border-b border-white/25 dark:border-white/10">
              <span className="text-[9px] uppercase tracking-widest opacity-70 font-mono block">
                RSVP ONLINE
              </span>
              {hasRsvpTitle && (
                <h4 className="text-sm font-bold tracking-tight mt-0.5">
                  {title}
                </h4>
              )}
              {hasRsvpSubtitle && (
                <p className="text-[10px] opacity-70 mt-0.5">
                  {subtitle}
                </p>
              )}
            </div>
          )}

          <div className="space-y-2 my-2 text-xs">
            <div className="p-2 rounded-xl bg-white/35 dark:bg-white/10 backdrop-blur-sm border border-white/35 dark:border-white/10">
              <span className="text-[9px] opacity-60 block">Họ và tên:</span>
              <span className="text-xs font-semibold">Nguyễn Văn A...</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div
                className="py-1.5 rounded-xl text-center text-[11px] font-bold text-white shadow-xs"
                style={{ backgroundColor: accentColor }}
              >
                Sẽ Tham Dự ♥
              </div>
              <div className="py-1.5 rounded-xl text-center text-[11px] bg-white/30 dark:bg-white/10 opacity-80 border border-white/30">
                Gửi Lời Chúc
              </div>
            </div>
          </div>

          <button
            type="button"
            style={{ backgroundColor: accentColor }}
            className="w-full py-2 rounded-xl text-white font-bold text-xs shadow-xs hover:brightness-110"
          >
            {widgetConfig.buttonText || 'Gửi Xác Nhận Ngay'}
          </button>
        </div>
      );
    }

    // Default Style 1: ELEGANT FORM
    return (
      <div className="w-full h-full bg-transparent border-0 shadow-none rounded-2xl p-4 flex flex-col justify-between select-none">
        {showRsvpHeader && (
          <div className={`text-center pb-2 border-b ${dividerClass}`}>
            <span className={`text-[10px] uppercase tracking-[0.2em] font-bold block ${subHeadingTextClass}`}>
              R.S.V.P • Phản Hồi Tham Dự
            </span>
            {hasRsvpTitle && (
              <h4 className={`font-serif text-base font-bold mt-0.5 ${headingTextClass}`}>
                {title}
              </h4>
            )}
            {hasRsvpSubtitle && (
              <p className={`text-[10px] mt-0.5 ${mutedTextClass}`}>
                {subtitle}
              </p>
            )}
          </div>
        )}

        <div className="space-y-2.5 my-2 text-xs">
          <div>
            <label className={`text-[10px] font-semibold block mb-1 ${mutedTextClass}`}>
              Họ và tên của bạn:
            </label>
            <div className={`px-3 py-1.5 rounded-xl text-xs ${inputSurfaceClass}`}>
              Nguyễn Văn A...
            </div>
          </div>

          <div>
            <label className={`text-[10px] font-semibold block mb-1 ${mutedTextClass}`}>
              Bạn là khách mời của:
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                className="py-1.5 rounded-xl border font-semibold text-[11px] text-center"
                style={{ borderColor: accentColor, backgroundColor: `${accentColor}15`, color: accentColor }}
              >
                Nhà Trai (Chú rể)
              </button>
              <button
                type="button"
                className={`py-1.5 rounded-xl text-[11px] text-center ${neutralButtonClass}`}
              >
                Nhà Gái (Cô dâu)
              </button>
            </div>
          </div>

          <div>
            <label className={`text-[10px] font-semibold block mb-1 ${mutedTextClass}`}>
              Xác nhận tham dự:
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                className="py-1.5 rounded-xl bg-emerald-600 text-white font-semibold text-[11px] flex items-center justify-center gap-1 shadow-xs"
              >
                <CheckCircle2 className="w-3 h-3" />
                <span>Sẽ tham dự ♥</span>
              </button>
              <button
                type="button"
                className={`py-1.5 rounded-xl text-[11px] ${neutralButtonClass}`}
              >
                Tiếc quá, không thể tới
              </button>
            </div>
          </div>
        </div>

        <button
          type="button"
          style={{ backgroundColor: accentColor }}
          className="w-full py-2 rounded-xl text-white font-bold text-xs shadow-md text-center hover:brightness-110"
        >
          {widgetConfig.buttonText || 'Gửi Xác Nhận Tham Dự'}
        </button>
      </div>
    );
  }

  // 4. GIFT BOX / VIETQR WIDGET (Mừng cưới online qua mã QR)
  if (widgetType === 'giftbox') {
    const giftboxStyle = resolveWidgetStyle(
      widgetConfig,
      ['qr-card', 'dual-qr', 'red-envelope', 'bank-card'],
      'qr-card'
    );
    const giftTitle = widgetConfig.title ?? 'Hộp Mừng Cưới Chúc Phúc';
    const hasGiftTitle = showTitle && giftTitle.trim().length > 0;

    // Style 2: 2 MÃ QR NHÀ TRAI & NHÀ GÁI (Dual QR)
    if (giftboxStyle === 'dual-qr') {
      return (
        <div className="w-full h-full bg-transparent border-0 shadow-none rounded-2xl p-3.5 flex flex-col justify-between select-none">
          {hasGiftTitle && (
            <div className={`text-center pb-1.5 border-b ${dividerClass}`}>
              <span className={`text-[10px] uppercase tracking-wider font-bold block ${subHeadingTextClass}`}>
                Mừng Cưới Online
              </span>
              <h4 className={`font-serif text-sm font-bold ${headingTextClass}`}>
                {giftTitle}
              </h4>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 my-2">
            {/* Nhà Trai */}
            <div className={`p-2 rounded-xl flex flex-col items-center text-center ${
              isDarkBg ? 'bg-blue-500/10 border border-blue-300/20' : 'bg-blue-500/[0.06] border border-blue-500/15'
            }`}>
              <span className="text-[9px] font-bold text-blue-600 dark:text-blue-300 uppercase block mb-1">
                Nhà Trai (Chú rể)
              </span>
              <div className="w-16 h-16 bg-white qr-keep-white rounded-lg border border-stone-300 flex items-center justify-center p-1 shadow-inner">
                <QrCode className="w-12 h-12 text-stone-800" />
              </div>
              <span className={`text-[9px] font-mono font-bold mt-1 truncate w-full ${headingTextClass}`}>
                MB: 9999888866
              </span>
            </div>

            {/* Nhà Gái */}
            <div className={`p-2 rounded-xl flex flex-col items-center text-center ${
              isDarkBg ? 'bg-rose-500/10 border border-rose-300/20' : 'bg-rose-500/[0.06] border border-rose-500/15'
            }`}>
              <span className="text-[9px] font-bold text-rose-600 dark:text-rose-300 uppercase block mb-1">
                Nhà Gái (Cô dâu)
              </span>
              <div className="w-16 h-16 bg-white qr-keep-white rounded-lg border border-stone-300 flex items-center justify-center p-1 shadow-inner">
                <QrCode className="w-12 h-12 text-stone-800" />
              </div>
              <span className={`text-[9px] font-mono font-bold mt-1 truncate w-full ${headingTextClass}`}>
                VCB: 1012345678
              </span>
            </div>
          </div>

          <p className={`text-[9px] text-center italic ${mutedTextClass}`}>
            Chạm vào mã QR để mở ứng dụng ngân hàng hoặc sao chép STK
          </p>
        </div>
      );
    }

    // Style 3: BAO LÌ XÌ MAY MẮN (Red Envelope)
    if (giftboxStyle === 'red-envelope') {
      return (
        <div className="w-full h-full bg-[#850E24] text-[#F9DF9C] rounded-2xl p-4 shadow-lg border-2 border-[#D4AF37] flex flex-col items-center justify-between select-none relative overflow-hidden">
          {hasGiftTitle && (
            <div className="text-center">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#F9DF9C]/80 font-serif block">
                TRĂM NĂM HẠNH PHÚC
              </span>
              <h4 className="font-serif text-base font-bold text-[#F9DF9C] mt-0.5">
                {giftTitle}
              </h4>
            </div>
          )}

          <div className="my-2 flex flex-col items-center">
            <div className="w-16 h-16 rounded-full border-2 border-[#D4AF37] bg-[#5C0A19] flex items-center justify-center shadow-md">
              <span className="font-serif text-2xl font-bold text-[#F9DF9C]">囍</span>
            </div>
            <span className="text-xs font-serif italic mt-1.5 text-[#F9DF9C]/90">
              Gửi Mừng Chúc Phúc Cho Cặp Đôi
            </span>
          </div>

          <button
            type="button"
            className="w-full py-2 rounded-xl bg-[#D4AF37] text-[#5C0A19] font-serif font-bold text-xs shadow-md hover:brightness-110 flex items-center justify-center gap-1.5"
          >
            <Gift className="w-3.5 h-3.5" />
            <span>Mở Phong Bao Mừng Cưới</span>
          </button>
        </div>
      );
    }

    // Style 4: THẺ NGÂN HÀNG SANG TRỌNG (Bank Card)
    if (giftboxStyle === 'bank-card') {
      return (
        <div className="w-full h-full bg-gradient-to-br from-stone-900 via-stone-800 to-black text-white rounded-2xl p-4 shadow-xl border border-amber-500/30 flex flex-col justify-between select-none relative">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono tracking-widest text-amber-400 font-bold uppercase">
              {widgetConfig.bankName || 'MB BANK VIP'}
            </span>
            <div className="w-7 h-5 rounded bg-amber-400/30 border border-amber-400/60 flex items-center justify-center text-[8px] font-mono text-amber-200">
              CHIP
            </div>
          </div>

          <div className="my-2 space-y-1">
            <p className="font-mono text-base font-bold tracking-widest text-amber-100">
              {widgetConfig.accountNumber || '9999 8888 66'}
            </p>
            <div className="flex items-center justify-between text-[10px] text-stone-400">
              <span className="uppercase">{widgetConfig.accountName || 'NGUYEN MINH TRI'}</span>
              <span className="font-mono">12/26</span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-stone-700/80">
            <span className="text-[10px] text-stone-400">Mừng cưới 1-chạm</span>
            <span
              className="px-2.5 py-1 rounded-lg text-white font-bold text-[10px] flex items-center gap-1 shadow-xs"
              style={{ backgroundColor: accentColor }}
            >
              <QrCode className="w-3 h-3" />
              <span>Xem QR</span>
            </span>
          </div>
        </div>
      );
    }

    // Default Style 1: QR CARD
    return (
      <div className="w-full h-full bg-transparent border-0 shadow-none rounded-2xl p-4 flex flex-col justify-between select-none">
        {hasGiftTitle && (
          <div className={`text-center pb-1.5 border-b ${dividerClass}`}>
            <span className={`text-[10px] uppercase tracking-[0.2em] font-bold block ${subHeadingTextClass}`}>
              Hộp Mừng Cưới Online
            </span>
            <h4 className={`font-serif text-base font-bold mt-0.5 ${headingTextClass}`}>
              {giftTitle}
            </h4>
          </div>
        )}

        <div className={`flex items-center gap-3 my-2 p-3 rounded-2xl ${subCardClass}`}>
          <div className="w-20 h-20 bg-white qr-keep-white rounded-xl border border-stone-300/80 flex flex-col items-center justify-center shadow-inner shrink-0 p-1">
            <QrCode className="w-14 h-14 text-stone-800" />
            <span className="text-[8px] font-bold text-emerald-600 font-mono">VietQR</span>
          </div>

          <div className="flex-1 min-w-0 space-y-1 text-xs">
            <span className={`text-[10px] font-bold block uppercase ${isDarkBg ? 'text-rose-300' : 'text-rose-600 dark:text-rose-400'}`}>
              {widgetConfig.bankName || 'Ngân hàng Quân Đội (MB Bank)'}
            </span>
            <p className={`font-mono font-bold text-sm tracking-wide ${headingTextClass}`}>
              {widgetConfig.accountNumber || '9999888866'}
            </p>
            <p className={`text-[11px] font-medium ${bodyTextClass}`}>
              Chủ TK: {widgetConfig.accountName || widgetConfig.accountHolder || 'NGUYEN MINH TRI'}
            </p>
            <div className="pt-0.5">
              <span
                className="inline-flex items-center gap-1 text-[10px] font-semibold cursor-pointer hover:underline"
                style={{ color: isDarkBg ? '#fda4af' : accentColor }}
              >
                <Copy className="w-2.5 h-2.5" />
                <span>Sao chép số tài khoản</span>
              </span>
            </div>
          </div>
        </div>

        <p className={`text-[10px] text-center font-serif italic ${mutedTextClass}`}>
          Món quà tinh thần và lời chúc của bạn là niềm hạnh phúc lớn nhất của chúng mình!
        </p>
      </div>
    );
  }

  // 5. MAP / VENUE WIDGET (Địa điểm tổ chức & Bản đồ chỉ đường)
  if (widgetType === 'map') {
    // If it's a compact button or height is <= 90px without an explicit chosen style (e.g. "Chỉ đường" button in dual-venue templates)
    if (!widgetConfig.style && ((element.height && element.height <= 90) || (widgetConfig.label && !widgetConfig.title))) {
      const label = widgetConfig.label || 'Chỉ đường';
      const textColor = widgetConfig.textColor || (isDarkBg ? '#ffffff' : '#6d0208');
      const bgColor = widgetConfig.bgColor && widgetConfig.bgColor !== 'transparent' ? widgetConfig.bgColor : 'transparent';
      const borderColor = widgetConfig.borderColor && widgetConfig.borderColor !== 'rgba(0,0,0,0)' ? widgetConfig.borderColor : textColor;

      return (
        <div
          className="w-full h-full rounded-xl flex items-center justify-center gap-2 font-medium text-xs shadow-2xs select-none cursor-pointer transition-all px-3 overflow-hidden"
          style={{
            color: textColor,
            backgroundColor: bgColor,
            border: `1px solid ${borderColor}`,
            borderRadius: widgetConfig.borderRadius !== undefined ? `${widgetConfig.borderRadius}px` : '12px',
          }}
        >
          <Navigation className="w-3.5 h-3.5 shrink-0" style={{ color: textColor }} />
          <span className="font-semibold tracking-wide truncate">{label}</span>
        </div>
      );
    }

    const style = resolveWidgetStyle(
      widgetConfig,
      ['interactive-card', 'minimal-pin', 'directions-card', 'editorial-concierge', 'dark-luxury-map', 'split-venue'],
      'interactive-card'
    );
    const venueName = widgetConfig.venueName ?? widgetConfig.title ?? 'Trung Tâm Hội Nghị White Palace';
    const address = widgetConfig.address ?? '194 Hoàng Văn Thụ, Phường 9, Quận Phú Nhuận, TP. Hồ Chí Minh';
    const hasVenueTitle = showTitle && venueName.trim().length > 0;
    const hasAddress = address.trim().length > 0;

    // Style 4 (NEW): THẺ CONCIERGE TẠP CHÍ (Editorial Concierge)
    if (style === 'editorial-concierge') {
      return (
        <div className="w-full h-full p-4 flex flex-col justify-between select-none relative z-10">
          <div className={`flex items-baseline justify-between border-b pb-2 ${dividerClass}`}>
            <span className={`text-[9px] font-mono uppercase tracking-[0.26em] font-bold ${mutedTextClass}`}>
              VENUE &amp; LOCATION
            </span>
            <span className="text-[9px] font-semibold uppercase tracking-widest" style={{ color: accentColor }}>
              GOOGLE MAPS
            </span>
          </div>
          <div className="my-auto py-2 text-center space-y-1">
            {hasVenueTitle && <h4 className={`font-serif text-base font-bold ${headingTextClass}`}>{venueName}</h4>}
            {hasAddress && <p className={`text-[11px] leading-relaxed ${mutedTextClass}`}>{address}</p>}
          </div>
          <button
            type="button"
            className="w-full py-2 rounded-full border text-xs font-bold tracking-wider uppercase flex items-center justify-center gap-1.5 cursor-pointer hover:opacity-85"
            style={{ borderColor: accentColor, color: accentColor, backgroundColor: `${accentColor}0E` }}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Mở Bản Đồ Chỉ Đường</span>
          </button>
        </div>
      );
    }

    // Style 5 (NEW): THẺ ĐÊM TIỆC NOCTURNE (Dark Luxury Map)
    if (style === 'dark-luxury-map') {
      return (
        <div className="w-full h-full p-4 flex flex-col justify-between select-none relative z-10">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[9px] font-mono uppercase tracking-[0.25em] block" style={{ color: accentColor }}>
                CEREMONY HALL
              </span>
              {hasVenueTitle && <h4 className={`font-serif text-base font-bold mt-0.5 ${headingTextClass}`}>{venueName}</h4>}
            </div>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${accentColor}1C`, border: `1px solid ${accentColor}45` }}>
              <MapPin className="w-4 h-4" style={{ color: accentColor }} />
            </div>
          </div>
          {hasAddress && <p className={`text-[11px] leading-relaxed my-1.5 ${bodyTextClass}`}>{address}</p>}
          <div className="flex items-center gap-2">
            <button
              type="button"
              style={{ backgroundColor: accentColor }}
              className="flex-1 py-2 rounded-xl text-white text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Chỉ Đường GPS</span>
            </button>
          </div>
        </div>
      );
    }

    // Style 6 (NEW): CHIA ĐÔI SẢNH & GIỜ ĐÓN KHÁCH (Split Venue)
    if (style === 'split-venue') {
      return (
        <div className="w-full h-full p-3.5 grid grid-cols-12 gap-3 items-center select-none relative z-10">
          <div className={`col-span-4 border-r pr-2 text-center flex flex-col items-center justify-center ${dividerClass}`}>
            <MapPin className="w-5 h-5 mb-1" style={{ color: accentColor }} />
            <span className="text-xs font-serif font-bold tabular-nums" style={{ color: accentColor }}>18:00</span>
            <span className={`text-[9px] uppercase tracking-wider ${mutedTextClass}`}>ĐÓN KHÁCH</span>
          </div>
          <div className="col-span-8 space-y-1.5">
            {hasVenueTitle && <h4 className={`font-serif text-sm font-bold leading-snug ${headingTextClass}`}>{venueName}</h4>}
            {hasAddress && <p className={`text-[10px] leading-snug ${mutedTextClass}`}>{address}</p>}
            <button
              type="button"
              className="inline-flex items-center gap-1 text-[10.5px] font-bold underline underline-offset-4 cursor-pointer"
              style={{ color: accentColor }}
            >
              <Navigation className="w-3 h-3" />
              <span>Xem vị trí Google Maps</span>
            </button>
          </div>
        </div>
      );
    }

    // Style 2: GHIM VỊ TRÍ TỐI GIẢN (Minimal Pin)
    if (style === 'minimal-pin') {
      return (
        <div className="w-full h-full bg-transparent border-0 shadow-none rounded-2xl p-3 flex items-center justify-between gap-3 select-none">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
              style={{ backgroundColor: `${accentColor}18` }}
            >
              <MapPin className="w-4 h-4" style={{ color: accentColor }} />
            </div>
            <div className="min-w-0">
              {hasVenueTitle && <h4 className={`text-xs font-bold truncate ${headingTextClass}`}>{venueName}</h4>}
              {hasAddress && <p className={`text-[10px] truncate ${mutedTextClass}`}>{address}</p>}
            </div>
          </div>
          <button
            type="button"
            style={{ backgroundColor: accentColor }}
            className="px-3 py-1.5 rounded-xl text-white text-xs font-semibold flex items-center gap-1 shrink-0 shadow-xs hover:brightness-110"
          >
            <Navigation className="w-3 h-3" />
            <span>Chỉ Đường</span>
          </button>
        </div>
      );
    }

    // Style 3: CHỈ ĐƯỜNG CHI TIẾT (Directions Card)
    if (style === 'directions-card') {
      return (
        <div className="w-full h-full bg-transparent border-0 shadow-none rounded-2xl p-4 flex flex-col justify-between select-none">
          {hasVenueTitle && (
            <div className={`flex items-center justify-between pb-1.5 border-b ${dividerClass}`}>
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4" style={{ color: accentColor }} />
                <h4 className={`font-serif text-sm font-bold truncate ${headingTextClass}`}>{venueName}</h4>
              </div>
              <span className={`text-[9px] font-mono px-2 py-0.5 rounded-full ${isDarkBg ? 'bg-white/10 text-white/80' : 'bg-black/[0.05] text-stone-600 dark:text-stone-300'}`}>GPS DIRECT</span>
            </div>
          )}
          {hasAddress && (
            <p className={`text-[11px] my-2 leading-relaxed ${bodyTextClass}`}>
              {address}
            </p>
          )}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              style={{ backgroundColor: accentColor }}
              className="py-2 rounded-xl text-white font-semibold text-xs flex items-center justify-center gap-1 shadow-xs hover:brightness-110"
            >
              <Navigation className="w-3 h-3" />
              <span>Google Maps</span>
            </button>
            <button
              type="button"
              className={`py-2 rounded-xl font-semibold text-xs flex items-center justify-center gap-1 ${neutralButtonClass}`}
            >
              <Phone className="w-3 h-3" />
              <span>Gọi Đón Tiếp</span>
            </button>
          </div>
        </div>
      );
    }

    // Default Style 1: INTERACTIVE CARD
    return (
      <div className="w-full h-full bg-transparent border-0 shadow-none rounded-2xl p-4 flex flex-col justify-between select-none overflow-hidden">
        {(hasVenueTitle || hasAddress) && (
          <div className="text-center">
            {hasVenueTitle && (
              <>
                <div className={`flex items-center justify-center gap-1 text-[10px] uppercase tracking-[0.2em] font-bold ${subHeadingTextClass}`}>
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Địa Điểm Tổ Chức Tiệc</span>
                </div>
                <h4 className={`font-serif text-base font-bold mt-1 ${headingTextClass}`}>
                  {venueName}
                </h4>
              </>
            )}
            {hasAddress && (
              <p className={`text-[11px] mt-0.5 ${mutedTextClass}`}>
                {address}
              </p>
            )}
          </div>
        )}

        {/* Map graphic mockup */}
        <div className={`my-2 h-20 rounded-xl relative overflow-hidden flex items-center justify-center ${subCardClass}`}>
          <div className="absolute inset-0 opacity-30 bg-[radial-gradient(#999_1px,transparent_1px)] [background-size:12px_12px]" />
          <div className={`relative z-10 flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold ${
            isDarkBg ? 'bg-stone-900/80 text-rose-300 border border-white/20' : 'bg-white/85 dark:bg-stone-900 shadow-sm border border-stone-300/60 text-rose-600'
          }`}>
            <MapPin className="w-3.5 h-3.5 fill-rose-600" />
            <span>Xem trên bản đồ vệ tinh</span>
          </div>
        </div>

        <button
          type="button"
          style={{ backgroundColor: accentColor }}
          className="w-full py-2 rounded-xl text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs hover:brightness-110"
        >
          <Navigation className="w-3 h-3" />
          <span>Chỉ đường trên Google Maps</span>
        </button>
      </div>
    );
  }

  // 6. CALL CONTACT BUTTONS WIDGET (4 kiểu: Pill đôi, Đường kẻ tối giản, Thẻ Concierge, Kính mờ)
  if (widgetType === 'call') {
    const style = resolveWidgetStyle(widgetConfig, ['hotline-bar', 'minimal-line', 'editorial-concierge', 'glass-buttons'], 'hotline-bar');
    const gLabel = widgetConfig.groomLabel || 'Liên hệ Nhà Trai';
    const bLabel = widgetConfig.brideLabel || 'Liên hệ Nhà Gái';
    if (style === 'minimal-line') {
      return (
        <div className="w-full h-full flex items-center justify-center gap-4 p-2 select-none">
          <button type="button" className="flex-1 py-2 border-b-2 text-xs font-semibold flex items-center justify-center gap-1.5" style={{ borderColor: accentColor, color: accentColor }}>
            <Phone className="w-3.5 h-3.5" />
            <span>{gLabel}</span>
          </button>
          <button type="button" className="flex-1 py-2 border-b-2 text-xs font-semibold flex items-center justify-center gap-1.5" style={{ borderColor: accentColor, color: accentColor }}>
            <Phone className="w-3.5 h-3.5" />
            <span>{bLabel}</span>
          </button>
        </div>
      );
    }
    if (style === 'editorial-concierge') {
      return (
        <div className="w-full h-full flex items-center justify-between gap-2 px-3 py-2 border rounded-xl select-none" style={{ borderColor: `${accentColor}35` }}>
          <span className={`text-[10px] font-mono uppercase tracking-widest ${mutedTextClass}`}>HOTLINE</span>
          <div className="flex items-center gap-2">
            <button type="button" className="px-3 py-1.5 rounded-lg text-[11px] font-semibold border" style={{ borderColor: accentColor, color: accentColor }}>{gLabel}</button>
            <button type="button" className="px-3 py-1.5 rounded-lg text-[11px] font-semibold text-white" style={{ backgroundColor: accentColor }}>{bLabel}</button>
          </div>
        </div>
      );
    }
    if (style === 'glass-buttons') {
      return (
        <div className="w-full h-full flex items-center justify-center gap-3 p-2 select-none">
          {[gLabel, bLabel].map((lbl, idx) => (
            <button
              key={idx}
              type="button"
              className="flex-1 py-2.5 px-4 rounded-2xl border backdrop-blur-md text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs"
              style={{ backgroundColor: `${accentColor}16`, borderColor: `${accentColor}40`, color: accentColor }}
            >
              <Phone className="w-3.5 h-3.5" />
              <span>{lbl}</span>
            </button>
          ))}
        </div>
      );
    }
    return (
      <div className="w-full h-full flex items-center justify-center gap-3 p-2 select-none">
        <button
          type="button"
          style={{ backgroundColor: accentColor }}
          className="flex-1 py-2.5 px-4 rounded-full text-white text-xs font-medium tracking-wide shadow-md flex items-center justify-center gap-1.5"
        >
          <Phone className="w-3.5 h-3.5" />
          <span>{gLabel}</span>
        </button>

        <button
          type="button"
          style={{ backgroundColor: accentColor }}
          className="flex-1 py-2.5 px-4 rounded-full text-white text-xs font-medium tracking-wide shadow-md flex items-center justify-center gap-1.5"
        >
          <Phone className="w-3.5 h-3.5" />
          <span>{bLabel}</span>
        </button>
      </div>
    );
  }

  // 7. REMINDER WIDGET (4 kiểu: Nút Pill, Thẻ Ngày Tạp Chí, Kính Mờ, Viền Mảnh)
  if (widgetType === 'reminder') {
    const style = resolveWidgetStyle(widgetConfig, ['pill-button', 'editorial-date-bar', 'floating-glass', 'minimal-outline'], 'pill-button');
    const btnText = widgetConfig.buttonText || 'Đặt Lời Nhắc Lịch Vào Google Calendar';
    if (style === 'editorial-date-bar') {
      return (
        <div className="w-full h-full flex items-center justify-between px-4 py-2 border-y select-none" style={{ borderColor: `${accentColor}40` }}>
          <span className={`font-serif text-xs font-semibold ${headingTextClass}`}>{btnText}</span>
          <span className="px-3 py-1 rounded-full text-[10px] font-bold text-white" style={{ backgroundColor: accentColor }}>+ LƯU LỊCH</span>
        </div>
      );
    }
    if (style === 'floating-glass') {
      return (
        <div className="w-full h-full flex items-center justify-center p-2 select-none">
          <button
            type="button"
            className="w-full py-2.5 px-4 rounded-full text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm"
            style={{ backgroundColor: accentColor }}
          >
            <Bell className="w-4 h-4" />
            <span>{btnText}</span>
          </button>
        </div>
      );
    }
    if (style === 'minimal-outline') {
      return (
        <div className="w-full h-full flex items-center justify-center p-2 select-none">
          <button
            type="button"
            className="w-full py-2 px-4 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2"
            style={{ borderColor: accentColor, color: accentColor }}
          >
            <CalendarIcon className="w-3.5 h-3.5" />
            <span>{btnText}</span>
          </button>
        </div>
      );
    }
    return (
      <div className="w-full h-full flex items-center justify-center p-2 select-none">
        <button
          type="button"
          className="w-full py-2.5 px-4 rounded-2xl border text-xs font-semibold flex items-center justify-center gap-2 shadow-xs"
          style={{ backgroundColor: `${accentColor}16`, borderColor: `${accentColor}45`, color: accentColor }}
        >
          <Bell className="w-4 h-4" style={{ color: accentColor }} />
          <span>{btnText}</span>
        </button>
      </div>
    );
  }

  // 8. GUEST NAME BANNER WIDGET (6 kiểu)
  if (widgetType === 'guest_name') {
    const style = resolveWidgetStyle(
      widgetConfig,
      ['gold-badge', 'calligraphy', 'ticket-seal', 'editorial-name', 'ribbon-banner', 'glass-name'],
      'gold-badge'
    );
    const prefix = widgetConfig.prefix ?? 'Trân Trọng Kính Mời';
    const guestName = widgetConfig.defaultGuestName ?? widgetConfig.defaultName ?? '[Tên Khách Mời]';
    const hasPrefix = showTitle && prefix.trim().length > 0;

    if (style === 'editorial-name') {
      return (
        <div className={`w-full h-full p-3 flex items-center justify-between border-y select-none ${dividerClass}`}>
          {hasPrefix && <span className={`text-[9px] font-mono uppercase tracking-[0.25em] ${mutedTextClass}`}>{prefix}</span>}
          <h4 className="font-serif text-lg font-bold tracking-wide" style={{ color: accentColor }}>{guestName}</h4>
        </div>
      );
    }
    if (style === 'ribbon-banner') {
      return (
        <div className="w-full h-full p-3 flex flex-col items-center justify-center text-center select-none">
          {hasPrefix && <span className="px-3 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-widest text-white mb-1" style={{ backgroundColor: accentColor }}>{prefix}</span>}
          <h4 className={`font-serif text-xl font-bold ${headingTextClass}`}>{guestName}</h4>
        </div>
      );
    }
    if (style === 'glass-name') {
      return (
        <div className="w-full h-full p-3 rounded-2xl border backdrop-blur-md flex flex-col items-center justify-center text-center select-none" style={{ borderColor: `${accentColor}40`, backgroundColor: `${accentColor}0D` }}>
          {hasPrefix && <span className={`text-[9.5px] uppercase tracking-[0.22em] font-semibold ${subHeadingTextClass}`}>{prefix}</span>}
          <h4 className="font-serif text-lg font-bold mt-0.5" style={{ color: accentColor }}>{guestName}</h4>
        </div>
      );
    }

    // Style 2: THƯ PHÁP BAY BỔNG (Calligraphy)
    if (style === 'calligraphy') {
      return (
        <div className="w-full h-full bg-transparent border-0 shadow-none rounded-2xl p-3 flex flex-col items-center justify-center text-center select-none">
          {hasPrefix && (
            <div className="flex items-center gap-2 mb-0.5">
              <span className={`text-xs ${subHeadingTextClass}`}>❦</span>
              <span className={`text-[10px] uppercase tracking-widest font-serif italic ${subHeadingTextClass}`}>
                {prefix}
              </span>
              <span className={`text-xs ${subHeadingTextClass}`}>❦</span>
            </div>
          )}
          <h4
            className="font-serif italic text-xl font-bold mt-0.5"
            style={{ color: isDarkBg ? '#fde68a' : accentColor }}
          >
            {guestName}
          </h4>
          <p className={`text-[10px] font-serif italic mt-0.5 ${mutedTextClass}`}>
            Cùng người thương đến chung vui ngày hạnh phúc
          </p>
        </div>
      );
    }

    // Style 3: VÉ MỜI VINTAGE ĐÓNG DẤU (Ticket Seal)
    if (style === 'ticket-seal') {
      return (
        <div className="w-full h-full bg-transparent border-0 shadow-none rounded-2xl p-3 flex items-center justify-between gap-3 select-none relative overflow-hidden">
          <div className="border-r-2 border-dashed border-[#D4AF37]/40 pr-3 text-center shrink-0">
            <span className={`text-[8px] font-mono uppercase tracking-widest block ${mutedTextClass}`}>VÉ MỜI</span>
            <span className={`text-xs font-bold font-mono ${subHeadingTextClass}`}>#VIP</span>
          </div>
          <div className="flex-1 min-w-0 text-left">
            {hasPrefix && (
              <span className={`text-[9px] uppercase tracking-wider block ${mutedTextClass}`}>
                {prefix}
              </span>
            )}
            <h4 className={`font-serif text-sm font-bold truncate ${headingTextClass}`}>
              {guestName}
            </h4>
            <span className={`text-[9px] font-serif italic block ${subHeadingTextClass}`}>
              Kính mời quý khách tới dự bữa cơm thân mật
            </span>
          </div>
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-xs"
            style={{ backgroundColor: accentColor, color: '#ffffff' }}
          >
            <Heart className="w-4 h-4 fill-white" />
          </div>
        </div>
      );
    }

    // Default Style 1: HUY HIỆU MẠ VÀNG (Gold Badge)
    return (
      <div className="w-full h-full bg-transparent border-0 shadow-none rounded-2xl p-3 flex flex-col items-center justify-center text-center select-none">
        {hasPrefix && (
          <span className={`text-[10px] uppercase tracking-[0.2em] font-bold ${subHeadingTextClass}`}>
            {prefix}
          </span>
        )}
        <h4 className={`font-serif text-lg font-bold mt-0.5 ${headingTextClass}`}>
          {guestName}
        </h4>
        <p className={`text-[10px] mt-0.5 ${mutedTextClass}`}>
          Tới dự bữa cơm thân mật chung vui cùng gia đình chúng tôi
        </p>
      </div>
    );
  }

  // 9. PHOTO ALBUM / SLIDESHOW WIDGET (10 BỐ CỤC TẠP CHÍ & HIỆU ỨNG ẢNH + LIGHTBOX PHÓNG TO)
  if (widgetType === 'album' || widgetType === 'slideshow') {
    return (
      <StudioAlbumGallery
        widgetConfig={widgetConfig}
        widgetType={widgetType}
        showTitle={showTitle}
        isDarkBg={isDarkBg}
        accentColor={accentColor}
        headingTextClass={headingTextClass}
        mutedTextClass={mutedTextClass}
        dividerClass={dividerClass}
        isInteractive={!isSelected}
      />
    );
  }

  // 10. WISHES / SỔ LƯU BÚT & LỜI CHÚC
  if (widgetType === 'wishes') {
    const style = resolveWidgetStyle(
      widgetConfig,
      ['bubble-wall', 'glass-card', 'vintage-scroll', 'minimal-list'],
      'bubble-wall'
    );
    const wishesTitle = widgetConfig.title ?? 'Sổ Lưu Bút & Lời Chúc';
    const hasWishesTitle = showTitle && wishesTitle.trim().length > 0;
    const placeholder = widgetConfig.placeholder ?? 'Gửi lời chúc mừng đến cô dâu chú rể...';

    // Style 2: PHA LÊ KÍNH MỜ (Glass Card)
    if (style === 'glass-card') {
      return (
        <div className="w-full h-full backdrop-blur-md bg-white/25 dark:bg-stone-900/35 rounded-2xl p-4 border border-white/40 dark:border-white/15 flex flex-col justify-between select-none">
          <div>
            {hasWishesTitle && (
              <div className="flex items-center justify-between pb-2 border-b border-white/30 dark:border-white/10">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-white/35 dark:bg-white/10 flex items-center justify-center backdrop-blur-xs">
                    <Sparkles className="w-3.5 h-3.5 text-rose-500" />
                  </div>
                  <h4 className="font-serif text-sm font-bold tracking-wide">
                    {wishesTitle}
                  </h4>
                </div>
                <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-white/40 dark:bg-white/10 backdrop-blur-xs">
                  12 lời chúc
                </span>
              </div>
            )}

            <div className="space-y-2 mt-2.5">
              <div className="p-2.5 rounded-xl bg-white/40 dark:bg-white/10 backdrop-blur-sm border border-white/35 dark:border-white/10 shadow-xs">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold">Bạn Thu Trang</span>
                  <span className="text-[9px] opacity-60">Vừa xong</span>
                </div>
                <p className="text-[11px] opacity-90 leading-snug">
                  Chúc hai bạn trăm năm hạnh phúc, mãi mãi yêu thương như ngày đầu! ✨
                </p>
              </div>

              <div className="p-2.5 rounded-xl bg-white/40 dark:bg-white/10 backdrop-blur-sm border border-white/35 dark:border-white/10 shadow-xs">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold">Tuấn Anh & Nhóm bạn</span>
                  <span className="text-[9px] opacity-60">10 phút trước</span>
                </div>
                <p className="text-[11px] opacity-90 leading-snug">
                  Mừng ngày hạnh phúc của hai bạn! Chúc cô dâu chú rể sớm có quý tử nha! 🎉
                </p>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-white/30 dark:border-white/10 flex gap-1.5 items-center">
            <input
              type="text"
              readOnly
              placeholder={placeholder}
              className="flex-1 bg-white/35 dark:bg-white/10 backdrop-blur-xs border border-white/40 dark:border-white/20 rounded-xl px-2.5 py-1.5 text-xs placeholder:opacity-60 focus:outline-none"
            />
            <button
              type="button"
              style={{ backgroundColor: accentColor }}
              className="px-3 py-1.5 rounded-xl text-white text-xs font-medium flex items-center gap-1 shrink-0 shadow-xs hover:brightness-110"
            >
              <Send className="w-3 h-3" />
              <span>Gửi</span>
            </button>
          </div>
        </div>
      );
    }

    // Style 3: THIỆP GIẤY THƯ TAY (Vintage Scroll)
    if (style === 'vintage-scroll') {
      return (
        <div className="w-full h-full bg-transparent border-0 shadow-none rounded-2xl p-4 flex flex-col justify-between select-none font-serif">
          <div>
            {hasWishesTitle && (
              <div className={`flex items-center justify-between pb-2 border-b ${dividerClass}`}>
                <div className="flex items-center gap-1.5">
                  <span className="text-amber-700 dark:text-amber-400 text-sm">❦</span>
                  <h4 className={`text-sm font-bold italic ${headingTextClass}`}>
                    {wishesTitle}
                  </h4>
                </div>
                <span className={`text-[10px] font-serif italic ${subHeadingTextClass}`}>
                  — 12 tâm thư —
                </span>
              </div>
            )}

            <div className="space-y-2 mt-2.5">
              <div className={`p-2.5 rounded-lg border border-[#8C7355]/35 ${subCardClass}`}>
                <div className="flex items-center justify-between mb-0.5">
                  <span className={`text-xs font-bold ${headingTextClass}`}>Bạn Thu Trang</span>
                  <span className={`text-[9px] italic ${mutedTextClass}`}>Hôm nay</span>
                </div>
                <p className={`text-[11px] italic leading-snug ${bodyTextClass}`}>
                  &ldquo;Chúc hai bạn trăm năm hạnh phúc, tình nghĩa bền chặt như keo sơn.&rdquo;
                </p>
              </div>

              <div className={`p-2.5 rounded-lg border border-[#8C7355]/35 ${subCardClass}`}>
                <div className="flex items-center justify-between mb-0.5">
                  <span className={`text-xs font-bold ${headingTextClass}`}>Tuấn Anh & Nhóm bạn</span>
                  <span className={`text-[9px] italic ${mutedTextClass}`}>10 phút trước</span>
                </div>
                <p className={`text-[11px] italic leading-snug ${bodyTextClass}`}>
                  &ldquo;Mừng ngày vui trọn vẹn, chúc hai bạn hạnh phúc viên mãn tròn đầy!&rdquo;
                </p>
              </div>
            </div>
          </div>

          <div className={`pt-2 border-t ${dividerClass} flex gap-1.5 items-center`}>
            <input
              type="text"
              readOnly
              placeholder={placeholder}
              className={`flex-1 rounded-xl px-2.5 py-1.5 text-xs italic focus:outline-none ${inputSurfaceClass}`}
            />
            <button
              type="button"
              style={{ backgroundColor: accentColor }}
              className="px-3 py-1.5 rounded-xl text-white text-xs font-serif flex items-center gap-1 shrink-0 shadow-xs hover:brightness-110"
            >
              <span>Gửi thư</span>
              <Heart className="w-2.5 h-2.5 fill-white" />
            </button>
          </div>
        </div>
      );
    }

    // Style 4: DANH SÁCH TINH GỌN (Minimal List)
    if (style === 'minimal-list') {
      return (
        <div className="w-full h-full bg-transparent border-0 shadow-none rounded-2xl p-4 flex flex-col justify-between select-none">
          <div>
            {hasWishesTitle && (
              <div className={`flex items-center justify-between pb-2 border-b ${dividerClass}`}>
                <h4 className={`text-xs font-bold uppercase tracking-widest ${headingTextClass}`}>
                  {wishesTitle}
                </h4>
                <span className={`text-[10px] font-mono ${mutedTextClass}`}>12 WISHES</span>
              </div>
            )}

            <div className={`divide-y ${dividerClass} mt-1`}>
              <div className="py-2">
                <div className="flex items-center justify-between text-xs">
                  <span className={`font-semibold ${headingTextClass}`}>Thu Trang</span>
                  <span className={`text-[9px] font-mono ${mutedTextClass}`}>Vừa xong</span>
                </div>
                <p className={`text-[11px] mt-0.5 leading-snug ${mutedTextClass}`}>
                  Chúc hai bạn trăm năm hạnh phúc, đầu bạc răng long! ❤️
                </p>
              </div>

              <div className="py-2">
                <div className="flex items-center justify-between text-xs">
                  <span className={`font-semibold ${headingTextClass}`}>Tuấn Anh</span>
                  <span className={`text-[9px] font-mono ${mutedTextClass}`}>10m ago</span>
                </div>
                <p className={`text-[11px] mt-0.5 leading-snug ${mutedTextClass}`}>
                  Mừng ngày hạnh phúc, chúc cô dâu chú rể mãi ngọt ngào!
                </p>
              </div>
            </div>
          </div>

          <div className={`pt-2 border-t ${dividerClass} flex gap-1.5 items-center`}>
            <input
              type="text"
              readOnly
              placeholder={placeholder}
              className={`flex-1 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none ${inputSurfaceClass}`}
            />
            <button
              type="button"
              style={{ backgroundColor: accentColor }}
              className="px-3 py-1.5 rounded-lg text-white text-xs font-semibold flex items-center gap-1 shrink-0 shadow-2xs hover:brightness-110"
            >
              <Send className="w-3 h-3" />
            </button>
          </div>
        </div>
      );
    }

    // Default Style 1: BUBBLE WALL (Tường Lời Chúc Bong Bóng)
    return (
      <div className="w-full h-full bg-transparent border-0 shadow-none rounded-2xl p-4 flex flex-col justify-between select-none">
        <div>
          {hasWishesTitle && (
            <div className={`flex items-center justify-between pb-2 border-b ${dividerClass}`}>
              <div className="flex items-center gap-2">
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: `${accentColor}18` }}
                >
                  <Heart className="w-3.5 h-3.5" style={{ color: accentColor, fill: `${accentColor}40` }} />
                </div>
                <h4 className={`font-serif text-sm font-bold ${headingTextClass}`}>
                  {wishesTitle}
                </h4>
              </div>
              <span
                className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                style={{ backgroundColor: `${accentColor}15`, color: isDarkBg ? '#fda4af' : accentColor }}
              >
                12 lời chúc
              </span>
            </div>
          )}

          <div className="space-y-2 mt-2.5">
            <div className={`p-2 rounded-xl ${subCardClass}`}>
              <div className="flex items-center justify-between mb-1">
                <span className={`text-xs font-bold ${headingTextClass}`}>Bạn Thu Trang</span>
                <span className={`text-[9px] ${mutedTextClass}`}>Vừa xong</span>
              </div>
              <p className={`text-[11px] leading-snug ${bodyTextClass}`}>
                Chúc hai bạn trăm năm hạnh phúc, đầu bạc răng long và luôn ngọt ngào như ngày đầu! ❤️
              </p>
            </div>

            <div className={`p-2 rounded-xl ${subCardClass}`}>
              <div className="flex items-center justify-between mb-1">
                <span className={`text-xs font-bold ${headingTextClass}`}>Tuấn Anh & Nhóm bạn</span>
                <span className={`text-[9px] ${mutedTextClass}`}>10 phút trước</span>
              </div>
              <p className={`text-[11px] leading-snug ${bodyTextClass}`}>
                Mừng ngày hạnh phúc của hai bạn! Chúc cô dâu chú rể sớm có quý tử nha! 🎉
              </p>
            </div>
          </div>
        </div>

        <div className={`pt-2 border-t ${dividerClass} flex gap-1.5 items-center`}>
          <input
            type="text"
            readOnly
            placeholder={placeholder}
            className={`flex-1 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none ${inputSurfaceClass}`}
          />
          <button
            type="button"
            style={{ backgroundColor: accentColor }}
            className="px-3 py-1.5 rounded-xl text-white text-xs font-medium flex items-center gap-1 shrink-0 shadow-xs hover:brightness-110"
          >
            <Send className="w-3 h-3" />
            <span>Gửi</span>
          </button>
        </div>
      </div>
    );
  }

  // 11. MUSIC PLAYER / ĐĨA THAN ÂM NHẠC TƯƠNG TÁC
  if (widgetType === 'music_player') {
    const style = resolveWidgetStyle(
      widgetConfig,
      ['vinyl-retro', 'cassette', 'compact-bar', 'glass-pill-player', 'editorial-track'],
      'vinyl-retro'
    );
    const trackTitle = widgetConfig.audioTitle || widgetConfig.trackTitle || 'Beautiful In White';
    const artist = widgetConfig.artist || 'Shane Filan • Nhạc nền LoveStory';

    if (style === 'glass-pill-player') {
      return (
        <div className="w-full h-full p-3 flex items-center justify-between gap-3 rounded-full border backdrop-blur-md select-none" style={{ borderColor: `${accentColor}40`, backgroundColor: `${accentColor}12` }}>
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-white shrink-0 shadow-sm" style={{ backgroundColor: accentColor }}>
              <Music className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h4 className={`text-xs font-bold truncate ${headingTextClass}`}>{trackTitle}</h4>
              <p className={`text-[10px] truncate ${mutedTextClass}`}>{artist}</p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider text-white shrink-0" style={{ backgroundColor: accentColor }}>
            Playing
          </span>
        </div>
      );
    }

    if (style === 'editorial-track') {
      return (
        <div className="w-full h-full p-4 flex flex-col justify-between select-none">
          <div className={`flex items-center justify-between border-b pb-1.5 ${dividerClass}`}>
            <span className={`text-[9px] font-mono uppercase tracking-[0.25em] ${mutedTextClass}`}>WEDDING SOUNDTRACK</span>
            <Disc className="w-3.5 h-3.5 animate-[spin_6s_linear_infinite]" style={{ color: accentColor }} />
          </div>
          <div className="text-center my-auto py-1">
            <h4 className={`font-serif text-base font-bold truncate ${headingTextClass}`}>{trackTitle}</h4>
            <p className={`text-[10px] italic truncate ${mutedTextClass}`}>{artist}</p>
          </div>
          <div className="h-1 w-full rounded-full overflow-hidden" style={{ backgroundColor: `${accentColor}22` }}>
            <div className="h-full w-1/2 rounded-full" style={{ backgroundColor: accentColor }} />
          </div>
        </div>
      );
    }

    // Style 2: BĂNG CASSETTE VINTAGE (Cassette Tape)
    if (style === 'cassette') {
      return (
        <div className="w-full h-full bg-[#27272A] text-white rounded-2xl p-3 border border-stone-700 shadow-lg flex flex-col justify-between select-none relative overflow-hidden">
          <div className="flex items-center justify-between text-[10px] text-amber-400 font-mono">
            <span>SIDE A • STEREO</span>
            <span className="bg-amber-400/20 px-1.5 py-0.5 rounded text-[8px] font-bold">TYPE I</span>
          </div>

          <div className="my-1.5 p-2 bg-stone-900 rounded-xl border border-stone-700/80 flex items-center justify-around">
            <div className="w-8 h-8 rounded-full border-2 border-dashed border-stone-400 flex items-center justify-center animate-[spin_4s_linear_infinite]">
              <div className="w-2.5 h-2.5 rounded-full bg-stone-700" />
            </div>
            <div className="w-20 h-4 bg-stone-800 rounded-sm border border-stone-700 flex items-center justify-center">
              <div className="w-16 h-1 bg-amber-500/40 rounded-full" />
            </div>
            <div className="w-8 h-8 rounded-full border-2 border-dashed border-stone-400 flex items-center justify-center animate-[spin_4s_linear_infinite]">
              <div className="w-2.5 h-2.5 rounded-full bg-stone-700" />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="min-w-0 flex-1 mr-2">
              <h4 className="text-xs font-bold truncate text-white">{trackTitle}</h4>
              <p className="text-[9px] text-stone-400 truncate">{artist}</p>
            </div>
            <button
              type="button"
              style={{ backgroundColor: accentColor }}
              className="w-7 h-7 rounded-full flex items-center justify-center text-white shrink-0 shadow-xs hover:brightness-110"
            >
              <Play className="w-3.5 h-3.5 fill-white ml-0.5" />
            </button>
          </div>
        </div>
      );
    }

    // Style 3: THANH MINI NỔI TỐI GIẢN (Compact Bar)
    if (style === 'compact-bar') {
      return (
        <div className="w-full h-full bg-transparent border-0 shadow-none rounded-2xl p-3 flex items-center justify-between gap-3 select-none">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              style={{ backgroundColor: accentColor }}
              className="w-8 h-8 rounded-full text-white flex items-center justify-center shrink-0 shadow-xs"
            >
              <Play className="w-3.5 h-3.5 fill-white ml-0.5" />
            </button>
            <div className="min-w-0">
              <h4 className={`text-xs font-bold truncate ${headingTextClass}`}>{trackTitle}</h4>
              <p className={`text-[10px] truncate ${mutedTextClass}`}>{artist}</p>
            </div>
          </div>
          {/* Animated sound wave bars */}
          <div className="flex items-end gap-0.5 h-5 shrink-0">
            {[40, 70, 100, 60, 90, 45, 80].map((h, i) => (
              <span
                key={i}
                className="w-1 rounded-full animate-pulse"
                style={{
                  height: `${h}%`,
                  backgroundColor: accentColor,
                  animationDelay: `${i * 120}ms`,
                }}
              />
            ))}
          </div>
        </div>
      );
    }

    // Default Style 1: VINYL RETRO
    return (
      <div className="w-full h-full bg-[#18181B] text-white rounded-2xl p-3 border border-stone-800 shadow-md flex items-center gap-3 select-none overflow-hidden relative">
        {/* Vinyl Disc with Spinning Graphic */}
        <div className="w-20 h-20 rounded-full bg-stone-900 border-2 border-stone-700 shadow-lg flex items-center justify-center shrink-0 relative animate-[spin_8s_linear_infinite]">
          <div className="w-16 h-16 rounded-full border border-stone-800 border-dashed" />
          <div className="w-12 h-12 rounded-full border border-stone-800" />
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center absolute"
            style={{ backgroundColor: accentColor }}
          >
            <div className="w-2 h-2 rounded-full bg-stone-900" />
          </div>
        </div>

        {/* Tone Arm Needle */}
        <div className="absolute left-[70px] top-3 w-5 h-8 pointer-events-none opacity-80">
          <div className="w-1.5 h-6 bg-amber-400 rotate-25 origin-top rounded-full shadow-xs" />
        </div>

        {/* Info & Controls */}
        <div className="flex-1 min-w-0 pr-1">
          <div className="flex items-center gap-1.5 mb-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] font-bold tracking-wider uppercase font-mono" style={{ color: accentColor }}>
              Đĩa Than Nhạc Cưới
            </span>
          </div>
          <h4 className="text-xs font-bold truncate text-white">
            {trackTitle}
          </h4>
          <p className="text-[10px] text-stone-400 truncate">
            {artist}
          </p>

          <div className="flex items-center gap-2 mt-2">
            <button
              type="button"
              style={{ backgroundColor: accentColor }}
              className="w-7 h-7 rounded-full text-white flex items-center justify-center shadow-xs hover:brightness-110"
            >
              <Play className="w-3.5 h-3.5 fill-white ml-0.5" />
            </button>
            <div className="flex-1 h-1.5 bg-stone-800 rounded-full overflow-hidden">
              <div
                className="w-2/5 h-full rounded-full"
                style={{ backgroundColor: accentColor }}
              />
            </div>
            <Volume2 className="w-3.5 h-3.5 text-stone-400" />
          </div>
        </div>
      </div>
    );
  }

  // 12. STORY TIMELINE / DÒNG THỜI GIAN TÌNH YÊU (4 Bố cục tách biệt: Trục Dọc, Thẻ Xen Kẽ Zigzag, Biên Niên Sử Editorial, Nhánh Hoa Kỷ Niệm)
  if (widgetType === 'story_timeline') {
    const style = resolveWidgetStyle(
      widgetConfig,
      ['vertical-dots', 'milestone-cards', 'editorial-chronicle', 'floral-ribbon', 'polaroid-story', 'minimal-chapters'],
      'vertical-dots'
    );
    const storySubtitle = widgetConfig.subtitle ?? 'Câu chuyện của chúng mình';
    const storyTitle = widgetConfig.title ?? 'Dòng Thời Gian Tình Yêu';
    const hasStoryHeader = showTitle && (storyTitle.trim().length > 0 || storySubtitle.trim().length > 0);
    const milestones = Array.isArray(widgetConfig.milestones) && widgetConfig.milestones.length > 0
      ? widgetConfig.milestones
      : [
          { year: '20.10.2021', title: 'Lần đầu gặp gỡ', desc: 'Buổi chiều thu nhẹ nhàng tại quán cà phê quen thuộc' },
          { year: '14.02.2024', title: 'Lời cầu hôn ngọt ngào', desc: 'Dưới ánh hoàng hôn Đà Lạt rực rỡ, em đã nói "Yes!"' },
          { year: '2026', title: 'Ngày chung đôi', desc: 'Cùng nhau viết tiếp những chương hạnh phúc nhất' },
        ];

    if (style === 'polaroid-story') {
      return (
        <div className="w-full h-full p-4 select-none flex flex-col justify-between relative z-10">
          {hasStoryHeader && (
            <div className="text-center pb-2">
              <h4 className={`font-serif text-sm font-bold ${headingTextClass}`}>{storyTitle}</h4>
            </div>
          )}
          <div className="grid grid-cols-3 gap-2 my-auto">
            {milestones.slice(0, 3).map((m: any, idx: number) => (
              <div key={idx} className={`p-2 rounded-xl border text-center flex flex-col justify-between ${subCardClass}`}>
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full mx-auto mb-1 text-white" style={{ backgroundColor: accentColor }}>{m.year}</span>
                <p className={`text-[10.5px] font-bold leading-tight ${headingTextClass}`}>{m.title}</p>
                <p className={`text-[8.5px] leading-tight mt-1 line-clamp-3 ${mutedTextClass}`}>{m.desc}</p>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (style === 'minimal-chapters') {
      return (
        <div className="w-full h-full p-4 select-none flex flex-col justify-between relative z-10">
          {hasStoryHeader && (
            <div className={`text-left pb-2 border-b ${dividerClass}`}>
              <span className={`text-[9px] font-mono uppercase tracking-[0.25em] ${mutedTextClass}`}>CHAPTERS OF LOVE</span>
              <h4 className={`font-serif text-base font-bold ${headingTextClass}`}>{storyTitle}</h4>
            </div>
          )}
          <div className="space-y-2 my-auto py-1">
            {milestones.slice(0, 3).map((m: any, idx: number) => (
              <div key={idx} className="flex items-start gap-2.5">
                <span className="text-xs font-serif italic font-bold shrink-0" style={{ color: accentColor }}>0{idx + 1}.</span>
                <div className="min-w-0">
                  <p className={`text-xs font-bold leading-tight ${headingTextClass}`}>{m.title} <span className={`font-normal text-[10px] ${mutedTextClass}`}>({m.year})</span></p>
                  <p className={`text-[9.5px] leading-snug ${mutedTextClass}`}>{m.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    // Style 2: THẺ CỘT MỐC XEN KẼ ZIGZAG TRÁI PHẢI
    if (style === 'milestone-cards') {
      return (
        <div className="w-full h-full bg-transparent border-0 shadow-none rounded-2xl p-4 select-none flex flex-col justify-start gap-3 relative z-10">
          {hasStoryHeader && (
            <div className="text-center pb-2">
              {storySubtitle.trim().length > 0 && (
                <span className={`text-[9px] uppercase font-bold tracking-[0.25em] block ${subHeadingTextClass}`}>{storySubtitle}</span>
              )}
              {storyTitle.trim().length > 0 && (
                <h4 className={`font-serif text-sm font-bold ${headingTextClass}`}>{storyTitle}</h4>
              )}
            </div>
          )}

          <div className="relative space-y-2.5 my-1">
            <div
              className="absolute left-1/2 top-2 bottom-2 w-px -translate-x-1/2"
              style={{ backgroundColor: `${accentColor}40` }}
            />
            {milestones.slice(0, 4).map((m: any, idx: number) => {
              const isLeft = idx % 2 === 0;
              return (
                <div key={idx} className="grid grid-cols-2 gap-4 items-center relative">
                  <div
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-white border flex items-center justify-center shadow-2xs z-10"
                    style={{ borderColor: accentColor }}
                  >
                    <Heart className="w-2.5 h-2.5" style={{ fill: accentColor, color: accentColor }} />
                  </div>
                  {isLeft ? (
                    <>
                      <div className={`p-2 rounded-xl text-right ${subCardClass}`}>
                        <span className="text-[9px] font-bold block" style={{ color: accentColor }}>{m.year}</span>
                        <p className={`text-[11px] font-bold leading-tight ${headingTextClass}`}>{m.title}</p>
                        <p className={`text-[9px] leading-tight mt-0.5 line-clamp-2 ${mutedTextClass}`}>{m.desc}</p>
                      </div>
                      <div />
                    </>
                  ) : (
                    <>
                      <div />
                      <div className={`p-2 rounded-xl text-left ${subCardClass}`}>
                        <span className="text-[9px] font-bold block" style={{ color: accentColor }}>{m.year}</span>
                        <p className={`text-[11px] font-bold leading-tight ${headingTextClass}`}>{m.title}</p>
                        <p className={`text-[9px] leading-tight mt-0.5 line-clamp-2 ${mutedTextClass}`}>{m.desc}</p>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    // Style 3: BIÊN NIÊN SỬ TẠP CHÍ EDITORIAL (Editorial Chronicle Rows)
    if (style === 'editorial-chronicle') {
      return (
        <div className="w-full h-full bg-transparent border-0 shadow-none rounded-2xl p-4 select-none flex flex-col justify-start gap-3 relative z-10">
          {hasStoryHeader && (
            <div className={`flex items-baseline justify-between pb-2 border-b ${dividerClass}`}>
              {storyTitle.trim().length > 0 && (
                <h4 className={`font-serif text-sm font-bold ${headingTextClass}`}>{storyTitle}</h4>
              )}
              {storySubtitle.trim().length > 0 && (
                <span className={`text-[9px] uppercase tracking-[0.2em] font-semibold ${mutedTextClass}`}>{storySubtitle}</span>
              )}
            </div>
          )}

          <div className={`divide-y ${dividerClass}`}>
            {milestones.slice(0, 4).map((m: any, idx: number) => (
              <div key={idx} className="grid grid-cols-12 gap-2.5 py-2 items-baseline">
                <div className="col-span-4">
                  <span className="font-serif text-sm font-bold tabular-nums" style={{ color: accentColor }}>
                    {m.year}
                  </span>
                </div>
                <div className="col-span-8">
                  <p className={`text-xs font-bold ${headingTextClass}`}>{m.title}</p>
                  <p className={`text-[10px] leading-snug mt-0.5 ${mutedTextClass}`}>{m.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    // Style 4: NHÁNH HOA KỶ NIỆM (Botanical Ribbon)
    if (style === 'floral-ribbon') {
      return (
        <div className="w-full h-full bg-transparent border-0 shadow-none rounded-2xl p-4 select-none flex flex-col justify-start gap-3 relative z-10">
          {hasStoryHeader && (
            <div className="text-center pb-2">
              {storyTitle.trim().length > 0 && (
                <h4 className={`font-serif text-sm font-bold ${headingTextClass}`}>{storyTitle}</h4>
              )}
              <div className="flex items-center justify-center gap-2 mt-1">
                <span className="h-px w-8" style={{ backgroundColor: `${accentColor}60` }} />
                <Sparkles className="w-3 h-3" style={{ color: accentColor }} />
                <span className="h-px w-8" style={{ backgroundColor: `${accentColor}60` }} />
              </div>
            </div>
          )}

          <div className="space-y-2 my-1">
            {milestones.slice(0, 4).map((m: any, idx: number) => (
              <div key={idx} className={`flex items-center gap-3 p-2 rounded-2xl ${subCardClass}`}>
                <div
                  className="px-2 py-1 rounded-full text-[9px] font-bold shrink-0 text-white"
                  style={{ backgroundColor: accentColor }}
                >
                  {m.year}
                </div>
                <div className="min-w-0 flex-1">
                  <p className={`text-xs font-bold truncate ${headingTextClass}`}>{m.title}</p>
                  <p className={`text-[10px] truncate ${mutedTextClass}`}>{m.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    // Default Style 1: TRỤC DỌC ĐIỂM CHẤM (Vertical Dots - dùng accentColor chuẩn)
    return (
      <div className="w-full h-full bg-transparent border-0 shadow-none rounded-2xl p-4 select-none flex flex-col justify-start gap-3 relative z-10">
        {hasStoryHeader && (
          <div className={`text-center pb-2 border-b ${dividerClass}`}>
            {storySubtitle.trim().length > 0 && (
              <span className={`text-[10px] uppercase font-bold tracking-[0.2em] ${subHeadingTextClass}`}>{storySubtitle}</span>
            )}
            {storyTitle.trim().length > 0 && (
              <h4 className={`font-serif text-sm font-bold ${headingTextClass}`}>{storyTitle}</h4>
            )}
          </div>
        )}

        <div className="relative pl-6 space-y-3 my-2">
          <div
            className="absolute left-2.5 top-1 bottom-1 w-px border-l-2 border-dashed"
            style={{ borderColor: `${accentColor}50` }}
          />
          {milestones.slice(0, 4).map((m: any, idx: number) => (
            <div key={idx} className="relative">
              <div
                className="absolute -left-[21px] top-0.5 w-3.5 h-3.5 rounded-full flex items-center justify-center"
                style={
                  idx === 1
                    ? { backgroundColor: accentColor }
                    : { backgroundColor: '#FFFFFF', border: `2px solid ${accentColor}` }
                }
              >
                {idx === 1 ? (
                  <Heart className="w-2 h-2 text-white fill-white" />
                ) : (
                  <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accentColor }} />
                )}
              </div>
              <span className="text-[10px] font-bold" style={{ color: accentColor }}>{m.year}</span>
              <p className={`text-xs font-semibold ${headingTextClass}`}>{m.title}</p>
              <p className={`text-[10px] leading-tight ${mutedTextClass}`}>{m.desc}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 13. DRESS CODE / BẢNG MÀU TRANG PHỤC THAM DỰ (3 kiểu tách biệt: Chấm Tròn, Thẻ Pantone Thời Trang, Dải Pill Tạp Chí)
  if (widgetType === 'dresscode') {
    const style = resolveWidgetStyle(
      widgetConfig,
      ['color-swatches', 'palette-cards', 'editorial-strip', 'lookbook-arch', 'fabric-tags', 'minimal-dots'],
      'color-swatches'
    );
    const dresscodeSubtitle = widgetConfig.subtitle ?? 'Gợi Ý Trang Phục';
    const dresscodeTitle = widgetConfig.title ?? 'Dress Code Tham Dự';
    const hasDresscodeHeader = showTitle && (dresscodeTitle.trim().length > 0 || dresscodeSubtitle.trim().length > 0);
    const paletteList = Array.isArray(widgetConfig.colors) && widgetConfig.colors.length > 0
      ? widgetConfig.colors.slice(0, 5).map((hex: string, idx: number) => ({
          hex,
          label: ['Trắng', 'Kem Sứ', 'Champagne', 'Pastel', 'Rượu Vang'][idx] || hex,
        }))
      : [
          { hex: '#FFFFFF', label: 'Trắng' },
          { hex: '#EADBC8', label: 'Be / Kem' },
          { hex: '#F3C5C5', label: 'Pastel' },
          { hex: '#7A1E28', label: 'Đỏ Rượu' },
        ];

    if (style === 'lookbook-arch') {
      return (
        <div className="w-full h-full p-3 flex flex-col justify-between text-center select-none relative z-10">
          {hasDresscodeHeader && <h4 className={`font-serif text-sm font-bold ${headingTextClass}`}>{dresscodeTitle}</h4>}
          <div className="grid grid-cols-4 gap-2 my-1.5">
            {paletteList.slice(0, 4).map((c: any, idx: number) => (
              <div key={idx} className="flex flex-col items-center">
                <div className="w-full h-11 rounded-t-full rounded-b-lg border border-stone-300/60 shadow-2xs" style={{ backgroundColor: c.hex }} />
                <span className={`text-[8.5px] font-semibold mt-1 truncate ${mutedTextClass}`}>{c.label}</span>
              </div>
            ))}
          </div>
          <span className={`text-[9px] italic ${mutedTextClass}`}>{widgetConfig.note || 'Kính mời chọn trang phục theo bảng màu'}</span>
        </div>
      );
    }

    if (style === 'fabric-tags') {
      return (
        <div className="w-full h-full p-3 flex flex-col justify-between text-center select-none relative z-10">
          {hasDresscodeHeader && <h4 className={`font-serif text-sm font-bold ${headingTextClass}`}>{dresscodeTitle}</h4>}
          <div className="flex flex-wrap items-center justify-center gap-1.5 my-1.5">
            {paletteList.map((c: any, idx: number) => (
              <div key={idx} className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border ${subCardClass}`}>
                <span className="w-3.5 h-3.5 rounded-full border border-stone-300" style={{ backgroundColor: c.hex }} />
                <span className={`text-[9.5px] font-semibold ${bodyTextClass}`}>{c.label}</span>
              </div>
            ))}
          </div>
          <span className={`text-[9px] ${mutedTextClass}`}>{widgetConfig.note || 'Dresscode đồng điệu ngày vui'}</span>
        </div>
      );
    }

    if (style === 'minimal-dots') {
      return (
        <div className="w-full h-full p-3 flex flex-col justify-center items-center gap-2 text-center select-none relative z-10">
          <span className={`text-[9px] font-mono uppercase tracking-[0.28em] ${mutedTextClass}`}>{dresscodeTitle}</span>
          <div className="flex items-center justify-center gap-2.5">
            {paletteList.map((c: any, idx: number) => (
              <div key={idx} className="w-7 h-7 rounded-full border border-stone-300/80 shadow-xs" style={{ backgroundColor: c.hex }} title={c.label} />
            ))}
          </div>
        </div>
      );
    }

    if (style === 'palette-cards') {
      return (
        <div className="w-full h-full bg-transparent border-0 shadow-none rounded-2xl p-3 flex flex-col justify-between text-center select-none relative z-10">
          {hasDresscodeHeader && (
            <div>
              {dresscodeSubtitle.trim().length > 0 && (
                <span className={`text-[9px] uppercase font-bold tracking-[0.22em] ${subHeadingTextClass}`}>{dresscodeSubtitle}</span>
              )}
              {dresscodeTitle.trim().length > 0 && (
                <h4 className={`font-serif text-sm font-bold ${headingTextClass}`}>{dresscodeTitle}</h4>
              )}
            </div>
          )}

          <div className="grid grid-cols-4 gap-2 my-1.5">
            {paletteList.slice(0, 4).map((c: any, idx: number) => (
              <div key={idx} className="rounded-xl overflow-hidden border border-stone-200/80 bg-white/80 shadow-2xs flex flex-col">
                <div className="h-9 w-full" style={{ backgroundColor: c.hex }} />
                <span className="text-[8.5px] font-semibold text-stone-700 py-1 px-1 truncate">{c.label}</span>
              </div>
            ))}
          </div>

          <span className={`text-[9px] italic ${mutedTextClass}`}>
            {widgetConfig.note || 'Kính mời quý khách lựa chọn trang phục theo bảng màu gợi ý'}
          </span>
        </div>
      );
    }

    if (style === 'editorial-strip') {
      return (
        <div className="w-full h-full bg-transparent border-0 shadow-none rounded-2xl p-3 flex flex-col justify-between text-center select-none relative z-10">
          {hasDresscodeHeader && (
            <div className="flex items-center justify-between border-b pb-1.5 border-stone-200/70">
              <h4 className={`font-serif text-xs font-bold uppercase tracking-wider ${headingTextClass}`}>{dresscodeTitle}</h4>
              <span className={`text-[9px] uppercase tracking-widest ${mutedTextClass}`}>{dresscodeSubtitle}</span>
            </div>
          )}

          <div className="flex items-center justify-center gap-1.5 my-2">
            {paletteList.map((c: any, idx: number) => (
              <div
                key={idx}
                className="h-7 flex-1 rounded-full border border-stone-300/60 shadow-2xs"
                style={{ backgroundColor: c.hex }}
                title={c.label}
              />
            ))}
          </div>

          <span className={`text-[9px] ${mutedTextClass}`}>
            {widgetConfig.note || 'Tông màu trang phục đồng điệu cho buổi tiệc'}
          </span>
        </div>
      );
    }

    return (
      <div className="w-full h-full bg-transparent border-0 shadow-none rounded-2xl p-3 flex flex-col justify-between text-center select-none relative z-10">
        {hasDresscodeHeader && (
          <div>
            {dresscodeSubtitle.trim().length > 0 && (
              <span className={`text-[10px] uppercase font-bold tracking-[0.2em] ${subHeadingTextClass}`}>{dresscodeSubtitle}</span>
            )}
            {dresscodeTitle.trim().length > 0 && (
              <h4 className={`font-serif text-sm font-bold ${headingTextClass}`}>{dresscodeTitle}</h4>
            )}
            <p className={`text-[10px] mt-0.5 ${mutedTextClass}`}>
              Để có những bức ảnh kỷ niệm thật hài hòa, kính mời quý khách mặc trang phục theo gợi ý:
            </p>
          </div>
        )}

        <div className="flex items-center justify-center gap-3 my-1">
          {paletteList.map((c: any, idx: number) => (
            <div key={idx} className="flex flex-col items-center gap-1">
              <div
                className="w-7 h-7 rounded-full border border-stone-300 shadow-2xs"
                style={{ backgroundColor: c.hex }}
              />
              <span className={`text-[9px] font-medium ${mutedTextClass}`}>{c.label}</span>
            </div>
          ))}
        </div>

        <span className={`text-[9px] italic ${mutedTextClass}`}>
          * Quý khách có thể tự do lựa chọn trang phục lịch sự phù hợp
        </span>
      </div>
    );
  }

  // 14. FAMILY INFO / THÔNG TIN HAI BÊN GIA ĐÌNH (7 Kiểu: Editorial Vogue, Quiet Luxury, Vòm Hoàng Gia, Dấu Sáp, Tối Giản, Xếp Tầng, 2 Cột)
  if (widgetType === 'family_info') {
    const style = resolveWidgetStyle(
      widgetConfig,
      ['two-column-card', 'editorial-vogue', 'quiet-luxury', 'royal-arch', 'crest-classic', 'envelope-seal', 'minimal-divider', 'minimalist-row', 'stacked-flow'],
      'two-column-card'
    );
    const headerText = widgetConfig.headerText ?? 'HÔN PHỐI TRÂN TRỌNG KÍNH BÁO';
    const subHeader = widgetConfig.subHeader ?? 'Gia Đình Hai Bên';
    const hasHeaderText = headerText.trim().length > 0;
    const hasSubHeader = subHeader.trim().length > 0;
    const showFamilyHeader = showTitle && (hasHeaderText || hasSubHeader);

    const groomFather = widgetConfig.groomFather ?? 'Ông: Nguyễn Văn An';
    const groomMother = widgetConfig.groomMother ?? 'Bà: Trần Thị Mai';
    const groomTitle = widgetConfig.groomTitle ?? 'Trưởng Nam';
    const groomName = widgetConfig.groomName ?? 'Minh Trí';

    const brideFather = widgetConfig.brideFather ?? 'Ông: Lê Hoàng Long';
    const brideMother = widgetConfig.brideMother ?? 'Bà: Phạm Thu Cúc';
    const brideTitle = widgetConfig.brideTitle ?? 'Út Nữ';
    const brideName = widgetConfig.brideName ?? 'Ngọc Anh';

    const note = widgetConfig.invitationNote ?? 'Kính mời quý quan viên hai họ và bạn bè thân hữu tới dự';

    // Style NEW 1: TẠP CHÍ EDITORIAL VOGUE (Bất đối xứng + dấu & nghệ thuật cỡ đại)
    if (style === 'editorial-vogue') {
      return (
        <div className="w-full h-full p-4 flex flex-col justify-between text-center select-none relative z-10">
          {showFamilyHeader && (
            <div className={`flex items-center justify-between border-b pb-1.5 ${dividerClass}`}>
              <span className={`text-[8.5px] font-mono uppercase tracking-[0.26em] ${mutedTextClass}`}>{headerText}</span>
              <span className="text-[9px] font-serif italic" style={{ color: accentColor }}>{subHeader}</span>
            </div>
          )}

          <div className="grid grid-cols-11 gap-1 items-center my-auto py-2">
            <div className="col-span-5 text-left space-y-0.5">
              <span className="text-[9px] font-bold uppercase tracking-[0.22em] block" style={{ color: accentColor }}>Nhà Trai</span>
              <p className={`text-xs font-serif font-semibold ${headingTextClass}`}>{groomFather}</p>
              <p className={`text-xs font-serif font-semibold ${headingTextClass}`}>{groomMother}</p>
              <p className={`text-[10px] pt-1 ${mutedTextClass}`}>{groomTitle}: <b className={headingTextClass}>{groomName}</b></p>
            </div>
            <div className="col-span-1 flex items-center justify-center">
              <span className="font-serif italic text-3xl leading-none opacity-45" style={{ color: accentColor }}>&amp;</span>
            </div>
            <div className="col-span-5 text-right space-y-0.5">
              <span className="text-[9px] font-bold uppercase tracking-[0.22em] block" style={{ color: accentColor }}>Nhà Gái</span>
              <p className={`text-xs font-serif font-semibold ${headingTextClass}`}>{brideFather}</p>
              <p className={`text-xs font-serif font-semibold ${headingTextClass}`}>{brideMother}</p>
              <p className={`text-[10px] pt-1 ${mutedTextClass}`}>{brideTitle}: <b className={headingTextClass}>{brideName}</b></p>
            </div>
          </div>

          <span className={`text-[9.5px] font-serif italic pt-1 border-t ${dividerClass} ${subHeadingTextClass}`}>{note}</span>
        </div>
      );
    }

    // Style NEW 2: QUIET LUXURY (Gạch chân mảnh + Tag song ngữ tinh tế)
    if (style === 'quiet-luxury') {
      return (
        <div className="w-full h-full p-4 flex flex-col justify-between text-center select-none relative z-10">
          {showFamilyHeader && (
            <div className="space-y-0.5">
              {hasHeaderText && <span className={`text-[8.5px] uppercase font-semibold tracking-[0.3em] block ${mutedTextClass}`}>{headerText}</span>}
              {hasSubHeader && <h4 className="font-serif text-base font-bold" style={{ color: accentColor }}>{subHeader}</h4>}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 my-auto py-2">
            {[
              { tag: 'GROOM’S FAMILY • NHÀ TRAI', father: groomFather, mother: groomMother, role: groomTitle, name: groomName },
              { tag: 'BRIDE’S FAMILY • NHÀ GÁI', father: brideFather, mother: brideMother, role: brideTitle, name: brideName },
            ].map((side, i) => (
              <div key={i} className="p-2.5 rounded-xl border text-center" style={{ borderColor: `${accentColor}2E`, backgroundColor: `${accentColor}08` }}>
                <span className="text-[8px] font-bold uppercase tracking-[0.18em] block pb-1 mb-1 border-b" style={{ color: accentColor, borderColor: `${accentColor}22` }}>
                  {side.tag}
                </span>
                <p className={`text-xs font-serif font-semibold ${headingTextClass}`}>{side.father}</p>
                <p className={`text-xs font-serif font-semibold ${headingTextClass}`}>{side.mother}</p>
                <span className={`text-[10px] mt-1 block ${mutedTextClass}`}>{side.role}: <b className={headingTextClass}>{side.name}</b></span>
              </div>
            ))}
          </div>

          <span className={`text-[9.5px] font-serif italic block ${subHeadingTextClass}`}>{note}</span>
        </div>
      );
    }

    // Style NEW 3: THƯ MỜI DẤU SÁP (Envelope Crest)
    if (style === 'envelope-seal') {
      return (
        <div className="w-full h-full p-4 flex flex-col justify-between text-center select-none relative z-10">
          <div className="flex flex-col items-center">
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-serif font-bold shadow-xs mb-1" style={{ backgroundColor: accentColor }}>
              囍
            </div>
            {hasSubHeader && <h4 className={`font-serif text-sm font-bold ${headingTextClass}`}>{subHeader}</h4>}
          </div>
          <div className="grid grid-cols-2 gap-3 my-1.5 py-2 border-y" style={{ borderColor: `${accentColor}30` }}>
            <div>
              <span className="text-[9px] font-bold uppercase tracking-widest block mb-0.5" style={{ color: accentColor }}>Nhà Trai</span>
              <p className={`text-xs font-serif ${headingTextClass}`}>{groomFather}</p>
              <p className={`text-xs font-serif ${headingTextClass}`}>{groomMother}</p>
              <span className={`text-[10px] block mt-0.5 ${mutedTextClass}`}>{groomTitle}: <b>{groomName}</b></span>
            </div>
            <div>
              <span className="text-[9px] font-bold uppercase tracking-widest block mb-0.5" style={{ color: accentColor }}>Nhà Gái</span>
              <p className={`text-xs font-serif ${headingTextClass}`}>{brideFather}</p>
              <p className={`text-xs font-serif ${headingTextClass}`}>{brideMother}</p>
              <span className={`text-[10px] block mt-0.5 ${mutedTextClass}`}>{brideTitle}: <b>{brideName}</b></span>
            </div>
          </div>
          <span className={`text-[9px] font-serif italic ${subHeadingTextClass}`}>{note}</span>
        </div>
      );
    }

    // Style 2: KHUNG VÒM HOÀNG GIA CHÂU ÂU (Royal Arch Symmetry / Crest Classic)
    if (style === 'royal-arch' || style === 'crest-classic') {
      return (
        <div className="w-full h-full bg-transparent border-0 shadow-none rounded-3xl p-4 flex flex-col justify-between text-center select-none relative z-10">
          {showFamilyHeader && (
            <div className={`pb-1 border-b ${dividerClass}`}>
              {hasHeaderText && (
                <span className={`text-[9px] uppercase font-bold tracking-[0.3em] block ${subHeadingTextClass}`}>
                  {headerText}
                </span>
              )}
              {hasSubHeader && (
                <h4 className={`font-serif text-base font-bold mt-0.5 ${headingTextClass}`}>
                  {subHeader}
                </h4>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 my-2">
            {[
              { title: 'Nhà Trai', father: groomFather, mother: groomMother, role: groomTitle, name: groomName },
              { title: 'Nhà Gái', father: brideFather, mother: brideMother, role: brideTitle, name: brideName },
            ].map((side, i) => (
              <div key={i} className="rounded-t-full rounded-b-2xl p-3 flex flex-col items-center border" style={{ backgroundColor: `${accentColor}08`, borderColor: `${accentColor}2A` }}>
                <span className="w-6 h-6 rounded-full text-[10px] font-bold flex items-center justify-center mb-1" style={{ backgroundColor: `${accentColor}1C`, color: accentColor }}>
                  <Heart className="w-3 h-3" />
                </span>
                <span className="text-[10px] font-bold uppercase tracking-widest block mb-1" style={{ color: accentColor }}>
                  {side.title}
                </span>
                <p className={`text-xs font-serif font-bold ${headingTextClass}`}>{side.father}</p>
                <p className={`text-xs font-serif font-bold ${headingTextClass}`}>{side.mother}</p>
                <div className={`mt-1.5 pt-1 border-t ${dividerClass} w-full text-center`}>
                  <span className={`text-[10px] font-medium ${bodyTextClass}`}>
                    {side.role}: <b>{side.name}</b>
                  </span>
                </div>
              </div>
            ))}
          </div>

          <span className={`text-[9px] font-serif italic block ${subHeadingTextClass}`}>
            {note}
          </span>
        </div>
      );
    }

    // Style 3: TỐI GIẢN HIỆN ĐẠI (Minimal Line Divider / Minimalist Row)
    if (style === 'minimal-divider' || style === 'minimalist-row') {
      return (
        <div className="w-full h-full bg-transparent border-0 shadow-none rounded-2xl p-4 flex flex-col justify-between text-center select-none relative z-10">
          {showFamilyHeader && (
            <div>
              {hasHeaderText && (
                <span className={`text-[9px] uppercase font-medium tracking-[0.25em] block ${mutedTextClass}`}>
                  {headerText}
                </span>
              )}
              {hasSubHeader && (
                <h4 className={`font-serif text-sm font-semibold mt-0.5 ${headingTextClass}`}>
                  {subHeader}
                </h4>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 my-2 relative">
            <div className={`absolute top-2 bottom-2 left-1/2 -translate-x-1/2 w-px ${isDarkBg ? 'bg-white/15' : 'bg-stone-900/10 dark:bg-stone-800'}`} />

            <div className="text-right pr-2">
              <span className="text-[10px] font-bold uppercase tracking-widest block mb-1" style={{ color: accentColor }}>
                Nhà Trai
              </span>
              <p className={`text-xs font-serif leading-snug ${headingTextClass}`}>{groomFather}</p>
              <p className={`text-xs font-serif leading-snug ${headingTextClass}`}>{groomMother}</p>
              <p className={`text-[11px] font-medium mt-1 ${bodyTextClass}`}>
                {groomTitle}: <span className={`font-bold ${headingTextClass}`}>{groomName}</span>
              </p>
            </div>

            <div className="text-left pl-2">
              <span className="text-[10px] font-bold uppercase tracking-widest block mb-1" style={{ color: accentColor }}>
                Nhà Gái
              </span>
              <p className={`text-xs font-serif leading-snug ${headingTextClass}`}>{brideFather}</p>
              <p className={`text-xs font-serif leading-snug ${headingTextClass}`}>{brideMother}</p>
              <p className={`text-[11px] font-medium mt-1 ${bodyTextClass}`}>
                {brideTitle}: <span className={`font-bold ${headingTextClass}`}>{brideName}</span>
              </p>
            </div>
          </div>

          <span className={`text-[9px] font-sans block ${mutedTextClass}`}>
            {note}
          </span>
        </div>
      );
    }

    // Style 4: XẾP TẦNG ĐỨNG (Vertical Stacked Flow)
    if (style === 'stacked-flow') {
      return (
        <div className="w-full h-full bg-transparent border-0 shadow-none rounded-2xl p-3 flex flex-col justify-between text-center select-none relative z-10">
          {showFamilyHeader && (
            <div className={`pb-1 border-b ${dividerClass}`}>
              <span className={`text-[9px] uppercase font-bold tracking-[0.25em] block ${subHeadingTextClass}`}>
                {hasHeaderText ? headerText : subHeader}
              </span>
            </div>
          )}

          <div className="space-y-2 my-1">
            <div className="p-2 rounded-xl flex items-center justify-between text-left px-3 border" style={{ backgroundColor: `${accentColor}0C`, borderColor: `${accentColor}28` }}>
              <div>
                <span className="text-[9px] font-bold uppercase tracking-wider block" style={{ color: accentColor }}>Nhà Trai</span>
                <span className={`text-xs font-serif font-bold block ${headingTextClass}`}>{groomFather} &amp; {groomMother}</span>
              </div>
              <span className="text-[10px] font-semibold" style={{ color: accentColor }}>{groomTitle}: {groomName}</span>
            </div>

            <div className="flex items-center justify-center gap-2" style={{ color: accentColor }}>
              <div className="h-px w-12 opacity-40" style={{ backgroundColor: accentColor }} />
              <Heart className="w-3 h-3" style={{ fill: accentColor }} />
              <div className="h-px w-12 opacity-40" style={{ backgroundColor: accentColor }} />
            </div>

            <div className="p-2 rounded-xl flex items-center justify-between text-left px-3 border" style={{ backgroundColor: `${accentColor}0C`, borderColor: `${accentColor}28` }}>
              <div>
                <span className="text-[9px] font-bold uppercase tracking-wider block" style={{ color: accentColor }}>Nhà Gái</span>
                <span className={`text-xs font-serif font-bold block ${headingTextClass}`}>{brideFather} &amp; {brideMother}</span>
              </div>
              <span className="text-[10px] font-semibold" style={{ color: accentColor }}>{brideTitle}: {brideName}</span>
            </div>
          </div>

          <span className={`text-[9px] block truncate ${mutedTextClass}`}>
            {note}
          </span>
        </div>
      );
    }

    // Default Style 1: 2 CỘT SONG SONG (Tinh chỉnh dùng accentColor sang trọng)
    return (
      <div className="w-full h-full bg-transparent border-0 shadow-none rounded-2xl p-3 flex flex-col justify-between text-center select-none relative z-10">
        {showFamilyHeader && (
          <div className={`pb-1.5 border-b ${dividerClass}`}>
            {hasHeaderText && (
              <span className={`text-[9px] uppercase font-bold tracking-[0.25em] block ${subHeadingTextClass}`}>
                {headerText}
              </span>
            )}
            {hasSubHeader && (
              <h4 className={`font-serif text-sm font-bold mt-0.5 ${headingTextClass}`}>
                {subHeader}
              </h4>
            )}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 my-1">
          {[
            { title: 'Nhà Trai', father: groomFather, mother: groomMother, role: groomTitle, name: groomName },
            { title: 'Nhà Gái', father: brideFather, mother: brideMother, role: brideTitle, name: brideName },
          ].map((side, i) => (
            <div key={i} className="p-2.5 rounded-xl border" style={{ backgroundColor: `${accentColor}0A`, borderColor: `${accentColor}28` }}>
              <span className="text-[10px] font-bold uppercase tracking-wider block mb-1" style={{ color: accentColor }}>
                {side.title}
              </span>
              <p className={`text-xs font-serif font-bold ${headingTextClass}`}>{side.father}</p>
              <p className={`text-xs font-serif font-bold ${headingTextClass}`}>{side.mother}</p>
              <span className={`text-[10px] mt-1 block ${mutedTextClass}`}>
                {side.role}: {side.name}
              </span>
            </div>
          ))}
        </div>

        <span className={`text-[9px] block ${mutedTextClass}`}>
          {note}
        </span>
      </div>
    );
  }

  // 15. VIDEO WIDGET / VIDEO KỶ NIỆM CƯỚI (HỖ TRỢ YOUTUBE, VIMEO, TIKTOK, UPLOAD MP4 & 5 KHUNG VIDEO)
  if (widgetType === 'video') {
    return (
      <StudioVideoPlayer
        widgetConfig={widgetConfig}
        accentColor={accentColor}
        headingTextClass={headingTextClass}
        mutedTextClass={mutedTextClass}
        isInteractive={!isSelected}
      />
    );
  }

    // Fallback default
    return (
      <div className={`w-full h-full flex items-center justify-center bg-transparent border-0 shadow-none rounded-2xl text-xs font-serif p-2 ${bodyTextClass}`}>
        <span>[Tiện ích: {widgetType}]</span>
      </div>
    );
  };

  const wrapperClasses = [
    'w-full h-full transition-all studio-custom-styled-widget relative overflow-hidden',
    isTransparent ? 'is-transparent-bg' : 'has-custom-bg',
    isBorderless ? 'is-borderless' : 'has-custom-border',
    isDarkBg ? 'is-dark-bg' : '',
    hasCustomText ? 'has-custom-text-color' : '',
  ].filter(Boolean).join(' ');

  const showScriptBanner =
    widgetType !== 'calendar' &&
    typeof widgetConfig.scriptHeader === 'string' &&
    widgetConfig.scriptHeader.trim().length > 0;

  return (
    <div
      className={wrapperClasses}
      style={{
        ...customWrapperStyle,
        ...(hasCustomText ? ({ '--custom-text-color': widgetConfig.textColor } as React.CSSProperties) : {}),
      }}
    >
      <WidgetCreativeSurfaceAndFrame
        paperTexture={widgetConfig.paperTexture}
        framePreset={widgetConfig.framePreset}
        accentColor={accentColor}
      />
      <WidgetOrnamentOverlay
        ornament={widgetConfig.ornament}
        ornamentSrc={widgetConfig.ornamentSrc}
        ornamentPosition={widgetConfig.ornamentPosition}
        ornamentOpacity={widgetConfig.ornamentOpacity}
        ornamentSize={widgetConfig.ornamentSize}
        freeOrnaments={widgetConfig.freeOrnaments}
        accentColor={accentColor}
      />
      {showScriptBanner ? (
        <div className="w-full h-full flex flex-col relative z-10">
          <div className={`text-center px-3 shrink-0 ${widgetConfig.ornament === 'botanical_branch' ? 'pt-6' : 'pt-2.5'}`}>
            <span
              className="text-2xl leading-none block"
              style={{
                fontFamily: `'${widgetConfig.typoFont || 'Corinthia'}', 'Great Vibes', cursive`,
                color: accentColor,
              }}
            >
              {widgetConfig.scriptHeader}
            </span>
          </div>
          <div className="flex-1 min-h-0">{renderContent()}</div>
        </div>
      ) : (
        renderContent()
      )}
      <FreeOrnamentsLayer items={widgetConfig.freeOrnaments} targetLayer="front" />
    </div>
  );
}
