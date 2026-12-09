'use client';

import React, { useEffect, useRef, useState } from 'react';
import type {
  CanvasConfig,
  CanvasElement,
  ContinuousAnimation,
  EntranceAnimation,
} from '@/components/editor/studio/studioTypes';
import { resolveStudioAssetUrl } from '@/lib/studioUtils';
import { resolveFontFamily } from '@/lib/studioFonts';
import { generateScatterMotifs } from '@/lib/backgroundScatter';

export const BACKGROUND_IMAGE_MODES: Array<{
  value: 'tile' | 'cover' | 'repeat' | 'fixed' | 'scatter';
  label: string;
}> = [
  { value: 'tile', label: 'Khớp vân giấy' },
  { value: 'cover', label: 'Phủ kín cả thiệp' },
  { value: 'fixed', label: 'Cố định khi cuộn' },
  { value: 'repeat', label: 'Lặp hoa văn' },
  { value: 'scatter', label: 'Rải hoa lật xoay' },
];

/**
 * Renders the full-card background image layer (tile 100%-width repeat-y, cover, repeating tile,
 * organic rotated/flipped scatter motifs, or sticky-viewport fixed)
 * plus optional readability tint overlay across Editor, Preview Modal, New Tab, and Public Viewer.
 */
export function CanvasBackgroundLayer({ canvas }: { canvas?: Partial<CanvasConfig> }) {
  const resolvedUrl = canvas?.backgroundImage ? resolveStudioAssetUrl(canvas.backgroundImage) : '';
  const resolvedPatternUrl = canvas?.backgroundPatternImage
    ? resolveStudioAssetUrl(canvas.backgroundPatternImage)
    : '';
  const overlayOpacity = Math.max(0, Math.min(0.85, (canvas?.backgroundOverlayOpacity ?? 0) / 100));

  if (!resolvedUrl && !resolvedPatternUrl && overlayOpacity <= 0) return null;

  const mode = canvas?.backgroundImageMode || 'cover';
  const rawOpacity = canvas?.backgroundImageOpacity ?? 100;
  const imgOpacity = Math.max(
    0.05,
    Math.min(1, rawOpacity > 0 && rawOpacity <= 1 ? rawOpacity : rawOpacity / 100)
  );
  const overlayColor = canvas?.backgroundOverlayColor || '#FAF7F2';

  const scatterPlacements =
    resolvedUrl && mode === 'scatter'
      ? generateScatterMotifs({
          canvasWidth: canvas?.width || 420,
          canvasHeight: canvas?.height || 2400,
          seed: canvas?.backgroundImageSeed ?? 1,
          scale: canvas?.backgroundImageScale ?? 100,
        })
      : null;

  const patternMode = canvas?.backgroundPatternMode || 'scatter';
  const rawPatternOpacity = canvas?.backgroundPatternOpacity ?? 26;
  const patternOpacity = Math.max(
    0.05,
    Math.min(1, rawPatternOpacity > 0 && rawPatternOpacity <= 1 ? rawPatternOpacity : rawPatternOpacity / 100)
  );
  const patternScale = Math.max(50, Math.min(170, canvas?.backgroundPatternScale ?? 100));
  const patternPlacements =
    resolvedPatternUrl && patternMode === 'scatter'
      ? generateScatterMotifs({
          canvasWidth: canvas?.width || 420,
          canvasHeight: canvas?.height || 2400,
          seed: canvas?.backgroundPatternSeed ?? 1,
          scale: patternScale,
        })
      : null;

  const bgStyle: React.CSSProperties =
    mode === 'tile'
      ? {
          backgroundImage: `url("${resolvedUrl}")`,
          backgroundRepeat: 'repeat-y',
          backgroundSize: '100% auto',
          backgroundPosition: 'top center',
          opacity: imgOpacity,
        }
      : mode === 'repeat'
      ? {
          backgroundImage: `url("${resolvedUrl}")`,
          backgroundRepeat: 'repeat',
          backgroundSize: '260px auto',
          backgroundPosition: 'top center',
          opacity: imgOpacity,
        }
      : {
          backgroundImage: `url("${resolvedUrl}")`,
          backgroundRepeat: 'no-repeat',
          backgroundSize: 'cover',
          backgroundPosition: 'center center',
          opacity: imgOpacity,
        };

  return (
    <>
      {/* Layer 1: Base Background Image / Paper Texture */}
      {resolvedUrl &&
        (mode === 'scatter' && scatterPlacements ? (
          <div
            className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
            style={{ opacity: imgOpacity }}
          >
            {scatterPlacements.map((item) => (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                key={item.id}
                src={resolvedUrl}
                alt=""
                aria-hidden="true"
                draggable={false}
                loading="lazy"
                decoding="async"
                className="pointer-events-none select-none absolute max-w-none"
                style={{
                  left: `${item.x}px`,
                  top: `${item.y}px`,
                  width: `${item.size}px`,
                  height: `${item.size}px`,
                  objectFit: 'contain',
                  opacity: item.opacityFactor,
                  transform: `translate(-50%, -50%) rotate(${item.rotate}deg) scale(${item.flipX}, ${item.flipY})`,
                }}
              />
            ))}
          </div>
        ) : mode === 'fixed' ? (
          <div className="pointer-events-none sticky top-0 w-full h-0 z-0 overflow-visible">
            <div className="w-full h-[850px] min-h-screen" style={bgStyle} />
          </div>
        ) : (
          <div className="pointer-events-none absolute inset-0 z-0" style={bgStyle} />
        ))}

      {/* Layer 2: Independent Stacked Floral / Graphic Motif Pattern */}
      {resolvedPatternUrl &&
        (patternMode === 'scatter' && patternPlacements ? (
          <div
            className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
            style={{ opacity: patternOpacity }}
          >
            {patternPlacements.map((item) => (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                key={`pat-${item.id}`}
                src={resolvedPatternUrl}
                alt=""
                aria-hidden="true"
                draggable={false}
                loading="lazy"
                decoding="async"
                className="pointer-events-none select-none absolute max-w-none"
                style={{
                  left: `${item.x}px`,
                  top: `${item.y}px`,
                  width: `${item.size}px`,
                  height: `${item.size}px`,
                  objectFit: 'contain',
                  opacity: item.opacityFactor,
                  transform: `translate(-50%, -50%) rotate(${item.rotate}deg) scale(${item.flipX}, ${item.flipY})`,
                }}
              />
            ))}
          </div>
        ) : (
          <div
            className="pointer-events-none absolute inset-0 z-0"
            style={{
              backgroundImage: `url("${resolvedPatternUrl}")`,
              backgroundRepeat: 'repeat',
              backgroundSize: `${Math.round(220 * (patternScale / 100))}px auto`,
              backgroundPosition: 'top center',
              opacity: patternOpacity,
            }}
          />
        ))}

      {/* Layer 3: Readability Tint Overlay */}
      {overlayOpacity > 0 && (
        <div
          className="pointer-events-none absolute inset-0 z-0"
          style={{ backgroundColor: overlayColor, opacity: overlayOpacity }}
        />
      )}
    </>
  );
}

