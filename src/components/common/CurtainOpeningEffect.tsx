'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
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

  const handleOpen = () => {
    if (isOpen) return;
    setIsOpen(true);
    if (onOpen) {
      setTimeout(() => {
        onOpen();
      }, 1200);
    }
  };

  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, delay: 0.7 }}
          className={`${contained ? 'absolute inset-0 z-20' : 'fixed inset-0 z-50'} overflow-hidden pointer-events-auto flex items-center justify-center select-none`}
        >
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
          {/* Left Curtain */}
          <motion.div
            initial={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 1.2, ease: [0.77, 0, 0.175, 1] }}
            className="absolute top-0 left-0 w-1/2 h-full z-10 bg-cover bg-right shadow-2xl"
            style={{
              backgroundImage: `url(${leftCurtain})`,
              backgroundSize: 'cover',
              backgroundPosition: 'right center',
            }}
          />

          {/* Right Curtain */}
          <motion.div
            initial={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 1.2, ease: [0.77, 0, 0.175, 1] }}
            className="absolute top-0 right-0 w-1/2 h-full z-10 bg-cover bg-left shadow-2xl"
            style={{
              backgroundImage: `url(${rightCurtain})`,
              backgroundSize: 'cover',
              backgroundPosition: 'left center',
            }}
          />

          {/* Center Seal / Invitation Badge */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.5, opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="relative z-20 flex flex-col items-center justify-center text-center p-6 max-w-xs"
          >
            {/* Wax Seal with pulsating glow */}
            <div
              onClick={handleOpen}
              className="cursor-pointer group flex flex-col items-center gap-3 transition-transform active:scale-95 hover:scale-105"
            >
              <div className={`relative ${contained ? 'w-14 h-14' : 'w-24 h-24'} drop-shadow-[0_10px_20px_rgba(0,0,0,0.6)]`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/wedding/plugins/wax-seal.webp"
                  alt="Wax Seal"
                  className="w-full h-full object-contain filter drop-shadow-md animate-pulse"
                />
              </div>

              <div className="bg-black/60 backdrop-blur-md px-5 py-2 rounded-full border border-amber-300/40 shadow-xl text-center">
                <span className="text-amber-200 text-xs font-serif tracking-widest uppercase block font-semibold">
                  Chạm để mở thiệp
                </span>
              </div>
            </div>

            {/* Couple names & guest mention */}
            <div className="mt-3 space-y-1">
              <span className="text-[11px] uppercase tracking-widest text-amber-100/80 font-medium">
                {title}
              </span>
              <h2 className={`font-serif ${contained ? 'text-lg' : 'text-2xl'} text-white font-bold drop-shadow-md`}>
                {subtitle}
              </h2>
              {guestName && (
                <p className="text-xs text-amber-200/90 font-serif italic mt-1 bg-black/40 px-3 py-1 rounded-full backdrop-blur-sm">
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
