'use client';

import React, { useState } from 'react';
import { Film, Play, Pause, Sparkles, Video as VideoIcon, AlertCircle } from 'lucide-react';
import { resolveStudioAssetUrl } from '@/lib/studioUtils';

export type VideoStyleId =
  | 'cinema-frame'
  | 'editorial-arch'
  | 'polaroid-film'
  | 'glass-player'
  | 'minimal-clean';

export const VIDEO_STYLE_OPTIONS: Array<{
  id: VideoStyleId;
  label: string;
  desc: string;
}> = [
  { id: 'cinema-frame', label: 'Rạp Phim Màn Ảnh Rộng', desc: 'Khung tối điện ảnh 16:9 sang trọng' },
  { id: 'editorial-arch', label: 'Vòm Nghệ Thuật Hàn Quốc', desc: 'Khung vòm bo cong thanh lịch' },
  { id: 'polaroid-film', label: 'Thước Phim Polaroid', desc: 'Viền giấy kem kèm chú thích phim' },
  { id: 'glass-player', label: 'Pha Lê Kính Mờ', desc: 'Thẻ kính mờ hiện đại tinh tế' },
  { id: 'minimal-clean', label: 'Tối Giản Không Viền', desc: 'Video tràn viền gọn đẹp' },
];

export type ParsedVideoKind = 'youtube' | 'vimeo' | 'tiktok' | 'mp4' | 'unknown' | 'empty';

export interface ParsedVideoSource {
  kind: ParsedVideoKind;
  label: string;
  embedUrl?: string;
  directUrl?: string;
  autoPosterUrl?: string;
}

export function parseVideoSource(rawUrl?: string): ParsedVideoSource {
  const url = (rawUrl || '').trim();
  if (!url) {
    return { kind: 'empty', label: 'Chưa gắn video' };
  }

  // YouTube (watch, youtu.be, shorts, embed)
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{6,15})/i
  );
  if (ytMatch?.[1]) {
    const id = ytMatch[1];
    return {
      kind: 'youtube',
      label: 'YouTube',
      embedUrl: `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1`,
      autoPosterUrl: `https://img.youtube.com/vi/${id}/hqdefault.jpg`,
    };
  }

  // Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d{5,12})/i);
  if (vimeoMatch?.[1]) {
    const id = vimeoMatch[1];
    return {
      kind: 'vimeo',
      label: 'Vimeo',
      embedUrl: `https://player.vimeo.com/video/${id}`,
    };
  }

  // TikTok
  const tiktokMatch = url.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/i);
  if (tiktokMatch?.[1]) {
    const id = tiktokMatch[1];
    return {
      kind: 'tiktok',
      label: 'TikTok',
      embedUrl: `https://www.tiktok.com/embed/v2/${id}`,
    };
  }

  // Direct MP4 / WebM / MOV / Uploaded Video
  const lower = url.toLowerCase().split('?')[0];
  if (
    lower.endsWith('.mp4') ||
    lower.endsWith('.webm') ||
    lower.endsWith('.mov') ||
    lower.endsWith('.m4v') ||
    url.startsWith('/assets/uploads/videos/') ||
    url.startsWith('data:video/') ||
    url.startsWith('blob:')
  ) {
    return {
      kind: 'mp4',
      label: 'Video MP4',
      directUrl: resolveStudioAssetUrl(url) || url,
    };
  }

  if (/^https?:\/\//i.test(url) || url.startsWith('/')) {
    return {
      kind: 'mp4',
      label: 'Video URL',
      directUrl: resolveStudioAssetUrl(url) || url,
    };
  }

  return { kind: 'unknown', label: 'Link không hợp lệ' };
}

interface StudioVideoPlayerProps {
  widgetConfig: Record<string, any>;
  accentColor: string;
  headingTextClass: string;
  mutedTextClass: string;
  isInteractive: boolean;
}