export const ENTRANCE_ANIMATION_OPTIONS: Array<{ value: EntranceAnimation['type']; label: string }> = [
  { value: 'none', label: 'Không có' },
  { value: 'slide-up', label: 'Trượt lên (Slide Up)' },
  { value: 'slide-down', label: 'Trượt xuống (Slide Down)' },
  { value: 'slide-left', label: 'Trượt từ phải sang (Slide Left)' },
  { value: 'slide-right', label: 'Trượt từ trái sang (Slide Right)' },
  { value: 'zoom-in', label: 'Phóng to (Zoom In)' },
  { value: 'zoom-out', label: 'Thu nhỏ dần (Zoom Out)' },
  { value: 'fade-in', label: 'Mờ dần (Fade In)' },
  { value: 'rotate-in', label: 'Xoay vào (Rotate In)' },
  { value: 'bounce-in', label: 'Nảy vào (Bounce In)' },
  { value: 'flip', label: 'Lật thẻ (Flip)' },
];

const ENTRANCE_CLASS_MAP: Record<string, string> = {
  'slide-up': 'anim-slide-up',
  'slide-down': 'anim-slide-down',
  'slide-left': 'anim-slide-left',
  'slide-right': 'anim-slide-right',
  'zoom-in': 'anim-zoom-in',
  'zoom-out': 'anim-zoom-out',
  'fade-in': 'animate-fade-in',
  'rotate-in': 'anim-rotate-in',
  'bounce-in': 'anim-bounce-in',
  bounce: 'anim-bounce-in',
  flip: 'anim-flip-in',
  'flip-in': 'anim-flip-in',
};

