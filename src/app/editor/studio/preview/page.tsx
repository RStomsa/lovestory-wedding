'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Volume2, VolumeX, ArrowLeft, Heart, Share2, Sparkles } from 'lucide-react';
import { CanvasConfig, CanvasElement, WeddingProfileData } from '@/components/editor/studio/studioTypes';
import StudioFallingOverlay from '@/components/editor/studio/StudioFallingOverlay';
import StudioWidgetRenderer from '@/components/editor/studio/StudioWidgetRenderer';
import EnvelopeOpeningEffect from '@/components/common/EnvelopeOpeningEffect';
import CurtainOpeningEffect from '@/components/common/CurtainOpeningEffect';
import ExtraOpeningEffects from '@/components/common/ExtraOpeningEffects';
import { resolveFontFamily, STUDIO_FONTS, loadCustomFontFile } from '@/lib/studioFonts';
import { getImageFrameImgStyle } from '@/lib/studioUtils';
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

function jsonParseSafe(str: string) {
  try {
    return JSON.parse(str);
  } catch {
    return null;
  }
}

export default function StudioLivePreviewPage() {
  const router = useRouter();
  useEffect(() => {
    STUDIO_FONTS.forEach((f) => {
      if (f.fileUrl) loadCustomFontFile(f.name, f.fileUrl).catch(() => {});
    });
  }, []);
  const [canvasData, setCanvasData] = useState<{
    canvas: CanvasConfig;
    elements: CanvasElement[];
    weddingProfile?: WeddingProfileData;
  } | null>(null);
  const [envelopeDismissed, setEnvelopeDismissed] = useState(false);

  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Load state from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem('lovestory_preview_data');
        if (raw) {
          const parsed = jsonParseSafe(raw);
          if (parsed && parsed.canvas && parsed.elements) {
            setCanvasData(parsed);
          }
        }
      } catch (e) {
        console.error('Failed to load preview data', e);
      }
    }
  }, []);

  // Music initialization
  useEffect(() => {
    if (canvasData?.canvas?.audioUrl) {
      const audio = new Audio(canvasData.canvas.audioUrl);
      audio.loop = true;
      audioRef.current = audio;

      audio
        .play()
        .then(() => setIsPlayingMusic(true))
        .catch(() => setIsPlayingMusic(false));

      return () => {
        audio.pause();
        audio.currentTime = 0;
        audioRef.current = null;
      };
    }
  }, [canvasData?.canvas?.audioUrl]);

  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (isPlayingMusic) {
      audioRef.current.pause();
      setIsPlayingMusic(false);
    } else {
      audioRef.current.play().then(() => setIsPlayingMusic(true));
    }
  };

  if (!canvasData) {
    return (
      <div className="min-h-screen bg-stone-900 flex flex-col items-center justify-center p-4 text-white">
        <div className="w-12 h-12 rounded-full border-2 border-rose-500 border-t-transparent animate-spin mb-4" />
        <p className="text-sm text-stone-300">Đang tải bản xem trước thiệp cưới LoveStory...</p>
        <Link
          href="/editor/studio"
          className="mt-4 px-4 py-2 bg-stone-800 hover:bg-stone-700 text-xs rounded-xl flex items-center gap-2 text-stone-300 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Quay lại Studio
        </Link>
      </div>
    );
  }

  const { canvas, elements, weddingProfile } = canvasData;
  const activeProfile = weddingProfile || canvas.weddingProfile;
  const showEnvelope = canvas.envelopeCover?.enabled !== false && !envelopeDismissed;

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
        case 'text': {
          if (el.isCurved) {
            return renderCurvedTextSvg(el, 'live', animClass, boxShadow, flipStyle);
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
              {foilClass ? <span className={foilClass}>{el.text}</span> : el.text}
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
                src={el.src}
                alt={el.alt || 'Wedding asset'}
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
          return renderStudioShapeElement(el, animClass, boxShadow, flipStyle, 'prev');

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

  return (
    <div
      className="min-h-screen w-full overflow-x-hidden flex flex-col items-center justify-start relative"
      style={{ background: canvas.background || '#FAF7F2' }}
    >
      {showEnvelope &&
        (canvas.envelopeCover?.effectType === 'curtain' ? (
          <CurtainOpeningEffect
            color={canvas.envelopeCover?.curtainColor || 'red'}
            subtitle={`${activeProfile?.groom?.shortName || activeProfile?.groom?.fullName || 'Chú Rể'} & ${activeProfile?.bride?.shortName || activeProfile?.bride?.fullName || 'Cô Dâu'}`}
            onOpen={() => setEnvelopeDismissed(true)}
            onClose={() => router.push('/editor/studio')}
          />
        ) : canvas.envelopeCover?.effectType === 'paper_fold' ||
          canvas.envelopeCover?.effectType === 'doors' ||
          canvas.envelopeCover?.effectType === 'fade' ||
          canvas.envelopeCover?.effectType === 'book' ? (
          <ExtraOpeningEffects
            effectType={canvas.envelopeCover.effectType}
            groomName={activeProfile?.groom?.shortName || activeProfile?.groom?.fullName || 'Chú Rể'}
            brideName={activeProfile?.bride?.shortName || activeProfile?.bride?.fullName || 'Cô Dâu'}
            onOpen={() => setEnvelopeDismissed(true)}
            onClose={() => router.push('/editor/studio')}
          />
        ) : (
          <EnvelopeOpeningEffect
            coverId={canvas.envelopeCover?.coverId || 'default'}
            autoOpen={canvas.envelopeCover?.autoOpen ?? false}
            groomName={activeProfile?.groom?.shortName || activeProfile?.groom?.fullName || 'Chú Rể'}
            brideName={activeProfile?.bride?.shortName || activeProfile?.bride?.fullName || 'Cô Dâu'}
            weddingDate={activeProfile?.ceremonies?.find((c) => c.isMain)?.date || '2026-11-28'}
            onOpen={() => setEnvelopeDismissed(true)}
            onClose={() => router.push('/editor/studio')}
          />
        ))}
      {/* Top Floating Control Pill */}
      <div className="fixed top-4 z-50 flex items-center gap-2 bg-stone-900/80 backdrop-blur-md px-3.5 py-2 rounded-full border border-stone-800 shadow-2xl text-white">
        <Link
          href="/editor/studio"
          className="flex items-center gap-1.5 text-xs font-semibold text-stone-300 hover:text-white px-2 py-1 rounded-full hover:bg-stone-800 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Quay lại Chỉnh sửa</span>
        </Link>
        <div className="h-3.5 w-px bg-stone-700 mx-1" />
        <span className="text-xs text-stone-400 font-medium">Bản xem trước trực tiếp</span>
      </div>

      {/* Floating Music Button */}
      <button
        onClick={toggleMusic}
        className="fixed bottom-6 right-6 z-50 w-12 h-12 rounded-full bg-white dark:bg-stone-900 shadow-2xl border border-stone-200 dark:border-stone-800 flex items-center justify-center text-rose-500 hover:scale-110 active:scale-95 transition-all"
        title={isPlayingMusic ? 'Tắt nhạc' : 'Bật nhạc'}
      >
        {isPlayingMusic ? <Volume2 className="w-6 h-6 animate-pulse" /> : <VolumeX className="w-6 h-6 text-stone-400" />}
      </button>

      {/* Main Wedding Canvas Presentation */}
      <div
        className="relative w-full max-w-[500px] overflow-x-hidden shadow-2xl my-0 sm:my-8 min-h-screen"
        style={{
          background: canvas.background,
          minHeight: `${canvas.height}px`,
        }}
      >
        <CanvasBackgroundLayer canvas={canvas} />
        {/* Falling Effect Layer */}
        {canvas.fallingEffect?.enabled && (
          <StudioFallingOverlay
            enabled={canvas.fallingEffect.enabled}
            type={canvas.fallingEffect.type || 'snow'}
            width={500}
            height={canvas.height}
          />
        )}

        {/* Elements */}
        {elements.map((el) => renderElement(el))}
      </div>
    </div>
  );
}
