'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Smartphone,
  Maximize2,
  Volume2,
  VolumeX,
  ExternalLink,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Layers,
  Copy,
  Check,
} from 'lucide-react';
import { useStudioStore } from './studioStore';
import { CanvasElement } from './studioTypes';
import StudioFallingOverlay from './StudioFallingOverlay';
import StudioWidgetRenderer from './StudioWidgetRenderer';
import EnvelopeOpeningEffect from '@/components/common/EnvelopeOpeningEffect';
import CurtainOpeningEffect from '@/components/common/CurtainOpeningEffect';
import ExtraOpeningEffects from '@/components/common/ExtraOpeningEffects';
import { resolveFontFamily } from '@/lib/studioFonts';
import { resolveStudioAssetUrl, getImageFrameImgStyle } from '@/lib/studioUtils';
import {
  resolveTextEffectStyling,
  renderStudioShapeElement,
  renderCurvedTextSvg,
  getTextFlexAlignClass,
  resolveContinuousAnimClass,
  resolveContinuousAnimStyle,
  ScrollEntranceBox,
  CanvasBackgroundLayer,
} from '@/lib/studioElementRenderHelpers';

interface StudioPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function StudioPreviewModal({ isOpen, onClose }: StudioPreviewModalProps) {
  const { canvas, elements, currentTemplateSlug, weddingProfile } = useStudioStore();
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [viewMode, setViewMode] = useState<'phone' | 'fullscreen'>('phone');
  const [scrollMode, setScrollMode] = useState<'snap' | 'continuous'>('snap');
  const [currentSection, setCurrentSection] = useState(0);
  const [replayKey, setReplayKey] = useState(0);
  const [previewGuestName, setPreviewGuestName] = useState('Gia Đình Bác Hùng');
  const [copiedGuestLink, setCopiedGuestLink] = useState(false);
  const [showGuestBar, setShowGuestBar] = useState(false);
  const [viewportSize, setViewportSize] = useState<{ w: number; h: number }>({
    w: typeof window !== 'undefined' ? window.innerWidth : 1024,
    h: typeof window !== 'undefined' ? window.innerHeight : 768,
  });
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncViewport = () =>
      setViewportSize({ w: window.innerWidth, h: window.innerHeight });
    syncViewport();
    window.addEventListener('resize', syncViewport);
    return () => window.removeEventListener('resize', syncViewport);
  }, []);

  // Exact 1:1 Aspect-Locked Pixel Scaling matching Studio Canvas Screen Folds (500 x 850):
  // Every Màn (850px on canvas) fits the exact phone inner screen height so Màn 2 never leaks into Màn 1.
  const canvasW = canvas.width || 500;
  const FOLD_HEIGHT_CANVAS = 850;
  const isSmallMobile = viewportSize.w < 640;

  const desktopMaxInnerH = Math.max(
    460,
    Math.min(680, viewportSize.h - (showGuestBar ? 225 : 185))
  );
  const desktopInnerWidth = Math.min(
    390,
    Math.round((desktopMaxInnerH * canvasW) / FOLD_HEIGHT_CANVAS)
  );
  const INNER_SCREEN_WIDTH = isSmallMobile
    ? Math.max(300, viewportSize.w)
    : desktopInnerWidth;
  const phoneScale = INNER_SCREEN_WIDTH / canvasW;
  const sectionFoldHeight = Math.round(FOLD_HEIGHT_CANVAS * phoneScale);
  const scaledPhoneCanvasHeight = Math.round((canvas.height || 5200) * phoneScale);

  const fullMaxH = Math.max(
    480,
    Math.min(FOLD_HEIGHT_CANVAS, viewportSize.h - (showGuestBar ? 195 : 155))
  );
  const fullScale = Math.min(
    1,
    fullMaxH / FOLD_HEIGHT_CANVAS,
    Math.max(300, viewportSize.w - 32) / canvasW
  );
  const fullScreenWidth = Math.round(canvasW * fullScale);
  const fullScreenHeight = Math.round(FOLD_HEIGHT_CANVAS * fullScale);
  const scaledFullCanvasHeight = Math.round((canvas.height || 5200) * fullScale);

  const totalSections = Math.max(1, Math.ceil((canvas.height || 5200) / FOLD_HEIGHT_CANVAS));

  // Handle scroll section tracking
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const scrollTop = e.currentTarget.scrollTop;
    const stepH = viewMode === 'phone' ? sectionFoldHeight : fullScreenHeight;
    const activeIdx = Math.min(
      totalSections - 1,
      Math.max(0, Math.round(scrollTop / Math.max(1, stepH)))
    );
    if (activeIdx !== currentSection) {
      setCurrentSection(activeIdx);
    }
  };

  const scrollToSection = (idx: number) => {
    const targetIdx = Math.max(0, Math.min(totalSections - 1, idx));
    if (scrollContainerRef.current) {
      const stepH = viewMode === 'phone' ? sectionFoldHeight : fullScreenHeight;
      scrollContainerRef.current.scrollTo({
        top: targetIdx * stepH,
        behavior: 'smooth',
      });
    }
    setCurrentSection(targetIdx);
  };

  // Lock background page scroll while preview modal is open
  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') return;
    const prevOverflow = document.body.style.overflow;
    const prevOverscroll = document.body.style.overscrollBehavior;
    document.body.style.overflow = 'hidden';
    document.body.style.overscrollBehavior = 'none';
    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.overscrollBehavior = prevOverscroll;
    };
  }, [isOpen]);

  // Sync state to localStorage for new tab preview
  useEffect(() => {
    if (isOpen && typeof window !== 'undefined') {
      try {
        localStorage.setItem(
          'lovestory_preview_data',
          JSON.stringify({ canvas, elements, weddingProfile, savedAt: Date.now() })
        );
      } catch (e) {
        console.error('Failed to sync preview to localStorage', e);
      }
    }
  }, [isOpen, canvas, elements]);

  // Audio autoplay handling
  useEffect(() => {
    if (isOpen) {
      const audio = new Audio(canvas.audioUrl || '/assets/wedding/audio/wedding-melody-01.mp3');
      audio.loop = true;
      audioRef.current = audio;

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => setIsPlayingMusic(true))
          .catch(() => {
            // Autoplay blocked by browser policy
            setIsPlayingMusic(false);
          });
      }

      return () => {
        audio.pause();
        audio.currentTime = 0;
        audioRef.current = null;
      };
    }
  }, [isOpen, canvas.audioUrl, replayKey]);

  if (!isOpen) return null;

  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (isPlayingMusic) {
      audioRef.current.pause();
      setIsPlayingMusic(false);
    } else {
      audioRef.current.play().then(() => setIsPlayingMusic(true));
    }
  };

  const handleOpenNewTab = () => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(
          'lovestory_preview_data',
          JSON.stringify({ canvas, elements, weddingProfile, savedAt: Date.now() })
        );
      } catch {}
      window.open('/editor/studio/preview', '_blank');
    }
  };

  const handleReplayAnimations = () => {
    setReplayKey((k) => k + 1);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Render element in live guest view
  const renderPreviewElement = (el: CanvasElement) => {
    const animClass = resolveContinuousAnimClass(el.continuousAnimation?.type);
    const continuousStyle = resolveContinuousAnimStyle(el);

    // Flip style
    const flipStyle = `${el.flipX ? 'scaleX(-1)' : ''} ${el.flipY ? 'scaleY(-1)' : ''}`.trim();

    // Box shadow & text shadow
    const boxShadow = el.shadow?.enabled
      ? `${el.shadow.x ?? 0}px ${el.shadow.y ?? 4}px ${el.shadow.blur ?? 12}px ${el.shadow.color ?? 'rgba(0,0,0,0.25)'}`
      : 'none';
    const textShadow = el.shadow?.textShadowEnabled
      ? `${el.shadow.x ?? 0}px ${el.shadow.y ?? 2}px ${el.shadow.blur ?? 4}px ${el.shadow.color ?? 'rgba(0,0,0,0.35)'}`
      : 'none';

    const filterStyle = el.filter
      ? `brightness(${el.filter.brightness ?? 100}%) contrast(${el.filter.contrast ?? 100}%) saturate(${el.filter.saturate ?? 100}%) sepia(${el.filter.sepia ?? 0}%)`
      : undefined;

    const renderInner = () => {
      switch (el.type) {
        case 'text': {
          let renderedText = el.text || '';
          if (previewGuestName) {
            renderedText = renderedText.replace(/\{\{?\s*(guestName|guest|tenKhach|khach)\s*\}?\}/gi, previewGuestName);
          }
          if (el.isCurved) {
            return renderCurvedTextSvg(el, 'preview', animClass, boxShadow, flipStyle, renderedText);
          }
          const { spanClass: foilClass, outerStyle: textFxStyle } = resolveTextEffectStyling(el, textShadow);
          return (
            <div
              className={`w-full h-full flex flex-col justify-center ${getTextFlexAlignClass(el.textAlign)} overflow-visible select-none ${animClass}`}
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
                ...continuousStyle,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
              }}
            >
              {foilClass ? (
                <span className={foilClass}>
                  {renderedText}
                </span>
              ) : (
                renderedText
              )}
            </div>
          );
        }

        case 'image':
        case 'graphic':
          return (
            <div
              className={`relative w-full h-full ${animClass}`}
              style={{
                transform: flipStyle || undefined,
                boxShadow: boxShadow !== 'none' ? boxShadow : undefined,
                borderRadius: el.borderRadius ? `${el.borderRadius}px` : '0px',
                overflow: 'hidden',
                ...continuousStyle,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={resolveStudioAssetUrl(el.src)}
                alt={el.alt || 'Ảnh cưới LoveStory'}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/assets/wedding/samples/sample_01.jpg';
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

        case 'shape':
          return renderStudioShapeElement(el, animClass, boxShadow, flipStyle, 'modal');

        case 'widget':
          return (
            <div className={`w-full h-full ${animClass}`} style={continuousStyle}>
              <StudioWidgetRenderer
                element={el}
                isSelected={false}
                canvasBackground={canvas.background}
                weddingProfile={canvas.weddingProfile}
              />
            </div>
          );

        default:
          return null;
      }
    };

    return (
      <div
        key={`${el.id}-${replayKey}`}
        className="absolute pointer-events-auto"
        style={{
          left: `${el.x}px`,
          top: `${el.y}px`,
          width: `${el.width}px`,
          height: `${el.height}px`,
          transform: `rotate(${el.rotation}deg)`,
          zIndex: el.zIndex,
          opacity: el.opacity,
        }}
      >
        <ScrollEntranceBox element={el} replayKey={replayKey} filterStyle={filterStyle}>
          {renderInner()}
        </ScrollEntranceBox>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col items-center justify-between p-0 sm:p-4 animate-in fade-in duration-200 overflow-hidden">
      {/* Top Header Controls Bar */}
      <div className="relative z-[70] w-full max-w-4xl bg-stone-900/95 text-white rounded-none sm:rounded-2xl px-2.5 sm:px-4 pt-9 pb-2 sm:py-2.5 flex items-center justify-between gap-1.5 sm:gap-2 border-b sm:border border-stone-800 shadow-xl backdrop-blur-md mb-0 sm:mb-2 shrink-0 overflow-x-auto no-scrollbar">
        <div className="hidden md:flex items-center gap-3 overflow-hidden">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
          <div className="truncate">
            <span className="text-xs sm:text-sm font-bold tracking-tight block truncate">
              Xem trước trải nghiệm khách mời (Live Guest View)
            </span>
            <span className="text-[10px] text-stone-400 font-medium flex items-center gap-1.5">
              <span>Đang ở: <strong className="text-rose-400">Màn {currentSection + 1} / {totalSections}</strong></span>
              <span>•</span>
              <span className="text-stone-400">Tự động canh chuẩn tỷ lệ điện thoại 1:1</span>
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-1.5 sm:gap-2 w-full md:w-auto">
          {/* Scroll Mode Toggle: Vuốt từng trang (Snap) vs Cuộn mượt */}
          <div className="flex bg-stone-800 rounded-xl p-0.5 border border-stone-700 shrink-0">
            <button
              onClick={() => setScrollMode('snap')}
              className={`px-2 sm:px-2.5 py-1 rounded-lg text-[10px] sm:text-xs font-semibold flex items-center gap-1 transition-all ${
                scrollMode === 'snap' ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-xs' : 'text-stone-400 hover:text-white'
              }`}
              title="Vuốt ngón tay là tự động trượt sang trang/mục tiếp theo mượt mà"
            >
              <Layers className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              <span className="sm:hidden">Trang</span>
              <span className="hidden sm:inline">Vuốt từng trang (Snap)</span>
            </button>
            <button
              onClick={() => setScrollMode('continuous')}
              className={`px-2 sm:px-2.5 py-1 rounded-lg text-[10px] sm:text-xs font-semibold flex items-center gap-1 transition-all ${
                scrollMode === 'continuous' ? 'bg-stone-700 text-white shadow-xs' : 'text-stone-400 hover:text-white'
              }`}
              title="Cuộn mượt mà liên tục từ trên xuống dưới"
            >
              <span>Cuộn</span>
            </button>
          </div>

          {/* Section Stepper (Next/Prev buttons) */}
          <div className="flex items-center bg-stone-800 rounded-xl p-0.5 border border-stone-700 shrink-0">
            <button
              onClick={() => scrollToSection(currentSection - 1)}
              disabled={currentSection <= 0}
              className="p-1 sm:p-1.5 hover:bg-stone-700 text-stone-300 hover:text-white rounded-lg disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
              title="Màn trước"
            >
              <ChevronUp className="w-3.5 h-3.5" />
            </button>
            <span className="px-1.5 sm:px-2 text-[10px] sm:text-[11px] font-mono text-stone-300 font-semibold">
              {currentSection + 1}/{totalSections}
            </span>
            <button
              onClick={() => scrollToSection(currentSection + 1)}
              disabled={currentSection >= totalSections - 1}
              className="p-1 sm:p-1.5 hover:bg-stone-700 text-stone-300 hover:text-white rounded-lg disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
              title="Màn tiếp theo"
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* Mobile Guest Personalization toggle */}
            <button
              type="button"
              onClick={() => setShowGuestBar((v) => !v)}
              className={`p-1.5 rounded-xl border text-xs font-semibold transition-colors ${
                showGuestBar
                  ? 'bg-rose-600 text-white border-rose-500'
                  : 'bg-stone-800 text-stone-200 border-stone-700'
              }`}
              title="Thử tên khách mời & chép link"
            >
              💌
            </button>

            {/* Replay Entrance Animations */}
            <button
              onClick={handleReplayAnimations}
              className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-medium flex items-center gap-1.5 transition-colors"
              title="Phát lại toàn bộ hiệu ứng xuất hiện"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Phát lại</span>
            </button>

            {/* Device Toggle */}
            <div className="hidden sm:flex bg-stone-800 rounded-xl p-0.5 border border-stone-700">
                <button
                  onClick={() => setViewMode('phone')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                    viewMode === 'phone' ? 'bg-rose-500 text-white shadow-xs' : 'text-stone-300 hover:text-white'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Điện thoại</span>
                </button>
                <button
                  onClick={() => setViewMode('fullscreen')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                    viewMode === 'fullscreen' ? 'bg-rose-500 text-white shadow-xs' : 'text-stone-300 hover:text-white'
                  }`}
                >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Toàn màn hình</span>
              </button>
            </div>

            {/* Open In New Tab */}
            <button
              onClick={handleOpenNewTab}
              className="hidden sm:flex p-1.5 sm:px-3 sm:py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold items-center gap-1.5 shadow-md transition-colors"
              title="Mở trong tab mới toàn màn hình"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Mở tab mới</span>
            </button>

            {/* Close button */}
            <button
              onClick={onClose}
              className="p-1.5 sm:p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white transition-colors shrink-0"
              title="Đóng xem trước"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Guest Personalization Toolbar */}
      <div
        className={`${
          showGuestBar ? 'flex' : 'hidden sm:flex'
        } w-full max-w-4xl bg-stone-900/95 text-white rounded-none sm:rounded-2xl px-2.5 sm:px-4 py-1.5 sm:py-2 items-center justify-between gap-2 border-b sm:border border-stone-800 shadow-md backdrop-blur-md mb-0 sm:mb-2 shrink-0 overflow-hidden`}
      >
        <div className="flex items-center gap-1.5 flex-1 min-w-0">
          <span className="text-[11px] sm:text-xs text-rose-400 font-bold whitespace-nowrap shrink-0">
            💌 Khách:
          </span>
          <input
            type="text"
            value={previewGuestName}
            onChange={(e) => setPreviewGuestName(e.target.value)}
            placeholder="vd: Anh Hoàng, Bác Hùng..."
            className="bg-stone-800 border border-stone-700 rounded-lg px-2.5 py-1 text-xs text-white placeholder-stone-500 outline-none focus:border-rose-500 flex-1 min-w-0"
          />
        </div>

        <button
          onClick={() => {
            const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
            const targetSlug = currentTemplateSlug || 'thiep-cuoi-165';
            const guestParam = encodeURIComponent(previewGuestName.trim() || 'Ban');
            const link = `${origin}/${targetSlug}?to=${guestParam}&envelope=1`;
            navigator.clipboard.writeText(link);
            setCopiedGuestLink(true);
            setTimeout(() => setCopiedGuestLink(false), 2500);
          }}
          className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:opacity-90 text-white text-[10px] sm:text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs shrink-0 cursor-pointer whitespace-nowrap"
          title="Sao chép đường link gửi riêng cho khách mời này kèm phong bì mở thiệp"
        >
          {copiedGuestLink ? <Check className="w-3.5 h-3.5 text-white" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copiedGuestLink ? 'Đã sao chép!' : 'Chép link mời'}</span>
        </button>
      </div>

      {/* Main Preview Container */}
      <div className="flex-1 min-h-0 w-full flex items-center justify-center overflow-hidden relative">
        {viewMode === 'phone' ? (
          /* Realistic iPhone 15 Pro Titanium Mockup Frame hugging the exact 500:850 Màn 1 screen ratio */
          <div className="relative w-full h-full sm:w-auto sm:h-auto bg-stone-900 rounded-none sm:rounded-[48px] p-0 sm:p-2.5 sm:pt-7 shadow-2xl border-0 sm:border-[5px] border-stone-700 sm:ring-1 ring-white/10 flex flex-col items-center overflow-hidden">
            {/* Dynamic Island Notch anchored inside top bezel so it never covers Màn 1 header */}
            <div className="hidden sm:flex absolute top-2 left-1/2 -translate-x-1/2 z-40 w-24 h-3.5 bg-black rounded-full items-center justify-between px-2 pointer-events-none">
              <div className="w-2 h-2 rounded-full bg-stone-800/80" />
              <div className="w-1.5 h-1.5 rounded-full bg-blue-950/60" />
            </div>

            {/* Inner Phone Screen - exact Màn 1 height on desktop so Màn 2 does not bleed in */}
            <div
              ref={scrollContainerRef}
              onScroll={handleScroll}
              className={`relative rounded-none sm:rounded-[38px] overflow-y-auto overflow-x-hidden no-scrollbar shadow-inner ${
                scrollMode === 'snap' ? 'snap-y snap-mandatory scroll-smooth' : 'scroll-smooth'
              }`}
              style={{
                width: isSmallMobile ? '100%' : `${INNER_SCREEN_WIDTH}px`,
                height: isSmallMobile ? '100%' : `${sectionFoldHeight}px`,
                backgroundColor: canvas.background,
                scrollBehavior: 'smooth',
              }}
            >
              {/* Envelope / Curtain Opening Cover Overlay inside phone */}
              {canvas.envelopeCover?.enabled !== false &&
                (canvas.envelopeCover?.effectType === 'curtain' ? (
                  <CurtainOpeningEffect
                    key={`env-${replayKey}-${previewGuestName}`}
                    color={canvas.envelopeCover?.curtainColor || 'red'}
                    guestName={previewGuestName}
                    subtitle={`${canvas.weddingProfile?.groom?.shortName || canvas.weddingProfile?.groom?.fullName || 'Chú Rể'} & ${canvas.weddingProfile?.bride?.shortName || canvas.weddingProfile?.bride?.fullName || 'Cô Dâu'}`}
                    onOpen={() => {
                      if (!isPlayingMusic && audioRef.current) {
                        audioRef.current.play().then(() => setIsPlayingMusic(true)).catch(() => {});
                      }
                    }}
                    onClose={onClose}
                  />
                ) : canvas.envelopeCover?.effectType === 'paper_fold' ||
                  canvas.envelopeCover?.effectType === 'doors' ||
                  canvas.envelopeCover?.effectType === 'fade' ||
                  canvas.envelopeCover?.effectType === 'book' ? (
                  <ExtraOpeningEffects
                    key={`env-${replayKey}-${previewGuestName}`}
                    effectType={canvas.envelopeCover.effectType}
                    guestName={previewGuestName}
                    groomName={canvas.weddingProfile?.groom?.shortName || canvas.weddingProfile?.groom?.fullName || 'Chú Rể'}
                    brideName={canvas.weddingProfile?.bride?.shortName || canvas.weddingProfile?.bride?.fullName || 'Cô Dâu'}
                    onOpen={() => {
                      if (!isPlayingMusic && audioRef.current) {
                        audioRef.current.play().then(() => setIsPlayingMusic(true)).catch(() => {});
                      }
                    }}
                    onClose={onClose}
                  />
                ) : (
                  <EnvelopeOpeningEffect
                    key={`env-${replayKey}-${previewGuestName}`}
                    coverId={canvas.envelopeCover?.coverId || 'default'}
                    autoOpen={canvas.envelopeCover?.autoOpen ?? false}
                    guestName={previewGuestName}
                    groomName={canvas.weddingProfile?.groom?.shortName || canvas.weddingProfile?.groom?.fullName || 'Chú Rể'}
                    brideName={canvas.weddingProfile?.bride?.shortName || canvas.weddingProfile?.bride?.fullName || 'Cô Dâu'}
                    weddingDate={canvas.weddingProfile?.ceremonies?.find((c) => c.isMain)?.date || '2026-11-28'}
                    onOpen={() => {
                      if (!isPlayingMusic && audioRef.current) {
                        audioRef.current.play().then(() => setIsPlayingMusic(true)).catch(() => {});
                      }
                    }}
                    onClose={onClose}
                  />
                ))}

              {/* Falling Petals/Snow Overlay inside phone */}
              {canvas.fallingEffect?.enabled && (
                <div className="pointer-events-none sticky top-0 w-full h-0 z-30 overflow-visible">
                  <StudioFallingOverlay
                    enabled={canvas.fallingEffect.enabled}
                    type={canvas.fallingEffect.type || 'snow'}
                    width={INNER_SCREEN_WIDTH}
                    height={sectionFoldHeight}
                  />
                </div>
              )}

              {/* Scaled Invitation Canvas - Exact Layout Dimension */}
              <div
                style={{
                  width: `${INNER_SCREEN_WIDTH}px`,
                  height: `${scaledPhoneCanvasHeight}px`,
                  position: 'relative',
                }}
              >
                {/* Section Snap Targets for smooth page-by-page swiping aligned 1:1 with Màn 1, Màn 2... */}
                {scrollMode === 'snap' && (
                  <div className="absolute inset-0 pointer-events-none z-10">
                    {Array.from({ length: totalSections }).map((_, idx) => {
                      const remainingH = Math.max(
                        1,
                        scaledPhoneCanvasHeight - idx * sectionFoldHeight
                      );
                      const snapH =
                        idx === totalSections - 1
                          ? Math.min(sectionFoldHeight, remainingH)
                          : sectionFoldHeight;
                      return (
                        <div
                          key={`snap-${idx}`}
                          className="snap-start snap-always w-full"
                          style={{ height: `${snapH}px` }}
                        />
                      );
                    })}
                  </div>
                )}

                <div
                  style={{
                    width: `${canvasW}px`,
                    height: `${canvas.height}px`,
                    transform: `scale(${phoneScale})`,
                    transformOrigin: 'top left',
                    background: canvas.background,
                  }}
                  className="relative"
                >
                  <CanvasBackgroundLayer canvas={canvas} />
                  {elements.map((el) => renderPreviewElement(el))}
                </div>
              </div>
            </div>

            {/* Anchored overlay controls inside visible phone container (works reliably on iOS Safari) */}
            <button
              onClick={toggleMusic}
              className="absolute bottom-5 right-4 z-40 w-10 h-10 rounded-full bg-white/90 dark:bg-stone-900/90 backdrop-blur-md shadow-xl border border-stone-200 dark:border-stone-700 flex items-center justify-center text-rose-500 hover:scale-105 active:scale-95 transition-all"
              title={isPlayingMusic ? 'Tắt nhạc' : 'Bật nhạc'}
            >
              {isPlayingMusic ? (
                <Volume2 className="w-5 h-5 animate-pulse" />
              ) : (
                <VolumeX className="w-5 h-5 text-stone-400" />
              )}
            </button>

            <div className="absolute top-1/2 -translate-y-1/2 right-2.5 z-40 flex flex-col items-center gap-1.5 p-1 bg-black/40 backdrop-blur-md rounded-full border border-white/10 shadow-lg pointer-events-auto">
              {Array.from({ length: totalSections }).map((_, idx) => (
                <button
                  key={`dot-${idx}`}
                  onClick={() => scrollToSection(idx)}
                  className={`rounded-full transition-all duration-300 ${
                    currentSection === idx
                      ? 'w-2 h-5 bg-rose-500 shadow-xs'
                      : 'w-2 h-2 bg-white/50 hover:bg-white/90'
                  }`}
                  title={`Chuyển tới Màn ${idx + 1}`}
                />
              ))}
            </div>

            {currentSection === 0 && (
              <div
                onClick={() => scrollToSection(1)}
                className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30 px-3.5 py-1.5 rounded-full bg-black/65 backdrop-blur-md text-white text-[10px] font-semibold flex items-center gap-1.5 cursor-pointer animate-float shadow-lg border border-white/20 whitespace-nowrap"
              >
                <span>Vuốt lên để xem tiếp</span>
                <ChevronDown className="w-3.5 h-3.5 text-rose-300" />
              </div>
            )}
          </div>
        ) : (
          /* Fullscreen Scrollable Canvas View locked 1:1 to 500x850 screen folds */
          <div
            className="relative mx-auto"
            style={{ width: `${fullScreenWidth}px`, height: `${fullScreenHeight}px` }}
          >
            <div
              ref={scrollContainerRef}
              onScroll={handleScroll}
              className={`w-full h-full rounded-none sm:rounded-3xl overflow-y-auto overflow-x-hidden no-scrollbar shadow-2xl relative border border-stone-800 ${
                scrollMode === 'snap' ? 'snap-y snap-mandatory scroll-smooth' : 'scroll-smooth'
              }`}
              style={{ backgroundColor: canvas.background, scrollBehavior: 'smooth' }}
            >
              {/* Falling effect overlay */}
              {canvas.fallingEffect?.enabled && (
                <div className="pointer-events-none sticky top-0 w-full h-0 z-30 overflow-visible">
                  <StudioFallingOverlay
                    enabled={canvas.fallingEffect.enabled}
                    type={canvas.fallingEffect.type || 'snow'}
                    width={fullScreenWidth}
                    height={fullScreenHeight}
                  />
                </div>
              )}

              <div
                style={{
                  width: `${fullScreenWidth}px`,
                  height: `${scaledFullCanvasHeight}px`,
                  position: 'relative',
                }}
              >
                {/* Snap Targets for Fullscreen */}
                {scrollMode === 'snap' && (
                  <div className="absolute inset-0 pointer-events-none z-10">
                    {Array.from({ length: totalSections }).map((_, idx) => {
                      const remainingH = Math.max(
                        1,
                        scaledFullCanvasHeight - idx * fullScreenHeight
                      );
                      const snapH =
                        idx === totalSections - 1
                          ? Math.min(fullScreenHeight, remainingH)
                          : fullScreenHeight;
                      return (
                        <div
                          key={`snap-full-${idx}`}
                          className="snap-start snap-always w-full"
                          style={{ height: `${snapH}px` }}
                        />
                      );
                    })}
                  </div>
                )}

                <div
                  style={{
                    width: `${canvasW}px`,
                    height: `${canvas.height}px`,
                    transform: `scale(${fullScale})`,
                    transformOrigin: 'top left',
                    background: canvas.background,
                  }}
                  className="relative"
                >
                  <CanvasBackgroundLayer canvas={canvas} />
                  {elements.map((el) => renderPreviewElement(el))}
                </div>
              </div>
            </div>

            {/* Floating Music Button anchored cleanly */}
            <button
              onClick={toggleMusic}
              className="absolute bottom-6 right-5 z-40 w-12 h-12 rounded-full bg-white/90 dark:bg-stone-900/90 backdrop-blur-md shadow-2xl border border-stone-200 dark:border-stone-700 flex items-center justify-center text-rose-500 hover:scale-105 active:scale-95 transition-all"
              title={isPlayingMusic ? 'Tắt nhạc' : 'Bật nhạc'}
            >
              {isPlayingMusic ? (
                <Volume2 className="w-6 h-6 animate-pulse" />
              ) : (
                <VolumeX className="w-6 h-6 text-stone-400" />
              )}
            </button>
          </div>
        )}
      </div>

      {/* Footer Hint (Desktop only) */}
      <div className="hidden sm:block mt-2 text-stone-400 text-[11px] text-center font-medium">
        ✨ Giao diện mô phỏng 100% cách khách mời xem thiệp cưới trên điện thoại di động với âm nhạc, hiệu ứng rơi và tương tác RSVP thật.
      </div>
    </div>
  );
}