export default function StudioVideoPlayer({
  widgetConfig,
  accentColor,
  headingTextClass,
  mutedTextClass,
  isInteractive,
}: StudioVideoPlayerProps) {
  const styleId = (widgetConfig.style || 'cinema-frame') as VideoStyleId;
  const videoTitle = widgetConfig.videoTitle ?? 'Our Wedding Film';
  const videoSubtitle = widgetConfig.videoSubtitle ?? 'Khoảnh khắc hạnh phúc của chúng mình';
  const durationLabel = widgetConfig.durationLabel ?? 'HD • 16:9';
  const parsed = parseVideoSource(widgetConfig.videoUrl);
  const customPoster = widgetConfig.posterUrl ? resolveStudioAssetUrl(widgetConfig.posterUrl) : '';
  const posterSrc = customPoster || parsed.autoPosterUrl || '/assets/wedding/samples/sample_01.jpg';
  const autoplay = Boolean(widgetConfig.autoplay);
  const loop = widgetConfig.loop !== false;

  const [isPlaying, setIsPlaying] = useState(false);
  const [showMissingNotice, setShowMissingNotice] = useState(false);

  const shouldRenderLiveMp4 = isInteractive && parsed.kind === 'mp4' && (isPlaying || autoplay);
  const shouldRenderLiveEmbed =
    isInteractive && (parsed.kind === 'youtube' || parsed.kind === 'vimeo' || parsed.kind === 'tiktok') && isPlaying;

  const handlePlayClick = (e: React.MouseEvent) => {
    if (!isInteractive) return;
    e.stopPropagation();
    if (parsed.kind === 'empty' || parsed.kind === 'unknown') {
      setShowMissingNotice(true);
      setTimeout(() => setShowMissingNotice(false), 3000);
      return;
    }
    setIsPlaying(true);
  };

  const renderMediaViewport = (extraRadiusClass = 'rounded-xl') => {
    if (shouldRenderLiveMp4 && parsed.directUrl) {
      return (
        <div className={`relative w-full h-full bg-black overflow-hidden ${extraRadiusClass}`}>
          <video
            src={parsed.directUrl}
            poster={customPoster || undefined}
            controls
            playsInline
            autoPlay
            muted={autoplay && !isPlaying}
            loop={loop}
            className="w-full h-full object-cover"
          />
        </div>
      );
    }

    if (shouldRenderLiveEmbed && parsed.embedUrl) {
      const separator = parsed.embedUrl.includes('?') ? '&' : '?';
      const autoplayUrl = `${parsed.embedUrl}${separator}autoplay=1`;
      return (
        <div className={`relative w-full h-full bg-black overflow-hidden ${extraRadiusClass}`}>
          <iframe
            src={autoplayUrl}
            title={videoTitle}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="w-full h-full border-0"
          />
        </div>
      );
    }

    // Editor canvas preview or pre-play poster view
    return (
      <div
        onClick={handlePlayClick}
        className={`relative w-full h-full overflow-hidden bg-stone-900 flex flex-col justify-between group ${extraRadiusClass} ${
          isInteractive ? 'cursor-pointer' : ''
        }`}
      >
        {parsed.kind === 'mp4' && parsed.directUrl && !customPoster ? (
          <video
            src={parsed.directUrl}
            preload="metadata"
            muted
            playsInline
            className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={posterSrc}
            alt={videoTitle}
            referrerPolicy="no-referrer"
            onError={(e) => {
              e.currentTarget.src = '/assets/wedding/samples/sample_01.jpg';
            }}
            className="absolute inset-0 w-full h-full object-cover opacity-75 group-hover:scale-105 transition-transform duration-500"
            draggable={false}
          />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/35 pointer-events-none" />

        {/* Top badges */}
        <div className="relative z-10 flex items-center justify-between p-2.5 pointer-events-none">
          <span
            className="px-2 py-0.5 rounded-full text-white text-[9px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-xs"
            style={{ backgroundColor: accentColor }}
          >
            <Film className="w-2.5 h-2.5" />
            <span>{parsed.kind === 'empty' ? 'Wedding Film' : parsed.label}</span>
          </span>
          <span className="text-[9px] bg-black/55 backdrop-blur-xs text-white/90 px-2 py-0.5 rounded-full font-mono">
            {durationLabel}
          </span>
        </div>

        {/* Play Trigger */}
        <div className="relative z-10 flex flex-col items-center justify-center my-auto pointer-events-none">
          <div className="w-12 h-12 rounded-full bg-white/95 text-stone-900 flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform duration-200 ring-4 ring-white/25">
            <Play className="w-5 h-5 ml-0.5 fill-current" style={{ color: accentColor }} />
          </div>
          {showMissingNotice && (
            <span className="mt-2 px-2.5 py-1 rounded-full bg-amber-500/95 text-white text-[10px] font-semibold flex items-center gap-1 shadow-md">
              <AlertCircle className="w-3 h-3" />
              <span>Chưa gắn link hoặc tệp video</span>
            </span>
          )}
        </div>

        {/* Overlay caption for minimal / cinema */}
        <div className="relative z-10 px-3 pb-2.5 text-center pointer-events-none">
          {(styleId === 'cinema-frame' || styleId === 'minimal-clean') && (
            <>
              <h4 className="text-xs font-bold text-white truncate drop-shadow-xs">{videoTitle}</h4>
              <span className="text-[10px] text-white/80 block truncate">
                {parsed.kind === 'empty'
                  ? 'Dán link YouTube / TikTok hoặc tải file MP4 ở thanh bên phải'
                  : videoSubtitle}
              </span>
            </>
          )}
        </div>
      </div>
    );
  };

  // Style 2: Editorial Arch (Vòm Hàn Quốc)
  if (styleId === 'editorial-arch') {
    return (
      <div className="w-full h-full flex flex-col justify-between p-2.5 select-none">
        <div
          className="flex-1 min-h-0 rounded-t-full rounded-b-xl overflow-hidden border p-1 bg-white/40 dark:bg-stone-900/40 shadow-sm"
          style={{ borderColor: `${accentColor}66` }}
        >
          {renderMediaViewport('rounded-t-full rounded-b-lg')}
        </div>
        <div className="pt-2 text-center shrink-0">
          <h4 className={`font-serif text-xs font-bold truncate ${headingTextClass}`}>{videoTitle}</h4>
          <span className={`text-[10px] block truncate ${mutedTextClass}`}>{videoSubtitle}</span>
        </div>
      </div>
    );
  }

  // Style 3: Polaroid Film Card
  if (styleId === 'polaroid-film') {
    return (
      <div className="w-full h-full bg-white dark:bg-stone-900 rounded-xl p-2.5 pb-3 border border-stone-200 dark:border-stone-700 shadow-md flex flex-col justify-between select-none">
        <div className="flex-1 min-h-0 rounded-md overflow-hidden border border-stone-200/80 dark:border-stone-800">
          {renderMediaViewport('rounded-md')}
        </div>
        <div className="pt-2 flex items-center justify-between gap-2 shrink-0 px-0.5">
          <div className="min-w-0">
            <h4 className="font-serif italic text-xs font-bold text-stone-800 dark:text-stone-100 truncate">
              {videoTitle}
            </h4>
            <span className="text-[9.5px] text-stone-500 block truncate">{videoSubtitle}</span>
          </div>
          <span
            className="px-2 py-0.5 rounded-full text-[9px] font-bold text-white shrink-0"
            style={{ backgroundColor: accentColor }}
          >
            {parsed.label}
          </span>
        </div>
      </div>
    );
  }

  // Style 4: Glass Player
  if (styleId === 'glass-player') {
    return (
      <div className="w-full h-full backdrop-blur-md bg-white/30 dark:bg-stone-900/40 rounded-2xl p-2.5 border border-white/50 dark:border-white/15 shadow-lg flex flex-col justify-between select-none">
        <div className="flex items-center justify-between px-1 pb-2 shrink-0">
          <span className={`text-xs font-serif font-bold flex items-center gap-1.5 truncate ${headingTextClass}`}>
            <Sparkles className="w-3.5 h-3.5 shrink-0" style={{ color: accentColor }} />
            <span className="truncate">{videoTitle}</span>
          </span>
          <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-white/50 dark:bg-white/10 shrink-0">
            {parsed.label}
          </span>
        </div>
        <div className="flex-1 min-h-0 rounded-xl overflow-hidden">{renderMediaViewport('rounded-xl')}</div>
      </div>
    );
  }

  // Style 5: Minimal Clean
  if (styleId === 'minimal-clean') {
    return <div className="w-full h-full select-none">{renderMediaViewport('rounded-2xl')}</div>;
  }

  // Style 1 (Default): Cinema Frame
  return (
    <div className="w-full h-full bg-stone-950 rounded-2xl overflow-hidden border border-stone-800 shadow-lg p-1.5 flex flex-col select-none">
      <div className="flex-1 min-h-0 rounded-xl overflow-hidden">{renderMediaViewport('rounded-xl')}</div>
    </div>
  );
}
