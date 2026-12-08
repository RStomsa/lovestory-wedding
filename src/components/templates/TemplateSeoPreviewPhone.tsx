'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2, VolumeX, Smartphone } from 'lucide-react';
import StudioFallingOverlay from '@/components/editor/studio/StudioFallingOverlay';
import StudioPresetLiveView, {
  CachedStudioPreset,
  fetchStudioPresetCached,
} from '@/components/editor/studio/StudioPresetLiveView';
import QrCodeSvg from '@/components/common/QrCodeSvg';

interface TemplateSeoPreviewPhoneProps {
  slugOrId: string;
  templateName: string;
  longThumbnail: string;
  demoPath: string;
}

export function TemplateSeoQrBox({ demoPath }: { demoPath: string }) {
  const [originUrl] = useState<string>(() =>
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://lovestory.vn'
  );

  return (
    <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs">
      <QrCodeSvg
        value={`${originUrl}${demoPath}`}
        size={88}
        className="w-20 h-20 rounded-xl bg-white p-1.5 border border-stone-200 shrink-0"
      />
      <div className="space-y-1 min-w-0">
        <span className="text-xs font-bold text-stone-900 dark:text-white flex items-center gap-1.5">
          <Smartphone className="w-3.5 h-3.5 text-rose-600 shrink-0" />
          <span>Quét mã QR xem trực tiếp trên điện thoại</span>
        </span>
        <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
          Mở camera điện thoại hoặc Zalo quét mã để trải nghiệm hiệu ứng mở nắp phong bì, nhạc nền và thao tác vuốt thực tế.
        </p>
      </div>
    </div>
  );
}