export const CONTINUOUS_ANIMATION_OPTIONS: Array<{ value: ContinuousAnimation['type']; label: string }> = [
  { value: 'none', label: 'Không có (Tĩnh)' },
  { value: 'floating', label: 'Bay lơ lửng (Floating)' },
  { value: 'heartbeat', label: 'Nhịp tim (Heartbeat)' },
  { value: 'pulse', label: 'Nhịp thở êm (Pulse)' },
  { value: 'wobble', label: 'Lắc lư nhẹ (Wobble)' },
  { value: 'sway', label: 'Đung đưa (Sway)' },
  { value: 'glow', label: 'Phát sáng hào quang (Glow)' },
  { value: 'spin', label: 'Xoay tròn (Spin)' },
];

const CONTINUOUS_CLASS_MAP: Record<string, string> = {
  floating: 'animate-float',
  'bounce-slow': 'animate-float',
  heartbeat: 'animate-heartbeat',
  wobble: 'animate-wobble',
  sway: 'animate-wobble',
  glow: 'animate-glow',
  pulse: 'animate-pulse-subtle',
  'rotate-slow': 'animate-spin',
  spin: 'animate-spin',
};

export function resolveEntranceAnimClass(type?: string): string {
  if (!type || type === 'none') return '';
  return ENTRANCE_CLASS_MAP[type] || '';
}

/**
 * Resolves dragged canvas height with 850px minimum clamp and soft magnetic snapping
 * to 850px screen folds or the lowest element bottom (+36px breathing room).
 */
export function resolveSnappedCanvasHeight({
  rawHeight,
  maxContentBottom,
  disableSnap = false,
  snapThreshold = 12,
}: {
  rawHeight: number;
  maxContentBottom: number;
  disableSnap?: boolean;
  snapThreshold?: number;
}): { height: number; snapLabel: string | null } {
  const clamped = Math.max(850, Math.round(rawHeight));
  if (disableSnap) {
    return { height: clamped, snapLabel: null };
  }

  const foldIndex = Math.max(1, Math.round(clamped / 850));
  const nearestFold = foldIndex * 850;
  if (Math.abs(clamped - nearestFold) <= snapThreshold) {
    return {
      height: nearestFold,
      snapLabel: `Khớp Màn ${foldIndex} (${nearestFold} px)`,
    };
  }

  if (maxContentBottom > 0) {
    const contentFit = Math.max(850, Math.round(maxContentBottom + 36));
    if (Math.abs(clamped - contentFit) <= snapThreshold) {
      return {
        height: contentFit,
        snapLabel: `Vừa khít nội dung (${contentFit} px)`,
      };
    }
  }

  return { height: clamped, snapLabel: null };
}

/**
 * Computes clamped in-frame image pan percentages (0..100) from pointer delta in screen px.
 */
export function computeInFramePanPosition({
  origPosX,
  origPosY,
  dx,
  dy,
  frameWidth,
  frameHeight,
  canvasZoom = 1,
}: {
  origPosX: number;
  origPosY: number;
  dx: number;
  dy: number;
  frameWidth: number;
  frameHeight: number;
  canvasZoom?: number;
}): { imagePosX: number; imagePosY: number } {
  const safeW = Math.max(80, frameWidth * (canvasZoom || 1));
  const safeH = Math.max(80, frameHeight * (canvasZoom || 1));
  const imagePosX = Math.max(0, Math.min(100, Math.round(origPosX - (dx / safeW) * 100)));
  const imagePosY = Math.max(0, Math.min(100, Math.round(origPosY - (dy / safeH) * 100)));
  return { imagePosX, imagePosY };
}

export function resolveContinuousAnimClass(type?: string): string {
  if (!type || type === 'none') return '';
  return CONTINUOUS_CLASS_MAP[type] || '';
}

