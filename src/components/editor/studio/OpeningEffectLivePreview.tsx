'use client';

import React, { useEffect, useState } from 'react';
import { RotateCcw, Sparkles, Play } from 'lucide-react';
import EnvelopeOpeningEffect from '@/components/common/EnvelopeOpeningEffect';
import CurtainOpeningEffect from '@/components/common/CurtainOpeningEffect';
import ExtraOpeningEffects from '@/components/common/ExtraOpeningEffects';
import { resolveStudioAssetUrl } from '@/lib/studioUtils';

interface OpeningEffectLivePreviewProps {
  effectType?: 'envelope' | 'curtain' | 'paper_fold' | 'doors' | 'fade' | 'book';
  coverId?: string;
  curtainColor?: 'red' | 'blue' | 'pink';
  groomName?: string;
  brideName?: string;
  weddingDate?: string;
  cardBackground?: string;
  cardBackgroundImage?: string;
  compact?: boolean;
}

const EFFECT_LABELS: Record<'envelope' | 'curtain' | 'paper_fold' | 'doors' | 'fade' | 'book', string> = {
  envelope: 'Phong bì 3D',
  curtain: 'Rèm mở',
  paper_fold: 'Mở thiệp giấy',
  doors: 'Cửa đôi Hỷ',
  fade: 'Màn sương tan',
  book: 'Lật trang',
};

export default function OpeningEffectLivePreview({
  effectType = 'envelope',
  coverId = 'default',
  curtainColor = 'red',
  groomName = 'Chú Rể',
  brideName = 'Cô Dâu',
  weddingDate = '28/11/2026',
  cardBackground = '#FAF7F2',
  cardBackgroundImage,
  compact = false,
}: OpeningEffectLivePreviewProps) {
  const [playVersion, setPlayVersion] = useState(0);
  const [hasOpened, setHasOpened] = useState(false);

  // Reset stage whenever user switches opening effect, cover style, or curtain color
  useEffect(() => {
    setPlayVersion((v) => v + 1);
    setHasOpened(false);
  }, [effectType, coverId, curtainColor]);

  const handleReplay = () => {
    setPlayVersion((v) => v + 1);
    setHasOpened(false);
  };

  const resolvedBgUrl = cardBackgroundImage ? resolveStudioAssetUrl(cardBackgroundImage) : '';

  return (
    <div className="space-y-2 rounded-2xl border border-stone-200 dark:border-stone-700 bg-stone-50/80 dark:bg-stone-900/60 p-2.5 sm:p-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Sparkles className="w-3.5 h-3.5 text-rose-500 shrink-0" />
          <span className="text-[11px] font-bold text-stone-700 dark:text-stone-200 truncate">
            Xem trước trực tiếp: {EFFECT_LABELS[effectType]}
          </span>
        </div>

        <button
          type="button"
          onClick={handleReplay}
          className="px-2.5 py-1 rounded-full bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 hover:border-rose-400 text-[10.5px] font-semibold text-stone-700 dark:text-stone-200 flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
        >
          <RotateCcw className="w-3 h-3 text-rose-500" />
          <span>Phát lại</span>
        </button>
      </div>

      {/* Contained Interactive Preview Stage */}
      <div
        className={`relative w-full overflow-hidden rounded-xl border border-stone-200 dark:border-stone-800 shadow-inner ${
          compact ? 'h-[235px]' : 'h-[265px] sm:h-[295px]'
        }`}
        style={{ background: cardBackground }}
      >
        {resolvedBgUrl && (
          <div
            className="pointer-events-none absolute inset-0 opacity-30 bg-cover bg-center"
            style={{ backgroundImage: `url("${resolvedBgUrl}")` }}
          />
        )}

        {/* Revealed Inner Invitation Preview underneath the opening effect */}
        <div className="relative z-0 w-full h-full flex flex-col items-center justify-center text-center p-5 select-none">
          <span className="text-[10px] uppercase tracking-[0.25em] text-rose-600/80 font-semibold mb-1">
            Lễ Thành Hôn • LoveStory
          </span>
          <h3 className="font-serif text-xl sm:text-2xl font-bold text-stone-800 dark:text-stone-100 leading-snug">
            {groomName} &amp; {brideName}
          </h3>
          <p className="text-[11px] text-stone-500 dark:text-stone-400 font-mono mt-1">
            {weddingDate}
          </p>

          {hasOpened && (
            <button
              type="button"
              onClick={handleReplay}
              className="mt-4 px-3.5 py-1.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-semibold shadow-sm flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Play className="w-3 h-3 fill-white" />
              <span>Xem lại hiệu ứng mở thiệp</span>
            </button>
          )}
        </div>

        {/* Live Opening Animation Layer */}
        {effectType === 'curtain' ? (
          <CurtainOpeningEffect
            key={`live-curtain-${curtainColor}-${playVersion}`}
            contained
            color={curtainColor}
            guestName="Khách Mời Danh Dự"
            subtitle={`${groomName} & ${brideName}`}
            onOpen={() => setHasOpened(true)}
          />
        ) : effectType === 'paper_fold' ||
          effectType === 'doors' ||
          effectType === 'fade' ||
          effectType === 'book' ? (
          <ExtraOpeningEffects
            key={`live-extra-${effectType}-${playVersion}`}
            contained
            effectType={effectType}
            guestName="Khách Mời Danh Dự"
            groomName={groomName}
            brideName={brideName}
            onOpen={() => setHasOpened(true)}
          />
        ) : (
          <EnvelopeOpeningEffect
            key={`live-env-${coverId}-${playVersion}`}
            contained
            coverId={coverId}
            guestName="Khách Mời Danh Dự"
            groomName={groomName}
            brideName={brideName}
            weddingDate={weddingDate}
            onOpen={() => setHasOpened(true)}
          />
        )}
      </div>

      <p className="text-[10.5px] text-stone-500 dark:text-stone-400 text-center">
        Chạm trực tiếp vào phong bì / cánh rèm / trang thiệp phía trên để xem thử hiệu ứng mở.
      </p>
    </div>
  );
}
