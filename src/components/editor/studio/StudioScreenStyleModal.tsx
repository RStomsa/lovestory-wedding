'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';

class ScreenStyleErrorBoundary extends React.Component<
  { children: React.ReactNode; onClose: () => void },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode; onClose: () => void }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || 'Lỗi hiển thị bảng đổi màn' };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-stone-900 rounded-2xl p-6 max-w-sm w-full text-center space-y-3 shadow-2xl border border-stone-200 dark:border-stone-800">
            <p className="text-sm font-bold text-rose-600">Không thể tải mẫu đổi màn</p>
            <p className="text-xs text-stone-500 break-words">{this.state.message}</p>
            <button
              type="button"
              onClick={this.props.onClose}
              className="px-4 py-2 rounded-xl bg-stone-900 text-white text-xs font-bold"
            >
              Đóng lại
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
import {
  X,
  Sparkles,
  Check,
  Info,
  Wand2,
  Loader2,
  Eye,
  Columns2,
} from 'lucide-react';
import { useStudioStore } from './studioStore';
import { useAuth } from '@/context/AuthContext';
import { SCREEN_BLOCKS_CATALOG, ScreenBlockItem } from '@/data/screenBlocksCatalog';
import { resolveCoupleNames } from '@/lib/weddingProfileHelpers';
import type { AiScreenDesignVariant } from '@/lib/ai/aiStudioService';
import type { CanvasElement, WeddingProfileData } from './studioTypes';
import StudioWidgetRenderer from './StudioWidgetRenderer';
import { resolveFontFamily } from '@/lib/studioFonts';
import { resolveStudioAssetUrl, getImageFrameImgStyle } from '@/lib/studioUtils';
import {
  resolveTextEffectStyling,
  renderStudioShapeElement,
  renderCurvedTextSvg,
  getTextFlexAlignClass,
  resolveEntranceAnimClass,
  resolveContinuousAnimClass,
} from '@/lib/studioElementRenderHelpers';

const FOLD_LABELS = [
  'Trang bìa & Mở đầu (0 - 850px)',
  'Thư mời & Song thân (850 - 1700px)',
  'Lịch trình & Đếm ngược (1700 - 2550px)',
  'Album kỷ niệm cưới (2550 - 3400px)',
  'Bản đồ & Xác nhận RSVP (3400 - 4250px)',
  'Hộp mừng cưới & Sổ lưu bút (4250 - 5200px)',
];

const SCREEN_AI_TREND_CHIPS = [
  'Editorial Vogue',
  'Quiet Luxury Ngọc Lục Bảo',
  'Hàn Quốc Vòm Hoa',
  'Đôi Chân Dung',
  'Nocturne Ánh Kim',
];

interface PreviewTargetState {
  title: string;
  subtitle?: string;
  badge: string;
  elements: CanvasElement[];
  aiBgColor?: string;
  variant?: AiScreenDesignVariant;
  block?: ScreenBlockItem;
}

/**
 * Renders a faithful scaled preview of a single 500x850 screen fold using the exact Studio
 * typography, foil/neon text effects, image crop filters, shapes, and interactive widgets.
 */
