'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Image as ImageIcon, UploadCloud, Trash2, Loader2, Layers, BookmarkPlus, Check, X, Shuffle, Flower2 } from 'lucide-react';
import { useStudioStore } from './studioStore';
import type { CanvasConfig } from './studioTypes';
import { resolveStudioAssetUrl } from '@/lib/studioUtils';
import { BACKGROUND_IMAGE_MODES } from '@/lib/studioElementRenderHelpers';
import BackgroundGraphicMotifPicker from './BackgroundGraphicMotifPicker';

interface SavedBackgroundItem {
  id: string;
  name: string;
  url: string;
  mode?: CanvasConfig['backgroundImageMode'];
  opacity?: number;
  createdAt: number;
}

const SAVED_BACKGROUNDS_KEY = 'lovestory_saved_backgrounds';

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    if (!src.startsWith('data:') && !src.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${src.slice(0, 64)}`));
    img.src = src;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  const iw = img.naturalWidth || img.width || dw;
  const ih = img.naturalHeight || img.height || dh;
  const scale = Math.max(dw / iw, dh / ih);
  const sw = dw / scale;
  const sh = dh / scale;
  const sx = (iw - sw) / 2;
  const sy = (ih - sh) / 2;
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

async function uploadDataUrlIfPossible(dataUrl: string, filename: string): Promise<string> {
  try {
    const resBlob = await fetch(dataUrl);
    const blob = await resBlob.blob();
    const formData = new FormData();
    formData.append('file', blob, filename);
    const res = await fetch('/api/admin/assets/upload', { method: 'POST', body: formData });
    const data = await res.json();
    if (res.ok && data.success && data.url) {
      return data.url as string;
    }
  } catch {
    // Fallback to local DataURL when offline or unauthorized
  }
  return dataUrl;
}

/**
 * Shared control panel to upload or pick a photo as full-card background,
 * compose/merge multiple images into a background, save/load background presets,
 * choose display mode (cover/fixed/repeat), and tune opacity & readability tint.
 */
export default function CanvasBackgroundImageControls() {
  const { canvas, elements, setCanvasBackgroundImage, setCanvasBackgroundPattern } = useStudioStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const multiFileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isComposing, setIsComposing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [savedBackgrounds, setSavedBackgrounds] = useState<SavedBackgroundItem[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SAVED_BACKGROUNDS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setSavedBackgrounds(parsed);
        }
      }
    } catch {
      // Ignore malformed localStorage
    }
  }, []);

  const persistSavedBackgrounds = (items: SavedBackgroundItem[]) => {
    setSavedBackgrounds(items);
    try {
      localStorage.setItem(SAVED_BACKGROUNDS_KEY, JSON.stringify(items));
    } catch {
      // Ignore quota exceeded
    }
  };

  const showTempStatus = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 3000);
  };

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

  const handleComposeMultipleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setIsComposing(true);
    try {
      const dataUrls = await Promise.all(
        files.map(
          (file) =>
            new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () =>
                typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Invalid file'));
              reader.onerror = () => reject(new Error('Read error'));
              reader.readAsDataURL(file);
            })
        )
      );
      const imgs = await Promise.all(dataUrls.map(loadImageElement));
      const targetW = Math.min(Math.max(canvas.width || 750, 500), 1200);
      const targetH = Math.min(Math.max(canvas.height || 1334, 700), 2200);
      const offscreen = document.createElement('canvas');
      offscreen.width = targetW;
      offscreen.height = targetH;
      const ctx = offscreen.getContext('2d');
      if (!ctx) return;

      ctx.fillStyle = canvas.background?.startsWith('#') ? canvas.background : '#FAF7F2';
      ctx.fillRect(0, 0, targetW, targetH);

      const count = imgs.length;
      if (count === 1) {
        drawCoverImage(ctx, imgs[0], 0, 0, targetW, targetH);
      } else if (count <= 3) {
        const slotH = targetH / count;
        imgs.forEach((img, idx) => {
          drawCoverImage(ctx, img, 0, idx * slotH, targetW, slotH);
        });
      } else {
        const cols = 2;
        const rows = Math.ceil(count / cols);
        const slotW = targetW / cols;
        const slotH = targetH / rows;
        imgs.forEach((img, idx) => {
          const col = idx % cols;
          const row = Math.floor(idx / cols);
          drawCoverImage(ctx, img, col * slotW, row * slotH, slotW, slotH);
        });
      }

      const mergedDataUrl = offscreen.toDataURL('image/jpeg', 0.88);
      setCanvasBackgroundImage({
        backgroundImage: mergedDataUrl,
        backgroundImageMode: 'cover',
        backgroundImageOpacity: canvas.backgroundImageOpacity ?? 100,
      });

      const finalUrl = await uploadDataUrlIfPossible(mergedDataUrl, `merged-bg-${Date.now()}.jpg`);
      if (finalUrl !== mergedDataUrl) {
        setCanvasBackgroundImage({ backgroundImage: finalUrl });
      }
      showTempStatus(`Đã ghép ${count} ảnh thành nền thiệp!`);
    } catch {
      showTempStatus('Không thể ghép ảnh, vui lòng thử lại.');
    } finally {
      setIsComposing(false);
      e.target.value = '';
    }
  };

  const handleComposeCanvasImages = async () => {
    const imageEls = elements.filter(
      (el) => (el.type === 'image' || el.type === 'graphic') && Boolean(el.src)
    );
    if (imageEls.length === 0) return;

    setIsComposing(true);
    try {
      const targetW = canvas.width || 750;
      const targetH = canvas.height || 1334;
      const offscreen = document.createElement('canvas');
      offscreen.width = targetW;
      offscreen.height = targetH;
      const ctx = offscreen.getContext('2d');
      if (!ctx) return;

      ctx.fillStyle = canvas.background?.startsWith('#') ? canvas.background : '#FAF7F2';
      ctx.fillRect(0, 0, targetW, targetH);

      for (const el of imageEls) {
        try {
          const resolved = resolveStudioAssetUrl(el.src as string);
          const img = await loadImageElement(resolved);
          ctx.save();
          ctx.globalAlpha = typeof el.opacity === 'number' ? Math.max(0, Math.min(1, el.opacity)) : 1;
          const cx = el.x + el.width / 2;
          const cy = el.y + el.height / 2;
          ctx.translate(cx, cy);
          if (el.rotation) {
            ctx.rotate((el.rotation * Math.PI) / 180);
          }
          drawCoverImage(ctx, img, -el.width / 2, -el.height / 2, el.width, el.height);
          ctx.restore();
        } catch {
          // Skip images that fail CORS/loading
        }
      }

      const mergedDataUrl = offscreen.toDataURL('image/jpeg', 0.88);
      setCanvasBackgroundImage({
        backgroundImage: mergedDataUrl,
        backgroundImageMode: 'cover',
        backgroundImageOpacity: canvas.backgroundImageOpacity ?? 100,
      });

      const finalUrl = await uploadDataUrlIfPossible(mergedDataUrl, `canvas-bg-${Date.now()}.jpg`);
      if (finalUrl !== mergedDataUrl) {
        setCanvasBackgroundImage({ backgroundImage: finalUrl });
      }
      showTempStatus(`Đã ghép ${imageEls.length} ảnh trên thiệp thành nền!`);
    } catch {
      showTempStatus('Có lỗi khi ghép ảnh trên thiệp.');
    } finally {
      setIsComposing(false);
    }
  };

  const handleSaveCurrentBackground = async () => {
    if (!canvas.backgroundImage) return;
    let urlToSave = canvas.backgroundImage;
    if (urlToSave.startsWith('data:')) {
      urlToSave = await uploadDataUrlIfPossible(urlToSave, `saved-bg-${Date.now()}.jpg`);
      if (urlToSave !== canvas.backgroundImage) {
        setCanvasBackgroundImage({ backgroundImage: urlToSave });
      }
    }
    const newItem: SavedBackgroundItem = {
      id: `bg-${Date.now()}`,
      name: `Nền ${savedBackgrounds.length + 1}`,
      url: urlToSave,
      mode: canvas.backgroundImageMode || 'cover',
      opacity: canvas.backgroundImageOpacity ?? 100,
      createdAt: Date.now(),
    };
    persistSavedBackgrounds([newItem, ...savedBackgrounds].slice(0, 24));
    showTempStatus('Đã lưu nền vào kho!');
  };

  const handleDeleteSavedBackground = (id: string) => {
    persistSavedBackgrounds(savedBackgrounds.filter((item) => item.id !== id));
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
      <input
        ref={multiFileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleComposeMultipleFiles}
        className="hidden"
      />

      <div className="grid grid-cols-1 gap-1.5">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading || isComposing}
          className="w-full py-2 px-3 rounded-xl border border-dashed border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-900 hover:border-rose-400 text-xs font-semibold text-stone-700 dark:text-stone-200 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
        >
          {isUploading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-rose-500" />
          ) : (
            <UploadCloud className="w-3.5 h-3.5 text-rose-500" />
          )}
          <span>{isUploading ? 'Đang tải ảnh lên...' : 'Tải 1 ảnh từ máy làm nền'}</span>
        </button>

        <button
          type="button"
          onClick={() => multiFileInputRef.current?.click()}
          disabled={isUploading || isComposing}
          className="w-full py-2 px-3 rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/70 dark:bg-rose-950/30 hover:bg-rose-100/80 text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
        >
          {isComposing ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-rose-500" />
          ) : (
            <Layers className="w-3.5 h-3.5 text-rose-500" />
          )}
          <span>{isComposing ? 'Đang ghép ảnh...' : 'Ghép nhiều ảnh từ máy thành nền'}</span>
        </button>

        {cardImageSources.length > 0 && (
          <button
            type="button"
            onClick={handleComposeCanvasImages}
            disabled={isUploading || isComposing}
            className="w-full py-1.5 px-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 hover:border-rose-400 text-[11px] font-semibold text-stone-700 dark:text-stone-200 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <Layers className="w-3.5 h-3.5 text-amber-500" />
            <span>Ghép các ảnh trên thiệp thành 1 nền</span>
          </button>
        )}

        {canvas.backgroundImage && (
          <button
            type="button"
            onClick={handleSaveCurrentBackground}
            className="w-full py-1.5 px-3 rounded-xl bg-stone-900 dark:bg-stone-100 hover:opacity-90 text-white dark:text-stone-900 text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-opacity"
          >
            <BookmarkPlus className="w-3.5 h-3.5" />
            <span>Lưu nền hiện tại vào kho để dùng lại</span>
          </button>
        )}
      </div>

      {statusMessage && (
        <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
          <Check className="w-3.5 h-3.5 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {savedBackgrounds.length > 0 && (
        <div className="space-y-1.5 pt-1 border-t border-stone-200/80 dark:border-stone-700">
          <span className="text-[10px] font-bold text-stone-600 dark:text-stone-300 block">
            Kho nền đã lưu ({savedBackgrounds.length}) — Chạm để dùng lại:
          </span>
          <div className="grid grid-cols-4 gap-1.5">
            {savedBackgrounds.map((item) => {
              const isActive = canvas.backgroundImage === item.url;
              return (
                <div key={item.id} className="relative group aspect-square">
                  <button
                    type="button"
                    onClick={() =>
                      setCanvasBackgroundImage({
                        backgroundImage: item.url,
                        backgroundImageMode: item.mode || 'cover',
                        backgroundImageOpacity: item.opacity ?? 100,
                      })
                    }
                    className={`w-full h-full rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                      isActive
                        ? 'border-rose-500 ring-2 ring-rose-500/30'
                        : 'border-stone-200 dark:border-stone-700 hover:border-rose-400'
                    }`}
                    title={`Dùng lại ${item.name}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={resolveStudioAssetUrl(item.url)}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={(ev) => {
                      ev.stopPropagation();
                      handleDeleteSavedBackground(item.id);
                    }}
                    className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-stone-900/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    title="Xoá khỏi kho"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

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
          <div className="grid grid-cols-2 gap-1">
            {BACKGROUND_IMAGE_MODES.map((m) => (
              <button
                key={m.value}
                type="button"
                onClick={() => setCanvasBackgroundImage({ backgroundImageMode: m.value })}
                className={`py-1.5 px-2 rounded-lg text-[10.5px] font-semibold border transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                  m.value === 'scatter' ? 'col-span-2' : ''
                } ${
                  (canvas.backgroundImageMode || 'cover') === m.value
                    ? 'bg-rose-600 text-white border-rose-600'
                    : 'bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700 hover:border-rose-300'
                }`}
              >
                {m.value === 'scatter' && <Shuffle className="w-3 h-3" />}
                <span>{m.label}</span>
              </button>
            ))}
          </div>

          {(canvas.backgroundImageMode || 'cover') === 'scatter' && (
            <div className="p-2.5 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-800/60 space-y-2">
              <button
                type="button"
                onClick={() =>
                  setCanvasBackgroundImage({
                    backgroundImageSeed: (canvas.backgroundImageSeed ?? 1) + 1,
                  })
                }
                className="w-full py-1.5 px-2.5 rounded-lg bg-white dark:bg-stone-900 border border-rose-300 dark:border-rose-700 hover:bg-rose-100/60 text-[11px] font-semibold text-rose-700 dark:text-rose-300 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Xoay / rải ngẫu nhiên kiểu khác</span>
              </button>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-[10px] text-stone-600 dark:text-stone-300">
                  <span>Kích thước</span>
                  <span className="font-mono font-bold">
                    {canvas.backgroundImageScale ?? 100}%
                  </span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={170}
                  step={5}
                  value={canvas.backgroundImageScale ?? 100}
                  onChange={(e) =>
                    setCanvasBackgroundImage({ backgroundImageScale: Number(e.target.value) })
                  }
                  className="w-full accent-rose-500 h-1 bg-stone-200 dark:bg-stone-700 rounded-lg cursor-pointer"
                />
              </div>
            </div>
          )}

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
        </div>
      )}

      {/* SECTION 2: INDEPENDENT FLORAL / GRAPHIC PATTERN LAYER */}
      <div className="space-y-2.5 pt-2.5 border-t border-stone-200/80 dark:border-stone-700">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-stone-800 dark:text-stone-200 flex items-center gap-1.5">
            <Flower2 className="w-3.5 h-3.5 text-rose-500" />
            <span>Hoa văn phủ lên nền</span>
          </span>
          {canvas.backgroundPatternImage && (
            <button
              type="button"
              onClick={() => setCanvasBackgroundPattern(null)}
              className="text-[10.5px] font-semibold text-red-600 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              <span>Xoá hoa văn</span>
            </button>
          )}
        </div>

        <BackgroundGraphicMotifPicker
          compact
          currentSrc={canvas.backgroundPatternImage}
          onSelectMotif={({ src, name }) => {
            setCanvasBackgroundPattern({
              backgroundPatternImage: src,
              backgroundPatternMode: canvas.backgroundPatternMode || 'scatter',
              backgroundPatternOpacity: canvas.backgroundPatternOpacity ?? 26,
              backgroundPatternScale: canvas.backgroundPatternScale ?? 100,
            });
            showTempStatus(`Đã phủ hoa văn "${name}" lên nền!`);
          }}
        />

        {canvas.backgroundPatternImage && (
          <div className="p-2.5 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-800/60 space-y-2">
            <div className="grid grid-cols-2 gap-1">
              {[
                { value: 'scatter' as const, label: 'Rải hoa lật xoay' },
                { value: 'repeat' as const, label: 'Lặp hoa văn đều' },
              ].map((m) => (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => setCanvasBackgroundPattern({ backgroundPatternMode: m.value })}
                  className={`py-1.5 px-2 rounded-lg text-[10.5px] font-semibold border transition-colors cursor-pointer ${
                    (canvas.backgroundPatternMode || 'scatter') === m.value
                      ? 'bg-rose-600 text-white border-rose-600'
                      : 'bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {(canvas.backgroundPatternMode || 'scatter') === 'scatter' && (
              <button
                type="button"
                onClick={() =>
                  setCanvasBackgroundPattern({
                    backgroundPatternSeed: (canvas.backgroundPatternSeed ?? 1) + 1,
                  })
                }
                className="w-full py-1.5 px-2.5 rounded-lg bg-white dark:bg-stone-900 border border-rose-300 dark:border-rose-700 hover:bg-rose-100/60 text-[11px] font-semibold text-rose-700 dark:text-rose-300 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Xoay / rải hoa ngẫu nhiên kiểu khác</span>
              </button>
            )}

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] text-stone-600 dark:text-stone-300">
                <span>Độ rõ hoa văn</span>
                <span className="font-mono font-bold">
                  {canvas.backgroundPatternOpacity ?? 26}%
                </span>
              </div>
              <input
                type="range"
                min={5}
                max={100}
                value={canvas.backgroundPatternOpacity ?? 26}
                onChange={(e) =>
                  setCanvasBackgroundPattern({ backgroundPatternOpacity: Number(e.target.value) })
                }
                className="w-full accent-rose-500 h-1 bg-stone-200 dark:bg-stone-700 rounded-lg cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] text-stone-600 dark:text-stone-300">
                <span>Kích thước hoa văn</span>
                <span className="font-mono font-bold">
                  {canvas.backgroundPatternScale ?? 100}%
                </span>
              </div>
              <input
                type="range"
                min={50}
                max={170}
                step={5}
                value={canvas.backgroundPatternScale ?? 100}
                onChange={(e) =>
                  setCanvasBackgroundPattern({ backgroundPatternScale: Number(e.target.value) })
                }
                className="w-full accent-rose-500 h-1 bg-stone-200 dark:bg-stone-700 rounded-lg cursor-pointer"
              />
            </div>
          </div>
        )}
      </div>

      {(canvas.backgroundImage || canvas.backgroundPatternImage) && (
        <div className="space-y-1 pt-2 border-t border-stone-200/80 dark:border-stone-700">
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
      )}
    </div>
  );
}
