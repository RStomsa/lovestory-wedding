'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles } from 'lucide-react';

interface ExtraOpeningEffectsProps {
  effectType: 'doors' | 'fade' | 'book';
  groomName?: string;
  brideName?: string;
  guestName?: string;
  onOpen?: () => void;
  onClose?: () => void;
  contained?: boolean;
}

export default function ExtraOpeningEffects({
  effectType,
  groomName = 'Chú Rể',
  brideName = 'Cô Dâu',
  guestName,
  onOpen,
  onClose,
  contained = false,
}: ExtraOpeningEffectsProps) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (contained || !onClose || isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [contained, onClose, isOpen]);

  const handleOpen = () => {
    if (isOpen) return;
    setIsOpen(true);
    if (onOpen) {
      setTimeout(() => {
        onOpen();
      }, 950);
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
          {onClose && !contained && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              className="absolute top-4 right-4 sm:top-6 sm:right-6 z-[60] py-2 px-3.5 rounded-full bg-black/60 hover:bg-black/80 text-white backdrop-blur-md border border-white/20 shadow-xl active:scale-95 transition-all flex items-center gap-1.5 text-xs font-bold cursor-pointer"
              title="Đóng xem trước"
            >
              <X className="w-4 h-4 text-white" />
              <span>Đóng xem trước</span>
            </button>
          )}

          {effectType === 'doors' && (
            <>
              <motion.div
                initial={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ duration: 0.95, ease: [0.77, 0, 0.175, 1] }}
                className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-[#5c101b] to-[#8b1e2f] border-r-2 border-amber-400/60 shadow-2xl flex items-center justify-end pr-3"
              >
                <div className="w-3 h-16 rounded-full bg-amber-300/80 shadow-inner border border-amber-100/60" />
              </motion.div>
              <motion.div
                initial={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ duration: 0.95, ease: [0.77, 0, 0.175, 1] }}
                className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-[#5c101b] to-[#8b1e2f] border-l-2 border-amber-400/60 shadow-2xl flex items-center justify-start pl-3"
              >
                <div className="w-3 h-16 rounded-full bg-amber-300/80 shadow-inner border border-amber-100/60" />
              </motion.div>
              <motion.div
                exit={{ scale: 1.25, opacity: 0 }}
                transition={{ duration: 0.45 }}
                className="relative z-20 flex flex-col items-center text-center px-6"
              >
                <div className={`${contained ? 'w-14 h-14 mb-2' : 'w-20 h-20 mb-4'} rounded-full bg-amber-400/95 border-4 border-amber-200 shadow-2xl flex items-center justify-center`}>
                  <span className={`${contained ? 'text-xl' : 'text-3xl'} font-serif font-bold text-[#6e1423]`}>囍</span>
                </div>
                {guestName && (
                  <p className="text-xs sm:text-sm font-serif text-amber-200 mb-1">
                    Trân trọng kính mời: <strong className="text-white">{guestName}</strong>
                  </p>
                )}
                <h2 className={`font-serif ${contained ? 'text-lg sm:text-xl' : 'text-2xl sm:text-3xl'} font-bold text-amber-100 drop-shadow-md`}>
                  {groomName} &amp; {brideName}
                </h2>
                <span className="mt-4 px-4 py-1.5 rounded-full bg-black/35 border border-amber-300/40 text-xs text-amber-100 font-medium">
                  Chạm để mở cửa thiệp
                </span>
              </motion.div>
            </>
          )}

          {effectType === 'fade' && (
            <motion.div
              exit={{ opacity: 0, scale: 1.08, filter: 'blur(12px)' }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
              className="absolute inset-0 bg-gradient-to-b from-stone-950/95 via-rose-950/90 to-stone-950/95 backdrop-blur-xl flex flex-col items-center justify-center p-6 text-center"
            >
              <Sparkles className="w-8 h-8 text-amber-300 mb-3 animate-pulse" />
              <span className="text-[11px] uppercase tracking-[0.35em] text-amber-200/80 mb-2">
                Wedding Invitation
              </span>
              <h2 className={`font-serif ${contained ? 'text-xl sm:text-2xl' : 'text-3xl sm:text-4xl'} font-bold text-white tracking-wide drop-shadow-lg`}>
                {groomName} &amp; {brideName}
              </h2>
              {guestName && (
                <p className="mt-2 text-xs sm:text-sm text-rose-200 font-serif">
                  Kính mời: <strong className="text-amber-200">{guestName}</strong>
                </p>
              )}
              <span className="mt-4 px-5 py-2 rounded-full bg-white/10 border border-white/25 text-xs text-white font-semibold">
                Chạm để mở thiệp
              </span>
            </motion.div>
          )}

          {effectType === 'book' && (
            <div className="absolute inset-0 bg-stone-950/85 backdrop-blur-md flex items-center justify-center p-4" style={{ perspective: '1400px' }}>
              <motion.div
                initial={{ rotateY: 0 }}
                exit={{ rotateY: -105, opacity: 0 }}
                transition={{ duration: 0.95, ease: [0.645, 0.045, 0.355, 1] }}
                style={{ transformOrigin: 'left center' }}
                className={`w-full ${contained ? 'max-w-[175px] p-3.5' : 'max-w-[340px] p-6'} aspect-[3/4] rounded-r-2xl rounded-l-md bg-gradient-to-br from-[#faf5ee] to-[#efe4d4] border-2 border-amber-700/30 shadow-2xl flex flex-col items-center justify-between text-center`}
              >
                <span className="text-[10px] uppercase tracking-[0.3em] text-amber-800/70 font-semibold">
                  Thiệp Mời Cưới
                </span>
                <div>
                  <h2 className={`font-serif ${contained ? 'text-lg' : 'text-3xl'} font-bold text-stone-800 leading-snug`}>
                    {groomName}
                    <span className={`block text-rose-600 ${contained ? 'text-sm my-0.5' : 'text-xl my-1'}`}>&amp;</span>
                    {brideName}
                  </h2>
                  {guestName && (
                    <p className="mt-3 text-xs text-stone-600 font-serif">
                      Kính gửi: <strong className="text-rose-700">{guestName}</strong>
                    </p>
                  )}
                </div>
                <span className="px-4 py-1.5 rounded-full bg-rose-600 text-white text-xs font-semibold shadow-sm">
                  Chạm để lật mở trang thiệp
                </span>
              </motion.div>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