export function resolveContinuousAnimStyle(el: CanvasElement): React.CSSProperties {
  const c = el.continuousAnimation;
  if (!c || c.type === 'none') return {};
  return {
    ...(typeof c.duration === 'number' && Number.isFinite(c.duration) && c.duration > 0
      ? { animationDuration: `${Math.max(0.2, c.duration)}s` }
      : {}),
    ...(typeof c.delay === 'number' && Number.isFinite(c.delay) && c.delay >= 0
      ? { animationDelay: `${c.delay}s` }
      : {}),
  };
}

/**
 * Checks whether an element bounding rect intersects the visible bounds of a scroll root
 * (or viewport), safe across CSS `transform: scale(...)` and nested `overflow-y: auto` containers on iOS Safari.
 */
export function isRectIntersectingRoot(
  elRect: { top: number; bottom: number },
  rootRect: { top: number; bottom: number },
  margin = 140
): boolean {
  return elRect.top <= rootRect.bottom + margin && elRect.bottom >= rootRect.top - margin;
}

function findVerticalScrollParent(node: HTMLElement | null): HTMLElement | null {
  let cur = node?.parentElement || null;
  while (cur) {
    if (typeof window !== 'undefined') {
      const style = window.getComputedStyle(cur);
      if (style.overflowY === 'auto' || style.overflowY === 'scroll') {
        return cur;
      }
    }
    cur = cur.parentElement;
  }
  return null;
}

/**
 * Triggers CSS entrance animation when the element scrolls into view (or immediately for above-the-fold items),
 * and re-triggers when replayKey increments.
 */
export function ScrollEntranceBox({
  element,
  replayKey = 0,
  filterStyle,
  children,
}: {
  element: CanvasElement;
  replayKey?: number;
  filterStyle?: string;
  children: React.ReactNode;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const entranceClass = resolveEntranceAnimClass(element.animation?.type);
  const isAboveFold = (element.y || 0) < 820;
  const [hasEntered, setHasEntered] = useState(!entranceClass || isAboveFold);

  useEffect(() => {
    if (!entranceClass) {
      setHasEntered(true);
      return;
    }
    if (isAboveFold) {
      setHasEntered(false);
      const raf = requestAnimationFrame(() => setHasEntered(true));
      return () => cancelAnimationFrame(raf);
    }

    setHasEntered(false);
    const node = boxRef.current;
    if (!node || typeof window === 'undefined') {
      setHasEntered(true);
      return;
    }

    const scrollParent = findVerticalScrollParent(node);
    let entered = false;

    const triggerEnter = () => {
      if (entered) return;
      entered = true;
      setHasEntered(true);
    };

    const checkRectVisibility = () => {
      if (entered) return;
      const elRect = node.getBoundingClientRect();
      const rootRect = scrollParent
        ? {
            top: Math.max(0, scrollParent.getBoundingClientRect().top),
            bottom: Math.min(window.innerHeight, scrollParent.getBoundingClientRect().bottom),
          }
        : { top: 0, bottom: window.innerHeight };

      if (isRectIntersectingRoot(elRect, rootRect, 140)) {
        triggerEnter();
      }
    };

    checkRectVisibility();
    const rafId = requestAnimationFrame(checkRectVisibility);
    const settleTimer = window.setTimeout(checkRectVisibility, 160);

    let obs: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      obs = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            triggerEnter();
            obs?.disconnect();
          }
        },
        { root: scrollParent, threshold: 0.01, rootMargin: '140px 0px' }
      );
      obs.observe(node);
    }

    const scrollTarget: HTMLElement | Window = scrollParent || window;
    scrollTarget.addEventListener('scroll', checkRectVisibility, { passive: true });
    window.addEventListener('resize', checkRectVisibility, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(settleTimer);
      obs?.disconnect();
      scrollTarget.removeEventListener('scroll', checkRectVisibility);
      window.removeEventListener('resize', checkRectVisibility);
    };
  }, [entranceClass, isAboveFold, replayKey]);

  const entranceStyle: React.CSSProperties =
    entranceClass && hasEntered
      ? {
          animationDuration: `${element.animation?.duration ?? 1.0}s`,
          animationDelay: `${element.animation?.delay ?? 0}s`,
          animationFillMode: 'both',
        }
      : entranceClass
        ? { opacity: 0 }
        : {};

  return (
    <div
      ref={boxRef}
      className={`w-full h-full ${hasEntered ? entranceClass : ''}`}
      style={{
        ...entranceStyle,
        ...(filterStyle ? { filter: filterStyle } : {}),
      }}
    >
      {children}
    </div>
  );
}

