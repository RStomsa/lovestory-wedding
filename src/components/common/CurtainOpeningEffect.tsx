'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

interface CurtainOpeningEffectProps {
  color?: 'red' | 'blue' | 'pink';
  title?: string;
  subtitle?: string;
  guestName?: string;
  onOpen?: () => void;
  onClose?: () => void;
  contained?: boolean;
}

const CURTAIN_THEME: Record<
  'red' | 'blue' | 'pink',
  {
    backdropClass: string;
    titleClass: string;
    subtitleClass: string;
    pillClass: string;
    guestPillClass: string;
  }
> = {
  red: {
    backdropClass: 'bg-[#7d141d]/95',
    titleClass: 'text-amber-100/90',
    subtitleClass: 'text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]',
    pillClass: 'bg-black/65 border-amber-300/60 text-amber-200 shadow-xl',
    guestPillClass: 'bg-black/55 text-amber-100 border border-amber-300/35',
  },
  pink: {
    backdropClass: 'bg-[#fff2f6]/95',
    titleClass: 'text-rose-700/80',
    subtitleClass: 'text-rose-950 drop-shadow-xs',
    pillClass: 'bg-rose-600/95 border-rose-300/70 text-white shadow-lg',
    guestPillClass: 'bg-white/85 text-rose-800 border border-rose-200',
  },
  blue: {
    backdropClass: 'bg-[#eef6ff]/95',
    titleClass: 'text-sky-800/80',
    subtitleClass: 'text-slate-900 drop-shadow-xs',
    pillClass: 'bg-sky-700/95 border-sky-300/70 text-white shadow-lg',
    guestPillClass: 'bg-white/85 text-sky-900 border border-sky-200',
  },
};

export default function CurtainOpeningEffect({
  color = 'red',
  title = 'Lễ Thành Hôn',
  subtitle = 'Chú Rể & Cô Dâu',
  guestName,
  onOpen,
  onClose,
  contained = false,
}: CurtainOpeningEffectProps) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (contained || !onClose || isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [contained, onClose, isOpen]);

  const leftCurtain = `/assets/wedding/opening-effects/curtain-${color}-left.webp`;
  const rightCurtain = `/assets/wedding/opening-effects/curtain-${color}-right.webp`;
  const palette = CURTAIN_THEME[color] || CURTAIN_THEME.red;

  const handleOpen = () => {
    if (isOpen) return;
    setIsOpen(true);
    if (onOpen) {
      setTimeout(() => {
        onOpen();
      }, 1100);
    }
  };

  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7, delay: 0.45 }}
          onClick={handleOpen}
          className={`${contained ? 'absolute inset-0 z-20' : 'fixed inset-0 z-50'} overflow-hidden pointer-events-auto flex items-center justify-center select-none cursor-pointer`}
        >
          {/* Matching Backdrop so inner invitation never bleeds through curtain alpha before opening */}
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, delay: 0.25 }}
            className={`pointer-events-none absolute inset-0 z-0 ${palette.backdropClass}`}
          />

          {onClose && !isOpen && !contained && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              className="absolute top-4 right-4 sm:top-6 sm:right-6 z-[60] py-2 px-3.5 rounded-full bg-black/60 hover:bg-black/80 text-white backdrop-blur-md border border-white/20 shadow-xl active:scale-95 transition-all flex items-center gap-1.5 text-xs font-bold pointer-events-auto cursor-pointer"
              title="Đóng xem trước"
            >
              <X className="w-4 h-4 text-white" />
              <span>Đóng xem trước</span>
            </button>
          )}

          {/* Full-width Half-Masked Left Curtain (0-50% opaque, aligns flush at center 50%) */}
          <motion.div
            initial={{ x: 0 }}
            exit={{ x: '-65%' }}
            transition={{ duration: 1.15, ease: [0.77, 0, 0.175, 1] }}
            className="pointer-events-none absolute inset-0 w-full h-full z-10 bg-no-repeat"
            style={{
              backgroundImage: `url(${leftCurtain})`,
              backgroundSize: '100% 100%',
              backgroundPosition: 'center center',
            }}
          />

          {/* Full-width Half-Masked Right Curtain (50-100% opaque, aligns flush at center 50%) */}
          <motion.div
            initial={{ x: 0 }}
            exit={{ x: '65%' }}
            transition={{ duration: 1.15, ease: [0.77, 0, 0.175, 1] }}
            className="pointer-events-none absolute inset-0 w-full h-full z-10 bg-no-repeat"
            style={{
              backgroundImage: `url(${rightCurtain})`,
              backgroundSize: '100% 100%',
              backgroundPosition: 'center center',
            }}
          />

          {/* Center Seal / Invitation Badge */}
          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ duration: 0.35 }}
            className={`relative z-20 flex flex-col items-center justify-center text-center p-4 max-w-xs ${
              color === 'red' ? (contained ? 'pt-24' : 'pt-44') : ''
            }`}
          >
            {/* Wax Seal for pink & blue cloud curtains (red already renders central Double Happiness emblem) */}
            {color !== 'red' && (
              <div className="mb-2.5 flex flex-col items-center transition-transform hover:scale-105">
                <div className={`relative ${contained ? 'w-14 h-14' : 'w-20 h-20'} drop-shadow-[0_10px_20px_rgba(0,0,0,0.28)]`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/assets/wedding/plugins/wax-seal.webp"
                    alt="Wax Seal"
                    className="w-full h-full object-contain filter drop-shadow-md animate-pulse"
                  />
                </div>
              </div>
            )}

            <div className={`backdrop-blur-md px-4 py-1.5 rounded-full border text-center ${palette.pillClass}`}>
              <span className="text-[11px] font-serif tracking-widest uppercase block font-semibold">
                Chạm để mở thiệp
              </span>
            </div>

            {/* Couple names & guest mention */}
            <div className={`mt-2.5 space-y-1 ${color === 'red' ? 'px-4 py-2 rounded-2xl bg-black/45 backdrop-blur-xs border border-amber-300/25' : ''}`}>
              <span className={`text-[10px] uppercase tracking-widest font-semibold block ${palette.titleClass}`}>
                {title}
              </span>
              <h2 className={`font-serif ${contained ? 'text-base sm:text-lg' : 'text-2xl'} font-bold ${palette.subtitleClass}`}>
                {subtitle}
              </h2>
              {guestName && (
                <p className={`text-[11px] font-serif italic mt-1 px-3 py-0.5 rounded-full backdrop-blur-sm ${palette.guestPillClass}`}>
                  Trân trọng kính mời: <strong className="font-sans font-bold">{guestName}</strong>
                </p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
