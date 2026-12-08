'use client';

import React, { useMemo, useRef, useState } from 'react';
import {
  Image as ImageIcon,
  Loader2,
  Trash2,
  Pipette,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  X,
} from 'lucide-react';
import { useStudioStore } from './studioStore';
import {
  STUDIO_SOLID_BACKGROUND_COLORS,
  STUDIO_GRADIENT_BACKGROUNDS,
  STUDIO_PRESET_BACKGROUND_TEXTURES,
} from '@/data/studioBackgroundPresets';
import { BACKGROUND_IMAGE_MODES } from '@/lib/studioElementRenderHelpers';
import { resolveStudioAssetUrl } from '@/lib/studioUtils';
import CanvasBackgroundImageControls from './CanvasBackgroundImageControls';

const MY_UPLOADED_BGS_KEY = 'lovestory_my_uploaded_bgs';

interface StudioBackgroundPickerProps {
  variant?: 'mobile' | 'desktop';
}

/**
 * Crisp diagonal-stripes swatch icon matching the "Màu nền" tab icon.
 */
function DiagonalColorSwatchIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3 8.5L8.5 3" />
      <path d="M3 13.5L13.5 3" />
      <path d="M5.5 15L15 5.5" />
      <path d="M10.5 15L15 10.5" />
    </svg>
  );
}