export const FOIL_CLASS_MAP: Record<string, string> = {
  gold: 'foil-text-gold',
  rosegold: 'foil-text-rosegold',
  silver: 'foil-text-silver',
  emerald: 'foil-text-emerald',
  champagne: 'foil-text-champagne',
  pearl: 'foil-text-pearl',
  crimson: 'foil-text-crimson',
};

const SVG_FOIL_STOPS: Record<string, [string, string, string]> = {
  gold: ['#8E560B', '#FFF0A2', '#C98218'],
  rosegold: ['#944B4B', '#FFDEDE', '#BE7171'],
  silver: ['#5A5E66', '#FFFFFF', '#9BA1AB'],
  emerald: ['#064E3B', '#A7F3D0', '#047857'],
  champagne: ['#78644A', '#FFF8EB', '#A88F6C'],
  pearl: ['#64748B', '#FFFFFF', '#94A3B8'],
  crimson: ['#4C0519', '#FECDD3', '#9F1239'],
};

/**
 * Shared curved SVG text renderer supporting foil metallic gradients, outline strokes, and neon glow.
 */
export function renderCurvedTextSvg(
  el: CanvasElement,
  prefix: string,
  animClass: string,
  boxShadow: string,
  flipStyle: string,
  textOverride?: string
): React.ReactNode {
  const w = el.width;
  const h = el.height;
  const curv = el.curvature ?? 40;
  const pathD = `M 10 ${h / 2 + curv} Q ${w / 2} ${h / 2 - curv} ${w - 10} ${h / 2 + curv}`;
  const cleanId = el.id.replace(/[^a-zA-Z0-9_-]/g, '');
  const pathId = `${prefix}-curve-${cleanId}`;
  const gradId = `${prefix}-grad-${cleanId}`;

  const foilStops = el.foilEffect && el.foilEffect !== 'none' ? SVG_FOIL_STOPS[el.foilEffect] : undefined;
  const isSunset = el.textEffect === 'gradient-sunset' && !foilStops;
  const gradStops = foilStops || (isSunset ? ['#9F1239', '#F59E0B', '#B45309'] : undefined);
  const isOutline = el.textEffect === 'outline';
  const fillVal = isOutline ? 'transparent' : gradStops ? `url(#${gradId})` : el.color || '#000';
  const glowCol = el.textGlowColor || el.color || '#f43f5e';
  const svgTextFilter =
    el.textEffect === 'neon'
      ? `drop-shadow(0 0 6px ${glowCol})`
      : el.textEffect === 'shadow-3d'
      ? 'drop-shadow(2px 3px 0px rgba(15,23,42,0.28))'
      : undefined;

  return (
    <div
      className={`w-full h-full flex items-center justify-center ${animClass}`}
      style={{
        transform: flipStyle || undefined,
        boxShadow: boxShadow !== 'none' ? boxShadow : undefined,
        ...resolveContinuousAnimStyle(el),
      }}
    >
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="overflow-visible w-full h-full">
        <defs>
          <path id={pathId} d={pathD} fill="none" />
          {gradStops && (
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={gradStops[0]} />
              <stop offset="50%" stopColor={gradStops[1]} />
              <stop offset="100%" stopColor={gradStops[2]} />
            </linearGradient>
          )}
        </defs>
        <text
          fill={fillVal}
          stroke={isOutline ? el.strokeColor || el.color || '#1c1917' : undefined}
          strokeWidth={isOutline ? el.strokeWidth ?? 1.5 : undefined}
          fontFamily={resolveFontFamily(el.fontFamily)}
          fontSize={el.fontSize || 16}
          fontWeight={el.fontWeight || 'normal'}
          fontStyle={el.fontStyle || 'normal'}
          letterSpacing={el.letterSpacing ? `${el.letterSpacing}px` : undefined}
          style={svgTextFilter ? { filter: svgTextFilter } : undefined}
        >
          <textPath href={`#${pathId}`} startOffset="50%" textAnchor="middle">
            {textOverride !== undefined ? textOverride : el.text}
          </textPath>
        </text>
      </svg>
    </div>
  );
}

