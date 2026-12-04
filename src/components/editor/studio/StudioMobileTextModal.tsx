'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { X, Check } from 'lucide-react';
import { useStudioStore } from './studioStore';
import { STUDIO_FONTS, resolveFontFamily, loadCustomFontFile } from '@/lib/studioFonts';

export default function StudioMobileTextModal() {
  const {
    textEditModalElementId,
    setTextEditModalElementId,
    elements,
    updateElement,
  } = useStudioStore();

  const element = elements.find((e) => e.id === textEditModalElementId && e.type === 'text');

  const [text, setText] = useState('');
  const [fontFamily, setFontFamily] = useState('Playfair Display');
  const [fontSize, setFontSize] = useState(18);
  const [color, setColor] = useState('#8C7355');
  const [foilEffect, setFoilEffect] = useState<string>('none');
  const [textEffect, setTextEffect] = useState<string>('none');

  const initialElementRef = useRef<{
    text?: string;
    fontFamily?: string;
    fontSize?: number;
    color?: string;
    foilEffect?: any;
    textEffect?: any;
  } | null>(null);

  useEffect(() => {
    if (element) {
      initialElementRef.current = {
        text: element.text,
        fontFamily: element.fontFamily,
        fontSize: element.fontSize,
        color: element.color,
        foilEffect: element.foilEffect,
        textEffect: element.textEffect,
      };
      setText(element.text || '');
      setFontFamily(element.fontFamily || 'Playfair Display');
      setFontSize(element.fontSize || 18);
      setColor(element.color || '#8C7355');
      setFoilEffect(element.foilEffect || 'none');
      setTextEffect(element.textEffect || 'none');
    }
  }, [textEditModalElementId]);

  // Ensure current font's Google Font or custom font file is loaded immediately
  useEffect(() => {
    if (fontFamily) {
      const clean = fontFamily.split(',')[0].trim().replace(/^['"]+|['"]+$/g, '');
      const foundFont = STUDIO_FONTS.find(
        (f) => f.name.toLowerCase() === clean.toLowerCase() || f.id.toLowerCase() === clean.toLowerCase()
      );
      if (foundFont) {
        if (foundFont.fileUrl) {
          loadCustomFontFile(foundFont.name, foundFont.fileUrl).catch(() => {});
        } else if (foundFont.googleFont && typeof document !== 'undefined') {
          const linkId = `google-font-${foundFont.id}`;
          if (!document.getElementById(linkId)) {
            const link = document.createElement('link');
            link.id = linkId;
            link.rel = 'stylesheet';
            const familyParam = foundFont.googleFont.includes(':') ? foundFont.googleFont : `${foundFont.googleFont}:wght@400;600;700`;
            link.href = `https://fonts.googleapis.com/css2?family=${familyParam}&display=swap`;
            document.head.appendChild(link);
          }
        }
      }
    }
  }, [fontFamily]);

  const normalizedFontValue = useMemo(() => {
    const clean = fontFamily.split(',')[0].trim().replace(/^['"]+|['"]+$/g, '');
    const matched = STUDIO_FONTS.find(
      (f) => f.name.toLowerCase() === clean.toLowerCase() || f.id.toLowerCase() === clean.toLowerCase()
    );
    if (matched) {
      return matched.name === 'Mặc định (Sans)' ? 'sans-serif' : matched.name;
    }
    return fontFamily;
  }, [fontFamily]);

  if (!element || !textEditModalElementId) return null;

  const handleFontChange = (val: string) => {
    setFontFamily(val);
    const clean = val.split(',')[0].trim().replace(/^['"]+|['"]+$/g, '');
    const foundFont = STUDIO_FONTS.find(
      (f) => f.name.toLowerCase() === clean.toLowerCase() || f.id.toLowerCase() === clean.toLowerCase()
    );
    if (foundFont) {
      if (foundFont.fileUrl) {
        loadCustomFontFile(foundFont.name, foundFont.fileUrl).catch(() => {});
      } else if (foundFont.googleFont && typeof document !== 'undefined') {
        const linkId = `google-font-${foundFont.id}`;
        if (!document.getElementById(linkId)) {
          const link = document.createElement('link');
          link.id = linkId;
          link.rel = 'stylesheet';
          const familyParam = foundFont.googleFont.includes(':') ? foundFont.googleFont : `${foundFont.googleFont}:wght@400;600;700`;
          link.href = `https://fonts.googleapis.com/css2?family=${familyParam}&display=swap`;
          document.head.appendChild(link);
        }
      }
    }
    if (element) {
      updateElement(element.id, { fontFamily: val }, false);
    }
  };

  const handleTextChange = (newText: string) => {
    setText(newText);
    if (element) {
      updateElement(element.id, { text: newText }, false);
    }
  };

  const handleFontSizeChange = (newSize: number) => {
    setFontSize(newSize);
    if (element) {
      updateElement(element.id, { fontSize: newSize }, false);
    }
  };

  const handleColorChange = (newColor: string) => {
    setColor(newColor);
    if (element) {
      updateElement(element.id, { color: newColor }, false);
    }
  };

  const handleFoilChange = (newFoil: string) => {
    setFoilEffect(newFoil);
    if (element) {
      updateElement(element.id, { foilEffect: newFoil as any }, false);
    }
  };

  const handleEffectChange = (newEffect: string) => {
    setTextEffect(newEffect);
    if (element) {
      updateElement(element.id, { textEffect: newEffect as any }, false);
    }
  };

  const handleSave = () => {
    updateElement(
      element.id,
      {
        text,
        fontFamily,
        fontSize,
        color,
        foilEffect: foilEffect as any,
        textEffect: textEffect as any,
      },
      true
    );
    setTextEditModalElementId(null);
  };

  const handleCancel = () => {
    if (element && initialElementRef.current) {
      updateElement(element.id, initialElementRef.current, false);
    }
    setTextEditModalElementId(null);
  };

  const PRESET_COLORS = [
    '#8C7355', '#B26B27', '#E8D29B', '#1E293B', '#000000', '#FFFFFF',
    '#BE185D', '#E11D48', '#9F1239', '#881337', '#059669', '#0284C7',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs animate-in fade-in"
        onClick={handleCancel}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-sm bg-white dark:bg-stone-900 rounded-3xl shadow-2xl border border-stone-200 dark:border-stone-800 p-5 z-10 animate-in zoom-in-95 duration-150 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-2 border-b border-stone-100 dark:border-stone-800">
          <div>
            <h3 className="font-bold text-sm text-stone-900 dark:text-white">
              Sửa nội dung chữ
            </h3>
            <p className="text-[11px] text-stone-500 mt-0.5">
              Gõ lại nội dung hiển thị trực tiếp trên thiệp cưới
            </p>
          </div>
          <button
            onClick={handleCancel}
            className="p-1.5 rounded-full text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Text Input / Textarea */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold text-stone-600 dark:text-stone-300">
            Nội dung hiển thị
          </label>
          <textarea
            autoFocus
            rows={3}
            value={text}
            onChange={(e) => handleTextChange(e.target.value)}
            className="w-full p-3 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-2xl text-base outline-none focus:ring-2 focus:ring-rose-500 transition-all leading-relaxed"
            style={{
              fontFamily: resolveFontFamily(fontFamily),
              color: color,
            }}
            placeholder="Nhập nội dung chữ..."
          />
        </div>

        {/* Quick Style Adjustments */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          {/* Font Selector */}
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">
              Phông chữ
            </span>
            <select
              value={normalizedFontValue}
              onChange={(e) => handleFontChange(e.target.value)}
              className="w-full p-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs outline-none focus:ring-1 focus:ring-rose-500 truncate font-medium text-stone-800 dark:text-stone-200"
            >
              {STUDIO_FONTS.map((f) => {
                const fontVal = f.name === 'Mặc định (Sans)' ? 'sans-serif' : f.name;
                return (
                  <option key={f.id} value={fontVal}>
                    {f.name}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Font Size Stepper */}
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">
              Cỡ chữ
            </span>
            <div className="flex items-center justify-between bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl p-1">
              <button
                type="button"
                onClick={() => handleFontSizeChange(Math.max(10, fontSize - 2))}
                className="w-7 h-7 rounded-lg bg-white dark:bg-stone-700 flex items-center justify-center font-bold text-sm shadow-2xs active:scale-95"
              >
                -
              </button>
              <span className="text-xs font-mono font-semibold">{fontSize}px</span>
              <button
                type="button"
                onClick={() => handleFontSizeChange(Math.min(120, fontSize + 2))}
                className="w-7 h-7 rounded-lg bg-white dark:bg-stone-700 flex items-center justify-center font-bold text-sm shadow-2xs active:scale-95"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Color Palette */}
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">
              Màu chữ
            </span>
            <span className="text-[10px] font-mono font-semibold text-stone-600 dark:text-stone-300">
              {color}
            </span>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {PRESET_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => handleColorChange(c)}
                className={`w-6 h-6 rounded-full shrink-0 border transition-transform ${
                  color === c ? 'scale-110 ring-2 ring-rose-500 border-white' : 'border-stone-300 hover:scale-105'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>

        {/* Quick Foil & Text Effects */}
        <div className="space-y-1.5 pt-1">
          <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block">
            Hiệu ứng ép kim &amp; nghệ thuật
          </span>
          <div className="flex items-center gap-1 overflow-x-auto pb-1 no-scrollbar">
            {[
              { id: 'none', label: 'Thường', kind: 'foil' },
              { id: 'gold', label: 'Gold', kind: 'foil' },
              { id: 'rosegold', label: 'Vàng hồng', kind: 'foil' },
              { id: 'champagne', label: 'Champagne', kind: 'foil' },
              { id: 'emerald', label: 'Ngọc lục bảo', kind: 'foil' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleFoilChange(item.id)}
                className={`px-2 py-1 rounded-lg text-[10px] font-semibold border shrink-0 ${
                  foilEffect === item.id
                    ? 'border-rose-600 bg-rose-600 text-white'
                    : 'border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1 overflow-x-auto pb-1 no-scrollbar">
            {[
              { id: 'none', label: 'Không hiệu ứng' },
              { id: 'neon', label: 'Neon' },
              { id: 'shadow-3d', label: 'Nổi 3D' },
              { id: 'outline', label: 'Viền rỗng' },
              { id: 'gradient-sunset', label: 'Chuyển sắc' },
            ].map((fx) => (
              <button
                key={fx.id}
                type="button"
                onClick={() => handleEffectChange(fx.id)}
                className={`px-2 py-1 rounded-lg text-[10px] font-semibold border shrink-0 ${
                  textEffect === fx.id
                    ? 'border-stone-900 bg-stone-900 text-white dark:bg-rose-600 dark:border-rose-600'
                    : 'border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800'
                }`}
              >
                {fx.label}
              </button>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 pt-2">
          <button
            type="button"
            onClick={handleCancel}
            className="flex-1 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 text-xs font-semibold hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors"
          >
            Huỷ
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white text-xs font-bold shadow-md shadow-rose-600/20 active:scale-95 transition-all flex items-center justify-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            <span>Lưu</span>
          </button>
        </div>
      </div>
    </div>
  );
}