function ScreenFoldPreviewCanvas({
  elements,
  startY,
  background,
  canvasWidth = 500,
  weddingProfile,
  idPrefix,
  animate = false,
  replaySeed = 0,
}: {
  elements: CanvasElement[];
  startY: number;
  background: string;
  canvasWidth?: number;
  weddingProfile: WeddingProfileData;
  idPrefix: string;
  animate?: boolean;
  replaySeed?: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [measuredWidth, setMeasuredWidth] = useState(220);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const syncWidth = () => {
      const nextW = node.clientWidth;
      if (nextW > 0) setMeasuredWidth(nextW);
    };
    syncWidth();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(syncWidth);
    ro.observe(node);
    return () => ro.disconnect();
  }, []);

  const scale = measuredWidth / (canvasWidth || 500);
  const previewHeight = Math.round(850 * scale);

  const renderStaticElement = (el: CanvasElement) => {
    const continuousClass = animate ? resolveContinuousAnimClass(el.continuousAnimation?.type) : '';
    const entranceClass = animate ? resolveEntranceAnimClass(el.animation?.type) : '';
    const flipStyle = `${el.flipX ? 'scaleX(-1)' : ''} ${el.flipY ? 'scaleY(-1)' : ''}`.trim();
    const boxShadow = el.shadow?.enabled
      ? `${el.shadow.x ?? 0}px ${el.shadow.y ?? 4}px ${el.shadow.blur ?? 12}px ${el.shadow.color ?? 'rgba(0,0,0,0.25)'}`
      : 'none';
    const textShadow = el.shadow?.textShadowEnabled
      ? `${el.shadow.x ?? 0}px ${el.shadow.y ?? 2}px ${el.shadow.blur ?? 4}px ${el.shadow.color ?? 'rgba(0,0,0,0.35)'}`
      : 'none';
    const filterStyle = el.filter
      ? `brightness(${el.filter.brightness ?? 100}%) contrast(${el.filter.contrast ?? 100}%) saturate(${el.filter.saturate ?? 100}%) sepia(${el.filter.sepia ?? 0}%)`
      : undefined;

    let inner: React.ReactNode = null;
    if (el.type === 'text') {
      if (el.isCurved) {
        inner = renderCurvedTextSvg(el, idPrefix, continuousClass, boxShadow, flipStyle);
      } else {
        const { spanClass: foilClass, outerStyle: textFxStyle } = resolveTextEffectStyling(el, textShadow);
        inner = (
          <div
            className={`w-full h-full flex flex-col justify-center ${getTextFlexAlignClass(el.textAlign)} overflow-visible select-none ${continuousClass}`}
            style={{
              fontFamily: resolveFontFamily(el.fontFamily),
              fontSize: `${el.fontSize || 16}px`,
              fontWeight: el.fontWeight || 'normal',
              fontStyle: el.fontStyle || 'normal',
              textAlign: el.textAlign || 'center',
              letterSpacing: el.letterSpacing ? `${el.letterSpacing}px` : 'normal',
              lineHeight: el.lineHeight || 1.35,
              padding: el.padding !== undefined ? `${el.padding}px` : '4px 6px',
              boxShadow: boxShadow !== 'none' ? boxShadow : undefined,
              transform: flipStyle || undefined,
              ...textFxStyle,
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
            }}
          >
            {foilClass ? <span className={foilClass}>{el.text}</span> : el.text}
          </div>
        );
      }
    } else if (el.type === 'image' || el.type === 'graphic') {
      inner = (
        <div
          className={`relative w-full h-full ${continuousClass}`}
          style={{
            transform: flipStyle || undefined,
            boxShadow: boxShadow !== 'none' ? boxShadow : undefined,
            borderRadius: el.borderRadius ? `${el.borderRadius}px` : '0px',
            overflow: 'hidden',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={
              resolveStudioAssetUrl(el.src) ||
              (el.type === 'graphic'
                ? '/assets/m-invite/stock/6964ecd375dc09b0bdcfa023.svg'
                : '/assets/wedding/samples/sample_01.jpg')
            }
            alt={el.alt || 'Xem trước thiết kế'}
            referrerPolicy="no-referrer"
            onError={(e) => {
              const target = e.currentTarget as HTMLImageElement;
              if (target.dataset.hasFallback === 'true') return;
              target.dataset.hasFallback = 'true';
              target.src = '/assets/wedding/samples/sample_01.jpg';
            }}
            style={getImageFrameImgStyle(el)}
            draggable={false}
          />
          {el.overlayOpacity && el.overlayOpacity > 0 ? (
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                backgroundColor: el.overlayColor || '#000000',
                opacity: Math.min(0.85, el.overlayOpacity / 100),
              }}
            />
          ) : null}
        </div>
      );
    } else if (el.type === 'shape') {
      inner = renderStudioShapeElement(el, continuousClass, boxShadow, flipStyle, idPrefix);
    } else if (el.type === 'widget') {
      inner = (
        <StudioWidgetRenderer
          element={el}
          isSelected={false}
          canvasBackground={background}
          weddingProfile={weddingProfile}
        />
      );
    }

    return (
      <div
        key={`${idPrefix}-${el.id}-${replaySeed}`}
        className={`absolute pointer-events-none ${entranceClass}`}
        style={{
          left: `${el.x}px`,
          top: `${(el.y || 0) - startY}px`,
          width: `${el.width}px`,
          height: `${el.height}px`,
          transform: `rotate(${el.rotation || 0}deg)`,
          zIndex: el.zIndex,
          opacity: el.opacity ?? 1,
          filter: filterStyle,
          ...(entranceClass
            ? {
                animationDuration: `${el.animation?.duration ?? 0.9}s`,
                animationDelay: `${el.animation?.delay ?? 0}s`,
                animationFillMode: 'both' as const,
              }
            : {}),
        }}
      >
        {inner}
      </div>
    );
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full overflow-hidden select-none pointer-events-none"
      style={{ height: `${previewHeight}px`, backgroundColor: background }}
    >
      <div
        className="relative origin-top-left"
        style={{
          width: `${canvasWidth}px`,
          height: '850px',
          transform: `scale(${scale})`,
          backgroundColor: background,
        }}
      >
        {elements.map(renderStaticElement)}
      </div>
    </div>
  );
}