export default function StudioBackgroundPicker({
  variant = 'mobile',
}: StudioBackgroundPickerProps) {
  const { canvas, elements, setCanvasBackground, setCanvasBackgroundImage } = useStudioStore();
  const [subTab, setSubTab] = useState<'color' | 'image'>(() =>
    canvas.backgroundImage ? 'image' : 'color'
  );
  const [isUploading, setIsUploading] = useState(false);
  const [myUploadedBgs, setMyUploadedBgs] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(MY_UPLOADED_BGS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.filter((u): u is string => typeof u === 'string' && Boolean(u));
        }
      }
    } catch {
      // Ignore malformed localStorage
    }
    return [];
  });
  const [showImageTuning, setShowImageTuning] = useState(false);
  const [showAdvancedDesktopTools, setShowAdvancedDesktopTools] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const persistMyUploadedBgs = (next: string[]) => {
    setMyUploadedBgs(next);
    try {
      localStorage.setItem(MY_UPLOADED_BGS_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota exceeded
    }
  };

  // Extract unique hex colors currently used on card elements for quick sync
  const documentColors = useMemo(() => {
    const set = new Set<string>();
    elements.forEach((el) => {
      [el.color, el.fillColor, el.borderColor].forEach((c) => {
        if (typeof c === 'string' && /^#[0-9a-fA-F]{6}$/.test(c.trim())) {
          set.add(c.trim().toUpperCase());
        }
      });
    });
    return Array.from(set).slice(0, 12);
  }, [elements]);

  const handleChooseMyImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);

    let localDataUrl = '';
    try {
      localDataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () =>
          typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Invalid image'));
        reader.onerror = () => reject(new Error('Read error'));
        reader.readAsDataURL(file);
      });

      setCanvasBackgroundImage({
        backgroundImage: localDataUrl,
        backgroundImageMode: 'cover',
        backgroundImageOpacity: canvas.backgroundImageOpacity ?? 100,
      });
    } catch {
      setIsUploading(false);
      e.target.value = '';
      return;
    }

    let finalUrl = localDataUrl;
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/admin/assets/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (res.ok && data.success && data.url) {
        finalUrl = data.url as string;
        setCanvasBackgroundImage({ backgroundImage: finalUrl });
      }
    } catch {
      // Keep optimistic DataURL preview on offline/unauthorized fallback
    } finally {
      if (finalUrl && !finalUrl.startsWith('data:')) {
        persistMyUploadedBgs([finalUrl, ...myUploadedBgs.filter((u) => u !== finalUrl)].slice(0, 12));
      }
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handleRemoveUploadedBg = (url: string) => {
    persistMyUploadedBgs(myUploadedBgs.filter((u) => u !== url));
    if (canvas.backgroundImage === url) {
      setCanvasBackgroundImage(null);
    }
  };

  const isMobile = variant === 'mobile';
  const currentBgNorm = (canvas.background || '').trim().toLowerCase();
  const hasActiveBgImage = Boolean(canvas.backgroundImage);

  return (
    <div className="space-y-3.5 select-none">
      {/* 2-Tab Segmented Pill Switcher: Màu nền | Hình nền */}
      <div className="p-1 rounded-full bg-stone-100 dark:bg-stone-800 grid grid-cols-2 gap-1">
        <button
          type="button"
          onClick={() => setSubTab('color')}
          className={`py-2 px-3 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            subTab === 'color'
              ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-white shadow-xs'
              : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
          }`}
        >
          <DiagonalColorSwatchIcon className="w-4 h-4" />
          <span>Màu nền</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('image')}
          className={`py-2 px-3 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            subTab === 'image'
              ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-white shadow-xs'
              : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
          }`}
        >
          <ImageIcon className="w-4 h-4" />
          <span>Hình nền</span>
        </button>
      </div>

      {/* =====================================================================
          TAB 1: MÀU NỀN (SOLID SWATCHES + MÀU NỀN GRADIENT)
      ===================================================================== */}
      {subTab === 'color' ? (
        <div className="space-y-4">
          {/* Solid Color Swatches (6 columns, soft rounded squares) */}
          <div className={`grid grid-cols-6 ${isMobile ? 'gap-2.5' : 'gap-2'}`}>
            {STUDIO_SOLID_BACKGROUND_COLORS.map((hex) => {
              const isSelected = !hasActiveBgImage && currentBgNorm === hex.toLowerCase();
              return (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setCanvasBackground(hex)}
                  title={`Màu nền ${hex}`}
                  aria-label={`Màu nền ${hex}`}
                  aria-pressed={isSelected}
                  className={`aspect-square ${
                    isMobile ? 'rounded-2xl' : 'rounded-xl'
                  } transition-transform active:scale-90 hover:scale-105 cursor-pointer ${
                    isSelected
                      ? 'ring-2 ring-rose-400 ring-offset-2 ring-offset-white dark:ring-offset-stone-900 border border-rose-300'
                      : 'border border-black/6 dark:border-white/10'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              );
            })}
          </div>

          {/* Gradient Section: Màu nền gradient (exact 15 presets in 6-col grid: 6 + 6 + 3) */}
          <div className="space-y-2.5">
            <h4 className="text-[13px] font-semibold text-stone-900 dark:text-stone-100">
              Màu nền gradient
            </h4>

            <div className={`grid grid-cols-6 ${isMobile ? 'gap-2.5' : 'gap-2'}`}>
              {STUDIO_GRADIENT_BACKGROUNDS.map((grad) => {
                const isSelected = !hasActiveBgImage && currentBgNorm === grad.css.toLowerCase();
                return (
                  <button
                    key={grad.id}
                    type="button"
                    onClick={() => setCanvasBackground(grad.css)}
                    title={grad.name}
                    aria-label={grad.name}
                    aria-pressed={isSelected}
                    className={`aspect-square ${
                      isMobile ? 'rounded-2xl' : 'rounded-xl'
                    } transition-transform active:scale-90 hover:scale-105 cursor-pointer ${
                      isSelected
                        ? 'ring-2 ring-rose-400 ring-offset-2 ring-offset-white dark:ring-offset-stone-900 border border-rose-300'
                        : 'border border-black/5 dark:border-white/10'
                    }`}
                    style={{ background: grad.css }}
                  />
                );
              })}
            </div>
          </div>

          {/* Compact Custom Color Picker & Document Color Sync */}
          <div className="pt-2.5 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between gap-2 flex-wrap">
            <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-stone-100 dark:bg-stone-800 hover:bg-stone-200/80 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200 text-xs font-medium cursor-pointer transition-colors">
              <span
                className="w-4 h-4 rounded-full border border-stone-300 dark:border-stone-600 shadow-2xs"
                style={{
                  backgroundColor: canvas.background?.startsWith('#') ? canvas.background : '#FAF7F2',
                }}
              />
              <Pipette className="w-3.5 h-3.5 text-rose-500" />
              <span>Màu tùy chỉnh</span>
              <input
                type="color"
                value={
                  canvas.background?.startsWith('#') && canvas.background.length >= 7
                    ? canvas.background.slice(0, 7)
                    : '#FAF7F2'
                }
                onChange={(e) => setCanvasBackground(e.target.value)}
                className="sr-only"
              />
            </label>

            {documentColors.length > 0 && (
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-stone-400">Màu trên thiệp:</span>
                <div className="flex items-center gap-1">
                  {documentColors.slice(0, 5).map((hex) => (
                    <button
                      key={`doc-${hex}`}
                      type="button"
                      onClick={() => setCanvasBackground(hex)}
                      title={`Đồng bộ màu ${hex}`}
                      className="w-5 h-5 rounded-full border border-stone-300 dark:border-stone-600 hover:scale-110 transition-transform cursor-pointer"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* =====================================================================
            TAB 2: HÌNH NỀN (CHỌN ẢNH CỦA TÔI + HÌNH NỀN CÓ SẴN)
        ===================================================================== */
        <div className="space-y-4">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleChooseMyImage}
            className="hidden"
          />

          {/* Centered Rose-Red Pill CTA: Chọn ảnh của tôi */}
          <div className="flex flex-col items-center gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="px-6 py-2.5 rounded-full bg-[#E54153] hover:bg-[#D43547] active:scale-95 disabled:opacity-60 text-white text-[13px] font-semibold shadow-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              {isUploading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{isUploading ? 'Đang tải ảnh lên...' : 'Chọn ảnh của tôi'}</span>
            </button>

            {hasActiveBgImage && (
              <div className="flex items-center gap-3 text-[11px]">
                <button
                  type="button"
                  onClick={() => setShowImageTuning((v) => !v)}
                  className="text-stone-600 dark:text-stone-300 hover:text-rose-600 font-medium inline-flex items-center gap-1 cursor-pointer"
                >
                  <SlidersHorizontal className="w-3 h-3" />
                  <span>Tùy chỉnh hiển thị & độ mờ</span>
                  {showImageTuning ? (
                    <ChevronUp className="w-3 h-3" />
                  ) : (
                    <ChevronDown className="w-3 h-3" />
                  )}
                </button>
                <span className="text-stone-300 dark:text-stone-700">•</span>
                <button
                  type="button"
                  onClick={() => setCanvasBackgroundImage(null)}
                  className="text-rose-600 hover:underline font-medium inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Gỡ hình nền</span>
                </button>
              </div>
            )}
          </div>

          {/* Optional Fine-Tuning Bar when a background image is active */}
          {hasActiveBgImage && showImageTuning && (
            <div className="p-3 rounded-2xl bg-stone-50 dark:bg-stone-800/70 border border-stone-200 dark:border-stone-700 space-y-2.5">
              <div className="grid grid-cols-2 gap-1.5">
                {BACKGROUND_IMAGE_MODES.map((m) => {
                  const active = (canvas.backgroundImageMode || 'tile') === m.value;
                  return (
                    <button
                      key={m.value}
                      type="button"
                      onClick={() => setCanvasBackgroundImage({ backgroundImageMode: m.value })}
                      className={`py-1.5 px-2 rounded-xl text-[11px] font-semibold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-rose-600 text-white border-rose-600'
                          : 'bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700'
                      }`}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] text-stone-500">
                  <span>Độ rõ hình nền</span>
                  <span className="font-mono font-bold text-stone-700 dark:text-stone-200">
                    {canvas.backgroundImageOpacity ?? 100}%
                  </span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={100}
                  value={canvas.backgroundImageOpacity ?? 100}
                  onChange={(e) =>
                    setCanvasBackgroundImage({ backgroundImageOpacity: Number(e.target.value) })
                  }
                  className="w-full accent-rose-500 h-1.5 bg-stone-200 dark:bg-stone-700 rounded-lg cursor-pointer"
                />
              </div>
            </div>
          )}

          {/* User's Previously Uploaded Backgrounds */}
          {myUploadedBgs.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-stone-700 dark:text-stone-300">
                Ảnh của tôi ({myUploadedBgs.length})
              </h4>
              <div className="grid grid-cols-3 gap-2.5">
                {myUploadedBgs.map((url, i) => {
                  const isSelected = canvas.backgroundImage === url;
                  return (
                    <div key={`${url}-${i}`} className="relative group aspect-[4/3]">
                      <button
                        type="button"
                        onClick={() =>
                          setCanvasBackgroundImage({
                            backgroundImage: url,
                            backgroundImageMode: 'cover',
                            backgroundImageOpacity: 100,
                          })
                        }
                        className={`w-full h-full rounded-2xl overflow-hidden transition-all cursor-pointer ${
                          isSelected
                            ? 'ring-2 ring-rose-400 ring-offset-2 ring-offset-white dark:ring-offset-stone-900 border border-rose-300'
                            : 'border border-stone-200 dark:border-stone-700 hover:border-rose-300'
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={resolveStudioAssetUrl(url)}
                          alt={`Ảnh nền tải lên ${i + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                      <button
                        type="button"
                        onClick={(ev) => {
                          ev.stopPropagation();
                          handleRemoveUploadedBg(url);
                        }}
                        className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-black/65 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        title="Xoá ảnh này"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Preset Textures Section: Hình nền có sẵn (3-column landscape cards) */}
          <div className="space-y-2.5">
            <h4 className="text-[14px] font-bold text-stone-900 dark:text-stone-100">
              Hình nền có sẵn
            </h4>

            <div className={`grid grid-cols-3 ${isMobile ? 'gap-2.5' : 'gap-2'}`}>
              {STUDIO_PRESET_BACKGROUND_TEXTURES.map((tex) => {
                const isSelected = canvas.backgroundImage === tex.src;
                return (
                  <button
                    key={tex.id}
                    type="button"
                    onClick={() =>
                      setCanvasBackgroundImage({
                        backgroundImage: tex.src,
                        backgroundImageMode: 'tile',
                        backgroundImageOpacity: 100,
                      })
                    }
                    title={tex.name}
                    aria-label={tex.name}
                    aria-pressed={isSelected}
                    className={`group relative aspect-[4/3] rounded-2xl overflow-hidden bg-stone-100 dark:bg-stone-800 transition-all active:scale-95 cursor-pointer ${
                      isSelected
                        ? 'ring-2 ring-rose-400 ring-offset-2 ring-offset-white dark:ring-offset-stone-900 border border-rose-300 shadow-xs'
                        : 'border border-stone-200/80 dark:border-stone-700 hover:border-rose-300'
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={tex.thumb}
                      alt={tex.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Advanced Collage/Merge Tools on Desktop */}
          {!isMobile && (
            <div className="pt-2 border-t border-stone-200/80 dark:border-stone-800">
              <button
                type="button"
                onClick={() => setShowAdvancedDesktopTools((v) => !v)}
                className="w-full py-2 px-3 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200/70 dark:hover:bg-stone-700 text-[11px] font-semibold text-stone-700 dark:text-stone-300 flex items-center justify-between cursor-pointer transition-colors"
              >
                <span>Công cụ ghép nhiều ảnh & kho nền nâng cao</span>
                {showAdvancedDesktopTools ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
              {showAdvancedDesktopTools && (
                <div className="mt-2.5">
                  <CanvasBackgroundImageControls />
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
