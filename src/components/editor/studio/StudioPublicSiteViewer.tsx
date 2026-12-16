'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Volume2,
  VolumeX,
  Share2,
  Sparkles,
  Check,
  Phone,
  ArrowUp,
  RefreshCw,
  LayoutGrid,
  X,
  Palette,
  Home,
} from 'lucide-react';
import { CanvasConfig, CanvasElement, WeddingProfileData } from './studioTypes';
import StudioFallingOverlay from './StudioFallingOverlay';
import StudioWidgetRenderer from './StudioWidgetRenderer';
import EnvelopeOpeningEffect from '@/components/common/EnvelopeOpeningEffect';
import CurtainOpeningEffect from '@/components/common/CurtainOpeningEffect';
import ExtraOpeningEffects from '@/components/common/ExtraOpeningEffects';
import FreeBrandingBadge from '@/components/common/FreeBrandingBadge';
import { resolveFontFamily, STUDIO_FONTS, loadCustomFontFile } from '@/lib/studioFonts';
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

interface DemoSwitcherProps {
  currentSlug: string;
  currentName?: string;
  templates: Array<{ slug: string; name: string; tier?: string }>;
}

interface Props {
  canvas: CanvasConfig;
  elements: CanvasElement[];
  weddingProfile?: WeddingProfileData;
  guestName?: string;
  guestRole?: string;
  showEnvelope?: boolean;
  siteTitle?: string;
  slug?: string;
  showBrandingBadge?: boolean;
  demoSwitcher?: DemoSwitcherProps;
}