export default function TemplateSeoPreviewPhone({
  slugOrId,
  templateName,
  longThumbnail,
}: Omit<TemplateSeoPreviewPhoneProps, 'demoPath'>) {
  const [livePreset, setLivePreset] = useState<CachedStudioPreset | null>(null);
  const [isLoadingPreset, setIsLoadingPreset] = useState(true);
  const [isAutoScrolling, setIsAutoScrolling] = useState(true);
  const [isPointerPaused, setIsPointerPaused] = useState(false);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchStudioPresetCached(slugOrId)
      .then((preset) => {
        if (!cancelled) setLivePreset(preset);
      })
      .finally(() => {
        if (!cancelled) setIsLoadingPreset(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slugOrId]);

  useEffect(() => {
    const audioUrl =
      livePreset?.config?.audioUrl ||
      '/assets/wedding/mp3/ee11a985-5e0e-4eb0-b6da-28fa39c9946f.mp3';
    const audio = new Audio(audioUrl);
    audio.loop = true;
    audioRef.current = audio;
    return () => {
      audio.pause();
      audio.currentTime = 0;
      audioRef.current = null;
      setIsPlayingMusic(false);
    };
  }, [livePreset?.config?.audioUrl]);

  // Throttled ~33 FPS auto-scroll; pauses on pointer hover/touch & document.hidden (Rule #4)
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!isAutoScrolling || isPointerPaused || !container) return;

    let rafId = 0;
    let lastTs = performance.now();

    const step = (now: number) => {
      if (typeof document !== 'undefined' && document.hidden) {
        lastTs = now;
        rafId = requestAnimationFrame(step);
        return;
      }
      const elapsed = now - lastTs;
      if (elapsed < 30) {
        rafId = requestAnimationFrame(step);
        return;
      }
      const dt = Math.min(0.06, elapsed / 1000);
      lastTs = now;
      const maxScroll = Math.max(0, container.scrollHeight - container.clientHeight);
      if (maxScroll > 16) {
        if (container.scrollTop < maxScroll - 2) {
          container.scrollTop = Math.min(maxScroll, container.scrollTop + 95 * dt);
        } else {
          container.scrollTop = 0;
        }
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isAutoScrolling, isPointerPaused, livePreset]);

  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (isPlayingMusic) {
      audioRef.current.pause();
      setIsPlayingMusic(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlayingMusic(true))
        .catch(() => {});
    }
  };

  const handleResetScroll = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const PHONE_INNER_WIDTH = 304;

  return (
    <div
      onMouseEnter={() => setIsPointerPaused(true)}
      onMouseLeave={() => setIsPointerPaused(false)}
      onTouchStart={() => setIsPointerPaused(true)}
      className="w-full max-w-[330px] h-[610px] rounded-[42px] overflow-hidden border-[10px] border-stone-900 bg-stone-950 shadow-2xl relative ring-1 ring-black/10 dark:ring-white/15 flex flex-col mx-auto"
    >
      {/* Dynamic Island */}
      <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-28 h-4 rounded-full bg-black z-30 pointer-events-none" />

      {/* Top Overlay Controls */}
      <div className="absolute top-8 left-3 right-3 z-30 flex items-center justify-between gap-1.5">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleResetScroll}
            className="p-1.5 rounded-full bg-stone-900/80 backdrop-blur-md text-stone-200 hover:text-white border border-stone-700/60 shadow-md cursor-pointer"
            title="Về đầu thiệp"
          >
            <RotateCcw className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={() => setIsAutoScrolling((v) => !v)}
            className={`px-2.5 py-1 rounded-full text-[10px] font-semibold flex items-center gap-1 backdrop-blur-md border shadow-md transition-all cursor-pointer ${
              isAutoScrolling
                ? 'bg-emerald-600/90 text-white border-emerald-400'
                : 'bg-stone-900/80 text-stone-200 hover:text-white border-stone-700'
            }`}
          >
            {isAutoScrolling ? <Pause className="w-2.5 h-2.5" /> : <Play className="w-2.5 h-2.5" />}
            <span>{isAutoScrolling ? 'Tự cuộn' : 'Tạm dừng'}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={toggleMusic}
          className={`px-2.5 py-1 rounded-full text-[10px] font-semibold flex items-center gap-1.5 backdrop-blur-md border shadow-md transition-all cursor-pointer ${
            isPlayingMusic
              ? 'bg-rose-500/90 text-white border-rose-400'
              : 'bg-stone-900/80 text-stone-200 border-stone-700'
          }`}
        >
          {isPlayingMusic ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
          <span>{isPlayingMusic ? 'Đang phát' : 'Nghe nhạc'}</span>
        </button>
      </div>

      {/* Scrollable Card Content */}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-thin scrollbar-thumb-stone-700 bg-stone-950 relative"
        style={{ backgroundColor: livePreset?.config?.background || '#faf7f2' }}
      >
        {livePreset?.config?.fallingEffect?.enabled && (
          <div className="pointer-events-none sticky top-0 w-full h-0 z-20 overflow-visible">
            <StudioFallingOverlay
              enabled={livePreset.config.fallingEffect.enabled}
              type={livePreset.config.fallingEffect.type || 'petals'}
              width={PHONE_INNER_WIDTH}
              height={590}
            />
          </div>
        )}

        {livePreset && livePreset.elements.length > 0 ? (
          <StudioPresetLiveView
            canvas={livePreset.config}
            elements={livePreset.elements}
            viewportWidth={PHONE_INNER_WIDTH}
            interactive={true}
          />
        ) : (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={longThumbnail}
              alt={templateName}
              className="w-full h-auto object-cover"
            />
            {isLoadingPreset && (
              <div className="px-3 py-2 text-center text-[11px] text-stone-400 bg-stone-900/90">
                Đang tải bản xem trước tương tác...
              </div>
            )}
          </>
        )}
      </div>

      {/* Home Indicator */}
      <div className="h-4 bg-stone-950 flex items-center justify-center shrink-0">
        <div className="w-24 h-1 rounded-full bg-stone-700" />
      </div>
    </div>
  );
}
