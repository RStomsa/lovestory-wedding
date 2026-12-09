'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Film,
  Image as ImageIcon,
  Sparkles,
  X,
} from 'lucide-react';
import { resolveStudioAssetUrl } from '@/lib/studioUtils';

export type AlbumLayoutId =
  | 'bento-spotlight'
  | 'polaroid-scatter'
  | 'coverflow-stack'
  | 'arch-gallery'
  | 'filmstrip-cinema'
  | 'masonry'
  | 'slideshow'
  | 'grid-2'
  | 'grid-3'
  | 'single-stack';

export type AlbumPhotoEffectId =
  | 'none'
  | 'ken-burns'
  | 'stagger-float'
  | 'shimmer-sweep'
  | 'tilt-sway'
  | 'auto-carousel';

export type AlbumPhotoFilterId =
  | 'none'
  | 'korean-pastel'
  | 'film-warm'
  | 'vogue-bw'
  | 'emerald-mood';

export const ALBUM_LAYOUT_OPTIONS: Array<{
  id: AlbumLayoutId;
  label: string;
  desc: string;
}> = [
  { id: 'bento-spotlight', label: 'Bento Tạp Chí Vogue', desc: '1 ảnh lớn + dải ảnh phụ chuẩn tạp chí' },
  { id: 'polaroid-scatter', label: 'Polaroid Dán Băng Keo', desc: 'Ảnh nghiêng nghệ thuật & chữ viết tay' },
  { id: 'coverflow-stack', label: 'Thẻ Xếp Tầng 3D', desc: 'Bộ thẻ nổi tương tác lướt mượt' },
  { id: 'arch-gallery', label: 'Vòm Nghệ Thuật Hàn Quốc', desc: 'Khung vòm cong viền thanh lịch' },
  { id: 'filmstrip-cinema', label: 'Cuộn Phim 35mm', desc: 'Dải phim điện ảnh hoài niệm' },
  { id: 'masonry', label: 'So Le Nghệ Thuật', desc: '2 cột so le khít đẹp' },
  { id: 'slideshow', label: 'Trình Chiếu & Thumbnail', desc: 'Ảnh lớn kèm dải chọn nhanh' },
  { id: 'grid-3', label: 'Lưới 3 Cột Cân Đối', desc: 'Lưới ảnh 3 cột đều khít' },
  { id: 'grid-2', label: 'Lưới 2 Cột Cổ Điển', desc: 'Song song cân xứng 2x2' },
  { id: 'single-stack', label: 'Khung Ảnh Xếp Lớp', desc: 'Thẻ ảnh chính nổi trên nền giấy' },
];

export const ALBUM_PHOTO_EFFECT_OPTIONS: Array<{
  id: AlbumPhotoEffectId;
  label: string;
}> = [
  { id: 'none', label: 'Tĩnh thanh lịch' },
  { id: 'ken-burns', label: 'Zoom điện ảnh' },
  { id: 'stagger-float', label: 'Bay lơ lửng xen kẽ' },
  { id: 'shimmer-sweep', label: 'Ánh sáng lướt' },
  { id: 'tilt-sway', label: 'Đung đưa nhẹ' },
  { id: 'auto-carousel', label: 'Tự động chuyển mượt' },
];

export const ALBUM_PHOTO_FILTER_OPTIONS: Array<{
  id: AlbumPhotoFilterId;
  label: string;
}> = [
  { id: 'none', label: 'Màu gốc' },
  { id: 'korean-pastel', label: 'Hàn Quốc trong trẻo' },
  { id: 'film-warm', label: 'Film nhựa ấm' },
  { id: 'vogue-bw', label: 'Đen trắng Vogue' },
  { id: 'emerald-mood', label: 'Moody sang trọng' },
];

const PHOTO_FILTER_CSS: Record<AlbumPhotoFilterId, string | undefined> = {
  none: undefined,
  'korean-pastel': 'brightness(1.06) contrast(0.95) saturate(0.88)',
  'film-warm': 'sepia(0.16) saturate(1.12) contrast(1.04) brightness(1.01)',
  'vogue-bw': 'grayscale(1) contrast(1.14) brightness(1.02)',
  'emerald-mood': 'contrast(1.08) brightness(0.93) saturate(0.85)',
};

const POLAROID_CAPTIONS = [
  'Our Love Story',
  'Pre-Wedding',
  'Sweet Memories',
  'Forever Begins',
  'Together Always',
  'Save The Date',
];