export function getTextFlexAlignClass(textAlign?: CanvasElement['textAlign']): string {
  if (textAlign === 'left') return 'items-start';
  if (textAlign === 'right') return 'items-end';
  return 'items-center';
}

/**
 * Resolves combined foil + artistic text effect classes and inline CSS properties
 * so Editor Canvas, Preview Modal, and Public Guest Site render identically.
 */
export function resolveTextEffectStyling(
  el: CanvasElement,
  baseTextShadow?: string
): {
  spanClass: string;
  outerStyle: React.CSSProperties;
} {
  const foilClass = el.foilEffect && el.foilEffect !== 'none' ? FOIL_CLASS_MAP[el.foilEffect] || '' : '';
  const fx = el.textEffect || 'none';
  const baseCol = el.color || '#000000';
  const glowCol = el.textGlowColor || el.color || '#f43f5e';
  const strokeCol = el.strokeColor || el.color || '#1c1917';
  const strokeW = typeof el.strokeWidth === 'number' ? el.strokeWidth : 1.5;

  let fxClass = '';
  const fxStyle: React.CSSProperties = {};
  const isGradientFill = Boolean(foilClass) || fx === 'gradient-sunset';

  if (fx === 'gradient-sunset' && !foilClass) {
    fxClass = 'text-effect-gradient-sunset';
  } else if (fx === 'neon') {
    if (isGradientFill) {
      fxStyle.filter = `drop-shadow(0 0 6px ${glowCol}aa) drop-shadow(0 0 14px ${glowCol}66)`;
    } else {
      fxStyle.textShadow = `0 0 8px ${glowCol}99, 0 0 18px ${glowCol}66, 0 0 32px ${glowCol}33`;
    }
  } else if (fx === 'shadow-3d') {
    if (isGradientFill) {
      fxStyle.filter = 'drop-shadow(2px 3px 0px rgba(15,23,42,0.32)) drop-shadow(0 5px 10px rgba(15,23,42,0.22))';
    } else {
      fxStyle.textShadow = `1px 1px 0 rgba(15,23,42,0.18), 2px 2px 0 rgba(15,23,42,0.14), 3px 3px 0 rgba(15,23,42,0.1), 4px 6px 12px rgba(15,23,42,0.18)`;
    }
  } else if (fx === 'outline') {
    fxStyle.WebkitTextStroke = `${strokeW}px ${strokeCol}`;
    fxStyle.color = 'transparent';
    fxStyle.WebkitTextFillColor = 'transparent';
  } else if (fx === 'letterpress') {
    if (isGradientFill) {
      fxStyle.filter = 'drop-shadow(0 1px 0 rgba(255,255,255,0.75)) drop-shadow(0 -1px 0 rgba(0,0,0,0.28))';
    } else {
      fxStyle.textShadow = '0 1px 0 rgba(255,255,255,0.75), 0 -1px 0 rgba(0,0,0,0.22)';
    }
  } else if (fx === 'double-shadow') {
    if (isGradientFill) {
      fxStyle.filter = `drop-shadow(2px 2px 0px ${glowCol}55) drop-shadow(4px 4px 0px ${glowCol}28)`;
    } else {
      fxStyle.textShadow = `2px 2px 0px ${glowCol}44, 4px 4px 0px ${glowCol}22`;
    }
  } else if (!isGradientFill && baseTextShadow && baseTextShadow !== 'none') {
    fxStyle.textShadow = baseTextShadow;
  }

  return {
    spanClass: [foilClass, fxClass].filter(Boolean).join(' '),
    outerStyle: {
      color: isGradientFill || fx === 'outline' ? undefined : baseCol,
      ...fxStyle,
    },
  };
}

/**
 * Renders any shape element ('circle', 'triangle', 'square', 'rectangle', 'line', 'custom_svg')
 * with optional clipped background photo fill (`el.src`) and color tint overlay.
 */