export default function StudioPublicSiteViewer({
  canvas,
  elements = [],
  weddingProfile,
  guestName,
  guestRole,
  showEnvelope = false,
  siteTitle,
  slug,
  showBrandingBadge = true,
  demoSwitcher,
}: Props) {
  const router = useRouter();
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [scaleFactor, setScaleFactor] = useState(1);
  const [envelopeDismissed, setEnvelopeDismissed] = useState(!showEnvelope && !canvas.envelopeCover?.enabled);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const navigateToDemoTemplate = (targetSlug: string) => {
    const params = new URLSearchParams();
    if (typeof window !== 'undefined') {
      const cur = new URLSearchParams(window.location.search);
      for (const k of ['to', 'guest', 'khach', 'role']) {
        const v = cur.get(k);
        if (v) params.set(k, v);
      }
    }
    params.set('template', targetSlug);
    setSwitcherOpen(false);
    router.push(`/chu-re-va-co-dau?${params.toString()}`);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNextTemplate = () => {
    if (!demoSwitcher || demoSwitcher.templates.length < 2) return;
    const idx = demoSwitcher.templates.findIndex(
      (t) => t.slug.toLowerCase() === demoSwitcher.currentSlug.toLowerCase()
    );
    const nextIdx = idx >= 0 ? (idx + 1) % demoSwitcher.templates.length : 0;
    navigateToDemoTemplate(demoSwitcher.templates[nextIdx].slug);
  };

  // Groom & Bride display names for envelope / SEO
  const groomName = weddingProfile?.groom?.shortName || weddingProfile?.groom?.fullName || 'Chú rể';
  const brideName = weddingProfile?.bride?.shortName || weddingProfile?.bride?.fullName || 'Cô dâu';

  // Responsive scale factor for mobile screens (< 500px)
  useEffect(() => {
    const handleResize = () => {
      if (typeof window !== 'undefined') {
        const w = window.innerWidth;
        if (w < 500) {
          setScaleFactor(w / 500);
        } else {
          setScaleFactor(1);
        }
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Load only custom font files actually referenced by elements on this wedding site
  useEffect(() => {
    const usedFonts = new Set<string>();
    for (const el of elements) {
      if (el.fontFamily) usedFonts.add(el.fontFamily.toLowerCase());
      const wf = el.widgetConfig?.fontFamily;
      if (typeof wf === 'string' && wf) usedFonts.add(wf.toLowerCase());
      const wt = el.widgetConfig?.typoFont;
      if (typeof wt === 'string' && wt) usedFonts.add(wt.toLowerCase());
    }
    if (usedFonts.size === 0) return;

    for (const font of STUDIO_FONTS) {
      if (!font.fileUrl) continue;
      const nameLower = font.name.toLowerCase();
      const familyLower = font.family.toLowerCase();
      let needed = false;
      for (const used of usedFonts) {
        if (
          used === nameLower ||
          used === familyLower ||
          familyLower.includes(used) ||
          used.includes(nameLower)
        ) {
          needed = true;
          break;
        }
      }
      if (needed) {
        void loadCustomFontFile(font.name, font.fileUrl).catch(() => {});
      }
    }
  }, [elements]);

  // Audio Playback
  useEffect(() => {
    if (canvas?.audioUrl) {
      const audio = new Audio(canvas.audioUrl);
      audio.loop = true;
      audioRef.current = audio;

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => setIsPlayingMusic(true))
          .catch(() => {
            // Browser autoplay policy blocked unmuted sound, wait for user click
            setIsPlayingMusic(false);
            const resumeOnInteraction = () => {
              if (audioRef.current) {
                audioRef.current.play().then(() => setIsPlayingMusic(true)).catch(() => {});
              }
              window.removeEventListener('click', resumeOnInteraction);
              window.removeEventListener('touchstart', resumeOnInteraction);
            };
            window.addEventListener('click', resumeOnInteraction, { once: true });
            window.addEventListener('touchstart', resumeOnInteraction, { once: true });
          });
      }

      return () => {
        audio.pause();
        audio.currentTime = 0;
        audioRef.current = null;
      };
    }
  }, [canvas?.audioUrl]);

  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (isPlayingMusic) {
      audioRef.current.pause();
      setIsPlayingMusic(false);
    } else {
      audioRef.current.play().then(() => setIsPlayingMusic(true)).catch(() => {});
    }
  };

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      const url = window.location.href;
      if (navigator.share) {
        navigator.share({
          title: siteTitle || `${groomName} & ${brideName} - Thiệp Cưới`,
          text: `Trân trọng kính mời quý khách tham dự lễ cưới của ${groomName} & ${brideName}!`,
          url,
        }).catch(() => {});
      } else {
        navigator.clipboard.writeText(url);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2500);
      }
    }
  };

  const renderElement = (el: CanvasElement) => {
    const animClass = resolveContinuousAnimClass(el.continuousAnimation?.type);
    const continuousStyle = resolveContinuousAnimStyle(el);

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

    const renderInner = () => {
      switch (el.type) {
        case 'text':
          if (el.isCurved) {
            const cText = guestName
              ? (el.text || '').replace(/\{\{?\s*(guestName|guest|tenKhach|khach)\s*\}?\}/gi, guestName)
              : el.text;
            return renderCurvedTextSvg(el, 'pub', animClass, boxShadow, flipStyle, cText);
          }

          const { spanClass: foilClass, outerStyle: textFxStyle } = resolveTextEffectStyling(el, textShadow);

          let renderedText = el.text || '';
          if (guestName) {
            renderedText = renderedText.replace(/\{\{?\s*(guestName|guest|tenKhach|khach)\s*\}?\}/gi, guestName);
          }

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

        case 'image':
        case 'graphic': {
          const resolvedSrc = resolveStudioAssetUrl(el.src);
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
                src={resolvedSrc}
                alt={el.alt || 'Ảnh thiệp cưới'}
                loading={(el.y ?? 0) > 900 ? 'lazy' : 'eager'}
                decoding="async"
                fetchPriority={(el.y ?? 0) <= 900 ? 'high' : 'auto'}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const target = e.currentTarget;
                  // Graceful fallback for any CDN edge cases
                  if (target.src.includes('/stock/')) {
                    const fn = target.src.split('/stock/').pop()?.split('?')[0];
                    if (fn) {
                      target.src = `/assets/m-invite/stock/${fn}`;
                      return;
                    }
                  }
                  target.style.display = 'none';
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
        }

        case 'shape':
          return renderStudioShapeElement(el, animClass, boxShadow, flipStyle, 'pub');

        case 'widget':
          return (
            <div className={`w-full h-full ${animClass}`} style={continuousStyle}>
              <StudioWidgetRenderer
                element={el}
                isSelected={false}
                canvasBackground={canvas.background}
                weddingProfile={weddingProfile || canvas.weddingProfile}
              />
            </div>
          );

        default:
          return null;
      }
    };

    return (
      <div
        key={el.id}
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
        <ScrollEntranceBox element={el} filterStyle={filterStyle}>
          {renderInner()}
        </ScrollEntranceBox>
      </div>
    );
  };

  const canvasBg = canvas?.background || '#ffffff';
  const totalHeight = Math.max(1200, canvas?.height || 5000);

  return (
    <div className="min-h-screen bg-stone-950 flex flex-col items-center justify-start relative overflow-x-hidden selection:bg-rose-500 selection:text-white">
      {/* 1. Envelope / Curtain / Paper opening ceremony for guests */}
      {!envelopeDismissed &&
        (canvas.envelopeCover?.effectType === 'curtain' ? (
          <CurtainOpeningEffect
            color={canvas.envelopeCover?.curtainColor || 'red'}
            guestName={guestName}
            subtitle={`${groomName} & ${brideName}`}
            onOpen={() => setEnvelopeDismissed(true)}
            onClose={demoSwitcher ? () => router.push('/') : undefined}
          />
        ) : canvas.envelopeCover?.effectType === 'paper_fold' ||
          canvas.envelopeCover?.effectType === 'doors' ||
          canvas.envelopeCover?.effectType === 'fade' ||
          canvas.envelopeCover?.effectType === 'book' ? (
          <ExtraOpeningEffects
            effectType={canvas.envelopeCover.effectType}
            guestName={guestName}
            groomName={groomName}
            brideName={brideName}
            onOpen={() => setEnvelopeDismissed(true)}
            onClose={demoSwitcher ? () => router.push('/') : undefined}
          />
        ) : (
          <EnvelopeOpeningEffect
            guestName={guestName}
            groomName={groomName}
            brideName={brideName}
            coverId={canvas.envelopeCover?.coverId || 'default'}
            autoOpen={canvas.envelopeCover?.autoOpen ?? false}
            onOpen={() => setEnvelopeDismissed(true)}
            onClose={demoSwitcher ? () => router.push('/') : undefined}
          />
        ))}

      {/* 1.0. Back to Home & Close Floating Buttons on Demo Template Preview */}
      {demoSwitcher && (
        <>
          <Link
            href="/"
            className="fixed top-4 left-4 z-50 h-10 px-3.5 rounded-full bg-stone-900/90 hover:bg-stone-800 text-white border border-stone-700/80 backdrop-blur-md shadow-xl text-xs font-semibold flex items-center gap-1.5 transition-all hover:scale-105 active:scale-95"
            title="Quay về trang chủ LoveStory"
          >
            <Home className="w-3.5 h-3.5 text-rose-500" />
            <span>Trang chủ</span>
          </Link>

          <Link
            href="/"
            aria-label="Đóng xem mẫu và về trang chủ"
            title="Đóng xem mẫu và về trang chủ"
            className="fixed top-4 right-4 z-50 w-10 h-10 rounded-full bg-stone-900/90 hover:bg-rose-600 text-white border border-stone-700/80 backdrop-blur-md shadow-xl flex items-center justify-center transition-all hover:scale-105 active:scale-95"
          >
            <X className="w-4 h-4" />
          </Link>
        </>
      )}

      {/* 1.1. Personalized Guest Welcoming Pill */}
      {guestName && (
        <div className="fixed top-3 z-40 px-4 py-1.5 rounded-full bg-white/95 dark:bg-stone-900/95 backdrop-blur-md shadow-xl border border-rose-200 dark:border-rose-900/50 text-xs font-serif text-stone-800 dark:text-stone-200 flex items-center gap-2 animate-in fade-in slide-in-from-top-4 duration-500">
          <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse shrink-0" />
          <span>
            Trân trọng kính mời: <strong className="font-bold text-rose-600 dark:text-rose-400">{guestName}</strong>
          </span>
        </div>
      )}

      {/* 2. Floating Action Controls (Sound & Share) */}
      <div className="fixed bottom-6 right-5 z-50 flex flex-col gap-2.5 items-end">
        {/* Share Button */}
        <button
          onClick={handleShare}
          className="w-11 h-11 rounded-full bg-white/90 dark:bg-stone-900/90 backdrop-blur-md shadow-xl border border-stone-200 dark:border-stone-800 flex items-center justify-center text-stone-700 dark:text-stone-300 hover:scale-110 active:scale-95 transition-all"
          title="Chia sẻ thiệp cưới"
        >
          {copiedLink ? <Check className="w-5 h-5 text-emerald-500" /> : <Share2 className="w-5 h-5" />}
        </button>

        {/* Music Button */}
        {canvas?.audioUrl && (
          <button
            onClick={toggleMusic}
            className={`w-12 h-12 rounded-full shadow-2xl border flex items-center justify-center transition-all ${
              isPlayingMusic
                ? 'bg-rose-600 text-white border-rose-500 shadow-rose-600/40 animate-pulse'
                : 'bg-white/90 dark:bg-stone-900/90 backdrop-blur-md text-stone-500 border-stone-200 dark:border-stone-800'
            }`}
            title={isPlayingMusic ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
          >
            {isPlayingMusic ? <Volume2 className="w-6 h-6" /> : <VolumeX className="w-6 h-6" />}
          </button>
        )}
      </div>

      {/* 2.1. Demo / Template Switcher Floating Control */}
      {demoSwitcher && demoSwitcher.templates.length > 1 && (
        <div className="fixed bottom-6 left-4 z-50 flex flex-col items-start gap-2 max-w-[calc(100vw-5.5rem)]">
          {switcherOpen && (
            <div className="w-72 sm:w-80 rounded-2xl bg-stone-900/95 backdrop-blur-md border border-stone-700/80 text-stone-100 shadow-2xl overflow-hidden">
              <div className="px-3.5 py-2.5 border-b border-stone-800 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[10px] uppercase tracking-wider text-rose-400 font-bold block">
                    Xem Thử Các Mẫu Thiệp ({demoSwitcher.templates.length})
                  </span>
                  {demoSwitcher.currentName && (
                    <span className="text-xs font-semibold text-white truncate block">
                      Đang xem: {demoSwitcher.currentName}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setSwitcherOpen(false)}
                  className="p-1 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800 cursor-pointer"
                  aria-label="Đóng danh sách mẫu"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="max-h-64 overflow-y-auto p-1.5 space-y-1">
                {demoSwitcher.templates.map((tpl) => {
                  const isCurrent =
                    tpl.slug.toLowerCase() === demoSwitcher.currentSlug.toLowerCase();
                  return (
                    <button
                      key={tpl.slug}
                      type="button"
                      onClick={() => navigateToDemoTemplate(tpl.slug)}
                      className={`w-full px-3 py-2 rounded-xl text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        isCurrent
                          ? 'bg-rose-600 text-white font-semibold'
                          : 'text-stone-200 hover:bg-stone-800'
                      }`}
                    >
                      <span className="truncate">{tpl.name}</span>
                      <span className="flex items-center gap-1.5 shrink-0">
                        {tpl.tier && (
                          <span
                            className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${
                              isCurrent
                                ? 'bg-white/20 text-white'
                                : tpl.tier === 'PREMIUM' || tpl.tier === 'VIP'
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-stone-800 text-stone-400'
                            }`}
                          >
                            {tpl.tier}
                          </span>
                        )}
                        {isCurrent && <Check className="w-3.5 h-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="p-2 border-t border-stone-800 grid grid-cols-2 gap-1.5 text-[11px] font-semibold">
                <Link
                  href={`/editor/studio?template=${encodeURIComponent(demoSwitcher.currentSlug)}`}
                  className="py-2 px-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-center flex items-center justify-center gap-1"
                >
                  <Palette className="w-3.5 h-3.5" />
                  <span>Dùng mẫu này</span>
                </Link>
                <Link
                  href="/templates"
                  className="py-2 px-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-center"
                >
                  Kho mẫu
                </Link>
              </div>
            </div>
          )}

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleNextTemplate}
              className="h-10 px-3.5 rounded-full bg-white/95 dark:bg-stone-900/95 backdrop-blur-md shadow-xl border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white text-xs font-bold flex items-center gap-1.5 hover:scale-105 active:scale-95 transition-all cursor-pointer"
              title="Chuyển sang mẫu thiệp khác"
            >
              <RefreshCw className="w-3.5 h-3.5 text-rose-600" />
              <span>Đổi mẫu khác</span>
            </button>

            <button
              type="button"
              onClick={() => setSwitcherOpen((prev) => !prev)}
              className={`h-10 px-3 rounded-full backdrop-blur-md shadow-xl border text-xs font-semibold flex items-center gap-1.5 hover:scale-105 active:scale-95 transition-all cursor-pointer ${
                switcherOpen
                  ? 'bg-rose-600 text-white border-rose-500'
                  : 'bg-stone-900/90 text-stone-100 border-stone-700'
              }`}
              title="Mở danh sách chọn mẫu thiệp"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Chọn mẫu ({demoSwitcher.templates.length})</span>
            </button>
          </div>
        </div>
      )}

      {/* 3. Main Scaled Canvas Presentation */}
      <div
        className="relative shadow-2xl my-0 sm:my-8 origin-top transition-transform"
        style={{
          width: '500px',
          minHeight: `${totalHeight}px`,
          background: canvasBg,
          transform: scaleFactor < 1 ? `scale(${scaleFactor})` : undefined,
          marginBottom: scaleFactor < 1 ? `-${Math.round((1 - scaleFactor) * totalHeight)}px` : undefined,
        }}
      >
        <CanvasBackgroundLayer canvas={canvas} />
        {/* Falling Effect Layer (Petals / Snow / Hearts / Leaves) */}
        {canvas.fallingEffect?.enabled && (
          <StudioFallingOverlay
            enabled={canvas.fallingEffect.enabled}
            type={canvas.fallingEffect.type || 'snow'}
            width={500}
            height={totalHeight}
          />
        )}

        {/* Canvas Elements */}
        {elements.map((el) => renderElement(el))}
      </div>

      {/* 4. Free-plan LoveStory Branding Badge */}
      {showBrandingBadge && <FreeBrandingBadge slug={slug || 'demo'} dark />}
    </div>
  );
}
