'use client';

import React, { useState, useRef } from 'react';
import { ChevronUp, ChevronDown, Image as ImageIcon } from 'lucide-react';
import { useStudioStore } from './studioStore';

export default function StudioQuickPhotoBar() {
  const { elements, selectedId, selectElement, updateElement } = useStudioStore();
  const [isOpen, setIsOpen] = useState(true);
  const [replacingId, setReplacingId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Extract all image elements on the canvas
  const imageElements = elements.filter((el) => el.type === 'image' && el.src);

  const handlePhotoClick = (elId: string) => {
    selectElement(elId);
    // Smooth scroll the canvas to this element
    const node = document.getElementById(`canvas-node-${elId}`);
    if (node) {
      node.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleDoubleClick = (elId: string) => {
    setReplacingId(elId);
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !replacingId) return;

    const reader = new FileReader();
    reader.onload = () => {
      updateElement(replacingId, { src: reader.result as string }, true);
      setReplacingId(null);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  if (imageElements.length === 0) return null;

  return (
    <div className="w-full z-30 bg-white/95 dark:bg-stone-900/95 backdrop-blur-md border-t border-stone-200 dark:border-stone-800 shadow-lg transition-all flex-shrink-0">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />

      {/* Compact Floating Pill Header (Matches reference "Thay ảnh nhanh v") */}
      <div className="px-3 py-1 flex items-center justify-between border-b border-stone-100 dark:border-stone-800/80">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-[11px] font-semibold text-stone-700 dark:text-stone-200 transition-colors cursor-pointer"
        >
          <ImageIcon className="w-3 h-3 text-rose-500" />
          <span>Thay ảnh nhanh</span>
          {isOpen ? <ChevronDown className="w-3 h-3 text-stone-400" /> : <ChevronUp className="w-3 h-3 text-stone-400" />}
        </button>

        <span className="text-[10px] font-medium text-stone-400">
          {imageElements.length} ảnh • Nháy đúp để đổi
        </span>
      </div>

      {/* Slim Horizontal Photo Strip */}
      {isOpen && (
        <div className="px-3 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {imageElements.map((imgEl, idx) => {
            const isSelected = selectedId === imgEl.id;
            return (
              <div
                key={imgEl.id}
                onClick={() => handlePhotoClick(imgEl.id)}
                onDoubleClick={() => handleDoubleClick(imgEl.id)}
                className={`group relative flex-shrink-0 w-13 h-13 rounded-xl overflow-hidden cursor-pointer border-2 transition-all shadow-2xs ${
                  isSelected
                    ? 'border-rose-500 ring-2 ring-rose-400/35 scale-105'
                    : 'border-stone-200 dark:border-stone-700 hover:border-rose-400'
                }`}
                title="Chạm để cuộn đến ảnh; Nháy đúp để thay ảnh mới"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imgEl.src}
                  alt={`Ảnh ${idx + 1}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
                <span className="absolute top-0.5 left-0.5 text-[8px] font-bold text-white bg-amber-500/90 px-1 rounded">
                  Mẫu
                </span>
                <span className="absolute inset-x-0 bottom-0 text-[9px] font-medium text-white bg-black/55 text-center truncate px-0.5 py-0.2">
                  Ảnh {idx + 1}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