export function renderStudioShapeElement(
  el: CanvasElement,
  animClass: string,
  boxShadow: string,
  flipStyle: string,
  svgPatternPrefix = 'shape'
): React.ReactNode {
  const shapeImgUrl = el.src ? resolveStudioAssetUrl(el.src) : '';
  const hasOverlay = Boolean(shapeImgUrl && el.overlayOpacity && el.overlayOpacity > 0);
  const overlayEl = hasOverlay ? (
    <div
      className="absolute inset-0 pointer-events-none"
      style={{
        backgroundColor: el.overlayColor || el.fillColor || '#000000',
        opacity: Math.min(0.85, (el.overlayOpacity || 0) / 100),
      }}
    />
  ) : null;

  const bgImgNode = shapeImgUrl ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={shapeImgUrl}
      alt={el.alt || 'Ảnh nền hình dạng'}
      className="absolute inset-0 w-full h-full pointer-events-none select-none"
      style={{
        objectFit: el.objectFit || 'cover',
        objectPosition: `${el.imagePosX ?? 50}% ${el.imagePosY ?? 50}%`,
      }}
      draggable={false}
    />
  ) : null;

  const continuousAnimStyle = resolveContinuousAnimStyle(el);

  if (el.shapeType === 'custom_svg' || (el as any).svgPath) {
    const patternId = `${svgPatternPrefix}-pat-${el.id.replace(/[^a-zA-Z0-9_-]/g, '')}`;
    return (
      <div
        className={`w-full h-full flex items-center justify-center ${animClass}`}
        style={{
          boxShadow: boxShadow !== 'none' ? boxShadow : undefined,
          transform: flipStyle || undefined,
          ...continuousAnimStyle,
        }}
      >
        <svg
          viewBox={(el as any).viewBox || '0 0 100 100'}
          className="w-full h-full"
          fill={shapeImgUrl ? `url(#${patternId})` : el.fillColor || 'none'}
          stroke={(el as any).strokeColor || el.borderColor || '#8B1E2D'}
          strokeWidth={el.borderWidth || 2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {shapeImgUrl && (
            <defs>
              <pattern id={patternId} patternUnits="objectBoundingBox" patternContentUnits="objectBoundingBox" width="1" height="1">
                <image href={shapeImgUrl} width="1" height="1" preserveAspectRatio="xMidYMid slice" />
              </pattern>
            </defs>
          )}
          <path d={(el as any).svgPath} />
        </svg>
      </div>
    );
  }

  if (el.shapeType === 'circle') {
    return (
      <div
        className={`relative w-full h-full rounded-full overflow-hidden ${animClass}`}
        style={{
          backgroundColor: shapeImgUrl ? 'transparent' : el.fillColor || '#e8d29b',
          border: `${el.borderWidth || 0}px solid ${el.borderColor || 'transparent'}`,
          boxShadow: boxShadow !== 'none' ? boxShadow : undefined,
          transform: flipStyle || undefined,
          ...continuousAnimStyle,
        }}
      >
        {bgImgNode}
        {overlayEl}
      </div>
    );
  }

  if (el.shapeType === 'triangle') {
    return (
      <div
        className={`relative w-full h-full overflow-hidden ${animClass}`}
        style={{
          backgroundColor: shapeImgUrl ? 'transparent' : el.fillColor || '#e8d29b',
          clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)',
          border: `${el.borderWidth || 0}px solid ${el.borderColor || 'transparent'}`,
          boxShadow: boxShadow !== 'none' ? boxShadow : undefined,
          transform: flipStyle || undefined,
          ...continuousAnimStyle,
        }}
      >
        {bgImgNode}
        {overlayEl}
      </div>
    );
  }

  if (el.shapeType === 'line') {
    return (
      <div
        className={`w-full ${animClass}`}
        style={{
          height: `${el.borderWidth || 2}px`,
          backgroundColor: el.fillColor || '#9c5a1a',
          transform: flipStyle || undefined,
          ...continuousAnimStyle,
        }}
      />
    );
  }

  return (
    <div
      className={`relative w-full h-full overflow-hidden ${animClass}`}
      style={{
        backgroundColor: shapeImgUrl ? 'transparent' : el.fillColor || '#FAF7F2',
        borderRadius: el.borderRadius ? `${el.borderRadius}px` : el.shapeType === 'square' ? '8px' : '0px',
        border: `${el.borderWidth || 0}px solid ${el.borderColor || 'transparent'}`,
        boxShadow: boxShadow !== 'none' ? boxShadow : undefined,
        transform: flipStyle || undefined,
        ...continuousAnimStyle,
      }}
    >
      {bgImgNode}
      {overlayEl}
    </div>
  );
}