export default function StudioScreenStyleModal() {
  const {
    activeScreenPickerIndex,
    setActiveScreenPickerIndex,
    replaceScreenElements,
    setCanvasBackground,
    weddingProfile,
    elements,
    canvas,
  } = useStudioStore();
  const { isAdmin } = useAuth();

  const [aiPrompt, setAiPrompt] = useState('');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiVariants, setAiVariants] = useState<AiScreenDesignVariant[]>([]);
  const isAdminMode = typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');
  const [pinnedAiBlocks, setPinnedAiBlocks] = useState<Array<{ screenIndex: number; variant: AiScreenDesignVariant }>>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem('lovestory_pinned_screen_blocks');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const handlePinAiVariant = (variant: AiScreenDesignVariant) => {
    setPinnedAiBlocks((prev) => {
      if (prev.some((p) => p.screenIndex === screenIdx && p.variant.id === variant.id)) return prev;
      const next = [...prev, { screenIndex: screenIdx, variant }];
      try {
        localStorage.setItem('lovestory_pinned_screen_blocks', JSON.stringify(next));
      } catch {}
      return next;
    });
  };
  const [aiMessage, setAiMessage] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [syncCanvasBg, setSyncCanvasBg] = useState(false);
  const [previewTarget, setPreviewTarget] = useState<PreviewTargetState | null>(null);
  const [previewUseAiBg, setPreviewUseAiBg] = useState(true);
  const [previewCompareCurrent, setPreviewCompareCurrent] = useState(false);
  const [previewReplaySeed, setPreviewReplaySeed] = useState(0);

  useEffect(() => {
    setAiVariants([]);
    setAiMessage(null);
    setAiError(null);
    setPreviewTarget(null);
    setPreviewCompareCurrent(false);
  }, [activeScreenPickerIndex]);

  const screenIdx = activeScreenPickerIndex ?? 0;
  const screenTitle = FOLD_LABELS[screenIdx] || `Màn ${screenIdx + 1}`;
  const startY = screenIdx * 850;
  const endY = startY + 850;

  const currentFoldElements = useMemo(
    () => elements.filter((el) => el.y >= startY && el.y < endY),
    [elements, startY, endY]
  );

  // Filter available static blocks for this screen
  const availableBlocks = SCREEN_BLOCKS_CATALOG.filter(
    (b) => b.screenIndex === screenIdx
  );

  // Extract couple info for personalized preview
  const resolved = resolveCoupleNames(weddingProfile);
  const groom = resolved.groomShort || 'Minh Thành';
  const bride = resolved.brideShort || 'Bảo Ngọc';
  const mainCeremony = resolved.mainCeremony;
  const date = mainCeremony?.date || '28 . 11 . 2026';
  const venue = mainCeremony?.venue || 'Trung Tâm Tiệc Cưới Trống Đồng Palace';
  const paletteColor = '#8C7355';

  // Generate actual elements for curated blocks so users see a live miniature layout preview
  const curatedBlockPreviews = useMemo(
    () =>
      availableBlocks.map((block) => {
        try {
          return {
            block,
            elements: block.generateElements(startY, groom, bride, date, venue, paletteColor) || [],
          };
        } catch (err) {
          console.error('Failed to generate block preview:', block.id, err);
          return { block, elements: [] };
        }
      }),
    [availableBlocks, startY, groom, bride, date, venue, paletteColor]
  );

  if (activeScreenPickerIndex === null) return null;

  const openAiVariantPreview = (variant: AiScreenDesignVariant) => {
    setPreviewUseAiBg(true);
    setPreviewCompareCurrent(false);
    setPreviewReplaySeed((n) => n + 1);
    setPreviewTarget({
      title: variant.name,
      subtitle: variant.desc,
      badge: variant.styleName,
      elements: variant.elements,
      aiBgColor: variant.palette?.bg,
      variant,
    });
  };

  const openBlockPreview = (block: ScreenBlockItem, generatedEls: CanvasElement[]) => {
    setPreviewUseAiBg(false);
    setPreviewCompareCurrent(false);
    setPreviewReplaySeed((n) => n + 1);
    setPreviewTarget({
      title: block.name,
      subtitle: block.description,
      badge: block.styleName,
      elements: generatedEls,
      block,
    });
  };

  const handleApplyBlock = (block: ScreenBlockItem) => {
    const newElements = block.generateElements(
      startY,
      groom,
      bride,
      date,
      venue,
      paletteColor
    );

    replaceScreenElements(screenIdx, newElements);
    setActiveScreenPickerIndex(null);
  };

  const handleApplyAiVariant = (variant: AiScreenDesignVariant) => {
    replaceScreenElements(screenIdx, variant.elements);
    if (syncCanvasBg && variant.palette?.bg) {
      setCanvasBackground(variant.palette.bg);
    }
    setActiveScreenPickerIndex(null);
  };

  const handleRunScreenAi = async (promptOverride?: string) => {
    if (!isAdmin || isGeneratingAi) return;
    const effectivePrompt = (promptOverride ?? aiPrompt).trim() ||
      'Tạo 3 phương án thiết kế 2026 sang trọng, giữ ảnh và tên cặp đôi hiện có';
    if (promptOverride !== undefined) setAiPrompt(promptOverride);

    setIsGeneratingAi(true);
    setAiError(null);
    setAiMessage(null);
    try {
      const screenSlice = elements.filter((el) => el.y >= startY && el.y < endY);
      const res = await fetch('/api/ai/studio-design', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'design_screen_block',
          prompt: effectivePrompt,
          screenIndex: screenIdx,
          startY,
          screenLabel: screenTitle,
          canvasWidth: canvas?.width || 500,
          canvasBackground: canvas?.background || '#FAF7F2',
          groomName: groom,
          brideName: bride,
          weddingDate: date,
          venue,
          currentElements: screenSlice,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || data.message || 'AI chưa phản hồi hợp lệ');
      }
      setAiVariants(Array.isArray(data.screenVariants) ? data.screenVariants : []);
      setAiMessage(data.message || `Đã tạo ${data.screenVariants?.length || 0} kiểu AI cho Màn ${screenIdx + 1}`);
    } catch (err: any) {
      setAiError(err?.message || 'Không thể kết nối AI Studio');
    } finally {
      setIsGeneratingAi(false);
    }
  };

  return (
    <ScreenStyleErrorBoundary onClose={() => setActiveScreenPickerIndex(null)}>
    <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-5 animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl max-h-[92vh] bg-white dark:bg-stone-900 rounded-3xl shadow-2xl border border-stone-200 dark:border-stone-800 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-stone-100 dark:border-stone-800 flex items-center justify-between bg-stone-50/90 dark:bg-stone-900">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-600 flex items-center justify-center shadow-md shadow-rose-600/20 shrink-0">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-serif font-bold text-stone-900 dark:text-white">
                  Đổi Kiểu Thiết Kế Màn {screenIdx + 1}
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200">
                  Lego Block
                </span>
              </div>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                {screenTitle} • Thay đổi kiểu dáng chuẩn tỷ lệ vàng mà không làm ảnh hưởng các màn khác
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveScreenPickerIndex(null)}
            className="p-2 rounded-xl text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content list */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          <div className="p-3 rounded-2xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200/80 dark:border-stone-700 text-xs text-stone-700 dark:text-stone-300 flex items-center gap-2.5">
            <Info className="w-4 h-4 text-rose-600 shrink-0" />
            <span>
              Hệ thống sẽ thay thế phần bố cục trong <strong>Màn {screenIdx + 1} ({startY}px - {endY}px)</strong>, tự động bảo toàn tên cô dâu ({bride}), chú rể ({groom}), ảnh hiện tại và địa điểm cưới của bạn!
            </span>
          </div>

          {/* ADMIN-ONLY AI SECTION GENERATOR FOR THIS SCREEN */}
          {isAdmin && (
            <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/70 border border-rose-200/80 dark:border-rose-900/50 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 dark:text-rose-300 uppercase tracking-wider">
                  <Wand2 className="w-4 h-4" />
                  <span>AI Kiến Tạo Riêng Màn {screenIdx + 1} (Admin)</span>
                </span>
                <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-stone-600 dark:text-stone-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={syncCanvasBg}
                    onChange={(e) => setSyncCanvasBg(e.target.checked)}
                    className="rounded border-stone-300 text-rose-600"
                  />
                  <span>Đồng bộ màu nền thiệp</span>
                </label>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {SCREEN_AI_TREND_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    disabled={isGeneratingAi}
                    onClick={() => handleRunScreenAi(`Thiết kế Màn ${screenIdx + 1} phong cách ${chip}`)}
                    className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:border-rose-400 hover:text-rose-700 cursor-pointer disabled:opacity-50"
                  >
                    {chip}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleRunScreenAi();
                  }}
                  placeholder={`Mô tả kiểu muốn AI dựng cho Màn ${screenIdx + 1} (VD: Bìa ảnh vòm hoa tối giản...)`}
                  className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-xs text-stone-900 dark:text-white outline-none focus:border-rose-500"
                />
                <button
                  type="button"
                  disabled={isGeneratingAi}
                  onClick={() => handleRunScreenAi()}
                  className="px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 dark:bg-rose-600 dark:hover:bg-rose-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
                >
                  {isGeneratingAi ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Đang sáng tạo...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Tạo 3 kiểu AI</span>
                    </>
                  )}
                </button>
              </div>

              {aiError && (
                <p className="text-[11px] font-medium text-red-600 dark:text-red-400">{aiError}</p>
              )}

              {aiMessage && aiVariants.length > 0 && (
                <div className="space-y-2.5 pt-1">
                  <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                    {aiMessage}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {aiVariants.map((variant) => {
                      const variantBg = syncCanvasBg
                        ? variant.palette?.bg || canvas?.background || '#FAF7F2'
                        : canvas?.background || variant.palette?.bg || '#FAF7F2';

                      return (
                        <div
                          key={variant.id}
                          className="rounded-2xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 overflow-hidden flex flex-col justify-between shadow-2xs hover:border-rose-400 transition-colors group"
                        >
                          {/* Live Mini Visual Canvas Preview */}
                          <div
                            onClick={() => openAiVariantPreview(variant)}
                            className="relative border-b border-stone-200/80 dark:border-stone-800 cursor-pointer overflow-hidden"
                            title="Bấm để xem trước cỡ lớn"
                          >
                            <ScreenFoldPreviewCanvas
                              elements={variant.elements}
                              startY={startY}
                              background={variantBg}
                              canvasWidth={canvas?.width || 500}
                              weddingProfile={weddingProfile}
                              idPrefix={`mini-ai-${variant.id}`}
                            />
                            <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-95 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity flex items-center justify-between">
                              <span className="text-[10px] font-semibold text-white">
                                Bấm xem phóng to
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-white/95 text-stone-900 text-[10px] font-bold flex items-center gap-1 shadow-xs">
                                <Eye className="w-3 h-3 text-rose-600" />
                                Xem trước
                              </span>
                            </div>
                          </div>

                          <div className="p-3 space-y-2.5 flex-1 flex flex-col justify-between">
                            <div className="space-y-1">
                              <div className="flex items-center justify-between gap-1.5">
                                <span className="px-2 py-0.5 rounded-full text-[9.5px] font-bold uppercase bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-200 truncate">
                                  {variant.styleName}
                                </span>
                                <div className="flex items-center gap-1 shrink-0">
                                  {isAdminMode && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handlePinAiVariant(variant);
                                      }}
                                      className="px-2 py-0.5 rounded-full text-[9.5px] font-bold bg-amber-100 hover:bg-amber-200 text-amber-800 border border-amber-300 transition-colors cursor-pointer"
                                      title="Ghim mẫu AI này vào danh sách mẫu tĩnh"
                                    >
                                      {pinnedAiBlocks.some((p) => p.screenIndex === screenIdx && p.variant.id === variant.id)
                                        ? 'Đã ghim'
                                        : 'Ghim mẫu'}
                                    </button>
                                  )}
                                  <span
                                    className="w-3 h-3 rounded-full border border-stone-300"
                                    style={{ backgroundColor: variant.palette.bg }}
                                    title="Màu nền"
                                  />
                                  <span
                                    className="w-3 h-3 rounded-full border border-stone-300"
                                    style={{ backgroundColor: variant.palette.accent }}
                                    title="Màu nhấn"
                                  />
                                </div>
                              </div>
                              <h4 className="font-bold text-xs text-stone-900 dark:text-white leading-snug">
                                {variant.name}
                              </h4>
                              <p className="text-[10.5px] text-stone-500 dark:text-stone-400 line-clamp-2 leading-relaxed">
                                {variant.desc}
                              </p>
                              <span className="text-[9.5px] font-mono text-stone-400 block">
                                {variant.elements.length} thành phần • Màn {screenIdx + 1}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openAiVariantPreview(variant)}
                                className="px-2.5 py-1.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 hover:bg-stone-100 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200 font-semibold text-[11px] flex items-center justify-center gap-1 cursor-pointer transition-colors shrink-0"
                                title="Xem trước kích thước lớn & so sánh với màn hiện tại"
                              >
                                <Eye className="w-3.5 h-3.5 text-rose-500" />
                                <span>Xem</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleApplyAiVariant(variant)}
                                className="flex-1 py-1.5 px-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-[11px] flex items-center justify-center gap-1 cursor-pointer transition-colors"
                              >
                                <Check className="w-3 h-3" />
                                <span>Áp dụng kiểu AI</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Static Curated Lego Blocks */}
          {curatedBlockPreviews.length === 0 ? (
            <div className="text-center py-8 text-stone-400 text-xs">
              {isAdmin
                ? 'Chưa có mẫu tĩnh cho màn này — hãy dùng AI Kiến Tạo ở trên để dựng ngay 3 bố cục mới!'
                : 'Đang cập nhật thêm các kiểu mẫu cho màn hình này...'}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {curatedBlockPreviews.map(({ block, elements: blockElements }) => (
                <div
                  key={block.id}
                  className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-800/80 overflow-hidden shadow-xs hover:shadow-md hover:border-rose-400 transition-all flex flex-col justify-between group"
                >
                  <div
                    onClick={() => openBlockPreview(block, blockElements)}
                    className="relative border-b border-stone-200/70 dark:border-stone-700 cursor-pointer overflow-hidden"
                    title="Bấm để xem trước bố cục phóng to"
                  >
                    <ScreenFoldPreviewCanvas
                      elements={blockElements}
                      startY={startY}
                      background={canvas?.background || '#FAF7F2'}
                      canvasWidth={canvas?.width || 500}
                      weddingProfile={weddingProfile}
                      idPrefix={`mini-blk-${block.id}`}
                    />
                    <div className="absolute top-2.5 left-2.5 z-10">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-stone-900/80 text-white backdrop-blur-xs">
                        {block.styleName}
                      </span>
                    </div>
                    <div className="absolute bottom-2 right-2 z-10 opacity-95 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                      <span className="px-2.5 py-1 rounded-full bg-white/95 text-stone-900 text-[10px] font-bold flex items-center gap-1 shadow-md">
                        <Eye className="w-3 h-3 text-rose-600" />
                        Xem trước
                      </span>
                    </div>
                  </div>

                  <div className="p-3.5 space-y-3 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="font-bold text-xs text-stone-900 dark:text-white line-clamp-1">
                        {block.name}
                      </h4>
                      <p className="text-[11px] text-stone-500 dark:text-stone-400 line-clamp-2 mt-1">
                        {block.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openBlockPreview(block, blockElements)}
                        className="px-2.5 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 hover:bg-stone-100 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200 font-semibold text-xs flex items-center justify-center gap-1 cursor-pointer shrink-0"
                        title="Xem trước kích thước lớn"
                      >
                        <Eye className="w-3.5 h-3.5 text-rose-500" />
                        <span>Xem</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApplyBlock(block)}
                        className="flex-1 py-2 px-3 rounded-xl bg-stone-900 hover:bg-stone-800 dark:bg-rose-600 dark:hover:bg-rose-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-transform active:scale-95 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Áp dụng</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ENLARGED LIVE PREVIEW OVERLAY BEFORE APPLYING */}
      {previewTarget && (
        <div
          className="fixed inset-0 z-[60] bg-stone-950/80 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-5 animate-in fade-in duration-150"
          onClick={() => setPreviewTarget(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[92vh] bg-white dark:bg-stone-900 rounded-3xl shadow-2xl border border-stone-200 dark:border-stone-800 flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Preview Top Bar */}
            <div className="px-4 py-3 border-b border-stone-200 dark:border-stone-800 flex flex-wrap items-center justify-between gap-2 bg-stone-50 dark:bg-stone-950/60">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200 shrink-0">
                    {previewTarget.badge}
                  </span>
                  <h4 className="font-bold text-sm text-stone-900 dark:text-white truncate">
                    Xem trước: {previewTarget.title}
                  </h4>
                </div>
                {previewTarget.subtitle && (
                  <p className="text-[11px] text-stone-500 dark:text-stone-400 truncate mt-0.5">
                    {previewTarget.subtitle}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setPreviewCompareCurrent((v) => !v)}
                  className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                    previewCompareCurrent
                      ? 'bg-stone-900 text-white border-stone-900 dark:bg-stone-100 dark:text-stone-900'
                      : 'bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-200 border-stone-200 dark:border-stone-700'
                  }`}
                >
                  <Columns2 className="w-3.5 h-3.5" />
                  <span>So sánh màn cũ</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTarget(null)}
                  className="p-1.5 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-200/70 dark:hover:bg-stone-800 cursor-pointer"
                  title="Đóng xem trước"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Preview Viewport */}
            <div className="flex-1 overflow-y-auto p-4 bg-stone-100 dark:bg-stone-950 flex flex-col items-center gap-4">
              {previewTarget.aiBgColor && (
                <div className="flex items-center gap-2 bg-white dark:bg-stone-900 px-3 py-1.5 rounded-full border border-stone-200 dark:border-stone-800 text-xs shadow-2xs">
                  <span className="text-stone-500">Nền xem trước:</span>
                  <button
                    type="button"
                    onClick={() => setPreviewUseAiBg(true)}
                    className={`px-2.5 py-0.5 rounded-full font-semibold cursor-pointer ${
                      previewUseAiBg
                        ? 'bg-rose-600 text-white'
                        : 'text-stone-600 dark:text-stone-300 hover:bg-stone-100'
                    }`}
                  >
                    Nền AI đề xuất
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewUseAiBg(false)}
                    className={`px-2.5 py-0.5 rounded-full font-semibold cursor-pointer ${
                      !previewUseAiBg
                        ? 'bg-rose-600 text-white'
                        : 'text-stone-600 dark:text-stone-300 hover:bg-stone-100'
                    }`}
                  >
                    Nền thiệp hiện tại
                  </button>
                </div>
              )}

              <div
                className={`w-full grid gap-4 justify-items-center ${
                  previewCompareCurrent ? 'grid-cols-1 sm:grid-cols-2 max-w-2xl' : 'grid-cols-1 max-w-[330px]'
                }`}
              >
                {previewCompareCurrent && (
                  <div className="w-full max-w-[320px] space-y-1.5">
                    <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block text-center">
                      Bố cục Màn {screenIdx + 1} hiện tại
                    </span>
                    <div className="rounded-2xl overflow-hidden border border-stone-300 dark:border-stone-700 shadow-md">
                      <ScreenFoldPreviewCanvas
                        elements={currentFoldElements}
                        startY={startY}
                        background={canvas?.background || '#FAF7F2'}
                        canvasWidth={canvas?.width || 500}
                        weddingProfile={weddingProfile}
                        idPrefix="full-cur"
                      />
                    </div>
                  </div>
                )}

                <div className="w-full max-w-[330px] space-y-1.5">
                  {previewCompareCurrent && (
                    <span className="text-[11px] font-bold text-rose-600 uppercase tracking-wider block text-center">
                      Kiểu mới sẽ áp dụng
                    </span>
                  )}
                  <div className="rounded-2xl overflow-hidden border-2 border-rose-500 shadow-xl">
                    <ScreenFoldPreviewCanvas
                      elements={previewTarget.elements}
                      startY={startY}
                      background={
                        previewTarget.aiBgColor && previewUseAiBg
                          ? previewTarget.aiBgColor
                          : canvas?.background || '#FAF7F2'
                      }
                      canvasWidth={canvas?.width || 500}
                      weddingProfile={weddingProfile}
                      idPrefix="full-new"
                      animate={true}
                      replaySeed={previewReplaySeed}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Action Bar */}
            <div className="px-4 py-3 border-t border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setPreviewReplaySeed((n) => n + 1)}
                className="px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 text-xs font-semibold text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
              >
                Phát lại hiệu ứng
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewTarget(null)}
                  className="px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 text-xs font-semibold text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
                >
                  Quay lại chọn kiểu khác
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (previewTarget.variant) {
                      if (previewUseAiBg && previewTarget.variant.palette?.bg) {
                        setCanvasBackground(previewTarget.variant.palette.bg);
                      }
                      replaceScreenElements(screenIdx, previewTarget.variant.elements);
                      setActiveScreenPickerIndex(null);
                    } else if (previewTarget.block) {
                      handleApplyBlock(previewTarget.block);
                    }
                    setPreviewTarget(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Áp dụng vào Màn {screenIdx + 1}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
    </ScreenStyleErrorBoundary>
  );
}
