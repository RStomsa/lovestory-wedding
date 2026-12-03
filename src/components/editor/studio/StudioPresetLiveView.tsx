'use client';

import React from 'react';
import type { CanvasConfig, CanvasElement } from './studioTypes';
import StudioWidgetRenderer from './StudioWidgetRenderer';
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

export interface CachedStudioPreset {
  id: string;
  slug: string;
  name: string;
  config?: Partial<CanvasConfig>;
  elements: CanvasElement[];
}

const presetCache = new Map<string, CachedStudioPreset | null>();
const inflightRequests = new Map<string, Promise<CachedStudioPreset | null>>();

export function getCachedStudioPresetSync(slug: string): CachedStudioPreset | null | undefined {
  return presetCache.get(slug);
}

/**
 * Fetches full template preset JSON once per slug and shares cache across
 * hover card auto-scrollers and the full-card Live Preview modal.
 */
export async function fetchStudioPresetCached(slug: string): Promise<CachedStudioPreset | null> {
  const key = slug.trim();
  if (!key) return null;
  if (presetCache.has(key)) {
    return presetCache.get(key) ?? null;
  }

  const inflight = inflightRequests.get(key);
  if (inflight) return inflight;

  const promise = fetch(`/api/templates/studio?slug=${encodeURIComponent(key)}`)
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      const preset: CachedStudioPreset | null =
        data?.success && data?.preset && Array.isArray(data.preset.elements) && data.preset.elements.length > 0
          ? data.preset
          : null;
      presetCache.set(key, preset);
      return preset;
    })
    .catch(() => null)
    .finally(() => {
      inflightRequests.delete(key);
    });

  inflightRequests.set(key, promise);
  return promise;
}

interface StudioPresetLiveViewProps {
  canvas?: Partial<CanvasConfig>;
  elements: CanvasElement[];
  viewportWidth: number;
  interactive?: boolean;
  guestName?: string;
  replayKey?: number;
}

import { STUDIO_FONTS, loadCustomFontFile } from '@/lib/studioFonts';

let presetFontsPreloaded = false;

export default function StudioPresetLiveView({
  canvas = {},
  elements,
  viewportWidth,
  interactive = true,
  guestName,
  replayKey = 0,
}: StudioPresetLiveViewProps) {
  React.useEffect(() => {
    if (presetFontsPreloaded) return;
    presetFontsPreloaded = true;
    STUDIO_FONTS.forEach((f) => {
      if (f.fileUrl) loadCustomFontFile(f.name, f.fileUrl).catch(() => {});
    });
  }, []);

  const baseWidth = canvas.width || 500;
  const baseHeight = canvas.height || 5200;
  const scale = viewportWidth / baseWidth;

  const renderElement = (el: CanvasElement) => {
    const animClass = interactive ? resolveContinuousAnimClass(el.continuousAnimation?.type) : '';
    const continuousStyle = interactive ? resolveContinuousAnimStyle(el) : undefined;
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
          let renderedText = el.text || '';
          if (guestName) {
            renderedText = renderedText.replace(/\{\{?\s*(guestName|guest|tenKhach|khach)\s*\}?\}/gi, guestName);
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
              {foilClass ? <span className={foilClass}>{renderedText}</span> : renderedText}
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
        className={interactive ? 'absolute pointer-events-auto' : 'absolute pointer-events-none'}
        style={{
          left: `${el.x}px`,
          top: `${el.y}px`,
          width: `${el.width}px`,
          height: `${el.height}px`,
          transform: `rotate(${el.rotation || 0}deg)`,
          zIndex: el.zIndex,
          opacity: el.opacity,
        }}
      >
        {interactive ? (
          <ScrollEntranceBox element={el} replayKey={replayKey} filterStyle={filterStyle}>
            {renderInner()}
          </ScrollEntranceBox>
        ) : (
          <div className="w-full h-full" style={{ filter: filterStyle }}>
            {renderInner()}
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      style={{
        width: `${viewportWidth}px`,
        height: `${Math.ceil(baseHeight * scale)}px`,
        position: 'relative',
        overflow: 'hidden',
        background: canvas.background || '#FAF7F2',
      }}
    >
      <div
        style={{
          width: `${baseWidth}px`,
          height: `${baseHeight}px`,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          background: canvas.background || '#FAF7F2',
        }}
        className="relative"
      >
        <CanvasBackgroundLayer canvas={canvas} />
        {elements.map((el) => renderElement(el))}
      </div>
    </div>
  );
}
