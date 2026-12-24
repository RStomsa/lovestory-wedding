'use client';

import React, { useState, useEffect, useRef } from 'react';

function createOrnamentId(): string {
  return `fo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}
import {
  ArrowLeft,
  Check,
  Sparkles,
  Wand2,
  Palette,
  Layers,
  Sliders,
  RotateCcw,
  Plus,
  Pencil,
  Trash2,
  Loader2,
  Smartphone,
  Save,
  CopyPlus,
  Move,
  FlipHorizontal2,
  ArrowUp,
  ArrowDown,
  X,
  Camera,
  Upload,
} from 'lucide-react';
import { SystemWidgetDefinition, WidgetStylePreset } from '@/lib/widgetsService';
import StudioWidgetRenderer, { FreeOrnamentItem } from '@/components/editor/studio/StudioWidgetRenderer';
import { CanvasElement } from '@/components/editor/studio/studioTypes';
import { GRAPHICS_CATALOG, GraphicSticker } from '@/data/graphicsCatalog';
import { resolveStudioAssetUrl } from '@/lib/studioUtils';
import { analyzeImageDataUrl } from '@/lib/ai/imagePaletteAnalysis';

interface StandaloneWidgetEditorProps {
  widgets: SystemWidgetDefinition[];
  initialWidgetId: string;
  onBackToList: () => void;
  onWidgetsUpdated: (updater: (prev: SystemWidgetDefinition[]) => SystemWidgetDefinition[]) => void;
  showToast: (text: string, type?: 'success' | 'error') => void;
}

const STAGE_BACKGROUNDS = [
  { hex: '#FAF7F2', label: 'Kem Sứ', dark: false },
  { hex: '#FFFFFF', label: 'Trắng', dark: false },
  { hex: '#FFF1F2', label: 'Phấn Hồng', dark: false },
  { hex: '#1F2E28', label: 'Ngọc Lục Bảo', dark: true },
  { hex: '#0F172A', label: 'Nocturne', dark: true },
];

export default function StandaloneWidgetEditor({
  widgets,
  initialWidgetId,
  onBackToList,
  onWidgetsUpdated,
  showToast,
}: StandaloneWidgetEditorProps) {
  const [activeWidgetId, setActiveWidgetId] = useState<string>(initialWidgetId);
  const currentWidget = widgets.find((w) => w.id === activeWidgetId) || widgets[0];

  const [configForm, setConfigForm] = useState<Record<string, any>>({});
  const [selectedStyleId, setSelectedStyleId] = useState<string>('');
  const [widgetWidth, setWidgetWidth] = useState<number>(420);
  const [widgetHeight, setWidgetHeight] = useState<number>(300);
  const [entranceAnim, setEntranceAnim] = useState<string>('slide-up');
  const [continuousAnim, setContinuousAnim] = useState<string>('none');
  const [activeTab, setActiveTab] = useState<'design' | 'content' | 'motion'>('design');

  // Preview stage state
  const [stageBg, setStageBg] = useState<string>('#FAF7F2');
  const [stageWidthMode, setStageWidthMode] = useState<'narrow' | 'standard' | 'full'>('standard');
  const [previewKey, setPreviewKey] = useState<number>(0);
  const [isSaving, setIsSaving] = useState(false);

  // Style CRUD state
  const [isAddingStyle, setIsAddingStyle] = useState(false);
  const [newStyleForm, setNewStyleForm] = useState({ id: '', name: '', desc: '', baseLayout: '' });
  const [editingStyleId, setEditingStyleId] = useState<string | null>(null);
  const [editStyleForm, setEditStyleForm] = useState({ name: '', desc: '' });

  // Admin AI state inside dedicated Widget Editor
  const [aiMode, setAiMode] = useState<'vision' | 'variants' | 'copilot'>('vision');
  const [aiPrompt, setAiPrompt] = useState('');
  const [isRunningAi, setIsRunningAi] = useState(false);
  const [aiVariants, setAiVariants] = useState<any[]>([]);
  const [aiAppliedList, setAiAppliedList] = useState<string[]>([]);
  const [aiModelBadge, setAiModelBadge] = useState<string | null>(null);
  const [refImageDataUrl, setRefImageDataUrl] = useState<string>('');
  const [extractedNotes, setExtractedNotes] = useState<string>('');
  const [savingAiId, setSavingAiId] = useState<string | null>(null);
  const refImageInputRef = useRef<HTMLInputElement | null>(null);

  // Graphics warehouse picker state (built-in catalog + dynamic Admin uploads, deduplicated)
  const [warehouseGraphics, setWarehouseGraphics] = useState<GraphicSticker[]>(() => {
    const seen = new Set<string>();
    return GRAPHICS_CATALOG.filter((g) => {
      const key = resolveStudioAssetUrl(g.src);
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  });
  const [gfxFilterCat, setGfxFilterCat] = useState<string>('Hoa & Lá');
  const [gfxSearch, setGfxSearch] = useState<string>('');
  const [gfxPlacementMode, setGfxPlacementMode] = useState<'free' | 'preset'>('free');
  const [selectedFreeOrnId, setSelectedFreeOrnId] = useState<string | null>(null);
  const [customGfxUrl, setCustomGfxUrl] = useState<string>('');
  const previewBoxRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef<{ id: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/studio/assets')
      .then((res) => res.json())
      .then((data) => {
        if (cancelled || !data.success || !Array.isArray(data.graphics)) return;
        const map = new Map<string, GraphicSticker>();
        const seenSrc = new Set<string>();
        const pushUnique = (g: GraphicSticker) => {
          const resolved = resolveStudioAssetUrl(g.src);
          if (!resolved || seenSrc.has(resolved)) return;
          seenSrc.add(resolved);
          map.set(g.id, g);
        };
        data.graphics.forEach(pushUnique);
        GRAPHICS_CATALOG.forEach(pushUnique);
        setWarehouseGraphics(Array.from(map.values()));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const freeOrnaments: FreeOrnamentItem[] = Array.isArray(configForm.freeOrnaments)
    ? configForm.freeOrnaments
    : [];

  const addFreeOrnament = (src: string) => {
    if (!src.trim()) return;
    const offsets = [
      { x: 14, y: 16, rot: -12 },
      { x: 86, y: 84, rot: 168 },
      { x: 86, y: 16, rot: 15 },
      { x: 14, y: 84, rot: -15 },
      { x: 50, y: 12, rot: 0 },
    ];
    const preset = offsets[freeOrnaments.length % offsets.length];
    const newItem: FreeOrnamentItem = {
      id: createOrnamentId(),
      src: src.trim(),
      x: preset.x,
      y: preset.y,
      size: 68,
      rotation: preset.rot,
      opacity: 0.85,
      flipX: false,
      layer: 'front',
    };
    setConfigForm((prev) => ({
      ...prev,
      freeOrnaments: [...(Array.isArray(prev.freeOrnaments) ? prev.freeOrnaments : []), newItem],
    }));
    setSelectedFreeOrnId(newItem.id);
    setGfxPlacementMode('free');
  };

  const updateFreeOrnament = (id: string, patch: Partial<FreeOrnamentItem>) => {
    setConfigForm((prev) => ({
      ...prev,
      freeOrnaments: (Array.isArray(prev.freeOrnaments) ? prev.freeOrnaments : []).map((item: FreeOrnamentItem) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }));
  };

  const removeFreeOrnament = (id: string) => {
    setConfigForm((prev) => ({
      ...prev,
      freeOrnaments: (Array.isArray(prev.freeOrnaments) ? prev.freeOrnaments : []).filter(
        (item: FreeOrnamentItem) => item.id !== id
      ),
    }));
    if (selectedFreeOrnId === id) setSelectedFreeOrnId(null);
  };

  const selectedFreeOrn = freeOrnaments.find((o) => o.id === selectedFreeOrnId) || freeOrnaments[0] || null;

  useEffect(() => {
    if (!currentWidget) return;
    setConfigForm({
      backgroundColor: 'transparent',
      borderRadius: 16,
      borderWidth: 0,
      borderColor: '#e5e7eb',
      borderStyle: 'solid',
      backdropBlur: false,
      shadowStyle: 'none',
      ...currentWidget.defaultConfig,
    });
    setSelectedStyleId(
      currentWidget.defaultConfig?.style || currentWidget.availableStyles[0]?.id || ''
    );
    setWidgetWidth(currentWidget.defaultWidth || 420);
    setWidgetHeight(currentWidget.defaultHeight || 280);
    setEntranceAnim(currentWidget.defaultConfig?.entranceAnimation || 'slide-up');
    setContinuousAnim(currentWidget.defaultConfig?.continuousAnimation || 'none');
    setIsAddingStyle(false);
    setEditingStyleId(null);
    setAiVariants([]);
    setAiAppliedList([]);
  }, [currentWidget?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const compressReferenceImageFile = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Không đọc được tệp ảnh'));
      reader.onload = () => {
        const rawUrl = String(reader.result || '');
        const img = new window.Image();
        img.onerror = () => resolve(rawUrl);
        img.onload = () => {
          const maxDim = 1024;
          const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
          const w = Math.max(1, Math.round((img.width || 600) * scale));
          const h = Math.max(1, Math.round((img.height || 600) * scale));
          const canvasEl = document.createElement('canvas');
          canvasEl.width = w;
          canvasEl.height = h;
          const ctx = canvasEl.getContext('2d');
          if (!ctx) {
            resolve(rawUrl);
            return;
          }
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvasEl.toDataURL('image/jpeg', 0.85));
        };
        img.src = rawUrl;
      };
      reader.readAsDataURL(file);
    });

  const handleLoadRefImageFile = async (file?: File | null) => {
    if (!file || !file.type.startsWith('image/')) return;
    try {
      const compressed = await compressReferenceImageFile(file);
      setRefImageDataUrl(compressed);
      setExtractedNotes('');
    } catch {
      showToast('Không thể đọc ảnh tham chiếu', 'error');
    }
  };

  useEffect(() => {
    if (!currentWidget || aiMode !== 'vision') return;
    const onPaste = (e: ClipboardEvent) => {
      const items = Array.from(e.clipboardData?.items || []);
      const imgItem = items.find((it) => it.type.startsWith('image/'));
      if (imgItem) {
        const file = imgItem.getAsFile();
        if (file) {
          void handleLoadRefImageFile(file);
          showToast('Đã dán ảnh chụp từ Clipboard!');
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aiMode, currentWidget?.id]);

  if (!currentWidget) return null;

  const previewElement: CanvasElement = {
    id: `editor_preview_${currentWidget.id}`,
    type: 'widget',
    widgetType: currentWidget.type as any,
    x: 0,
    y: 0,
    width: widgetWidth,
    height: widgetHeight,
    zIndex: 1,
    rotation: 0,
    opacity: 1,
    widgetConfig: {
      ...configForm,
      style: selectedStyleId,
      markerColor: configForm.markerColor || configForm.accentColor || '#e11d48',
      accentColor: configForm.accentColor || configForm.markerColor || '#e11d48',
    },
    animation: entranceAnim !== 'none' ? { type: entranceAnim as any, duration: 0.8, delay: 0 } : undefined,
    continuousAnimation:
      continuousAnim !== 'none' ? { type: continuousAnim as any, duration: 2.0, delay: 0 } : undefined,
  };

  let previewAnimClass = '';
  if (continuousAnim === 'floating') previewAnimClass = 'animate-float';
  else if (continuousAnim === 'heartbeat') previewAnimClass = 'animate-heartbeat';
  else if (continuousAnim === 'glow') previewAnimClass = 'animate-glow';
  else if (continuousAnim === 'pulse') previewAnimClass = 'animate-pulse-subtle';
  else if (continuousAnim === 'wobble') previewAnimClass = 'animate-wobble';

  const handleToggleStatus = async () => {
    const nextStatus = currentWidget.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE';
    try {
      const res = await fetch('/api/admin/widgets', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: currentWidget.id, status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Cập nhật thất bại');
      onWidgetsUpdated((prev) =>
        prev.map((w) => (w.id === currentWidget.id ? { ...w, status: nextStatus } : w))
      );
      showToast(`Đã ${nextStatus === 'ACTIVE' ? 'bật' : 'tạm khóa'} tiện ích "${currentWidget.name}"`);
    } catch (err: any) {
      showToast(err.message || 'Lỗi cập nhật trạng thái', 'error');
    }
  };

  const handleSaveDefaultToSystem = async () => {
    setIsSaving(true);
    try {
      const updatedConfig = {
        ...configForm,
        style: selectedStyleId,
        entranceAnimation: entranceAnim,
        continuousAnimation: continuousAnim,
      };
      const res = await fetch('/api/admin/widgets', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: currentWidget.id,
          defaultConfig: updatedConfig,
          availableStyles: currentWidget.availableStyles,
          defaultWidth: widgetWidth,
          defaultHeight: widgetHeight,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Lưu thất bại');
      onWidgetsUpdated((prev) =>
        prev.map((w) => (w.id === currentWidget.id ? data.widget : w))
      );
      showToast(`Đã lưu mặc định & kích thước cho "${currentWidget.name}" lên Database!`);
    } catch (err: any) {
      showToast(err.message || 'Lỗi khi lưu tiện ích', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveToCurrentStyle = async () => {
    if (!selectedStyleId) return;
    const currentStyle = currentWidget.availableStyles.find((s) => s.id === selectedStyleId);
    if (!currentStyle) return;

    setIsSaving(true);
    try {
      const updatedStyle: WidgetStylePreset = {
        ...currentStyle,
        defaultConfig: {
          ...(currentStyle.defaultConfig || {}),
          ...configForm,
          style: selectedStyleId,
          entranceAnimation: entranceAnim,
          continuousAnimation: continuousAnim,
        },
      };
      const res = await fetch('/api/admin/widgets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'edit_style',
          widgetId: currentWidget.id,
          style: updatedStyle,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Lưu vào mẫu thất bại');
      onWidgetsUpdated((prev) =>
        prev.map((w) => (w.id === currentWidget.id ? data.widget : w))
      );
      showToast(`Đã lưu thiết kế vào kiểu mẫu "${currentStyle.name}"!`);
    } catch (err: any) {
      showToast(err.message || 'Lỗi khi lưu mẫu', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreateStyle = async () => {
    if (!newStyleForm.name.trim()) {
      showToast('Vui lòng nhập tên kiểu mẫu', 'error');
      return;
    }
    const cleanId =
      newStyleForm.id.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-') ||
      `style-${Date.now().toString().slice(-4)}`;
    try {
      const res = await fetch('/api/admin/widgets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add_style',
          widgetId: currentWidget.id,
          style: {
            id: cleanId,
            name: newStyleForm.name.trim(),
            desc: newStyleForm.desc.trim() || 'Kiểu thiết kế tiện ích tùy biến',
            defaultConfig: {
              ...configForm,
              baseLayout: newStyleForm.baseLayout || selectedStyleId,
              layout: newStyleForm.baseLayout || selectedStyleId,
              style: cleanId,
              entranceAnimation: entranceAnim,
              continuousAnimation: continuousAnim,
            },
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Thêm mẫu thất bại');
      onWidgetsUpdated((prev) => prev.map((w) => (w.id === currentWidget.id ? data.widget : w)));
      setSelectedStyleId(cleanId);
      setIsAddingStyle(false);
      setNewStyleForm({ id: '', name: '', desc: '', baseLayout: '' });
      showToast(`Đã tạo kiểu mẫu "${newStyleForm.name}"!`);
    } catch (err: any) {
      showToast(err.message || 'Lỗi khi thêm kiểu mẫu', 'error');
    }
  };

  const handleUpdateStyleMeta = async (styleId: string) => {
    const existing = currentWidget.availableStyles.find((s) => s.id === styleId);
    if (!existing || !editStyleForm.name.trim()) return;
    try {
      const res = await fetch('/api/admin/widgets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'edit_style',
          widgetId: currentWidget.id,
          style: {
            ...existing,
            name: editStyleForm.name.trim(),
            desc: editStyleForm.desc.trim() || existing.desc,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Cập nhật thất bại');
      onWidgetsUpdated((prev) => prev.map((w) => (w.id === currentWidget.id ? data.widget : w)));
      setEditingStyleId(null);
      showToast('Đã cập nhật tên/mô tả kiểu mẫu!');
    } catch (err: any) {
      showToast(err.message || 'Lỗi cập nhật', 'error');
    }
  };

  const handleDeleteStyle = async (styleId: string, name: string) => {
    if (!confirm(`Xóa kiểu mẫu "${name}"?`)) return;
    try {
      const res = await fetch('/api/admin/widgets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'delete_style',
          widgetId: currentWidget.id,
          styleId,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Xóa thất bại');
      onWidgetsUpdated((prev) => prev.map((w) => (w.id === currentWidget.id ? data.widget : w)));
      if (selectedStyleId === styleId) {
        setSelectedStyleId(data.widget.availableStyles[0]?.id || '');
      }
      showToast(`Đã xóa kiểu "${name}"!`);
    } catch (err: any) {
      showToast(err.message || 'Lỗi khi xóa', 'error');
    }
  };

  const applyAiVariantToStage = (v: any) => {
    setConfigForm((prev) => ({
      ...prev,
      ...(v.style ? { style: v.style, layout: v.style } : {}),
      backgroundColor: v.backgroundColor || 'transparent',
      backgroundGradient: v.backgroundGradient || '',
      paperTexture: v.paperTexture || 'none',
      framePreset: v.framePreset || 'none',
      accentColor: v.accentColor || prev.accentColor,
      markerColor: v.markerColor || v.accentColor || prev.markerColor,
      ...(v.textColor ? { textColor: v.textColor } : {}),
      borderWidth: v.borderWidth ?? 0,
      borderColor: v.borderColor || v.accentColor || '#E5E7EB',
      borderStyle: v.borderStyle || 'solid',
      borderRadius: v.borderRadius ?? 16,
      backdropBlur: Boolean(v.backdropBlur),
      shadowStyle: v.shadowStyle || 'none',
      ...(v.ornament ? { ornament: v.ornament } : {}),
      ...(v.scriptHeader !== undefined ? { scriptHeader: v.scriptHeader } : {}),
      ...(v.fontFamily ? { fontFamily: v.fontFamily } : {}),
      ...(v.typoFont ? { typoFont: v.typoFont } : {}),
      ...(typeof v.letterSpacing === 'number' ? { letterSpacing: v.letterSpacing } : {}),
      ...(typeof v.innerPadding === 'number' ? { innerPadding: v.innerPadding } : {}),
    }));
    if (v.style) setSelectedStyleId(v.style);
    setPreviewKey((k) => k + 1);
  };

  const handleSaveAiVariantAsStyle = async (v: any) => {
    setSavingAiId(v.id);
    const slugBase = String(v.name || 'ai-style')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 24);
    const newId = `${slugBase || 'ai'}-${Date.now().toString().slice(-4)}`;
    try {
      const mergedConfig = {
        ...configForm,
        ...(v.style ? { baseLayout: v.style, layout: v.style } : {}),
        style: newId,
        backgroundColor: v.backgroundColor || 'transparent',
        backgroundGradient: v.backgroundGradient || '',
        paperTexture: v.paperTexture || 'none',
        framePreset: v.framePreset || 'none',
        accentColor: v.accentColor || configForm.accentColor,
        markerColor: v.markerColor || v.accentColor || configForm.markerColor,
        ...(v.textColor ? { textColor: v.textColor } : {}),
        borderWidth: v.borderWidth ?? 0,
        borderColor: v.borderColor || v.accentColor || '#E5E7EB',
        borderStyle: v.borderStyle || 'solid',
        borderRadius: v.borderRadius ?? 16,
        backdropBlur: Boolean(v.backdropBlur),
        shadowStyle: v.shadowStyle || 'none',
        ...(v.ornament ? { ornament: v.ornament } : {}),
        ...(v.scriptHeader !== undefined ? { scriptHeader: v.scriptHeader } : {}),
        ...(v.fontFamily ? { fontFamily: v.fontFamily } : {}),
        ...(v.typoFont ? { typoFont: v.typoFont } : {}),
        ...(typeof v.letterSpacing === 'number' ? { letterSpacing: v.letterSpacing } : {}),
        ...(typeof v.innerPadding === 'number' ? { innerPadding: v.innerPadding } : {}),
        entranceAnimation: entranceAnim,
        continuousAnimation: continuousAnim,
      };
      const res = await fetch('/api/admin/widgets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add_style',
          widgetId: currentWidget.id,
          style: {
            id: newId,
            name: String(v.name || 'Mẫu AI Mới').trim(),
            desc: String(v.desc || 'Thiết kế sáng tạo từ AI').trim(),
            defaultConfig: mergedConfig,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Lưu kiểu mẫu thất bại');
      onWidgetsUpdated((prev) => prev.map((w) => (w.id === currentWidget.id ? data.widget : w)));
      setConfigForm(mergedConfig);
      setSelectedStyleId(newId);
      setPreviewKey((k) => k + 1);
      showToast(`Đã lưu "${v.name}" thành Kiểu Mẫu mới!`);
    } catch (err: any) {
      showToast(err.message || 'Lỗi khi lưu kiểu mới', 'error');
    } finally {
      setSavingAiId(null);
    }
  };

  const handleRunWidgetAi = async (promptOverride?: string) => {
    if (isRunningAi) return;
    const effective = (promptOverride ?? aiPrompt).trim();
    if (promptOverride !== undefined) setAiPrompt(promptOverride);

    if (aiMode === 'vision' && !refImageDataUrl) {
      showToast('Vui lòng tải lên hoặc bấm Ctrl+V dán ảnh chụp mẫu trước', 'error');
      return;
    }

    setIsRunningAi(true);
    setAiAppliedList([]);
    try {
      if (aiMode === 'vision') {
        // Studio Engine Pro: trích xuất bảng màu ảnh mẫu ngay trên trình duyệt
        // để fallback không cần AI Vision/Gemini khi hết quota.
        const referencePalette = refImageDataUrl ? await analyzeImageDataUrl(refImageDataUrl) : null;
        const res = await fetch('/api/ai/studio-design', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode: 'widget_from_image',
            widgetType: currentWidget.type,
            referenceImageBase64: refImageDataUrl,
            referenceImageMimeType: 'image/jpeg',
            referencePalette: referencePalette || undefined,
            prompt: effective,
            canvasBackground: stageBg,
            availableStyles: currentWidget.availableStyles.map((s) => ({ id: s.id, name: s.name })),
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success || !Array.isArray(data.variants)) {
          throw new Error(data.message || 'AI chưa phân tích được ảnh mẫu');
        }
        setExtractedNotes(data.extractedNotes || '');
        setAiVariants(data.variants);
        setAiModelBadge(data.modelUsed || 'Gemini Vision');
        if (data.variants[0]) {
          applyAiVariantToStage(data.variants[0]);
        }
        showToast(data.message || 'Đã bóc tách thiết kế từ ảnh chụp!');
      } else if (aiMode === 'variants') {
        const res = await fetch('/api/ai/studio-design', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode: 'generate_widget_styles',
            widgetType: currentWidget.type,
            prompt:
              effective ||
              '4 phong cách 2026: Editorial Vogue, Frosted Glassmorphism, Quiet Luxury, Nocturne',
            canvasBackground: stageBg,
            availableStyles: currentWidget.availableStyles.map((s) => ({ id: s.id, name: s.name })),
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success || !Array.isArray(data.variants)) {
          throw new Error(data.message || 'Không tạo được mẫu AI');
        }
        setExtractedNotes('');
        setAiVariants(data.variants);
        setAiModelBadge(data.modelUsed || 'Gemini AI');
      } else {
        if (!effective) {
          showToast('Vui lòng nhập yêu cầu chỉnh sửa cho AI', 'error');
          setIsRunningAi(false);
          return;
        }
        const res = await fetch('/api/ai/studio-design', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode: 'edit_element',
            prompt: effective,
            element: previewElement,
            canvasBackground: stageBg,
            canvasWidth: 430,
            availableStyles: currentWidget.availableStyles.map((s) => ({ id: s.id, name: s.name })),
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success || !data.elementPatch) {
          throw new Error(data.message || 'AI không thể chỉnh sửa tiện ích');
        }
        if (data.elementPatch.widgetConfig) {
          setConfigForm((prev) => ({ ...prev, ...data.elementPatch.widgetConfig }));
          if (data.elementPatch.widgetConfig.style) {
            setSelectedStyleId(data.elementPatch.widgetConfig.style);
          }
        }
        if (typeof data.elementPatch.width === 'number') setWidgetWidth(data.elementPatch.width);
        if (typeof data.elementPatch.height === 'number') setWidgetHeight(data.elementPatch.height);
        if (data.elementPatch.animation?.type) setEntranceAnim(data.elementPatch.animation.type);
        if (data.elementPatch.continuousAnimation?.type)
          setContinuousAnim(data.elementPatch.continuousAnimation.type);
        setAiAppliedList(
          Array.isArray(data.appliedChanges) ? data.appliedChanges : ['Đã cập nhật thiết kế tiện ích']
        );
        setAiModelBadge(data.modelUsed || 'Gemini AI');
        setPreviewKey((k) => k + 1);
      }
    } catch (err: any) {
      showToast(err.message || 'Lỗi kết nối AI', 'error');
    } finally {
      setIsRunningAi(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Dedicated Editor Toolbar */}
      <div className="bg-white rounded-2xl p-3.5 border border-stone-200/90 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={onBackToList}
            className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Danh sách</span>
          </button>

          <div className="flex items-center gap-2">
            <select
              value={currentWidget.id}
              onChange={(e) => setActiveWidgetId(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-stone-50 border border-stone-200 text-xs font-bold text-stone-900 outline-none focus:border-rose-500 cursor-pointer"
            >
              {widgets.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name} ({w.type})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleToggleStatus}
              className={`px-2.5 py-1 rounded-full text-[10px] font-bold border cursor-pointer transition-colors ${
                currentWidget.status === 'ACTIVE'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-stone-100 text-stone-600 border-stone-200'
              }`}
            >
              {currentWidget.status === 'ACTIVE' ? 'ĐANG BẬT' : 'TẠM KHÓA'}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => {
              const curStyle = currentWidget.availableStyles.find((s) => s.id === selectedStyleId);
              setNewStyleForm({
                name: `${curStyle?.name || 'Mẫu'} (Mới)`,
                id: `${selectedStyleId || 'style'}-${Date.now().toString().slice(-4)}`,
                desc: `Biến thể thiết kế tùy chỉnh của ${currentWidget.name}`,
                baseLayout:
                  curStyle?.defaultConfig?.baseLayout ||
                  curStyle?.defaultConfig?.layout ||
                  selectedStyleId,
              });
              setIsAddingStyle(true);
            }}
            className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <CopyPlus className="w-3.5 h-3.5" />
            <span>Nhân bản kiểu mới</span>
          </button>

          <button
            type="button"
            onClick={handleSaveToCurrentStyle}
            disabled={isSaving}
            className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Lưu vào kiểu đang chọn</span>
          </button>

          <button
            type="button"
            onClick={handleSaveDefaultToSystem}
            disabled={isSaving}
            className="px-3.5 py-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5 text-emerald-400" />
            <span>{isSaving ? 'Đang lưu...' : 'Lưu mặc định hệ thống'}</span>
          </button>
        </div>
      </div>

      {/* 3-Pane Standalone Widget Studio */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* LEFT PANE: Styles List & Admin AI Stylist */}
        <div className="xl:col-span-3 space-y-4">
          {/* Style Presets Box */}
          <div className="bg-white rounded-2xl p-3.5 border border-stone-200/90 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-800 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-rose-600" />
                <span>Kiểu Mẫu ({currentWidget.availableStyles.length})</span>
              </span>
              <button
                type="button"
                onClick={() => setIsAddingStyle((v) => !v)}
                className="text-[11px] font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 px-2 py-1 rounded-lg flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Thêm</span>
              </button>
            </div>

            {isAddingStyle && (
              <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200 space-y-2">
                <input
                  type="text"
                  placeholder="Tên kiểu mẫu mới..."
                  value={newStyleForm.name}
                  onChange={(e) => {
                    const v = e.target.value;
                    setNewStyleForm({
                      ...newStyleForm,
                      name: v,
                      id: newStyleForm.id || v.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                    });
                  }}
                  className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded-lg text-xs"
                />
                <input
                  type="text"
                  placeholder="Mô tả ngắn..."
                  value={newStyleForm.desc}
                  onChange={(e) => setNewStyleForm({ ...newStyleForm, desc: e.target.value })}
                  className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded-lg text-xs"
                />
                <div className="flex justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => setIsAddingStyle(false)}
                    className="px-2.5 py-1 rounded-lg text-[11px] text-stone-600 hover:bg-stone-200 cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="button"
                    onClick={handleCreateStyle}
                    className="px-3 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-semibold cursor-pointer"
                  >
                    Tạo
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-1.5 max-h-[260px] overflow-y-auto pr-0.5">
              {currentWidget.availableStyles.map((st) => {
                const isSelected = selectedStyleId === st.id;
                const isEditing = editingStyleId === st.id;
                return (
                  <div
                    key={st.id}
                    className={`p-2.5 rounded-xl border transition-all ${
                      isSelected
                        ? 'border-rose-500 bg-rose-50/70 shadow-2xs'
                        : 'border-stone-200 bg-stone-50/70 hover:border-stone-300'
                    }`}
                  >
                    {isEditing ? (
                      <div className="space-y-1.5">
                        <input
                          type="text"
                          value={editStyleForm.name}
                          onChange={(e) => setEditStyleForm({ ...editStyleForm, name: e.target.value })}
                          className="w-full px-2 py-1 bg-white border border-stone-300 rounded text-xs"
                        />
                        <input
                          type="text"
                          value={editStyleForm.desc}
                          onChange={(e) => setEditStyleForm({ ...editStyleForm, desc: e.target.value })}
                          className="w-full px-2 py-1 bg-white border border-stone-300 rounded text-[11px]"
                        />
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setEditingStyleId(null)}
                            className="px-2 py-0.5 text-[10px] text-stone-600"
                          >
                            Hủy
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateStyleMeta(st.id)}
                            className="px-2 py-0.5 bg-stone-900 text-white rounded text-[10px] font-semibold"
                          >
                            Lưu
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedStyleId(st.id);
                            if (st.defaultConfig) {
                              setConfigForm((prev) => ({ ...prev, ...st.defaultConfig }));
                              if (st.defaultConfig.entranceAnimation) setEntranceAnim(st.defaultConfig.entranceAnimation);
                              if (st.defaultConfig.continuousAnimation)
                                setContinuousAnim(st.defaultConfig.continuousAnimation);
                            }
                            setPreviewKey((k) => k + 1);
                          }}
                          className="w-full text-left cursor-pointer"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span
                              className={`text-xs font-bold ${
                                isSelected ? 'text-rose-800' : 'text-stone-900'
                              }`}
                            >
                              {st.name}
                            </span>
                            {isSelected && <Check className="w-3.5 h-3.5 text-rose-600 shrink-0" />}
                          </div>
                          <p className="text-[10.5px] text-stone-500 mt-0.5 leading-snug">{st.desc}</p>
                        </button>
                        <div className="flex items-center justify-between mt-1.5 pt-1.5 border-t border-stone-200/70">
                          <span className="text-[9px] font-mono text-stone-400">#{st.id}</span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingStyleId(st.id);
                                setEditStyleForm({ name: st.name, desc: st.desc });
                              }}
                              className="p-1 text-stone-500 hover:text-stone-900 cursor-pointer"
                              title="Đổi tên mẫu"
                            >
                              <Pencil className="w-3 h-3" />
                            </button>
                            {currentWidget.availableStyles.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleDeleteStyle(st.id, st.name)}
                                className="p-1 text-stone-400 hover:text-rose-600 cursor-pointer"
                                title="Xóa mẫu"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Admin AI Stylist inside Widget Editor */}
          <div className="bg-white rounded-2xl p-3.5 border border-stone-200/90 shadow-2xs space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-rose-700 uppercase tracking-wide flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                <span>AI Trợ Lý Tiện Ích (Admin)</span>
              </span>
              {aiModelBadge && (
                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-full bg-emerald-600 text-white max-w-[90px] truncate">
                  {aiModelBadge.replace('-preview', '')}
                </span>
              )}
            </div>

            <div className="grid grid-cols-3 gap-1 p-0.5 rounded-lg bg-stone-100 text-[10px] font-semibold">
              <button
                type="button"
                onClick={() => setAiMode('vision')}
                className={`py-1.5 px-1 rounded-md cursor-pointer flex items-center justify-center gap-1 truncate ${
                  aiMode === 'vision' ? 'bg-white text-rose-700 shadow-2xs' : 'text-stone-600'
                }`}
              >
                <Camera className="w-3 h-3 shrink-0" />
                <span>Từ Ảnh Chụp</span>
              </button>
              <button
                type="button"
                onClick={() => setAiMode('variants')}
                className={`py-1.5 px-1 rounded-md cursor-pointer truncate ${
                  aiMode === 'variants' ? 'bg-white text-rose-700 shadow-2xs' : 'text-stone-600'
                }`}
              >
                Tạo 4 kiểu AI
              </button>
              <button
                type="button"
                onClick={() => setAiMode('copilot')}
                className={`py-1.5 px-1 rounded-md cursor-pointer truncate ${
                  aiMode === 'copilot' ? 'bg-white text-rose-700 shadow-2xs' : 'text-stone-600'
                }`}
              >
                AI Sửa Toàn Diện
              </button>
            </div>

            {aiMode === 'vision' && (
              <div className="space-y-2">
                <input
                  ref={refImageInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleLoadRefImageFile(e.target.files?.[0])}
                  className="hidden"
                />

                {!refImageDataUrl ? (
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      handleLoadRefImageFile(e.dataTransfer.files?.[0]);
                    }}
                    onClick={() => refImageInputRef.current?.click()}
                    className="p-3.5 rounded-xl border-2 border-dashed border-rose-200 hover:border-rose-400 bg-rose-50/40 text-center cursor-pointer transition-colors space-y-1"
                  >
                    <Upload className="w-4 h-4 text-rose-600 mx-auto" />
                    <span className="block text-[11px] font-bold text-stone-800">
                      Tải ảnh chụp hoặc bấm Ctrl+V dán ảnh
                    </span>
                    <span className="block text-[9.5px] text-stone-500">
                      Studio Engine Pro đọc màu sắc, khung viền, chất liệu &amp; tạo 3 biến thể
                    </span>
                  </div>
                ) : (
                  <div className="relative rounded-xl overflow-hidden border border-stone-200 bg-stone-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={refImageDataUrl}
                      alt="Ảnh chụp tham chiếu"
                      className="w-full max-h-36 object-cover"
                    />
                    <div className="absolute top-1.5 right-1.5 flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => refImageInputRef.current?.click()}
                        className="px-2 py-0.5 rounded-md bg-black/70 text-white text-[9.5px] font-semibold cursor-pointer hover:bg-black"
                      >
                        Đổi ảnh
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setRefImageDataUrl('');
                          setExtractedNotes('');
                        }}
                        className="p-1 rounded-md bg-black/70 text-white cursor-pointer hover:bg-rose-600"
                        title="Xóa ảnh"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {aiMode !== 'vision' && (
              <div className="flex flex-wrap gap-1">
                {[
                  { label: 'Editorial', prompt: 'Editorial Vogue tương phản cao sắc nét' },
                  { label: 'Kính mờ', prompt: 'Kính mờ Glassmorphism nổi khối, bo góc mềm 20px' },
                  { label: 'Giấy cưới', prompt: 'Giấy mỹ thuật cotton ấm, khung vòm hoặc viền đôi sang trọng' },
                  { label: 'Quiet Luxury', prompt: 'Quiet Luxury ngọc lục bảo & trắng sứ thanh thoát' },
                  { label: 'Nocturne', prompt: 'Dạ tiệc Nocturne nền tối ánh kim champagne phát sáng' },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    disabled={isRunningAi}
                    onClick={() => handleRunWidgetAi(preset.prompt)}
                    className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-200 cursor-pointer disabled:opacity-50"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            )}

            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleRunWidgetAi();
                  }
                }}
                placeholder={
                  aiMode === 'vision'
                    ? 'Tinh chỉnh thêm (tuỳ chọn)...'
                    : aiMode === 'variants'
                    ? 'Mô tả gu (VD: vòm Hàn Quốc, giấy kem...)'
                    : 'Ra lệnh sửa chữ, màu, kính mờ, cỡ...'
                }
                className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-stone-50 border border-stone-200 text-[11px] outline-none focus:border-rose-500"
              />
              <button
                type="button"
                disabled={isRunningAi}
                onClick={() => handleRunWidgetAi()}
                className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold shrink-0 flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                {isRunningAi ? <Loader2 className="w-3 h-3 animate-spin" /> : <Wand2 className="w-3 h-3" />}
                <span>{aiMode === 'vision' ? 'Phân tích' : 'Chạy'}</span>
              </button>
            </div>

            {extractedNotes && aiMode === 'vision' && (
              <div className="p-2 rounded-xl bg-amber-50 border border-amber-200 text-[10px] text-amber-900 leading-snug">
                <strong className="font-bold">Nhận diện ảnh mẫu:</strong> {extractedNotes}
              </div>
            )}

            {(aiMode === 'variants' || aiMode === 'vision') && aiVariants.length > 0 && (
              <div className="space-y-1.5 pt-1">
                {aiVariants.map((v) => (
                  <div
                    key={v.id}
                    className="p-2 rounded-xl border border-stone-200 hover:border-rose-400 bg-white space-y-1.5 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => applyAiVariantToStage(v)}
                      className="w-full text-left flex items-center gap-2 cursor-pointer"
                    >
                      <span
                        className="w-7 h-7 rounded-lg shrink-0 border border-stone-200 flex items-center justify-center text-[9px] font-bold"
                        style={{
                          background:
                            v.backgroundGradient ||
                            (v.backgroundColor === 'transparent' ? stageBg : v.backgroundColor),
                          color: v.textColor || '#111827',
                        }}
                      >
                        Aa
                      </span>
                      <div className="min-w-0 flex-1">
                        <span className="block text-[11px] font-bold text-stone-900 truncate">{v.name}</span>
                        <span className="block text-[9.5px] text-stone-500 truncate">{v.desc}</span>
                      </div>
                    </button>

                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-stone-100">
                      <span className="text-[9px] font-mono text-stone-400 truncate">
                        {[v.paperTexture, v.framePreset].filter(Boolean).join(' • ') || v.fontFamily || 'AI Style'}
                      </span>
                      <button
                        type="button"
                        disabled={savingAiId === v.id}
                        onClick={() => handleSaveAiVariantAsStyle(v)}
                        className="px-2 py-0.5 rounded-md bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[9.5px] font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50 shrink-0"
                      >
                        <Plus className="w-2.5 h-2.5" />
                        <span>{savingAiId === v.id ? 'Đang lưu...' : 'Lưu kiểu mới'}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {aiMode === 'copilot' && aiAppliedList.length > 0 && (
              <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1">
                {aiAppliedList.map((item, i) => (
                  <div key={i} className="flex items-start gap-1.5 text-[10px] text-emerald-800">
                    <Check className="w-3 h-3 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* CENTER PANE: Interactive Live Stage */}
        <div className="xl:col-span-5 bg-white rounded-2xl p-4 border border-stone-200/90 shadow-2xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-stone-100">
            <div className="flex items-center gap-1.5">
              <Smartphone className="w-3.5 h-3.5 text-stone-500" />
              <span className="text-xs font-bold text-stone-800">Sân Khấu Xem Trước</span>
              <span className="text-[10px] font-mono text-stone-500 bg-stone-100 px-1.5 py-0.5 rounded">
                {widgetWidth}×{widgetHeight}px
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Width Selector */}
              <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-stone-100 text-[10px] font-semibold">
                {[
                  { id: 'narrow' as const, label: '340' },
                  { id: 'standard' as const, label: '420' },
                  { id: 'full' as const, label: '100%' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setStageWidthMode(m.id)}
                    className={`px-2 py-0.5 rounded cursor-pointer ${
                      stageWidthMode === m.id ? 'bg-white text-stone-900 shadow-2xs' : 'text-stone-600'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setPreviewKey((k) => k + 1)}
                className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 cursor-pointer"
                title="Chạy lại hiệu ứng"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Background Swatches */}
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="text-stone-500 font-medium">Nền thiệp thử nghiệm:</span>
            <div className="flex items-center gap-1.5">
              {STAGE_BACKGROUNDS.map((bg) => (
                <button
                  key={bg.hex}
                  type="button"
                  onClick={() => setStageBg(bg.hex)}
                  title={bg.label}
                  className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer ${
                    stageBg === bg.hex ? 'scale-110 border-rose-500 shadow-xs' : 'border-stone-300'
                  }`}
                  style={{ backgroundColor: bg.hex }}
                />
              ))}
            </div>
          </div>

          {/* Stage Canvas */}
          <div
            className="rounded-2xl border border-stone-200 min-h-[420px] p-5 flex items-center justify-center overflow-auto transition-colors"
            style={{
              backgroundColor: stageBg,
              backgroundImage:
                stageBg === '#0F172A' || stageBg === '#1F2E28'
                  ? 'radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)'
                  : 'radial-gradient(rgba(28,25,23,0.08) 1px, transparent 1px)',
              backgroundSize: '18px 18px',
            }}
          >
            <div
              key={previewKey}
              ref={previewBoxRef}
              onPointerMove={(e) => {
                if (!draggingRef.current || !previewBoxRef.current) return;
                const rect = previewBoxRef.current.getBoundingClientRect();
                if (!rect.width || !rect.height) return;
                const nx = Math.round(Math.min(98, Math.max(2, ((e.clientX - rect.left) / rect.width) * 100)) * 10) / 10;
                const ny = Math.round(Math.min(98, Math.max(2, ((e.clientY - rect.top) / rect.height) * 100)) * 10) / 10;
                updateFreeOrnament(draggingRef.current.id, { x: nx, y: ny });
              }}
              onPointerUp={() => {
                draggingRef.current = null;
              }}
              onPointerLeave={() => {
                draggingRef.current = null;
              }}
              style={{
                width:
                  stageWidthMode === 'narrow'
                    ? '340px'
                    : stageWidthMode === 'standard'
                    ? '420px'
                    : '100%',
                minHeight: `${Math.min(Math.max(widgetHeight, 120), 520)}px`,
              }}
              className={`relative max-w-full transition-all ${
                entranceAnim === 'slide-up'
                  ? 'anim-slide-up'
                  : entranceAnim === 'zoom-in'
                  ? 'anim-zoom-in'
                  : entranceAnim === 'flip'
                  ? 'anim-flip-in'
                  : entranceAnim === 'fade-in'
                  ? 'anim-fade-in'
                  : entranceAnim === 'bounce-in'
                  ? 'anim-bounce-in'
                  : ''
              } ${previewAnimClass}`}
            >
              <StudioWidgetRenderer element={previewElement} canvasBackground={stageBg} />

              {/* Interactive Drag & Drop Overlay for Freeform Graphics */}
              {freeOrnaments.map((fo) => {
                const isSel = selectedFreeOrn?.id === fo.id;
                return (
                  <div
                    key={`drag-${fo.id}`}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setSelectedFreeOrnId(fo.id);
                      draggingRef.current = { id: fo.id };
                    }}
                    title="Kéo để đặt đồ họa tự do tại bất kỳ vị trí nào"
                    style={{
                      left: `${fo.x}%`,
                      top: `${fo.y}%`,
                      width: `${Math.max(28, fo.size)}px`,
                      height: `${Math.max(28, fo.size)}px`,
                      transform: 'translate(-50%, -50%)',
                    }}
                    className={`absolute z-30 cursor-grab active:cursor-grabbing rounded-lg transition-shadow ${
                      isSel
                        ? 'border-2 border-dashed border-rose-500 bg-rose-500/5 shadow-sm'
                        : 'border border-transparent hover:border-dashed hover:border-stone-400/70'
                    }`}
                  >
                    {isSel && (
                      <button
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFreeOrnament(fo.id);
                        }}
                        className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-rose-600 text-white flex items-center justify-center shadow cursor-pointer"
                        title="Xóa họa tiết này"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {freeOrnaments.length > 0 && (
            <div className="flex items-center justify-between text-[11px] text-stone-600 px-1">
              <span className="inline-flex items-center gap-1.5">
                <Move className="w-3.5 h-3.5 text-rose-600" />
                <span>Đang có {freeOrnaments.length} đồ họa tự do — kéo thả trực tiếp trên sân khấu để sắp xếp.</span>
              </span>
              {selectedFreeOrn && (
                <span className="font-mono text-[10px] text-stone-500">
                  X: {Math.round(selectedFreeOrn.x)}% • Y: {Math.round(selectedFreeOrn.y)}%
                </span>
              )}
            </div>
          )}
        </div>

        {/* RIGHT PANE: Detailed Inspector Controls */}
        <div className="xl:col-span-4 bg-white rounded-2xl p-4 border border-stone-200/90 shadow-2xs space-y-3.5">
          <div className="grid grid-cols-3 gap-1 p-1 bg-stone-100 rounded-xl text-xs font-semibold">
            {[
              { id: 'design' as const, label: 'Thiết kế' },
              { id: 'content' as const, label: 'Nội dung' },
              { id: 'motion' as const, label: 'Hiệu ứng & Cỡ' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`py-1.5 rounded-lg cursor-pointer transition-all ${
                  activeTab === t.id ? 'bg-white text-rose-700 shadow-2xs font-bold' : 'text-stone-600'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {activeTab === 'design' && (
            <div className="space-y-3">
              {/* Creative Quick Recipes (1-click Art Direction Presets) */}
              <div className="p-3 rounded-xl bg-gradient-to-br from-rose-50/70 via-white to-amber-50/70 border border-rose-200/80 space-y-2">
                <span className="text-[11px] font-bold uppercase text-rose-800 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-rose-600" />
                  <span>Công thức sáng tạo nhanh (1 chạm)</span>
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    {
                      label: 'Vogue Editorial',
                      patch: {
                        backgroundColor: '#FFFFFF',
                        backgroundGradient: '',
                        paperTexture: 'none',
                        framePreset: 'editorial-bar',
                        accentColor: '#18181B',
                        markerColor: '#18181B',
                        textColor: '#111827',
                        borderWidth: 1,
                        borderColor: '#E5E7EB',
                        borderStyle: 'solid',
                        borderRadius: 6,
                        backdropBlur: false,
                        shadowStyle: 'soft',
                        fontFamily: 'Cormorant Garamond',
                      },
                    },
                    {
                      label: 'Giấy Kem Sợi',
                      patch: {
                        backgroundColor: '#FAF6EE',
                        backgroundGradient: '',
                        paperTexture: 'cotton',
                        framePreset: 'double-gold',
                        accentColor: '#8C7355',
                        markerColor: '#8C7355',
                        textColor: '#3E2F2B',
                        borderWidth: 1,
                        borderColor: '#D6C5B3',
                        borderStyle: 'solid',
                        borderRadius: 16,
                        backdropBlur: false,
                        shadowStyle: 'soft',
                        fontFamily: 'Playfair Display',
                      },
                    },
                    {
                      label: 'Vòm Hàn Quốc',
                      patch: {
                        backgroundColor: '#FFFDF9',
                        backgroundGradient: 'linear-gradient(160deg, #FFFDF9 0%, #F9EFE4 100%)',
                        paperTexture: 'linen',
                        framePreset: 'arch-top',
                        accentColor: '#B08968',
                        markerColor: '#B08968',
                        textColor: '#3E2F2B',
                        borderWidth: 1,
                        borderColor: '#DFCBB8',
                        borderStyle: 'solid',
                        borderRadius: 16,
                        backdropBlur: false,
                        shadowStyle: 'soft',
                        fontFamily: 'Cormorant Garamond',
                      },
                    },
                    {
                      label: 'Kính Mờ Pastel',
                      patch: {
                        backgroundColor: 'rgba(255,255,255,0.68)',
                        backgroundGradient: 'linear-gradient(135deg, rgba(255,245,247,0.8) 0%, rgba(255,228,236,0.72) 100%)',
                        paperTexture: 'none',
                        framePreset: 'frosted-glow',
                        accentColor: '#BE185D',
                        markerColor: '#BE185D',
                        textColor: '#111827',
                        borderWidth: 1,
                        borderColor: '#FBCFE8',
                        borderStyle: 'solid',
                        borderRadius: 24,
                        backdropBlur: true,
                        shadowStyle: 'elevated',
                        fontFamily: 'Be Vietnam Pro',
                      },
                    },
                    {
                      label: 'Đỏ Nhung Royal',
                      patch: {
                        backgroundColor: '#4C0519',
                        backgroundGradient: 'linear-gradient(145deg, #58071E 0%, #340311 100%)',
                        paperTexture: 'none',
                        framePreset: 'corner-brackets',
                        accentColor: '#EAB308',
                        markerColor: '#EAB308',
                        textColor: '#FFF7ED',
                        borderWidth: 1,
                        borderColor: '#A16207',
                        borderStyle: 'solid',
                        borderRadius: 16,
                        backdropBlur: false,
                        shadowStyle: 'glow',
                        fontFamily: 'Playfair Display',
                      },
                    },
                    {
                      label: 'Nocturne Ánh Kim',
                      patch: {
                        backgroundColor: '#0F172A',
                        backgroundGradient: 'linear-gradient(145deg, #0F172A 0%, #1E293B 100%)',
                        paperTexture: 'gold-speckle',
                        framePreset: 'double-gold',
                        accentColor: '#FACC15',
                        markerColor: '#FACC15',
                        textColor: '#F8FAFC',
                        borderWidth: 1,
                        borderColor: '#334155',
                        borderStyle: 'solid',
                        borderRadius: 18,
                        backdropBlur: false,
                        shadowStyle: 'glow',
                        fontFamily: 'Montserrat',
                      },
                    },
                  ].map((recipe) => (
                    <button
                      key={recipe.label}
                      type="button"
                      onClick={() => {
                        setConfigForm((prev) => ({ ...prev, ...recipe.patch }));
                        setPreviewKey((k) => k + 1);
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-rose-50 border border-stone-200 hover:border-rose-300 text-[10.5px] font-semibold text-stone-800 text-left truncate cursor-pointer transition-colors"
                    >
                      {recipe.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Background Color + Custom Picker + Pastel Gradient + Paper Texture */}
              <div className="p-3 rounded-xl bg-stone-50 border border-stone-200/80 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase text-stone-700">Màu &amp; Chất liệu nền</span>
                  <div className="flex items-center gap-1.5">
                    {configForm.backgroundGradient && (
                      <button
                        type="button"
                        onClick={() => setConfigForm({ ...configForm, backgroundGradient: '' })}
                        className="text-[10px] text-rose-600 hover:underline font-semibold cursor-pointer"
                      >
                        Bỏ gradient
                      </button>
                    )}
                    <input
                      type="color"
                      title="Chọn màu nền tùy chỉnh"
                      value={
                        typeof configForm.backgroundColor === 'string' &&
                        configForm.backgroundColor.startsWith('#')
                          ? configForm.backgroundColor
                          : '#FAF7F2'
                      }
                      onChange={(e) =>
                        setConfigForm({
                          ...configForm,
                          backgroundColor: e.target.value,
                          backgroundGradient: '',
                        })
                      }
                      className="w-5 h-5 rounded border border-stone-300 cursor-pointer"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { val: 'transparent', label: 'Trong suốt' },
                    { val: '#FFFFFF', label: 'Trắng sứ' },
                    { val: '#F9F7F3', label: 'Ivory' },
                    { val: 'rgba(255,255,255,0.68)', label: 'Kính mờ' },
                    { val: '#FFF1F2', label: 'Phấn hồng' },
                    { val: '#0F172A', label: 'Nocturne' },
                    { val: '#18181B', label: 'Vogue Đen' },
                  ].map((c) => (
                    <button
                      key={c.val}
                      type="button"
                      onClick={() =>
                        setConfigForm({
                          ...configForm,
                          backgroundColor: c.val,
                          backgroundGradient: '',
                          backdropBlur: c.val.startsWith('rgba(') ? true : configForm.backdropBlur,
                        })
                      }
                      className={`px-2 py-1 rounded-lg text-[10.5px] font-medium border cursor-pointer ${
                        !configForm.backgroundGradient && configForm.backgroundColor === c.val
                          ? 'bg-rose-600 text-white border-rose-600'
                          : 'bg-white text-stone-700 border-stone-200'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>

                {/* Gradient Swatches */}
                <div className="pt-1 border-t border-stone-200/70 space-y-1">
                  <span className="text-[10px] font-semibold text-stone-600 block">
                    Gradient Pastel &amp; Luxury
                  </span>
                  <div className="grid grid-cols-8 gap-1.5">
                    {[
                      { name: 'Hồng Sương Mai', css: 'linear-gradient(135deg, #FFF5F7 0%, #FFE4EC 100%)' },
                      { name: 'Đào Kem', css: 'linear-gradient(135deg, #FFF8F1 0%, #FFE8D6 100%)' },
                      { name: 'Champagne', css: 'linear-gradient(145deg, #FFFDF8 0%, #F5E6CF 100%)' },
                      { name: 'Xanh Sage', css: 'linear-gradient(135deg, #F4FBF6 0%, #D6EDE0 100%)' },
                      { name: 'Oải Hương', css: 'linear-gradient(135deg, #FAF6FF 0%, #EBD9FE 100%)' },
                      { name: 'Trời Pastel', css: 'linear-gradient(135deg, #F4FAFF 0%, #D9EEFF 100%)' },
                      { name: 'Đỏ Nhung', css: 'linear-gradient(145deg, #58071E 0%, #340311 100%)' },
                      { name: 'Nocturne', css: 'linear-gradient(145deg, #0F172A 0%, #1E293B 100%)' },
                    ].map((g) => (
                      <button
                        key={g.name}
                        type="button"
                        title={g.name}
                        onClick={() =>
                          setConfigForm({
                            ...configForm,
                            backgroundGradient: g.css,
                          })
                        }
                        className={`aspect-square rounded-lg border cursor-pointer transition-transform hover:scale-110 ${
                          configForm.backgroundGradient === g.css
                            ? 'ring-2 ring-rose-500 border-white scale-105'
                            : 'border-stone-300/80'
                        }`}
                        style={{ background: g.css }}
                      />
                    ))}
                  </div>
                </div>

                {/* Paper Texture Overlays */}
                <div className="pt-1 border-t border-stone-200/70 space-y-1">
                  <span className="text-[10px] font-semibold text-stone-600 block">
                    Vân giấy mỹ thuật phủ trên thẻ
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {[
                      { id: 'none', label: 'Trơn' },
                      { id: 'cotton', label: 'Giấy kem sợi' },
                      { id: 'do-paper', label: 'Giấy Dó' },
                      { id: 'linen', label: 'Linen lụa' },
                      { id: 'gold-speckle', label: 'Nhũ vàng' },
                      { id: 'rose-emboss', label: 'Vân hoa hồng' },
                    ].map((tex) => (
                      <button
                        key={tex.id}
                        type="button"
                        onClick={() => setConfigForm({ ...configForm, paperTexture: tex.id })}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-medium border cursor-pointer ${
                          (configForm.paperTexture || 'none') === tex.id
                            ? 'bg-stone-900 text-white border-stone-900'
                            : 'bg-white text-stone-700 border-stone-200'
                        }`}
                      >
                        {tex.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Artistic Frame Presets */}
              <div className="p-3 rounded-xl bg-stone-50 border border-stone-200/80 space-y-1.5">
                <span className="text-[10.5px] font-bold uppercase text-stone-700 block">
                  Khung viền nghệ thuật
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'none', label: 'Không khung' },
                    { id: 'double-gold', label: 'Viền đôi' },
                    { id: 'arch-top', label: 'Vòm Hàn Quốc' },
                    { id: 'corner-brackets', label: '4 Góc vàng' },
                    { id: 'stitched', label: 'Chỉ thêu' },
                    { id: 'frosted-glow', label: 'Kính phát sáng' },
                    { id: 'editorial-bar', label: 'Nẹp Vogue' },
                  ].map((fr) => (
                    <button
                      key={fr.id}
                      type="button"
                      onClick={() => setConfigForm({ ...configForm, framePreset: fr.id })}
                      className={`px-2 py-1 rounded-lg text-[10px] font-semibold border cursor-pointer ${
                        (configForm.framePreset || 'none') === fr.id
                          ? 'bg-rose-600 text-white border-rose-600'
                          : 'bg-white text-stone-700 border-stone-200'
                      }`}
                    >
                      {fr.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Glassmorphism & Shadow */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-xl bg-stone-50 border border-stone-200/80 space-y-1.5">
                  <span className="text-[10.5px] font-bold uppercase text-stone-700 block">
                    Kính mờ Glassmorphism
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setConfigForm({ ...configForm, backdropBlur: !configForm.backdropBlur })
                    }
                    className={`w-full py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                      configForm.backdropBlur
                        ? 'bg-rose-600 text-white border-rose-600'
                        : 'bg-white text-stone-700 border-stone-200'
                    }`}
                  >
                    {configForm.backdropBlur ? 'Đang BẬT Blur 14px' : 'Tắt Blur'}
                  </button>
                </div>

                <div className="p-3 rounded-xl bg-stone-50 border border-stone-200/80 space-y-1.5">
                  <span className="text-[10.5px] font-bold uppercase text-stone-700 block">Bóng đổ</span>
                  <select
                    value={configForm.shadowStyle || 'none'}
                    onChange={(e) => setConfigForm({ ...configForm, shadowStyle: e.target.value })}
                    className="w-full px-2 py-1.5 bg-white border border-stone-200 rounded-lg text-xs font-medium"
                  >
                    <option value="none">Không bóng</option>
                    <option value="soft">Bóng mịn (Soft)</option>
                    <option value="elevated">Nổi khối (Elevated)</option>
                    <option value="glow">Phát sáng (Glow)</option>
                  </select>
                </div>
              </div>

              {/* Accent & Text Colors */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-xl bg-stone-50 border border-stone-200/80 space-y-1.5">
                  <span className="text-[10.5px] font-bold uppercase text-stone-700 block">Màu nhấn</span>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {['#9F1239', '#14532D', '#18181B', '#EAB308', '#BE185D'].map((col) => (
                      <button
                        key={col}
                        type="button"
                        onClick={() =>
                          setConfigForm({ ...configForm, accentColor: col, markerColor: col })
                        }
                        className={`w-5 h-5 rounded-full border-2 cursor-pointer ${
                          (configForm.accentColor || configForm.markerColor) === col
                            ? 'border-stone-900 scale-110'
                            : 'border-white'
                        }`}
                        style={{ backgroundColor: col }}
                      />
                    ))}
                    <input
                      type="color"
                      value={configForm.accentColor || '#9F1239'}
                      onChange={(e) =>
                        setConfigForm({
                          ...configForm,
                          accentColor: e.target.value,
                          markerColor: e.target.value,
                        })
                      }
                      className="w-5 h-5 rounded cursor-pointer"
                    />
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-stone-50 border border-stone-200/80 space-y-1.5">
                  <span className="text-[10.5px] font-bold uppercase text-stone-700 block">Màu chữ</span>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {['#111827', '#3E2F2B', '#FFFFFF', '#F8FAFC', '#14532D'].map((col) => (
                      <button
                        key={col}
                        type="button"
                        onClick={() => setConfigForm({ ...configForm, textColor: col })}
                        className={`w-5 h-5 rounded-full border-2 cursor-pointer ${
                          configForm.textColor === col ? 'border-rose-500 scale-110' : 'border-stone-300'
                        }`}
                        style={{ backgroundColor: col }}
                      />
                    ))}
                    <input
                      type="color"
                      value={configForm.textColor || '#111827'}
                      onChange={(e) => setConfigForm({ ...configForm, textColor: e.target.value })}
                      className="w-5 h-5 rounded cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Border & Radius & Font */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div>
                  <label className="text-[10px] font-bold uppercase text-stone-600 block mb-1">
                    Bo góc (px)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={80}
                    value={configForm.borderRadius ?? 16}
                    onChange={(e) =>
                      setConfigForm({ ...configForm, borderRadius: Number(e.target.value) })
                    }
                    className="w-full px-2 py-1.5 bg-stone-50 border border-stone-200 rounded-lg text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-stone-600 block mb-1">
                    Độ dày viền
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={4}
                    value={configForm.borderWidth ?? 0}
                    onChange={(e) =>
                      setConfigForm({ ...configForm, borderWidth: Number(e.target.value) })
                    }
                    className="w-full px-2 py-1.5 bg-stone-50 border border-stone-200 rounded-lg text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-stone-600 block mb-1">
                    Kiểu viền
                  </label>
                  <select
                    value={configForm.borderStyle || 'solid'}
                    onChange={(e) => setConfigForm({ ...configForm, borderStyle: e.target.value })}
                    className="w-full px-1.5 py-1.5 bg-stone-50 border border-stone-200 rounded-lg text-[11px] font-medium"
                  >
                    <option value="solid">Nét liền</option>
                    <option value="dashed">Nét đứt</option>
                    <option value="dotted">Chấm tròn</option>
                    <option value="double">Viền đôi</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-stone-600 block mb-1">
                    Màu viền
                  </label>
                  <input
                    type="color"
                    value={configForm.borderColor || '#E5E7EB'}
                    onChange={(e) => setConfigForm({ ...configForm, borderColor: e.target.value })}
                    className="w-full h-8 rounded-lg border border-stone-200 cursor-pointer"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-stone-50 border border-stone-200/80 space-y-2.5">
                <div>
                  <label className="text-[10.5px] font-bold uppercase text-stone-700 block mb-1">
                    Phông chữ tiện ích
                  </label>
                  <select
                    value={configForm.fontFamily || 'Be Vietnam Pro'}
                    onChange={(e) => setConfigForm({ ...configForm, fontFamily: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded-xl text-xs font-medium"
                  >
                    <option value="Be Vietnam Pro">Be Vietnam Pro (Hiện đại sạch sẽ)</option>
                    <option value="Playfair Display">Playfair Display (Serif Cổ điển)</option>
                    <option value="Cormorant Garamond">Cormorant Garamond (Tạp chí Editorial)</option>
                    <option value="Montserrat">Montserrat (Minimalist Hình học)</option>
                    <option value="Corinthia">Corinthia (Viết tay bay bổng)</option>
                    <option value="Great Vibes">Great Vibes (Thư pháp lãng mạn)</option>
                    <option value="Dancing Script">Dancing Script (Mềm mại thanh thoát)</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <div className="flex items-center justify-between text-[10px] text-stone-600 mb-1">
                      <span>Giãn chữ</span>
                      <span className="font-mono font-bold">{configForm.letterSpacing ?? 0}px</span>
                    </div>
                    <input
                      type="range"
                      min={-0.5}
                      max={3}
                      step={0.1}
                      value={configForm.letterSpacing ?? 0}
                      onChange={(e) =>
                        setConfigForm({ ...configForm, letterSpacing: Number(e.target.value) })
                      }
                      className="w-full accent-rose-600 h-1 bg-stone-200 rounded-lg cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between text-[10px] text-stone-600 mb-1">
                      <span>Lề trong thẻ</span>
                      <span className="font-mono font-bold">{configForm.innerPadding ?? 0}px</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={24}
                      step={2}
                      value={configForm.innerPadding ?? 0}
                      onChange={(e) =>
                        setConfigForm({ ...configForm, innerPadding: Number(e.target.value) })
                      }
                      className="w-full accent-rose-600 h-1 bg-stone-200 rounded-lg cursor-pointer"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1 border-t border-stone-200/70">
                  <div>
                    <label className="text-[9.5px] font-semibold text-stone-600 block mb-0.5">
                      Chữ thư pháp mở đầu
                    </label>
                    <input
                      type="text"
                      placeholder="VD: Save the Date..."
                      value={configForm.scriptHeader || ''}
                      onChange={(e) =>
                        setConfigForm({ ...configForm, scriptHeader: e.target.value })
                      }
                      className="w-full px-2 py-1 bg-white border border-stone-200 rounded-lg text-[11px]"
                    />
                  </div>
                  <div>
                    <label className="text-[9.5px] font-semibold text-stone-600 block mb-0.5">
                      Phông chữ thư pháp
                    </label>
                    <select
                      value={configForm.typoFont || 'Corinthia'}
                      onChange={(e) => setConfigForm({ ...configForm, typoFont: e.target.value })}
                      className="w-full px-2 py-1 bg-white border border-stone-200 rounded-lg text-[11px]"
                    >
                      <option value="Corinthia">Corinthia</option>
                      <option value="Great Vibes">Great Vibes</option>
                      <option value="Dancing Script">Dancing Script</option>
                      <option value="Playfair Display">Playfair Display</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Tùy biến Lịch Linh Hoạt (Chỉ hiện khi đang sửa Lịch Ngày Cưới) */}
              {currentWidget.type === 'calendar' && (
                <div className="p-3 rounded-xl bg-stone-50 border border-stone-200/80 space-y-2.5">
                  <span className="text-[10.5px] font-bold uppercase text-stone-700 block">
                    Tùy biến Lịch Linh Hoạt (Không cố định)
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[9.5px] font-semibold text-stone-600 block mb-0.5">
                        Kiểu đánh dấu ngày
                      </label>
                      <select
                        value={configForm.markerShape || 'heart-sketch'}
                        onChange={(e) => setConfigForm({ ...configForm, markerShape: e.target.value })}
                        className="w-full px-2 py-1.5 bg-white border border-stone-200 rounded-lg text-[11px]"
                      >
                        <option value="heart-sketch">Khoanh Tim Vẽ Tay (Hot)</option>
                        <option value="circle-ink">Khoanh Bút Mực Tự Nhiên</option>
                        <option value="heart-fill">Nhãn Trái Tim Đặc</option>
                        <option value="ring">Vòng Tròn Mảnh</option>
                        <option value="badge">Khối Bo Nổi Bật</option>
                        <option value="sparkle">Ngôi Sao Lấp Lánh</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[9.5px] font-semibold text-stone-600 block mb-0.5">
                        Ngày đầu tuần
                      </label>
                      <select
                        value={configForm.weekStartsOn || 'sunday'}
                        onChange={(e) => setConfigForm({ ...configForm, weekStartsOn: e.target.value })}
                        className="w-full px-2 py-1.5 bg-white border border-stone-200 rounded-lg text-[11px]"
                      >
                        <option value="sunday">Chủ Nhật (CN - T7)</option>
                        <option value="monday">Thứ Hai (T2 - CN)</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 items-center">
                    <div>
                      <label className="text-[9.5px] font-semibold text-stone-600 block mb-0.5">
                        Định dạng tiêu đề tháng
                      </label>
                      <select
                        value={configForm.headerFormat || 'vi'}
                        onChange={(e) => setConfigForm({ ...configForm, headerFormat: e.target.value })}
                        className="w-full px-2 py-1.5 bg-white border border-stone-200 rounded-lg text-[11px]"
                      >
                        <option value="vi">Tháng 12 / 2026</option>
                        <option value="en">DECEMBER 2026</option>
                        <option value="numeric">12 . 2026</option>
                      </select>
                    </div>
                    <label className="flex items-center gap-2 pt-4 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(configForm.showAddCalendarBtn)}
                        onChange={(e) =>
                          setConfigForm({ ...configForm, showAddCalendarBtn: e.target.checked })
                        }
                        className="rounded border-stone-300 text-rose-600"
                      />
                      <span className="text-[11px] font-semibold text-stone-700">Hiện nút Lưu Lịch</span>
                    </label>
                  </div>
                </div>
              )}

              {/* Họa tiết trang trí (Đồ họa Tự Do Kéo Thả + Vector + Kho Đồ Họa) & Chữ Typo nghệ thuật */}
              <div className="p-3 rounded-xl bg-stone-50 border border-stone-200/80 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10.5px] font-bold uppercase text-stone-700 block">
                    Họa tiết trang trí &amp; Typo nghệ thuật
                  </span>
                  {(configForm.ornamentSrc || freeOrnaments.length > 0) && (
                    <button
                      type="button"
                      onClick={() => {
                        setConfigForm({ ...configForm, ornamentSrc: undefined, freeOrnaments: [] });
                        setSelectedFreeOrnId(null);
                      }}
                      className="text-[10px] font-semibold text-rose-700 hover:underline cursor-pointer"
                    >
                      Xóa hết đồ họa
                    </button>
                  )}
                </div>

                {/* 6 nhanh Vector SVG */}
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'none', label: 'Tối giản' },
                    { id: 'floral_corners', label: 'Hoa góc thiệp' },
                    { id: 'botanical_branch', label: 'Cành lá oliu' },
                    { id: 'arch_gold', label: 'Khung vòm' },
                    { id: 'editorial_crest', label: 'Viền Vogue' },
                    { id: 'sakura_drift', label: 'Hoa Sakura' },
                  ].map((orn) => (
                    <button
                      key={orn.id}
                      type="button"
                      onClick={() => setConfigForm({ ...configForm, ornament: orn.id })}
                      className={`px-2 py-1 rounded-lg text-[10.5px] font-medium border cursor-pointer ${
                        (configForm.ornament || 'none') === orn.id
                          ? 'bg-rose-600 text-white border-rose-600'
                          : 'bg-white text-stone-700 border-stone-200'
                      }`}
                    >
                      {orn.label}
                    </button>
                  ))}
                </div>

                {/* Kho Đồ Họa Studio (Chọn thả tự do hoặc gắn khung) */}
                <div className="pt-2 border-t border-stone-200/70 space-y-2">
                  <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-stone-200/70 text-[10px] font-semibold">
                    <button
                      type="button"
                      onClick={() => setGfxPlacementMode('free')}
                      className={`py-1 rounded-md cursor-pointer flex items-center justify-center gap-1 ${
                        gfxPlacementMode === 'free' ? 'bg-white text-rose-700 shadow-2xs font-bold' : 'text-stone-600'
                      }`}
                    >
                      <Move className="w-3 h-3" />
                      <span>Đồ họa tự do ({freeOrnaments.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setGfxPlacementMode('preset')}
                      className={`py-1 rounded-md cursor-pointer ${
                        gfxPlacementMode === 'preset' ? 'bg-white text-stone-900 shadow-2xs font-bold' : 'text-stone-600'
                      }`}
                    >
                      Gắn khung cố định
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-[10px] font-bold text-stone-700">
                      Kho Đồ Họa ({warehouseGraphics.length})
                    </span>
                    <input
                      type="text"
                      value={gfxSearch}
                      onChange={(e) => setGfxSearch(e.target.value)}
                      placeholder="Tìm hoa, lá, nhẫn..."
                      className="w-32 px-2 py-0.5 bg-white border border-stone-200 rounded text-[10px] outline-none focus:border-rose-500"
                    />
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {['Hoa & Lá', 'Đám cưới', 'Khung & Nơ', 'Lễ hội', 'Tất cả'].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setGfxFilterCat(cat)}
                        className={`px-1.5 py-0.5 rounded text-[9.5px] font-medium border cursor-pointer ${
                          gfxFilterCat === cat
                            ? 'bg-stone-900 text-white border-stone-900'
                            : 'bg-white text-stone-600 border-stone-200'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-6 gap-1.5 max-h-28 overflow-y-auto p-1 bg-white rounded-lg border border-stone-200/80">
                    {warehouseGraphics
                      .filter((g) => {
                        const haystack = `${g.name} ${g.category} ${g.subCategory || ''}`;
                        const matchSearch = gfxSearch
                          ? haystack.toLowerCase().includes(gfxSearch.toLowerCase())
                          : true;
                        const matchCat =
                          gfxFilterCat === 'Tất cả'
                            ? true
                            : gfxFilterCat === 'Hoa & Lá'
                            ? /hoa|lá|cành|rose|floral|leaf|botanical|sakura|flower|bouquet/i.test(haystack)
                            : gfxFilterCat === 'Đám cưới'
                            ? g.category === 'Yếu tố đám cưới' || /nhẫn|hỷ|cưới|ring|wedding|heart|tim/i.test(haystack)
                            : gfxFilterCat === 'Khung & Nơ'
                            ? /khung|viền|nơ|ribbon|frame|arch|border|line|divider/i.test(haystack)
                            : g.category === 'Lễ hội nổi bật';
                        return matchSearch && matchCat;
                      })
                      .slice(0, 48)
                      .map((gfx) => {
                        const isPicked =
                          gfxPlacementMode === 'preset'
                            ? configForm.ornamentSrc === gfx.src
                            : freeOrnaments.some((o) => o.src === gfx.src);
                        return (
                          <button
                            key={gfx.id}
                            type="button"
                            title={`${gfx.name} — bấm để ${gfxPlacementMode === 'free' ? 'thả tự do lên sân khấu' : 'gắn vào khung'}`}
                            onClick={() => {
                              if (gfxPlacementMode === 'free') {
                                addFreeOrnament(gfx.src);
                              } else {
                                setConfigForm({
                                  ...configForm,
                                  ornamentSrc: gfx.src,
                                  ornamentPosition: configForm.ornamentPosition || 'corners',
                                });
                              }
                            }}
                            className={`aspect-square rounded-lg p-1 border flex items-center justify-center cursor-pointer transition-all relative ${
                              isPicked
                                ? 'border-rose-500 bg-rose-50 ring-1 ring-rose-400'
                                : 'border-stone-200/70 bg-stone-50 hover:border-stone-400'
                            }`}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={resolveStudioAssetUrl(gfx.src)}
                              alt={gfx.name}
                              className="w-full h-full object-contain"
                            />
                          </button>
                        );
                      })}
                  </div>

                  {/* Custom PNG/SVG URL Quick Drop */}
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={customGfxUrl}
                      onChange={(e) => setCustomGfxUrl(e.target.value)}
                      placeholder="Hoặc dán link PNG/SVG trong suốt..."
                      className="flex-1 px-2 py-1 bg-white border border-stone-200 rounded-lg text-[10.5px] outline-none focus:border-rose-500"
                    />
                    <button
                      type="button"
                      disabled={!customGfxUrl.trim()}
                      onClick={() => {
                        addFreeOrnament(customGfxUrl);
                        setCustomGfxUrl('');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-stone-900 text-white text-[10px] font-bold disabled:opacity-40 cursor-pointer shrink-0"
                    >
                      + Thả
                    </button>
                  </div>

                  {/* Freeform Sticker Controls */}
                  {gfxPlacementMode === 'free' && freeOrnaments.length > 0 && (
                    <div className="p-2.5 rounded-lg bg-white border border-stone-200 space-y-2">
                      <div className="flex items-center gap-1 flex-wrap">
                        {freeOrnaments.map((fo, i) => (
                          <button
                            key={fo.id}
                            type="button"
                            onClick={() => setSelectedFreeOrnId(fo.id)}
                            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[10px] cursor-pointer ${
                              selectedFreeOrn?.id === fo.id
                                ? 'border-rose-500 bg-rose-50 text-rose-700 font-bold'
                                : 'border-stone-200 bg-stone-50 text-stone-600'
                            }`}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={resolveStudioAssetUrl(fo.src)} alt="" className="w-3.5 h-3.5 object-contain" />
                            <span>#{i + 1}</span>
                          </button>
                        ))}
                      </div>

                      {selectedFreeOrn && (
                        <div className="space-y-2 pt-1 border-t border-stone-100">
                          <div className="grid grid-cols-3 gap-2">
                            <div>
                              <label className="text-[9px] font-semibold text-stone-600 block">
                                Cỡ ({selectedFreeOrn.size}px)
                              </label>
                              <input
                                type="range"
                                min={20}
                                max={220}
                                value={selectedFreeOrn.size}
                                onChange={(e) =>
                                  updateFreeOrnament(selectedFreeOrn.id, { size: Number(e.target.value) })
                                }
                                className="w-full accent-rose-600 cursor-pointer"
                              />
                            </div>
                            <div>
                              <label className="text-[9px] font-semibold text-stone-600 block">
                                Xoay ({selectedFreeOrn.rotation}°)
                              </label>
                              <input
                                type="range"
                                min={-180}
                                max={180}
                                value={selectedFreeOrn.rotation}
                                onChange={(e) =>
                                  updateFreeOrnament(selectedFreeOrn.id, { rotation: Number(e.target.value) })
                                }
                                className="w-full accent-rose-600 cursor-pointer"
                              />
                            </div>
                            <div>
                              <label className="text-[9px] font-semibold text-stone-600 block">
                                Mờ ({Math.round((selectedFreeOrn.opacity ?? 0.85) * 100)}%)
                              </label>
                              <input
                                type="range"
                                min={15}
                                max={100}
                                value={Math.round((selectedFreeOrn.opacity ?? 0.85) * 100)}
                                onChange={(e) =>
                                  updateFreeOrnament(selectedFreeOrn.id, { opacity: Number(e.target.value) / 100 })
                                }
                                className="w-full accent-rose-600 cursor-pointer"
                              />
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-1 text-[10px]">
                            <button
                              type="button"
                              onClick={() =>
                                updateFreeOrnament(selectedFreeOrn.id, { flipX: !selectedFreeOrn.flipX })
                              }
                              className="px-2 py-1 rounded border border-stone-200 bg-stone-50 hover:bg-stone-100 inline-flex items-center gap-1 cursor-pointer"
                            >
                              <FlipHorizontal2 className="w-3 h-3" />
                              <span>Lật</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateFreeOrnament(selectedFreeOrn.id, {
                                  layer: selectedFreeOrn.layer === 'front' ? 'back' : 'front',
                                })
                              }
                              className="px-2 py-1 rounded border border-stone-200 bg-stone-50 hover:bg-stone-100 inline-flex items-center gap-1 cursor-pointer"
                            >
                              {selectedFreeOrn.layer === 'front' ? (
                                <>
                                  <ArrowDown className="w-3 h-3" />
                                  <span>Cho ra sau chữ</span>
                                </>
                              ) : (
                                <>
                                  <ArrowUp className="w-3 h-3" />
                                  <span>Đưa lên trên</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => removeFreeOrnament(selectedFreeOrn.id)}
                              className="px-2 py-1 rounded border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Xóa</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {gfxPlacementMode === 'preset' && configForm.ornamentSrc && (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div>
                        <label className="text-[9.5px] font-semibold text-stone-600 block mb-0.5">
                          Vị trí đồ họa
                        </label>
                        <select
                          value={configForm.ornamentPosition || 'corners'}
                          onChange={(e) =>
                            setConfigForm({ ...configForm, ornamentPosition: e.target.value })
                          }
                          className="w-full px-2 py-1 bg-white border border-stone-200 rounded text-[10.5px]"
                        >
                          <option value="corners">2 Góc chéo</option>
                          <option value="top">Chính giữa trên</option>
                          <option value="top-right">Góc phải trên</option>
                          <option value="watermark">Hình chìm nền giữa</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[9.5px] font-semibold text-stone-600 block mb-0.5">
                          Cỡ ({configForm.ornamentSize ?? 56}px)
                        </label>
                        <input
                          type="range"
                          min={28}
                          max={120}
                          value={configForm.ornamentSize ?? 56}
                          onChange={(e) =>
                            setConfigForm({ ...configForm, ornamentSize: Number(e.target.value) })
                          }
                          className="w-full accent-rose-600 cursor-pointer"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Chữ Typo thư pháp & font Typo */}
                <div className="pt-2 border-t border-stone-200/70 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] font-semibold text-stone-600 block mb-1">
                      Chữ Typo thư pháp
                    </label>
                    <input
                      type="text"
                      placeholder="VD: Our Eternal Love"
                      value={configForm.scriptHeader ?? ''}
                      onChange={(e) => setConfigForm({ ...configForm, scriptHeader: e.target.value })}
                      className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold text-stone-600 block mb-1">
                      Font Typo nghệ thuật
                    </label>
                    <select
                      value={configForm.typoFont || 'Corinthia'}
                      onChange={(e) => setConfigForm({ ...configForm, typoFont: e.target.value })}
                      className="w-full px-2 py-1.5 bg-white border border-stone-200 rounded-lg text-xs"
                    >
                      <option value="Corinthia">Corinthia (Bay bổng)</option>
                      <option value="Great Vibes">Great Vibes (Hoàng gia)</option>
                      <option value="Pinyon Script">Pinyon Script (Quý tộc)</option>
                      <option value="Cormorant Garamond">Cormorant (Tạp chí)</option>
                      <option value="Playfair Display">Playfair (Cổ điển)</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'content' && (
            <div className="space-y-3">
              {currentWidget.type === 'family_info' && (
                <>
                  <div>
                    <label className="text-[11px] font-semibold text-stone-700 block mb-1">
                      Dòng kính báo trên cùng (headerText)
                    </label>
                    <input
                      type="text"
                      value={configForm.headerText ?? 'HÔN PHỐI TRÂN TRỌNG KÍNH BÁO'}
                      onChange={(e) => setConfigForm({ ...configForm, headerText: e.target.value })}
                      className="w-full px-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-stone-700 block mb-1">
                      Tiêu đề chính (subHeader)
                    </label>
                    <input
                      type="text"
                      value={configForm.subHeader ?? 'Gia Đình Hai Bên'}
                      onChange={(e) => setConfigForm({ ...configForm, subHeader: e.target.value })}
                      className="w-full px-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-stone-700 block mb-1">
                      Lời mời chân thẻ (invitationNote)
                    </label>
                    <textarea
                      rows={2}
                      value={
                        configForm.invitationNote ??
                        'Kính mời quý quan viên hai họ và bạn bè thân hữu tới dự'
                      }
                      onChange={(e) =>
                        setConfigForm({ ...configForm, invitationNote: e.target.value })
                      }
                      className="w-full px-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs resize-none"
                    />
                  </div>
                </>
              )}

              {currentWidget.type === 'calendar' && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] font-semibold text-stone-700 block mb-1">
                        Tháng / Năm
                      </label>
                      <input
                        type="text"
                        value={configForm.monthYear || configForm.monthTitle || 'Tháng 11 / 2026'}
                        onChange={(e) =>
                          setConfigForm({
                            ...configForm,
                            monthYear: e.target.value,
                            monthTitle: e.target.value,
                          })
                        }
                        className="w-full px-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-stone-700 block mb-1">
                        Ngày cưới
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={31}
                        value={configForm.selectedDay ?? 28}
                        onChange={(e) =>
                          setConfigForm({ ...configForm, selectedDay: Number(e.target.value) })
                        }
                        className="w-full px-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-stone-700 block mb-1">
                      Tiêu đề lễ (weddingTitle)
                    </label>
                    <input
                      type="text"
                      value={configForm.weddingTitle ?? 'Ngày Trọng Đại'}
                      onChange={(e) => setConfigForm({ ...configForm, weddingTitle: e.target.value })}
                      className="w-full px-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-stone-700 block mb-1">
                      Lời mời bên dưới (invitationNote)
                    </label>
                    <textarea
                      rows={2}
                      value={
                        configForm.invitationNote ??
                        'Trân trọng kính mời quý khách tới tham dự buổi tiệc thành hôn'
                      }
                      onChange={(e) =>
                        setConfigForm({ ...configForm, invitationNote: e.target.value })
                      }
                      className="w-full px-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs resize-none"
                    />
                  </div>
                </>
              )}

              {currentWidget.type === 'countdown' && (
                <>
                  <div>
                    <label className="text-[11px] font-semibold text-stone-700 block mb-1">
                      Thông điệp đếm ngược (quote)
                    </label>
                    <input
                      type="text"
                      value={configForm.quote ?? ''}
                      onChange={(e) => setConfigForm({ ...configForm, quote: e.target.value })}
                      className="w-full px-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-stone-700 block mb-1">
                      Thời điểm đếm ngược
                    </label>
                    <input
                      type="datetime-local"
                      value={configForm.targetDate || '2026-12-28T18:00'}
                      onChange={(e) => setConfigForm({ ...configForm, targetDate: e.target.value })}
                      className="w-full px-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                    />
                  </div>
                </>
              )}

              {currentWidget.type === 'map' && (
                <>
                  <div>
                    <label className="text-[11px] font-semibold text-stone-700 block mb-1">
                      Tên địa điểm (venueName)
                    </label>
                    <input
                      type="text"
                      value={configForm.venueName ?? ''}
                      onChange={(e) => setConfigForm({ ...configForm, venueName: e.target.value })}
                      className="w-full px-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-stone-700 block mb-1">
                      Địa chỉ (address)
                    </label>
                    <input
                      type="text"
                      value={configForm.address ?? ''}
                      onChange={(e) => setConfigForm({ ...configForm, address: e.target.value })}
                      className="w-full px-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                    />
                  </div>
                </>
              )}

              {!['family_info', 'calendar', 'countdown', 'map'].includes(currentWidget.type) && (
                <>
                  <div>
                    <label className="text-[11px] font-semibold text-stone-700 block mb-1">
                      Tiêu đề chính (title)
                    </label>
                    <input
                      type="text"
                      value={configForm.title ?? currentWidget.name}
                      onChange={(e) => setConfigForm({ ...configForm, title: e.target.value })}
                      className="w-full px-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-stone-700 block mb-1">
                      Phụ đề / Lời nhắn (subtitle)
                    </label>
                    <input
                      type="text"
                      value={configForm.subtitle ?? ''}
                      onChange={(e) => setConfigForm({ ...configForm, subtitle: e.target.value })}
                      className="w-full px-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-stone-700 block mb-1">
                      Placeholder / Lời gợi ý
                    </label>
                    <input
                      type="text"
                      value={configForm.placeholder ?? ''}
                      onChange={(e) => setConfigForm({ ...configForm, placeholder: e.target.value })}
                      className="w-full px-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                    />
                  </div>
                </>
              )}
            </div>
          )}

          {activeTab === 'motion' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[10.5px] font-bold uppercase text-stone-700 block mb-1">
                    Rộng mặc định (px)
                  </label>
                  <input
                    type="number"
                    min={180}
                    max={500}
                    value={widgetWidth}
                    onChange={(e) => setWidgetWidth(Number(e.target.value))}
                    className="w-full px-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10.5px] font-bold uppercase text-stone-700 block mb-1">
                    Cao mặc định (px)
                  </label>
                  <input
                    type="number"
                    min={60}
                    max={900}
                    value={widgetHeight}
                    onChange={(e) => setWidgetHeight(Number(e.target.value))}
                    className="w-full px-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10.5px] font-bold uppercase text-stone-700 block mb-1">
                  Hiệu ứng xuất hiện
                </label>
                <select
                  value={entranceAnim}
                  onChange={(e) => {
                    setEntranceAnim(e.target.value);
                    setPreviewKey((k) => k + 1);
                  }}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium"
                >
                  <option value="none">Không hiệu ứng</option>
                  <option value="fade-in">Fade In</option>
                  <option value="slide-up">Slide Up</option>
                  <option value="zoom-in">Zoom In</option>
                  <option value="flip">3D Flip</option>
                  <option value="bounce-in">Bounce In</option>
                </select>
              </div>

              <div>
                <label className="text-[10.5px] font-bold uppercase text-stone-700 block mb-1">
                  Chuyển động liên tục
                </label>
                <select
                  value={continuousAnim}
                  onChange={(e) => setContinuousAnim(e.target.value)}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium"
                >
                  <option value="none">Tĩnh</option>
                  <option value="floating">Bồng bềnh (Floating)</option>
                  <option value="pulse">Nhịp thở (Pulse)</option>
                  <option value="heartbeat">Nhịp tim (Heartbeat)</option>
                  <option value="glow">Hào quang (Glow)</option>
                  <option value="wobble">Lắc nhẹ (Wobble)</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => setPreviewKey((k) => k + 1)}
                className="w-full py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-rose-400" />
                <span>Xem lại hoạt họa</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
