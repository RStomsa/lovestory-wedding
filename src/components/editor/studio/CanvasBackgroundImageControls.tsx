'use client';

import React, { useRef, useState } from 'react';
import { Image as ImageIcon, UploadCloud, Trash2, Loader2 } from 'lucide-react';
import { useStudioStore } from './studioStore';
import { resolveStudioAssetUrl } from '@/lib/studioUtils';
import { BACKGROUND_IMAGE_MODES } from '@/lib/studioElementRenderHelpers';

/**
 * Shared control panel to upload or pick a photo as full-card background,
 * choose display mode (cover/fixed/repeat), and tune opacity & readability tint.
 */
export default function CanvasBackgroundImageControls() {
  const { canvas, elements, setCanvasBackgroundImage } = useStudioStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const cardImageSources = Array.from(
    new Set(
      elements
        .filter((el) => (el.type === 'image' || el.type === 'graphic') && Boolean(el.src))
        .map((el) => el.src as string)
    )
  ).slice(0, 8);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCanvasBackgroundImage({
          backgroundImage: reader.result,
          backgroundImageMode: canvas.backgroundImageMode || 'cover',
          backgroundImageOpacity: canvas.backgroundImageOpacity ?? 100,
        });
      }
    };
    reader.readAsDataURL(file);

    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/admin/assets/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (res.ok && data.success && data.url) {
        setCanvasBackgroundImage({ backgroundImage: data.url });
      }
    } catch {
      // Keep optimistic DataURL preview on offline/local fallback
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-2.5 p-3 rounded-2xl bg-stone-50 dark:bg-stone-800/70 border border-stone-200 dark:border-stone-700">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-stone-800 dark:text-stone-200 flex items-center gap-1.5">
          <ImageIcon className="w-3.5 h-3.5 text-rose-500" />
          <span>Ảnh nền cho cả thiệp</span>
        </span>
        {canvas.backgroundImage && (
          <button
            type="button"
            onClick={() => setCanvasBackgroundImage(null)}
            className="text-[10.5px] font-semibold text-red-600 hover:underline flex items-center gap-1 cursor-pointer"
          >
            <Trash2 className="w-3 h-3" />
            <span>Xoá ảnh nền</span>
          </button>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={isUploading}
        className="w-full py-2 px-3 rounded-xl border border-dashed border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-900 hover:border-rose-400 text-xs font-semibold text-stone-700 dark:text-stone-200 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
      >
        {isUploading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin text-rose-500" />
        ) : (
          <UploadCloud className="w-3.5 h-3.5 text-rose-500" />
        )}
        <span>{isUploading ? 'Đang tải ảnh lên...' : 'Tải ảnh từ máy làm nền thiệp'}</span>
      </button>

      {cardImageSources.length > 0 && (
        <div className="space-y-1.5">
          <span className="text-[10px] font-semibold text-stone-500 block">
            Chọn nhanh từ ảnh hiện có trên thiệp:
          </span>
          <div className="grid grid-cols-4 gap-1.5">
            {cardImageSources.map((srcUrl, idx) => {
              const isActive = canvas.backgroundImage === srcUrl;
              return (
                <button
                  key={`${srcUrl.slice(0, 32)}-${idx}`}
                  type="button"
                  onClick={() =>
                    setCanvasBackgroundImage({
                      backgroundImage: srcUrl,
                      backgroundImageMode: canvas.backgroundImageMode || 'cover',
                      backgroundImageOpacity: canvas.backgroundImageOpacity ?? 100,
                    })
                  }
                  className={`aspect-square rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                    isActive
                      ? 'border-rose-500 ring-2 ring-rose-500/30'
                      : 'border-stone-200 dark:border-stone-700 hover:border-rose-400'
                  }`}
                  title="Đặt ảnh này làm nền toàn bộ thiệp"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={resolveStudioAssetUrl(srcUrl)}
                    alt={`Ảnh nền ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {canvas.backgroundImage && (
        <div className="space-y-2.5 pt-2 border-t border-stone-200/80 dark:border-stone-700">
          <div className="grid grid-cols-3 gap-1">
            {BACKGROUND_IMAGE_MODES.map((m) => (
              <button
                key={m.value}
                type="button"
                onClick={() => setCanvasBackgroundImage({ backgroundImageMode: m.value })}
                className={`py-1 px-1.5 rounded-lg text-[10px] font-semibold border transition-colors cursor-pointer ${
                  (canvas.backgroundImageMode || 'cover') === m.value
                    ? 'bg-rose-600 text-white border-rose-600'
                    : 'bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px] text-stone-500">
              <span>Độ rõ ảnh nền</span>
              <span className="font-mono font-bold text-stone-700 dark:text-stone-200">
                {canvas.backgroundImageOpacity ?? 100}%
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              value={canvas.backgroundImageOpacity ?? 100}
              onChange={(e) =>
                setCanvasBackgroundImage({ backgroundImageOpacity: Number(e.target.value) })
              }
              className="w-full accent-rose-500 h-1 bg-stone-200 dark:bg-stone-700 rounded-lg cursor-pointer"
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px] text-stone-500">
              <span>Lớp phủ dịu (dễ đọc chữ)</span>
              <span className="font-mono font-bold text-stone-700 dark:text-stone-200">
                {canvas.backgroundOverlayOpacity ?? 0}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={85}
              value={canvas.backgroundOverlayOpacity ?? 0}
              onChange={(e) =>
                setCanvasBackgroundImage({
                  backgroundOverlayOpacity: Number(e.target.value),
                  backgroundOverlayColor: canvas.backgroundOverlayColor || '#FAF7F2',
                })
              }
              className="w-full accent-rose-500 h-1 bg-stone-200 dark:bg-stone-700 rounded-lg cursor-pointer"
            />
            {(canvas.backgroundOverlayOpacity ?? 0) > 0 && (
              <div className="flex items-center gap-1.5 pt-1">
                {['#FAF7F2', '#FFFFFF', '#FFF1F2', '#1C1917', '#4C0519'].map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => setCanvasBackgroundImage({ backgroundOverlayColor: col })}
                    className={`w-5 h-5 rounded-full border cursor-pointer ${
                      (canvas.backgroundOverlayColor || '#FAF7F2').toUpperCase() === col
                        ? 'ring-2 ring-rose-500 border-white scale-110'
                        : 'border-stone-300'
                    }`}
                    style={{ backgroundColor: col }}
                    title={`Màu lớp phủ: ${col}`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
