'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import {
  X,
  Heart,
  Eye,
  ArrowRight,
  Crown,
  Sparkles,
  Check,
  Palette,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Music,
  RotateCcw,
  ExternalLink,
  FileText,
  Smartphone,
} from 'lucide-react';
import { CatalogTemplate } from '@/data/templatesCatalog';
import { useAuth } from '@/context/AuthContext';
import StudioFallingOverlay from '@/components/editor/studio/StudioFallingOverlay';
import StudioPresetLiveView, {
  CachedStudioPreset,
  fetchStudioPresetCached,
} from '@/components/editor/studio/StudioPresetLiveView';
import QrCodeSvg from '@/components/common/QrCodeSvg';

interface Props {
  template: CatalogTemplate | null;
  onClose: () => void;
  isLiked?: boolean;
  onToggleLike?: () => void;
}

export default function TemplatePreviewModal({
  template,
  onClose,
  isLiked = false,
  onToggleLike,
}: Props) {
  const { canUseTemplate, openUpgradeModal } = useAuth();
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [isAutoScrolling, setIsAutoScrolling] = useState(true);
  const [isPointerPaused, setIsPointerPaused] = useState(false);
  const [livePreset, setLivePreset] = useState<CachedStudioPreset | null>(null);
  const [isLoadingPreset, setIsLoadingPreset] = useState(false);
  const [currentSection, setCurrentSection] = useState(0);
  const [originUrl] = useState<string>(() =>
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://lovestory.vn'
  );
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Fetch full live card preset (all screens 1..7) whenever modal opens
  useEffect(() => {
    let cancelled = false;
    if (!template) {
      queueMicrotask(() => {
        if (cancelled) return;
        setLivePreset(null);
        setIsAutoScrolling(false);
        setCurrentSection(0);
      });
      return () => {
        cancelled = true;
      };
    }

    queueMicrotask(() => {
      if (cancelled) return;
      setIsLoadingPreset(true);
      setCurrentSection(0);
      setIsAutoScrolling(true);
      setIsPointerPaused(false);
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = 0;
      }
    });

    fetchStudioPresetCached(template.slug || template.id)
      .then((preset) => {
        if (!cancelled) setLivePreset(preset);
      })
      .finally(() => {
        if (!cancelled) setIsLoadingPreset(false);
      });

    return () => {
      cancelled = true;
    };
  }, [template]);

  // Audio setup when modal/preset is opened
  useEffect(() => {
    if (!template) return;
    const sampleAudioUrl =
      livePreset?.config?.audioUrl || '/assets/wedding/mp3/ee11a985-5e0e-4eb0-b6da-28fa39c9946f.mp3';
    const audio = new Audio(sampleAudioUrl);
    audio.loop = true;
    audioRef.current = audio;

    const p = audio.play();
    if (p !== undefined) {
      p.then(() => setIsPlayingMusic(true)).catch(() => setIsPlayingMusic(false));
    }

    return () => {
      audio.pause();
      audio.currentTime = 0;
      audioRef.current = null;
      setIsPlayingMusic(false);
    };
  }, [template, livePreset?.config?.audioUrl]);

  // Smooth auto-scroll inside phone frame (~33 FPS throttle, pauses on hover/touch & document.hidden per Rule #4)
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
          container.scrollTop = Math.min(maxScroll, container.scrollTop + 105 * dt);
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

  // Close on Escape key
  useEffect(() => {
    if (!template) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [template, onClose]);

  if (!template) return null;

  const slugOrId = template.slug || template.id;
  const demoPath = `/${encodeURIComponent(slugOrId)}?envelope=1`;
  const detailPath = `/mau-thiep/${encodeURIComponent(slugOrId)}`;
  const fullDemoQrUrl = `${originUrl}${demoPath}`;
  const isUnlocked = canUseTemplate(template.id, template.tier);
  const PHONE_INNER_WIDTH = 300;
  const baseWidth = livePreset?.config?.width || 500;
  const baseHeight = livePreset?.config?.height || 5200;
  const scaleFactor = PHONE_INNER_WIDTH / baseWidth;
  const foldStepPx = 850 * scaleFactor;
  const totalSections = livePreset?.elements?.length
    ? Math.max(1, Math.ceil(baseHeight / 850))
    : 1;

  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (isPlayingMusic) {
      audioRef.current.pause();
      setIsPlayingMusic(false);
    } else {
      audioRef.current.play().then(() => setIsPlayingMusic(true)).catch(() => {});
    }
  };

  const handleResetScroll = () => {
    setIsAutoScrolling(false);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePhoneScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (!livePreset?.elements?.length) return;
    const idx = Math.min(
      totalSections - 1,
      Math.max(0, Math.round(e.currentTarget.scrollTop / Math.max(1, foldStepPx)))
    );
    if (idx !== currentSection) setCurrentSection(idx);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 md:p-6 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/85 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative w-full max-w-4xl bg-stone-900 border-0 sm:border border-stone-800 rounded-none sm:rounded-3xl shadow-2xl z-10 overflow-hidden flex flex-col h-full sm:max-h-[94vh]"
        >
          {/* ======================================================== */}
          {/* 1. TOP STICKY BAR */}
          {/* ======================================================== */}
          <div className="px-3 sm:px-4 py-2 sm:py-3 bg-stone-950/90 border-b border-stone-800/80 flex items-center justify-between gap-2 sm:gap-3 shrink-0 z-20 overflow-hidden">
            {/* Template Info & Branding */}
            <div className="flex items-center gap-1.5 sm:gap-2 overflow-hidden min-w-0">
              <span className="text-sm shrink-0">💍</span>
              <div className="truncate">
                <span className="text-xs sm:text-sm font-bold text-white tracking-wide block truncate">
                  {template.name}
                </span>
                <span className="text-[10px] text-rose-400 font-medium flex items-center gap-1 truncate">
                  <Music className="w-3 h-3 shrink-0" />
                  <span className="truncate">Đổi nhạc &amp; font chữ tùy thích khi tạo thiệp</span>
                </span>
              </div>
            </div>

            {/* Right: CTA Button & Close */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <Link
                href={`/editor/studio?template=${encodeURIComponent(template.slug || template.id)}`}
                className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white font-bold text-xs shadow-md shadow-rose-600/30 flex items-center gap-1 sm:gap-1.5 transition-transform active:scale-95 whitespace-nowrap"
              >
                <span>Tạo thiệp</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>

              <button
                onClick={onClose}
                className="p-1 sm:p-1.5 rounded-full text-stone-400 hover:text-white hover:bg-stone-800 transition-colors shrink-0"
                title="Đóng xem trước"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* ======================================================== */}
          {/* 2. BODY CONTENT: PHONE MOCKUP & DETAILS */}
          {/* ======================================================== */}
          <div className="flex-1 overflow-y-auto p-2 sm:p-6 flex flex-col md:flex-row gap-4 sm:gap-6 items-center">
            {/* Left Column: Phone Frame with Full Live Interactive Wedding Card */}
            <div className="flex-1 flex justify-center items-center w-full">
              <div
                onMouseEnter={() => setIsPointerPaused(true)}
                onMouseLeave={() => setIsPointerPaused(false)}
                onTouchStart={() => setIsPointerPaused(true)}
                className="w-full max-w-[340px] sm:w-[320px] h-[580px] sm:h-[610px] rounded-[36px] sm:rounded-[42px] overflow-hidden border-[6px] sm:border-[10px] border-stone-800 bg-stone-950 shadow-2xl relative ring-1 ring-white/10 flex flex-col mx-auto"
              >
                {/* Dynamic Island / Notch */}
                <div className="absolute top-2 left-1/2 -translate-x-1/2 w-28 h-4 rounded-full bg-stone-900 z-30 pointer-events-none" />

                {/* Top Control Overlay inside phone */}
                <div className="absolute top-8 left-3 right-3 z-30 flex items-center justify-between gap-1.5 pointer-events-auto">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={handleResetScroll}
                      className="p-1.5 rounded-full bg-stone-900/80 backdrop-blur-md text-stone-200 hover:text-white border border-stone-700/60 shadow-md text-[10px]"
                      title="Cuộn về đầu trang"
                    >
                      <RotateCcw className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsAutoScrolling((v) => !v)}
                      className={`px-2 py-1 rounded-full text-[10px] font-semibold flex items-center gap-1 backdrop-blur-md border shadow-md transition-all ${
                        isAutoScrolling
                          ? 'bg-emerald-600/90 text-white border-emerald-400'
                          : 'bg-stone-900/80 text-stone-200 hover:text-white border-stone-700'
                      }`}
                      title="Tự động cuộn từ đầu đến cuối thiệp"
                    >
                      {isAutoScrolling ? <Pause className="w-2.5 h-2.5" /> : <Play className="w-2.5 h-2.5" />}
                      <span>{isAutoScrolling ? 'Dừng' : 'Tự cuộn'}</span>
                    </button>
                    {livePreset?.elements?.length ? (
                      <span className="px-2 py-1 rounded-full bg-stone-900/75 text-stone-200 text-[10px] font-mono border border-stone-700/60">
                        {currentSection + 1}/{totalSections}
                      </span>
                    ) : null}
                  </div>

                  {/* Audio Mute/Unmute toggle */}
                  <button
                    type="button"
                    onClick={toggleMusic}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-semibold flex items-center gap-1.5 backdrop-blur-md border shadow-md transition-all ${
                      isPlayingMusic
                        ? 'bg-rose-500/85 text-white border-rose-400 animate-pulse'
                        : 'bg-stone-900/80 text-stone-300 border-stone-700'
                    }`}
                  >
                    {isPlayingMusic ? (
                      <>
                        <Volume2 className="w-3 h-3" />
                        <span>Nhạc</span>
                      </>
                    ) : (
                      <>
                        <VolumeX className="w-3 h-3" />
                        <span>Bật nhạc</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Scrollable Full Live Card Container */}
                <div
                  ref={scrollContainerRef}
                  onScroll={handlePhoneScroll}
                  className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-thin scrollbar-thumb-stone-700 bg-stone-950 relative"
                  style={{ backgroundColor: livePreset?.config?.background || '#1c1917' }}
                >
                  {livePreset?.config?.fallingEffect?.enabled && (
                    <div className="pointer-events-none sticky top-0 w-full h-0 z-20 overflow-visible">
                      <StudioFallingOverlay
                        enabled={livePreset.config.fallingEffect.enabled}
                        type={livePreset.config.fallingEffect.type || 'petals'}
                        width={PHONE_INNER_WIDTH}
                        height={580}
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
                        src={template.longThumbnail}
                        alt={template.name}
                        className="w-full h-auto object-cover pt-6"
                      />
                      {isLoadingPreset && (
                        <div className="px-3 py-2 text-center text-[11px] text-stone-400 bg-stone-900/80">
                          Đang nạp toàn bộ các màn thiệp tương tác...
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Bottom Home Indicator */}
                <div className="h-4 bg-stone-950 flex items-center justify-center shrink-0">
                  <div className="w-24 h-1 rounded-full bg-stone-700" />
                </div>
              </div>
            </div>

            {/* Right Column: Template Info, Features, QR Code & CTA Actions */}
            <div className="w-full md:w-[360px] flex flex-col justify-between space-y-4 text-left pt-1">
              <div className="space-y-3.5">
                {/* Badges */}
                <div className="flex flex-wrap items-center gap-2">
                  {template.tier === 'PREMIUM' ? (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold">
                      <Crown className="w-3.5 h-3.5" /> Mẫu VIP (Mua lẻ 30k / Gói Trọn Vẹn 899k)
                    </span>
                  ) : template.tier === 'BASIC' ? (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 text-xs font-bold">
                      <Sparkles className="w-3.5 h-3.5" /> Mẫu Basic (Miễn phí 30 ngày)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold">
                      <Sparkles className="w-3.5 h-3.5" /> Mẫu Miễn phí
                    </span>
                  )}
                  {template.styleLabel && (
                    <span className="px-2.5 py-0.5 rounded-full bg-stone-800 text-stone-300 border border-stone-700 text-[11px] font-medium">
                      {template.styleLabel}
                    </span>
                  )}
                </div>

                {/* Title & Description */}
                <div>
                  <h2 className="text-xl sm:text-2xl font-serif font-bold text-white leading-tight">
                    {template.name}
                  </h2>
                  <p className="text-xs text-stone-400 mt-1.5 leading-relaxed">
                    {template.description}
                  </p>
                </div>

                {/* Stats */}
                <div className="flex items-center justify-between gap-3 py-2.5 border-y border-stone-800 text-xs text-stone-400">
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={onToggleLike}
                      className={`flex items-center gap-1.5 transition-colors cursor-pointer ${
                        isLiked ? 'text-rose-500 font-bold' : 'hover:text-rose-400'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isLiked ? 'fill-rose-500' : ''}`} />
                      <span>{(template.likes + (isLiked ? 1 : 0)).toLocaleString('vi-VN')}</span>
                    </button>
                    <div className="flex items-center gap-1.5">
                      <Eye className="w-4 h-4 text-stone-500" />
                      <span>{template.views.toLocaleString('vi-VN')} lượt xem</span>
                    </div>
                  </div>
                  <Link
                    href={detailPath}
                    onClick={onClose}
                    className="inline-flex items-center gap-1 text-rose-400 hover:text-rose-300 font-semibold"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Trang chi tiết</span>
                  </Link>
                </div>

                {/* 8 Key Features (2-Column Compact Grid) */}
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400 block mb-2">
                    Tính năng tích hợp sẵn
                  </span>
                  <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11.5px] text-stone-300">
                    {[
                      'Kéo-thả tự do Studio',
                      '60+ nền vân giấy & nhung',
                      'Mở phong bì 3D & nhạc nền',
                      'Album ảnh cưới sắc nét',
                      'Bản đồ chỉ đường GPS',
                      'Hộp mừng cưới VietQR',
                      'Xác nhận tham dự RSVP',
                      'Sổ lưu bút lời chúc',
                    ].map((feat) => (
                      <li key={feat} className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span className="truncate">{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Scan QR on Mobile Box (Desktop & Tablet) */}
                <div className="hidden sm:flex items-center gap-3 p-2.5 rounded-2xl bg-stone-950/70 border border-stone-800">
                  <QrCodeSvg
                    value={fullDemoQrUrl}
                    size={84}
                    className="w-20 h-20 rounded-xl bg-white p-1.5 shrink-0"
                  />
                  <div className="space-y-1 min-w-0">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Smartphone className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      <span>Quét mã xem trên điện thoại</span>
                    </span>
                    <p className="text-[11px] text-stone-400 leading-snug">
                      Mở camera điện thoại quét QR để trải nghiệm hiệu ứng mở phong bì &amp; nhạc nền thực tế.
                    </p>
                  </div>
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="space-y-2 pt-2 border-t border-stone-800/80">
                <p className="text-[11px] text-center text-stone-400">
                  Miễn phí trải nghiệm 30 ngày (300 lượt xem) • Đổi mẫu thoải mái
                </p>

                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href={`/editor/studio?template=${encodeURIComponent(slugOrId)}`}
                    className="py-3 px-3 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white font-bold text-xs shadow-lg shadow-rose-600/25 flex items-center justify-center gap-1.5 transition-transform active:scale-98 whitespace-nowrap"
                  >
                    <Palette className="w-3.5 h-3.5 shrink-0" />
                    <span>Tạo thiệp ngay</span>
                  </Link>

                  <a
                    href={demoPath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3 px-3 rounded-xl bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-100 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                    <span>Xem Demo thật</span>
                  </a>
                </div>

                {template.tier === 'PREMIUM' && !isUnlocked && (
                  <div className="flex gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        openUpgradeModal({
                          defaultType: 'SINGLE_TEMPLATE_VIP',
                          templateId: template.id,
                          templateName: template.name,
                          templatePrice: template.price,
                        });
                      }}
                      className="flex-1 py-2 px-3 rounded-xl bg-purple-600/20 hover:bg-purple-600 border border-purple-500/40 text-purple-300 hover:text-white font-semibold text-[11px] flex items-center justify-center gap-1 transition-all cursor-pointer"
                    >
                      <span>Mua Lẻ (30k)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        openUpgradeModal({
                          defaultType: 'PLAN_COMPLETE_899K',
                        });
                      }}
                      className="flex-1 py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-[11px] flex items-center justify-center gap-1 shadow-md shadow-amber-500/20 transition-all cursor-pointer"
                    >
                      <Crown className="w-3.5 h-3.5" />
                      <span>Mở VIP (từ 899k)</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
