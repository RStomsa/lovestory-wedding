'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Flower2, Loader2, Search, X } from 'lucide-react';
import { resolveStudioAssetUrl } from '@/lib/studioUtils';

interface GraphicAssetItem {
  id: string;
  name: string;
  src: string;
  category: string;
  subCategory?: string;
  folder?: string;
}

interface BackgroundGraphicMotifPickerProps {
  currentSrc?: string;
  onSelectMotif: (graphic: { src: string; name: string }) => void;
  compact?: boolean;
}

let cachedGraphics: GraphicAssetItem[] | null = null;
let inflightFetch: Promise<GraphicAssetItem[]> | null = null;

async function fetchGraphicsCatalog(): Promise<GraphicAssetItem[]> {
  if (cachedGraphics) return cachedGraphics;
  if (!inflightFetch) {
    inflightFetch = fetch('/api/studio/assets', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const list = Array.isArray(data?.graphics)
          ? (data.graphics as GraphicAssetItem[])
          : [];
        if (list.length > 0) {
          cachedGraphics = list;
        }
        return list;
      })
      .catch(() => [])
      .finally(() => {
        inflightFetch = null;
      });
  }
  return inflightFetch;
}

const PAGE_SIZE = 24;

export default function BackgroundGraphicMotifPicker({
  currentSrc,
  onSelectMotif,
  compact = false,
}: BackgroundGraphicMotifPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [graphics, setGraphics] = useState<GraphicAssetItem[]>(() => cachedGraphics || []);
  const [search, setSearch] = useState('');
  const [selectedFolder, setSelectedFolder] = useState<string>('all');
  const [visibleLimit, setVisibleLimit] = useState<number>(PAGE_SIZE);

  useEffect(() => {
    if (!isOpen || graphics.length > 0) return;
    let mounted = true;
    setIsLoading(true);
    fetchGraphicsCatalog()
      .then((items) => {
        if (mounted) {
          setGraphics(items);
        }
      })
      .finally(() => {
        if (mounted) {
          setIsLoading(false);
        }
      });
    return () => {
      mounted = false;
    };
  }, [isOpen, graphics.length]);

  const folderOptions = useMemo(() => {
    const counts = new Map<string, number>();
    graphics.forEach((item) => {
      const label = (item.folder || item.subCategory || item.category || 'Khác').trim();
      counts.set(label, (counts.get(label) || 0) + 1);
    });
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 12);
  }, [graphics]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return graphics.filter((item) => {
      const itemFolder = (item.folder || item.subCategory || item.category || 'Khác').trim();
      if (selectedFolder !== 'all' && itemFolder !== selectedFolder) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        itemFolder.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [graphics, search, selectedFolder]);

  const visibleItems = useMemo(
    () => filtered.slice(0, visibleLimit),
    [filtered, visibleLimit]
  );

  return (
    <div className="rounded-xl border border-rose-200/80 dark:border-rose-900/50 bg-white/90 dark:bg-stone-900/80 overflow-hidden">
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className={`w-full flex items-center justify-between gap-2 px-3 ${
          compact ? 'py-2' : 'py-2.5'
        } text-left hover:bg-rose-50/70 dark:hover:bg-rose-950/30 transition-colors cursor-pointer`}
      >
        <span className="flex items-center gap-1.5 text-[11px] font-bold text-rose-700 dark:text-rose-300">
          <Flower2 className="w-3.5 h-3.5 shrink-0" />
          <span>Chọn hoa văn từ kho đồ hoạ</span>
        </span>
        <span className="flex items-center gap-1 text-[10px] text-stone-400">
          {graphics.length > 0 && <span>{graphics.length} mẫu</span>}
          {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </span>
      </button>

      {isOpen && (
        <div className="p-2.5 pt-2 border-t border-stone-100 dark:border-stone-800 space-y-2">
          {/* Search Bar */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setVisibleLimit(PAGE_SIZE);
              }}
              placeholder="Tìm hoa, lá, trái tim, hoa văn..."
              className="w-full pl-8 pr-7 py-1.5 rounded-lg bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-[11px] text-stone-800 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none focus:border-rose-400"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setVisibleLimit(PAGE_SIZE);
                }}
                aria-label="Xoá từ khoá"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Folder Filter Pills */}
          {folderOptions.length > 0 && (
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5">
              <button
                type="button"
                onClick={() => {
                  setSelectedFolder('all');
                  setVisibleLimit(PAGE_SIZE);
                }}
                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  selectedFolder === 'all'
                    ? 'bg-rose-600 text-white'
                    : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-200'
                }`}
              >
                Tất cả ({graphics.length})
              </button>
              {folderOptions.map((f) => (
                <button
                  key={f.name}
                  type="button"
                  onClick={() => {
                    setSelectedFolder(f.name);
                    setVisibleLimit(PAGE_SIZE);
                  }}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    selectedFolder === f.name
                      ? 'bg-rose-600 text-white'
                      : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-200'
                  }`}
                >
                  {f.name} ({f.count})
                </button>
              ))}
            </div>
          )}

          {/* Content Grid */}
          {isLoading ? (
            <div className="py-6 flex items-center justify-center gap-2 text-[11px] text-stone-500">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-rose-500" />
              <span>Đang tải kho đồ hoạ...</span>
            </div>
          ) : visibleItems.length === 0 ? (
            <div className="py-5 text-center text-[11px] text-stone-500">
              Không tìm thấy hoa văn nào khớp từ khoá hiện tại.
            </div>
          ) : (
            <div className="space-y-2">
              <div className="grid grid-cols-4 gap-1.5 max-h-60 overflow-y-auto pr-0.5">
                {visibleItems.map((item) => {
                  const isActive = currentSrc === item.src;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectMotif({ src: item.src, name: item.name })}
                      title={`Chọn "${item.name}" rải làm hoa văn nền`}
                      aria-label={item.name}
                      aria-pressed={isActive}
                      className={`aspect-square rounded-lg p-1.5 bg-stone-50 dark:bg-stone-800 border-2 overflow-hidden transition-all cursor-pointer flex items-center justify-center ${
                        isActive
                          ? 'border-rose-500 ring-2 ring-rose-500/25'
                          : 'border-stone-200/80 dark:border-stone-700 hover:border-rose-300'
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={resolveStudioAssetUrl(item.src)}
                        alt={item.name}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-contain"
                      />
                    </button>
                  );
                })}
              </div>

              {filtered.length > visibleLimit && (
                <button
                  type="button"
                  onClick={() => setVisibleLimit((n) => n + PAGE_SIZE)}
                  className="w-full py-1.5 rounded-lg bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-[10.5px] font-semibold text-stone-700 dark:text-stone-300 transition-colors cursor-pointer"
                >
                  Xem thêm ({filtered.length - visibleLimit} mẫu nữa)
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