interface StudioAlbumGalleryProps {
  widgetConfig: Record<string, any>;
  widgetType: string;
  showTitle: boolean;
  isDarkBg: boolean;
  accentColor: string;
  headingTextClass: string;
  mutedTextClass: string;
  dividerClass: string;
  isInteractive: boolean;
}

const VALID_ALBUM_LAYOUT_IDS = new Set<AlbumLayoutId>(
  ALBUM_LAYOUT_OPTIONS.map((o) => o.id)
);

function resolveAlbumLayout(widgetConfig: Record<string, unknown>, widgetType: string): AlbumLayoutId {
  const candidates = [widgetConfig.layout, widgetConfig.style, widgetConfig.albumLayout];
  for (const cand of candidates) {
    if (typeof cand === 'string' && VALID_ALBUM_LAYOUT_IDS.has(cand as AlbumLayoutId)) {
      return cand as AlbumLayoutId;
    }
  }
  return widgetType === 'slideshow' ? 'slideshow' : 'bento-spotlight';
}

export default function StudioAlbumGallery({
  widgetConfig,
  widgetType,
  showTitle,
  isDarkBg,
  accentColor,
  headingTextClass,
  mutedTextClass,
  dividerClass,
  isInteractive,
}: StudioAlbumGalleryProps) {
  const title = widgetConfig.title ?? 'Bộ Sưu Tập Tình Yêu';
  const hasAlbumTitle = showTitle && title.trim().length > 0;
  const layout = resolveAlbumLayout(widgetConfig, widgetType);
  const photoEffect = (widgetConfig.photoEffect ||
    (layout === 'slideshow' || layout === 'coverflow-stack' || layout === 'filmstrip-cinema'
      ? 'ken-burns'
      : 'none')) as AlbumPhotoEffectId;
  const photoFilter = (widgetConfig.photoFilter || 'none') as AlbumPhotoFilterId;
  const filterCss = PHOTO_FILTER_CSS[photoFilter];

  const rawPhotos = useMemo<string[]>(() => {
    const list =
      Array.isArray(widgetConfig.photos) && widgetConfig.photos.length > 0
        ? widgetConfig.photos
        : [
            '/assets/wedding/samples/sample_01.jpg',
            '/assets/wedding/samples/sample_02.jpg',
            '/assets/wedding/samples/sample_03.jpg',
            '/assets/wedding/samples/sample_04.jpg',
            '/assets/wedding/samples/sample_05.jpg',
            '/assets/wedding/samples/sample_06.jpg',
          ];
    return list.map((src) => resolveStudioAssetUrl(src) || '/assets/wedding/samples/sample_01.jpg');
  }, [widgetConfig.photos]);

  const borderRadius = widgetConfig.borderRadius ?? 16;
  const gap = widgetConfig.gap ?? 8;
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const safeActiveIdx = rawPhotos.length > 0 ? activeIndex % rawPhotos.length : 0;

  useEffect(() => {
    const shouldAutoAdvance =
      photoEffect === 'auto-carousel' ||
      ((layout === 'slideshow' || layout === 'coverflow-stack' || layout === 'filmstrip-cinema') &&
        photoEffect !== 'none' &&
        lightboxIndex === null);

    if (!shouldAutoAdvance || rawPhotos.length <= 1) return;

    const timer = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setActiveIndex((prev) => (prev + 1) % rawPhotos.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [photoEffect, layout, rawPhotos.length, lightboxIndex]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev === null ? 0 : (prev + 1) % rawPhotos.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) => (prev === null ? 0 : (prev - 1 + rawPhotos.length) % rawPhotos.length));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, rawPhotos.length]);

  const openPhoto = (idx: number) => {
    if (!isInteractive) return;
    setLightboxIndex(idx);
  };

  const getFrameAnimClass = () => {
    if (photoEffect === 'stagger-float') return 'animate-float';
    if (photoEffect === 'tilt-sway') return 'animate-album-sway';
    return '';
  };

  const getFrameAnimStyle = (idx: number): React.CSSProperties => {
    if (photoEffect === 'stagger-float') {
      return { animationDuration: '3.2s', animationDelay: `${(idx % 4) * 0.35}s` };
    }
    if (photoEffect === 'tilt-sway') {
      return { animationDuration: '4.2s', animationDelay: `${(idx % 3) * 0.45}s` };
    }
    return {};
  };

  const getImgAnimClass = () => {
    if (photoEffect === 'ken-burns') return 'animate-album-kenburns';
    return 'group-hover:scale-105 transition-transform duration-500 ease-out';
  };

  const renderShimmerOverlay = (idx: number) =>
    photoEffect === 'shimmer-sweep' ? (
      <div
        className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent animate-album-shimmer"
        style={{ animationDelay: `${(idx % 4) * 0.6}s` }}
      />
    ) : null;

  const renderPhotoImg = (src: string, idx: number, extraClass = '') => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={`Ảnh cưới ${idx + 1}`}
      referrerPolicy="no-referrer"
      onError={(e) => {
        e.currentTarget.src = `/assets/wedding/samples/sample_0${(idx % 4) + 1}.jpg`;
      }}
      style={filterCss ? { filter: filterCss } : undefined}
      className={`w-full h-full object-cover ${getImgAnimClass()} ${extraClass}`}
      draggable={false}
    />
  );

  const layoutDisplayLabel: Record<AlbumLayoutId, string> = {
    'bento-spotlight': 'Tạp chí Bento',
    'polaroid-scatter': 'Polaroid',
    'coverflow-stack': 'Xếp tầng 3D',
    'arch-gallery': 'Vòm Hàn Quốc',
    'filmstrip-cinema': 'Cuộn phim 35mm',
    masonry: 'So le nghệ thuật',
    slideshow: 'Trình chiếu',
    'grid-3': 'Lưới 3 cột',
    'grid-2': 'Lưới 2 cột',
    'single-stack': 'Khung xếp lớp',
  };

  const lightboxPortal =
    lightboxIndex !== null && typeof document !== 'undefined'
      ? createPortal(
          <div
            className="fixed inset-0 z-[120] bg-black/92 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6 animate-in fade-in duration-200"
            onClick={() => setLightboxIndex(null)}
          >
            <div className="flex items-center justify-between text-white">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-rose-400" />
                <span className="text-xs font-semibold tracking-wide">
                  {title} — {lightboxIndex + 1} / {rawPhotos.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                aria-label="Đóng xem ảnh"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div
              className="relative flex-1 flex items-center justify-center my-4 min-h-0"
              onClick={(e) => e.stopPropagation()}
            >
              {rawPhotos.length > 1 && (
                <button
                  type="button"
                  onClick={() => setLightboxIndex((lightboxIndex - 1 + rawPhotos.length) % rawPhotos.length)}
                  className="absolute left-1 sm:left-4 z-10 p-2.5 rounded-full bg-black/55 hover:bg-black/80 text-white border border-white/15 cursor-pointer"
                  aria-label="Ảnh trước"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}

              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={rawPhotos[lightboxIndex]}
                alt={`Ảnh phóng to ${lightboxIndex + 1}`}
                style={filterCss ? { filter: filterCss } : undefined}
                className="max-h-full max-w-full rounded-2xl object-contain shadow-2xl border border-white/10"
              />

              {rawPhotos.length > 1 && (
                <button
                  type="button"
                  onClick={() => setLightboxIndex((lightboxIndex + 1) % rawPhotos.length)}
                  className="absolute right-1 sm:right-4 z-10 p-2.5 rounded-full bg-black/55 hover:bg-black/80 text-white border border-white/15 cursor-pointer"
                  aria-label="Ảnh tiếp theo"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>

            {rawPhotos.length > 1 && (
              <div
                className="flex items-center justify-center gap-2 overflow-x-auto py-1"
                onClick={(e) => e.stopPropagation()}
              >
                {rawPhotos.map((src, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className={`w-12 h-12 rounded-lg overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                      idx === lightboxIndex ? 'border-rose-500 scale-105' : 'border-white/20 opacity-60 hover:opacity-100'
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={`Thumb ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <div
        className="w-full h-full bg-transparent border-0 shadow-none p-2.5 flex flex-col justify-between select-none"
        style={{ borderRadius: `${borderRadius}px` }}
      >
        {hasAlbumTitle && (
          <div className={`flex items-center justify-between pb-2 border-b ${dividerClass} shrink-0`}>
            <span className={`text-xs font-serif font-bold flex items-center gap-1.5 ${headingTextClass}`}>
              <ImageIcon className="w-3.5 h-3.5" style={{ color: accentColor }} />
              <span>{title}</span>
            </span>
            <span
              className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-semibold ${
                isDarkBg
                  ? 'bg-white/10 text-white/85'
                  : 'bg-black/[0.05] dark:bg-stone-800 text-stone-600 dark:text-stone-300'
              }`}
            >
              {rawPhotos.length} bức ảnh
            </span>
          </div>
        )}

        {/* 1. BENTO SPOTLIGHT (Tạp chí Vogue: 1 ảnh lớn chủ đạo + hàng ảnh phụ khít đẹp) */}
        {layout === 'bento-spotlight' && (
          <div className="flex-1 min-h-0 my-2 flex flex-col" style={{ gap: `${gap}px` }}>
            <div
              onClick={() => openPhoto(0)}
              className={`relative flex-[1.55] min-h-0 overflow-hidden bg-stone-100 dark:bg-stone-800 group shadow-sm ${
                isInteractive ? 'cursor-pointer' : ''
              } ${getFrameAnimClass()}`}
              style={{ borderRadius: `${Math.max(8, borderRadius)}px`, ...getFrameAnimStyle(0) }}
            >
              {renderPhotoImg(rawPhotos[0], 0)}
              {renderShimmerOverlay(0)}
              <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white pointer-events-none">
                <span className="text-[10px] uppercase tracking-[0.2em] font-semibold opacity-95">
                  Wedding Memories
                </span>
                <span className="w-6 h-6 rounded-full bg-white/20 backdrop-blur-xs flex items-center justify-center">
                  <Expand className="w-3 h-3" />
                </span>
              </div>
            </div>

            {rawPhotos.length > 1 && (
              <div
                className="grid grid-cols-3 flex-1 min-h-0"
                style={{ gap: `${gap}px` }}
              >
                {rawPhotos.slice(1, 4).map((src, i) => {
                  const realIdx = i + 1;
                  const isMore = i === 2 && rawPhotos.length > 4;
                  return (
                    <div
                      key={realIdx}
                      onClick={() => openPhoto(realIdx)}
                      className={`relative h-full min-h-0 overflow-hidden bg-stone-100 dark:bg-stone-800 group shadow-2xs ${
                        isInteractive ? 'cursor-pointer' : ''
                      } ${getFrameAnimClass()}`}
                      style={{
                        borderRadius: `${Math.max(6, borderRadius - 4)}px`,
                        ...getFrameAnimStyle(realIdx),
                      }}
                    >
                      {renderPhotoImg(src, realIdx)}
                      {renderShimmerOverlay(realIdx)}
                      {isMore && (
                        <div className="absolute inset-0 bg-black/55 backdrop-blur-[1px] flex items-center justify-center text-white font-bold text-xs">
                          +{rawPhotos.length - 3}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 2. POLAROID SCATTER (Ảnh Polaroid dán băng keo washi nghiêng nghệ thuật) */}
        {layout === 'polaroid-scatter' && (
          <div className="flex-1 min-h-0 my-2 grid grid-cols-2 auto-rows-fr gap-3 p-1.5">
            {rawPhotos.slice(0, 4).map((src, idx) => {
              const rotations = ['-rotate-2', 'rotate-2', 'rotate-1', '-rotate-2'];
              return (
                <div
                  key={idx}
                  onClick={() => openPhoto(idx)}
                  className={`relative bg-white p-1.5 pb-6 rounded-md shadow-md border border-stone-200/90 flex flex-col group transition-transform duration-300 ${
                    rotations[idx % rotations.length]
                  } ${isInteractive ? 'cursor-pointer hover:rotate-0 hover:scale-[1.03] hover:z-10' : ''} ${getFrameAnimClass()}`}
                  style={getFrameAnimStyle(idx)}
                >
                  {/* Washi tape top */}
                  <span
                    className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 w-10 h-3 rounded-[2px] opacity-75 shadow-2xs"
                    style={{
                      backgroundColor: idx % 2 === 0 ? accentColor : '#E7D8C3',
                      transform: `rotate(${idx % 2 === 0 ? -4 : 4}deg)`,
                    }}
                  />
                  <div className="relative flex-1 min-h-0 overflow-hidden bg-stone-100 rounded-xs">
                    {renderPhotoImg(src, idx)}
                    {renderShimmerOverlay(idx)}
                  </div>
                  <span className="absolute bottom-1.5 inset-x-2 text-center font-serif italic text-[10px] text-stone-600 truncate">
                    {POLAROID_CAPTIONS[idx % POLAROID_CAPTIONS.length]}
                  </span>
                  {idx === 3 && rawPhotos.length > 4 && (
                    <span className="absolute top-2.5 right-2.5 px-1.5 py-0.5 rounded-full bg-black/65 text-white text-[9px] font-bold">
                      +{rawPhotos.length - 4}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* 3. COVERFLOW STACK (Bộ thẻ 3D tương tác lướt mượt) */}
        {layout === 'coverflow-stack' && (
          <div className="flex-1 min-h-0 my-2 relative flex flex-col justify-between overflow-hidden px-2">
            <div className="relative flex-1 min-h-0 flex items-center justify-center">
              {rawPhotos.length > 1 && (
                <div
                  onClick={() => setActiveIndex((safeActiveIdx - 1 + rawPhotos.length) % rawPhotos.length)}
                  className="absolute left-1 w-[56%] h-[78%] rounded-2xl overflow-hidden shadow-md opacity-75 -rotate-6 scale-90 origin-right transition-all duration-500 cursor-pointer border-2 border-white/80"
                >
                  {renderPhotoImg(rawPhotos[(safeActiveIdx - 1 + rawPhotos.length) % rawPhotos.length], safeActiveIdx)}
                </div>
              )}

              {rawPhotos.length > 2 && (
                <div
                  onClick={() => setActiveIndex((safeActiveIdx + 1) % rawPhotos.length)}
                  className="absolute right-1 w-[56%] h-[78%] rounded-2xl overflow-hidden shadow-md opacity-75 rotate-6 scale-90 origin-left transition-all duration-500 cursor-pointer border-2 border-white/80"
                >
                  {renderPhotoImg(rawPhotos[(safeActiveIdx + 1) % rawPhotos.length], safeActiveIdx + 1)}
                </div>
              )}

              <div
                onClick={() => openPhoto(safeActiveIdx)}
                className={`relative z-10 w-[72%] h-[90%] overflow-hidden shadow-2xl border-2 border-white dark:border-stone-800 bg-stone-100 group transition-all duration-500 ${
                  isInteractive ? 'cursor-pointer' : ''
                } ${getFrameAnimClass()}`}
                style={{ borderRadius: `${Math.max(10, borderRadius)}px`, ...getFrameAnimStyle(0) }}
              >
                {renderPhotoImg(rawPhotos[safeActiveIdx], safeActiveIdx)}
                {renderShimmerOverlay(safeActiveIdx)}
                <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/60 to-transparent flex items-center justify-between text-white text-[10px]">
                  <span className="font-mono font-semibold">
                    {safeActiveIdx + 1} / {rawPhotos.length}
                  </span>
                  <Expand className="w-3.5 h-3.5 opacity-90" />
                </div>
              </div>

              {rawPhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveIndex((safeActiveIdx - 1 + rawPhotos.length) % rawPhotos.length);
                    }}
                    className="pointer-events-auto absolute left-2 z-20 w-7 h-7 rounded-full bg-white/90 hover:bg-white text-stone-800 shadow-md flex items-center justify-center cursor-pointer"
                    aria-label="Ảnh trước"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveIndex((safeActiveIdx + 1) % rawPhotos.length);
                    }}
                    className="pointer-events-auto absolute right-2 z-20 w-7 h-7 rounded-full bg-white/90 hover:bg-white text-stone-800 shadow-md flex items-center justify-center cursor-pointer"
                    aria-label="Ảnh tiếp"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>

            {rawPhotos.length > 1 && (
              <div className="flex items-center justify-center gap-1.5 pt-2 shrink-0">
                {rawPhotos.slice(0, 8).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      idx === safeActiveIdx ? 'w-5' : 'w-1.5 bg-stone-300 dark:bg-stone-600'
                    }`}
                    style={idx === safeActiveIdx ? { backgroundColor: accentColor } : undefined}
                    aria-label={`Chọn ảnh ${idx + 1}`}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* 4. ARCH GALLERY (Bộ 3 Vòm Nghệ Thuật Hàn Quốc) */}
        {layout === 'arch-gallery' && (
          <div className="flex-1 min-h-0 my-2 flex flex-col" style={{ gap: `${gap}px` }}>
            <div className="grid grid-cols-12 flex-1 min-h-0" style={{ gap: `${gap}px` }}>
              <div
                onClick={() => openPhoto(0)}
                className={`col-span-7 relative h-full min-h-0 rounded-t-full rounded-b-xl overflow-hidden border bg-stone-100 group shadow-sm ${
                  isInteractive ? 'cursor-pointer' : ''
                } ${getFrameAnimClass()}`}
                style={{ borderColor: `${accentColor}66`, ...getFrameAnimStyle(0) }}
              >
                {renderPhotoImg(rawPhotos[0], 0)}
                {renderShimmerOverlay(0)}
              </div>

              <div className="col-span-5 flex flex-col min-h-0" style={{ gap: `${gap}px` }}>
                {rawPhotos.slice(1, 3).map((src, i) => {
                  const realIdx = i + 1;
                  return (
                    <div
                      key={realIdx}
                      onClick={() => openPhoto(realIdx)}
                      className={`relative flex-1 min-h-0 ${
                        i === 0 ? 'rounded-t-full rounded-b-lg' : 'rounded-xl'
                      } overflow-hidden border bg-stone-100 group shadow-2xs ${
                        isInteractive ? 'cursor-pointer' : ''
                      } ${getFrameAnimClass()}`}
                      style={{ borderColor: `${accentColor}44`, ...getFrameAnimStyle(realIdx) }}
                    >
                      {renderPhotoImg(src, realIdx)}
                      {renderShimmerOverlay(realIdx)}
                    </div>
                  );
                })}
              </div>
            </div>

            {rawPhotos.length > 3 && (
              <div className="grid grid-cols-3 h-24 shrink-0" style={{ gap: `${gap}px` }}>
                {rawPhotos.slice(3, 6).map((src, i) => {
                  const realIdx = i + 3;
                  return (
                    <div
                      key={realIdx}
                      onClick={() => openPhoto(realIdx)}
                      className={`relative h-full overflow-hidden rounded-t-full rounded-b-lg border bg-stone-100 group ${
                        isInteractive ? 'cursor-pointer' : ''
                      }`}
                      style={{ borderColor: `${accentColor}44` }}
                    >
                      {renderPhotoImg(src, realIdx)}
                      {i === 2 && rawPhotos.length > 6 && (
                        <div className="absolute inset-0 bg-black/55 flex items-center justify-center text-white text-xs font-bold">
                          +{rawPhotos.length - 5}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 5. FILMSTRIP CINEMA (Cuộn phim điện ảnh 35mm) */}
        {layout === 'filmstrip-cinema' && (
          <div className="flex-1 min-h-0 my-2 rounded-2xl bg-zinc-900 p-2.5 flex flex-col justify-between shadow-xl border border-zinc-800 overflow-hidden">
            {/* Top Sprocket Perforations */}
            <div className="flex items-center justify-between px-1 pb-2 opacity-70 shrink-0">
              <div className="flex items-center gap-1.5">
                {Array.from({ length: 12 }).map((_, i) => (
                  <span key={i} className="w-2.5 h-1.5 rounded-[2px] bg-zinc-700" />
                ))}
              </div>
              <span className="text-[9px] font-mono text-amber-300/90 flex items-center gap-1">
                <Film className="w-2.5 h-2.5" /> 35MM
              </span>
            </div>

            <div className="flex-1 min-h-0 grid grid-cols-12 gap-2">
              <div
                onClick={() => openPhoto(safeActiveIdx)}
                className={`col-span-9 relative h-full min-h-0 rounded-md overflow-hidden border border-zinc-700 group ${
                  isInteractive ? 'cursor-pointer' : ''
                }`}
              >
                {renderPhotoImg(rawPhotos[safeActiveIdx], safeActiveIdx)}
                {renderShimmerOverlay(safeActiveIdx)}
                <span className="absolute bottom-1.5 left-2 font-mono text-[9px] text-amber-300/95 bg-black/60 px-1.5 py-0.5 rounded">
                  0{safeActiveIdx + 1}A • LOVESTORY
                </span>
              </div>

              <div className="col-span-3 flex flex-col gap-1.5 min-h-0 overflow-hidden">
                {rawPhotos.slice(0, 4).map((src, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`relative flex-1 min-h-0 rounded overflow-hidden border transition-all cursor-pointer ${
                      idx === safeActiveIdx ? 'border-amber-400 ring-1 ring-amber-400/50' : 'border-zinc-700 opacity-65 hover:opacity-100'
                    }`}
                  >
                    {renderPhotoImg(src, idx)}
                  </button>
                ))}
              </div>
            </div>

            {/* Bottom Sprocket Perforations */}
            <div className="flex items-center justify-between px-1 pt-2 opacity-70 shrink-0">
              {Array.from({ length: 14 }).map((_, i) => (
                <span key={i} className="w-2.5 h-1.5 rounded-[2px] bg-zinc-700" />
              ))}
            </div>
          </div>
        )}

        {/* 6. GRID-2 (Lưới 2 Cột cân xứng không hở trắng) */}
        {layout === 'grid-2' && (
          <div
            className="grid grid-cols-2 auto-rows-fr flex-1 min-h-0 my-2 overflow-hidden"
            style={{ gap: `${gap}px` }}
          >
            {rawPhotos.slice(0, 4).map((src, idx) => (
              <div
                key={idx}
                onClick={() => openPhoto(idx)}
                className={`overflow-hidden bg-stone-100 dark:bg-stone-800 relative group shadow-2xs h-full min-h-0 ${
                  isInteractive ? 'cursor-pointer' : ''
                } ${getFrameAnimClass()}`}
                style={{
                  borderRadius: `${Math.max(6, borderRadius - 4)}px`,
                  ...getFrameAnimStyle(idx),
                }}
              >
                {renderPhotoImg(src, idx)}
                {renderShimmerOverlay(idx)}
                {idx === 3 && rawPhotos.length > 4 && (
                  <div className="absolute inset-0 bg-black/55 backdrop-blur-[1px] flex items-center justify-center text-white font-bold text-xs">
                    +{rawPhotos.length - 3} ảnh
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* 7. GRID-3 (Lưới 3 Cột khít đầy chiều cao, KHÔNG còn khoảng trống giữa 2 hàng!) */}
        {layout === 'grid-3' && (
          <div
            className={`grid grid-cols-3 auto-rows-fr flex-1 min-h-0 my-2 overflow-hidden ${
              rawPhotos.length > 3 ? 'grid-rows-2' : 'grid-rows-1'
            }`}
            style={{ gap: `${gap}px` }}
          >
            {rawPhotos.slice(0, 6).map((src, idx) => (
              <div
                key={idx}
                onClick={() => openPhoto(idx)}
                className={`overflow-hidden bg-stone-100 dark:bg-stone-800 relative group shadow-2xs h-full min-h-0 ${
                  isInteractive ? 'cursor-pointer' : ''
                } ${getFrameAnimClass()}`}
                style={{
                  borderRadius: `${Math.max(6, borderRadius - 6)}px`,
                  ...getFrameAnimStyle(idx),
                }}
              >
                {renderPhotoImg(src, idx)}
                {renderShimmerOverlay(idx)}
                {idx === 5 && rawPhotos.length > 6 && (
                  <div className="absolute inset-0 bg-black/55 backdrop-blur-[1px] flex items-center justify-center text-white font-bold text-xs">
                    +{rawPhotos.length - 5}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* 8. MASONRY (Xếp tầng so le cân đối) */}
        {layout === 'masonry' && (
          <div className="grid grid-cols-2 flex-1 min-h-0 my-2 overflow-hidden" style={{ gap: `${gap}px` }}>
            <div className="flex flex-col h-full min-h-0" style={{ gap: `${gap}px` }}>
              <div
                onClick={() => openPhoto(0)}
                className={`flex-[1.35] min-h-0 overflow-hidden bg-stone-100 dark:bg-stone-800 shadow-2xs relative group ${
                  isInteractive ? 'cursor-pointer' : ''
                } ${getFrameAnimClass()}`}
                style={{ borderRadius: `${Math.max(6, borderRadius - 4)}px`, ...getFrameAnimStyle(0) }}
              >
                {renderPhotoImg(rawPhotos[0], 0)}
                {renderShimmerOverlay(0)}
              </div>
              {rawPhotos[2] && (
                <div
                  onClick={() => openPhoto(2)}
                  className={`flex-1 min-h-0 overflow-hidden bg-stone-100 dark:bg-stone-800 shadow-2xs relative group ${
                    isInteractive ? 'cursor-pointer' : ''
                  } ${getFrameAnimClass()}`}
                  style={{ borderRadius: `${Math.max(6, borderRadius - 4)}px`, ...getFrameAnimStyle(2) }}
                >
                  {renderPhotoImg(rawPhotos[2], 2)}
                  {renderShimmerOverlay(2)}
                </div>
              )}
            </div>
            <div className="flex flex-col h-full min-h-0" style={{ gap: `${gap}px` }}>
              {rawPhotos[1] && (
                <div
                  onClick={() => openPhoto(1)}
                  className={`flex-1 min-h-0 overflow-hidden bg-stone-100 dark:bg-stone-800 shadow-2xs relative group ${
                    isInteractive ? 'cursor-pointer' : ''
                  } ${getFrameAnimClass()}`}
                  style={{ borderRadius: `${Math.max(6, borderRadius - 4)}px`, ...getFrameAnimStyle(1) }}
                >
                  {renderPhotoImg(rawPhotos[1], 1)}
                  {renderShimmerOverlay(1)}
                </div>
              )}
              {rawPhotos[3] && (
                <div
                  onClick={() => openPhoto(3)}
                  className={`flex-[1.35] min-h-0 overflow-hidden bg-stone-100 dark:bg-stone-800 shadow-2xs relative group ${
                    isInteractive ? 'cursor-pointer' : ''
                  } ${getFrameAnimClass()}`}
                  style={{ borderRadius: `${Math.max(6, borderRadius - 4)}px`, ...getFrameAnimStyle(3) }}
                >
                  {renderPhotoImg(rawPhotos[3], 3)}
                  {renderShimmerOverlay(3)}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 9. SLIDESHOW (Trình chiếu kèm nút điều khiển & dải thumbnail) */}
        {layout === 'slideshow' && (
          <div className="flex-1 min-h-0 my-2 flex flex-col gap-2">
            <div
              onClick={() => openPhoto(safeActiveIdx)}
              className={`flex-1 min-h-0 relative overflow-hidden bg-stone-100 dark:bg-stone-800 flex flex-col justify-between shadow-sm group ${
                isInteractive ? 'cursor-pointer' : ''
              }`}
              style={{ borderRadius: `${Math.max(8, borderRadius - 2)}px` }}
            >
              {renderPhotoImg(rawPhotos[safeActiveIdx], safeActiveIdx)}
              {renderShimmerOverlay(safeActiveIdx)}
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/15 pointer-events-none" />

              {rawPhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveIndex((safeActiveIdx - 1 + rawPhotos.length) % rawPhotos.length);
                    }}
                    className="pointer-events-auto absolute left-2 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-black/45 hover:bg-black/75 text-white flex items-center justify-center backdrop-blur-xs cursor-pointer"
                    aria-label="Ảnh trước"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveIndex((safeActiveIdx + 1) % rawPhotos.length);
                    }}
                    className="pointer-events-auto absolute right-2 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-black/45 hover:bg-black/75 text-white flex items-center justify-center backdrop-blur-xs cursor-pointer"
                    aria-label="Ảnh tiếp"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}

              <div className="relative z-10 flex items-center justify-between p-2.5 mt-auto pointer-events-none">
                <span className="text-[10px] text-white font-semibold drop-shadow-xs">
                  {safeActiveIdx + 1} / {rawPhotos.length}
                </span>
                <span className="w-6 h-6 rounded-full bg-white/20 backdrop-blur-xs text-white flex items-center justify-center">
                  <Expand className="w-3 h-3" />
                </span>
              </div>
            </div>

            {rawPhotos.length > 1 && (
              <div className="flex items-center gap-1.5 h-12 shrink-0 overflow-hidden">
                {rawPhotos.slice(0, 6).map((src, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`relative flex-1 h-full rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                      idx === safeActiveIdx ? 'scale-[1.02]' : 'border-transparent opacity-65 hover:opacity-100'
                    }`}
                    style={idx === safeActiveIdx ? { borderColor: accentColor } : undefined}
                  >
                    {renderPhotoImg(src, idx)}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 10. SINGLE-STACK (Khung ảnh lớn xếp lớp) */}
        {layout === 'single-stack' && (
          <div className="flex-1 min-h-0 my-2 relative flex items-center justify-center p-2.5">
            <div className="absolute inset-x-6 inset-y-2 bg-stone-200/80 dark:bg-stone-800 rounded-2xl rotate-3 shadow-xs pointer-events-none" />
            <div className="absolute inset-x-4 inset-y-3 bg-white/80 dark:bg-stone-700 rounded-2xl -rotate-2 shadow-xs pointer-events-none" />
            <div
              onClick={() => openPhoto(safeActiveIdx)}
              className={`relative w-full h-full overflow-hidden bg-stone-100 dark:bg-stone-800 border-2 border-white dark:border-stone-700 shadow-lg group ${
                isInteractive ? 'cursor-pointer' : ''
              } ${getFrameAnimClass()}`}
              style={{ borderRadius: `${borderRadius}px`, ...getFrameAnimStyle(0) }}
            >
              {renderPhotoImg(rawPhotos[safeActiveIdx], safeActiveIdx)}
              {renderShimmerOverlay(safeActiveIdx)}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((safeActiveIdx + 1) % rawPhotos.length);
                }}
                className="pointer-events-auto absolute bottom-2.5 right-2.5 bg-black/65 hover:bg-black/80 backdrop-blur-xs text-white text-[10px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1 cursor-pointer"
              >
                <span>
                  {safeActiveIdx + 1} / {rawPhotos.length}
                </span>
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}

        <div className={`pt-1.5 border-t ${dividerClass} flex items-center justify-between text-[10px] ${mutedTextClass} shrink-0`}>
          <span>{widgetConfig.subtitle ?? 'Bấm ảnh để phóng to toàn màn hình'}</span>
          <span className="font-semibold uppercase text-[9px] tracking-wider" style={{ color: accentColor }}>
            {layoutDisplayLabel[layout] || 'Album'}
          </span>
        </div>
      </div>

      {lightboxPortal}
    </>
  );
}
