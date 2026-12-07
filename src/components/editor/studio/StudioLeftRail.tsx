'use client';

import React, { useState } from 'react';
import {
  Type,
  Image as ImageIcon,
  Palette,
  Square,
  PaintBucket,
  Music,
  Calendar,
  Layers,
  LayoutTemplate,
  Sparkles,
  FileText,
  Plus,
  Minus,
  Circle,
  Triangle,
  UploadCloud,
  ChevronLeft,
  ChevronRight,
  Search,
  Check,
  Loader2,
  ArrowDownToLine,
  ArrowUpToLine,
  Globe,
  X,
  CheckCircle2,
  FilePlus2,
} from 'lucide-react';
import { useStudioStore } from './studioStore';
import { useAuth } from '@/context/AuthContext';
import { resolveCoupleNames } from '@/lib/weddingProfileHelpers';
import { SidebarTab } from './studioTypes';
import { STUDIO_TEMPLATE_PRESETS } from '@/data/studioTemplatePresets';
import { GRAPHICS_CATALOG, GraphicSticker } from '@/data/graphicsCatalog';
import weddingMusicCatalog from '@/data/weddingMusicCatalog.json';
import StudioColorPalette from './StudioColorPalette';
import CanvasBackgroundImageControls from './CanvasBackgroundImageControls';
import harvestedTemplates from '@/data/harvested_templates/index.json';
import minviteTemplates from '@/data/minvite_templates.json';
import { resolveFontFamily } from '@/lib/studioFonts';
import { resolveStudioAssetUrl } from '@/lib/studioUtils';
import { captureStudioCanvasImage } from '@/lib/studioCapture';
import { WEDDING_TEXT_TEMPLATES } from '@/data/weddingTextTemplates';
import { WEDDING_SHAPES_CATALOG, WeddingShapeItem } from '@/data/shapesCatalog';
import initialComponentBlocks from '@/data/componentBlocks.json';
import { Skeleton } from '@/components/common/Skeleton';
import { compressWeddingPhoto } from '@/lib/imageCompressor';
import {
  CalendarWidgetIcon,
  CountdownWidgetIcon,
  MapWidgetIcon,
  ReminderWidgetIcon,
  CallWidgetIcon,
  RsvpWidgetIcon,
  CustomFormWidgetIcon,
  GuestNameWidgetIcon,
  GiftboxWidgetIcon,
  AlbumWidgetIcon,
  SlideshowWidgetIcon,
  WishesWidgetIcon,
  MusicPlayerWidgetIcon,
  StoryTimelineWidgetIcon,
  DressCodeWidgetIcon,
  FamilyInfoWidgetIcon,
  VideoWidgetIcon,
} from './StudioWidgetIcons';

export const ENVELOPE_COVER_PRESETS = [
  { id: 'default', name: 'Mặc định', desc: 'Bìa đỏ truyền thống, dấu sáp vàng hoàng gia', bg: '#8B1E2F', flapColor: '#751927', sealColor: '#D4AF37' },
  { id: 'pink_clouds', name: 'Mây hồng', desc: 'Sương hoa pastel mộng mơ phong cách Hàn Quốc', bg: '#FAD2E1', flapColor: '#F7CAD0', sealColor: '#E07A5F' },
  { id: 'green_envelope', name: 'Phong bì xanh', desc: 'Xanh rêu Vintage Botanical mộc mạc', bg: '#2D4A3E', flapColor: '#243D33', sealColor: '#D4AF37' },
  { id: 'white_envelope', name: 'Phong bì trắng', desc: 'Trắng sứ ngọc trai & nơ sáp thanh lịch', bg: '#F8F9FA', flapColor: '#E9ECEF', sealColor: '#8C7355' },
  { id: 'rose_garden', name: 'Vườn hoa hồng', desc: 'Vòng hoa hồng đỏ rượu vang sang trọng', bg: '#590D22', flapColor: '#470A1B', sealColor: '#FFB703' },
  { id: 'red_garden', name: 'Vườn hoa đỏ', desc: 'Sắc đỏ thắm rực rỡ hạnh phúc lứa đôi', bg: '#9B1D20', flapColor: '#7F181B', sealColor: '#E63946' },
  { id: 'pastel_garden', name: 'Vườn hoa pastel', desc: 'Hoa dại mùa xuân nhã nhặn', bg: '#FDE2E4', flapColor: '#F7CAD0', sealColor: '#B5838D' },
  { id: 'blue_garden', name: 'Vườn hoa lam', desc: 'Cẩm tú cầu xanh lam đại dương quý phái', bg: '#1D3557', flapColor: '#162942', sealColor: '#457B9D' },
];

export default function StudioLeftRail() {
  const { isAdmin } = useAuth();
  const {
    canvas,
    activeTab,
    setActiveTab,
    addElement,
    addElementWithPush,
    autoPushDown,
    setAutoPushDown,
    pushElementsBelow,
    setCanvasBackground,
    setFallingEffect,
    setEnvelopeCover,
    elements,
    selectedId,
    updateElement,
    loadTemplateData,
    setProfileModalOpen,
    weddingProfile,
    applyWeddingProfileToCanvas,
    currentTemplateSlug,
    setCurrentTemplateSlug,
    setAiDesignerModalOpen,
    createBlankCanvas,
  } = useStudioStore();

  const [profileToast, setProfileToast] = useState<string | null>(null);

  // Collapsible sub-panel drawer state
  const [isDrawerOpen, setIsDrawerOpen] = useState(true);
  const [isEnvelopeModalOpen, setIsEnvelopeModalOpen] = useState(false);
  const [savedBackgrounds, setSavedBackgrounds] = useState<
    Array<{
      id: string;
      name: string;
      background: string;
      backgroundImage?: string;
      backgroundImageMode?: string;
      backgroundImageOpacity?: number;
      backgroundOverlayOpacity?: number;
      backgroundOverlayColor?: string;
    }>
  >(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem('lovestory_saved_backgrounds');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const handleSaveCurrentBackground = () => {
    const name = window.prompt('Đặt tên cho mẫu nền thiệp này:', `Nền thiệp #${savedBackgrounds.length + 1}`);
    if (!name || !name.trim()) return;
    const item = {
      id: `bg-${Date.now()}`,
      name: name.trim(),
      background: canvas.background,
      backgroundImage: canvas.backgroundImage,
      backgroundImageMode: canvas.backgroundImageMode,
      backgroundImageOpacity: canvas.backgroundImageOpacity,
      backgroundOverlayOpacity: canvas.backgroundOverlayOpacity,
      backgroundOverlayColor: canvas.backgroundOverlayColor,
    };
    const next = [item, ...savedBackgrounds];
    setSavedBackgrounds(next);
    try {
      localStorage.setItem('lovestory_saved_backgrounds', JSON.stringify(next));
    } catch {}
  };

  const handleDeleteSavedBackground = (id: string) => {
    const next = savedBackgrounds.filter((b) => b.id !== id);
    setSavedBackgrounds(next);
    try {
      localStorage.setItem('lovestory_saved_backgrounds', JSON.stringify(next));
    } catch {}
  };

  const handleCaptureCanvasAsBackground = async () => {
    const name = window.prompt('Đặt tên cho nền ghép ảnh này:', `Nền ghép #${savedBackgrounds.length + 1}`);
    if (!name || !name.trim()) return;
    try {
      const canvasNode = document.getElementById('studio-main-canvas');
      if (!canvasNode) {
        alert('Không tìm thấy khung canvas.');
        return;
      }
      const dataUrl = await captureStudioCanvasImage({
        node: canvasNode,
        canvasWidth: canvas.width,
        canvasHeight: canvas.height,
        quality: 0.9,
      });
      if (!dataUrl) {
        alert('Không thể chụp nền từ canvas.');
        return;
      }
      const item = {
        id: `bg-${Date.now()}`,
        name: name.trim(),
        background: canvas.background,
        backgroundImage: dataUrl,
        backgroundImageMode: 'cover',
        backgroundImageOpacity: 1,
        backgroundOverlayOpacity: 0,
        backgroundOverlayColor: '#000000',
      };
      const next = [item, ...savedBackgrounds];
      setSavedBackgrounds(next);
      try {
        localStorage.setItem('lovestory_saved_backgrounds', JSON.stringify(next));
      } catch {}
    } catch {
      alert('Có lỗi khi chụp canvas làm nền.');
    }
  };

  // Background sub-tabs: Màu nền | Hình nền
  const [bgSubTab, setBgSubTab] = useState<'color' | 'image'>('color');

  // Text Template Category Filter
  const [textTemplateCategory, setTextTemplateCategory] = useState<string>('all');

  // Replace mode state for image tab
  const [isReplaceMode, setIsReplaceMode] = useState(false);

  // Uploaded images state
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [isCompressingImages, setIsCompressingImages] = useState(false);

  // Dynamic Assets (Graphics & Music) loaded from server + Admin uploads
  const [graphicsList, setGraphicsList] = useState<GraphicSticker[]>(GRAPHICS_CATALOG);
  const [musicCatalog, setMusicCatalog] = useState<any[]>(weddingMusicCatalog as any[]);
  const [isUploadingGfx, setIsUploadingGfx] = useState(false);
  const gfxFileInputRef = React.useRef<HTMLInputElement>(null);

  // Component Blocks & Shapes Catalog State
  const [componentBlocksList, setComponentBlocksList] = useState<any[]>(initialComponentBlocks);
  const [selectedBlockCategory, setSelectedBlockCategory] = useState<string>('all');
  const [shapeSubCategory, setShapeSubCategory] = useState<'all' | 'frames' | 'dividers' | 'geometry'>('all');

  // Sync newly created component blocks saved from Inspector
  React.useEffect(() => {
    const handleBlocksUpdated = (event: Event) => {
      const block = (event as CustomEvent)?.detail?.block;
      if (block && block.id) {
        setComponentBlocksList((prev) => {
          const filtered = prev.filter((b) => b.id !== block.id);
          return [block, ...filtered];
        });
      }
    };
    window.addEventListener('lovestory:blocks-updated', handleBlocksUpdated);
    return () => window.removeEventListener('lovestory:blocks-updated', handleBlocksUpdated);
  }, []);

  const filteredComponentBlocks = React.useMemo(() => {
    if (selectedBlockCategory === 'all') return componentBlocksList;
    return componentBlocksList.filter((b) => b.category === selectedBlockCategory);
  }, [componentBlocksList, selectedBlockCategory]);

  const handleInsertBlock = (block: any) => {
    if (!block || !Array.isArray(block.elements) || block.elements.length === 0) return;
    const insertBaseY = getSmartInsertY(block.height || 160);

    block.elements.forEach((el: any) => {
      const newId = `blk-item-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      const newElement = {
        ...el,
        id: newId,
        y: insertBaseY + (el.y || 0),
      };
      if (autoPushDown) {
        addElementWithPush(newElement, { push: true, gap: 15 });
      } else {
        addElement(newElement);
      }
    });
  };

  // Helper to place newly inserted elements in the user's visible viewport
  const getSmartInsertY = (_elemHeight: number = 120) => {
    // 1. If an element is currently selected, place right below it
    const { selectedId, elements: currentElements, zoom = 1 } = useStudioStore.getState();
    if (selectedId) {
      const selected = currentElements.find((e) => e.id === selectedId);
      if (selected) {
        return Math.round(selected.y + selected.height + 20);
      }
    }

    // 2. Otherwise calculate current viewport center on canvas
    const scrollContainer =
      document.getElementById('studio-canvas-scroll-container') ||
      document.getElementById('studio-main-canvas')?.parentElement?.parentElement;

    if (scrollContainer) {
      const scrollTop = scrollContainer.scrollTop || 0;
      const clientHeight = scrollContainer.clientHeight || 700;
      const centerCanvasY = Math.round((scrollTop + clientHeight / 2 - _elemHeight / 2) / Math.max(zoom, 0.2));
      return Math.max(40, centerCanvasY);
    }

    // 3. Fallback to upper section of canvas (never at bottom!)
    return 300;
  };

  const handleUploadGraphics = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setIsUploadingGfx(true);

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
        const formData = new FormData();
        formData.append('file', file);

        let gfxUrl = '';
        try {
          const res = await fetch('/api/admin/assets/upload', {
            method: 'POST',
            body: formData,
          });
          const data = await res.json();
          if (res.ok && data.success && data.url) {
            gfxUrl = data.url;
            fetch('/api/admin/assets/graphics', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                name: cleanName,
                src: data.url,
                category: 'Yếu tố đám cưới',
                subCategory: 'Đồ họa của tôi',
                defaultWidth: 140,
                defaultHeight: 140,
              }),
            }).catch(() => {});
          }
        } catch (uploadErr) {
          console.warn('Upload graphic server error:', uploadErr);
        }

        if (!gfxUrl) {
          gfxUrl = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(file);
          });
        }

        const uniqueGfxId = `custom-gfx-${file.lastModified.toString(36)}-${file.size.toString(36)}-${i}`;
        const newGfxItem: GraphicSticker = {
          id: uniqueGfxId,
          name: cleanName,
          src: gfxUrl,
          category: 'Yếu tố đám cưới',
          subCategory: 'Đồ họa của tôi',
          defaultWidth: 140,
          defaultHeight: 140,
        };

        setGraphicsList((prev) => [newGfxItem, ...prev]);

        // Smart insert into canvas immediately
        const targetY = getSmartInsertY(140);
        addElement({
          type: 'graphic',
          x: 170 + i * 20,
          y: targetY + i * 20,
          width: 140,
          height: 140,
          rotation: 0,
          opacity: 1,
          src: gfxUrl,
          objectFit: 'contain',
          continuousAnimation: { type: 'floating', duration: 2.0, delay: 0 },
        });
      }
    } catch (err) {
      console.error('Failed to upload custom graphic:', err);
    } finally {
      setIsUploadingGfx(false);
      if (gfxFileInputRef.current) gfxFileInputRef.current.value = '';
    }
  };

  // Fetch dynamic assets (graphics & music) and sync live on saves
  const refreshStudioAssets = React.useCallback(async () => {
    try {
      const res = await fetch(`/api/studio/assets?t=${Date.now()}`, { cache: 'no-store' });
      const data = await res.json();
      if (!data.success) return;
      if (Array.isArray(data.graphics) && data.graphics.length > 0) {
        const map = new Map();
        data.graphics.forEach((g: any) => map.set(g.id, g));
        GRAPHICS_CATALOG.forEach((g) => {
          if (!map.has(g.id)) map.set(g.id, g);
        });
        setGraphicsList(Array.from(map.values()));
      }
      if (Array.isArray(data.music) && data.music.length > 0) {
        const map = new Map();
        data.music.forEach((m: any) => map.set(m.id || m.url, m));
        weddingMusicCatalog.forEach((m) => {
          if (!map.has(m.id || m.url)) map.set(m.id || m.url, m);
        });
        setMusicCatalog(Array.from(map.values()));
      }
    } catch (err) {
      console.error('Failed to load dynamic studio assets:', err);
    }
  }, []);

  React.useEffect(() => {
    void refreshStudioAssets();
  }, [refreshStudioAssets]);

  React.useEffect(() => {
    if (activeTab === 'graphic' || activeTab === 'music') {
      void refreshStudioAssets();
    }
  }, [activeTab, refreshStudioAssets]);

  React.useEffect(() => {
    const handleAssetsUpdated = (event: Event) => {
      const detail = (event as CustomEvent)?.detail;
      if (detail?.graphic) {
        setGraphicsList((prev) => {
          const filtered = prev.filter((g) => g.id !== detail.graphic.id);
          return [detail.graphic, ...filtered];
        });
      }
      void refreshStudioAssets();
    };
    window.addEventListener('lovestory:assets-updated', handleAssetsUpdated);
    return () => window.removeEventListener('lovestory:assets-updated', handleAssetsUpdated);
  }, [refreshStudioAssets]);

  // State for Graphics Category filter & search
  const [graphicCategory, setGraphicCategory] = useState<string>('Tất cả');
  const [graphicSearch, setGraphicSearch] = useState<string>('');
  const [graphicVisibleLimit, setGraphicVisibleLimit] = useState<number>(45);

  // Sub-filter for Lễ hội nổi bật (Screenshot 8: "Nổi bật", "Ngôi sao", "Trái tim", "Mùa cưới")
  const [festiveSubTab, setFestiveSubTab] = useState<string>('Nổi bật');

  // State for Templates tab filter & search
  const [templateFilter, setTemplateFilter] = useState<'all' | 'wedding' | 'birthday' | 'event'>('all');
  const [templateSearch, setTemplateSearch] = useState<string>('');
  const [loadingTemplateSlug, setLoadingTemplateSlug] = useState<string | null>(null);
  const [marketTemplates, setMarketTemplates] = useState<any[]>([]);

  // Bidirectional template slug & alias matcher
  const isMatchTemplateSlug = React.useCallback(
    (currentSlug: string | null | undefined, targetSlug: string | null | undefined) => {
      if (!currentSlug || !targetSlug) return false;
      const c = currentSlug.toLowerCase().trim();
      const t = targetSlug.toLowerCase().trim();
      if (c === t) return true;
      const pairs: [string, string][] = [
        ['envelope-chamomile', 'thiep-cuoi-44'],
        ['envelope-chamomile', 'tpl-44'],
        ['envelope-chamomile', 'tpl-wedding-03'],
        ['our-love-begins', 'thiep-cuoi-61'],
        ['our-love-begins', 'tpl-61'],
        ['our-love-begins', 'tpl-wedding-01'],
        ['our-love-story-rose', 'thiep-cuoi-39'],
        ['our-love-story-rose', 'tpl-39'],
        ['our-love-story-rose', 'tpl-wedding-02'],
        ['save-the-date-cream-gold', 'thiep-cuoi-165'],
        ['thiep-cuoi-hoang-gia', 'thiep-cuoi-165'],
        ['c165', 'thiep-cuoi-165'],
        ['tpl-165', 'thiep-cuoi-165'],
        ['tpl-wedding-165', 'thiep-cuoi-165'],
      ];
      return pairs.some(([p1, p2]) => (c === p1 && t === p2) || (c === p2 && t === p1));
    },
    []
  );

  // Active template display title resolved accurately from presets/catalog
  const activeTemplateTitle = React.useMemo(() => {
    if (!currentTemplateSlug) return '';
    const presetMatch = STUDIO_TEMPLATE_PRESETS.find(
      (p) => isMatchTemplateSlug(currentTemplateSlug, p.slug) || isMatchTemplateSlug(currentTemplateSlug, p.id)
    );
    if (presetMatch) return presetMatch.name;

    const marketMatch = marketTemplates.find(
      (m: any) => isMatchTemplateSlug(currentTemplateSlug, m.slug) || isMatchTemplateSlug(currentTemplateSlug, m.id)
    );
    if (marketMatch) return marketMatch.name;

    return canvas.title || currentTemplateSlug;
  }, [currentTemplateSlug, canvas.title, marketTemplates, isMatchTemplateSlug]);

  const refreshMarketTemplates = React.useCallback(async () => {
    try {
      const r = await fetch(`/api/templates/studio?t=${Date.now()}`, { cache: 'no-store' });
      const d = await r.json();
      if (d.success && Array.isArray(d.catalog)) {
        setMarketTemplates(d.catalog);
      }
    } catch (e) {
      console.warn('Fetch market templates error:', e);
    }
  }, []);

  React.useEffect(() => {
    void refreshMarketTemplates();
  }, [refreshMarketTemplates]);

  React.useEffect(() => {
    if (activeTab === 'template') {
      void refreshMarketTemplates();
    }
  }, [activeTab, refreshMarketTemplates]);

  // Listen for immediate warehouse template saves from StudioTopBar / AI Designer Modal
  React.useEffect(() => {
    const handleTemplatesUpdated = (event: Event) => {
      const detail = (event as CustomEvent)?.detail;
      const item = detail?.catalogItem;
      if (item && (item.slug || item.id)) {
        setMarketTemplates((prev) => {
          const itemKey = String(item.slug || item.id).toLowerCase();
          const filtered = prev.filter(
            (m: any) =>
              String(m.slug || '').toLowerCase() !== itemKey &&
              String(m.id || '').toLowerCase() !== itemKey
          );
          return [item, ...filtered];
        });
      }
      void refreshMarketTemplates();
    };

    window.addEventListener('lovestory:templates-updated', handleTemplatesUpdated);
    return () => {
      window.removeEventListener('lovestory:templates-updated', handleTemplatesUpdated);
    };
  }, [refreshMarketTemplates]);

  const handleApplyTemplate = async (slug: string, fallbackPreset?: any, title?: string) => {
    const tName = title || fallbackPreset?.name || slug;
    if (
      !confirm(
        `Áp dụng mẫu "${tName}" lên Canvas?\nThao tác này sẽ nạp 100% dữ liệu hình ảnh thật và bố cục thiết kế hoàn chỉnh của mẫu.`
      )
    ) {
      return;
    }

    setLoadingTemplateSlug(slug);
    try {
      const res = await fetch(`/api/templates/studio?slug=${encodeURIComponent(slug)}`);
      const data = await res.json();
      const loadedElements = data.success && data.preset && Array.isArray(data.preset.elements) && data.preset.elements.length > 0
        ? data.preset.elements
        : fallbackPreset?.elements;
      const loadedConfig = data.success && data.preset?.config
        ? data.preset.config
        : fallbackPreset?.config;
      const loadedName = data.success && data.preset?.name ? data.preset.name : tName;

      if (loadedElements && loadedElements.length > 0) {
        loadTemplateData(loadedElements, loadedConfig, loadedName, slug);
        setCurrentTemplateSlug(slug);

        // Update browser URL query string without reloading
        if (typeof window !== 'undefined') {
          const newUrl = `${window.location.pathname}?template=${encodeURIComponent(slug)}`;
          window.history.replaceState({ ...window.history.state, as: newUrl, url: newUrl }, '', newUrl);
        }

        // If wedding profile is linked, auto-populate the new template immediately
        if (weddingProfile.isLinked) {
          setTimeout(() => {
            applyWeddingProfileToCanvas(weddingProfile);
          }, 100);
        }
      } else {
        alert('Không thể nạp dữ liệu chi tiết của mẫu này.');
      }
    } catch (err) {
      console.error('Lỗi khi nạp mẫu studio:', err);
      if (fallbackPreset && fallbackPreset.elements) {
        loadTemplateData(fallbackPreset.elements, fallbackPreset.config, tName, slug);
        setCurrentTemplateSlug(slug);
        if (typeof window !== 'undefined') {
          const newUrl = `${window.location.pathname}?template=${encodeURIComponent(slug)}`;
          window.history.replaceState({ ...window.history.state, as: newUrl, url: newUrl }, '', newUrl);
        }
        if (weddingProfile.isLinked) {
          setTimeout(() => {
            applyWeddingProfileToCanvas(weddingProfile);
          }, 100);
        }
      } else {
        alert('Lỗi kết nối khi nạp mẫu.');
      }
    } finally {
      setLoadingTemplateSlug(null);
    }
  };

  const tabs: { id: SidebarTab; label: string; icon: React.ReactNode }[] = [
    { id: 'text', label: 'Văn bản', icon: <Type className="w-5 h-5" /> },
    { id: 'image', label: 'Hình ảnh', icon: <ImageIcon className="w-5 h-5" /> },
    { id: 'graphic', label: 'Đồ họa', icon: <Palette className="w-5 h-5" /> },
    { id: 'shape', label: 'Hình dạng', icon: <Square className="w-5 h-5" /> },
    { id: 'background', label: 'Nền', icon: <PaintBucket className="w-5 h-5" /> },
    { id: 'music', label: 'Âm nhạc', icon: <Music className="w-5 h-5" /> },
    { id: 'widget', label: 'Tiện ích', icon: <Calendar className="w-5 h-5" /> },
    { id: 'block', label: 'Khối mẫu', icon: <Layers className="w-5 h-5" /> },
    { id: 'template', label: 'Mẫu', icon: <LayoutTemplate className="w-5 h-5" /> },
    { id: 'effect', label: 'Hiệu ứng', icon: <Sparkles className="w-5 h-5" /> },
    { id: 'pages', label: 'Trang', icon: <FileText className="w-5 h-5" /> },
  ];

  // Graphic categories & Folders matching full 2,900+ stock library
  const graphicCategories = [
    'Tất cả',
    'Yếu tố đám cưới',
    'Nền thiệp',
    'Khung viền',
    'Nơ & Ruy băng',
    'Hoa cưới',
    'Chữ hỷ',
    'Con dấu sáp & Phong bì',
    'Trái tim',
    'Thuần Việt',
    'Nhân vật',
    'Trang trí không gian',
    'Hoa văn',
    'Hoa lá',
    'Số và chữ cái',
    'Kết hợp chữ',
    'Mặt trời',
    'Ngôi sao',
    'Biểu tượng',
    'Mẹ và bé',
    'Sinh nhật',
    'Bản đồ',
    'Phong bì',
    'Quà mừng',
    'Tốt nghiệp',
    'Đồ họa của tôi',
  ];

  const filteredGraphics = React.useMemo(() => {
    let list = graphicsList;
    if (graphicCategory === 'Đồ họa của tôi') {
      list = list.filter(
        (item) =>
          (item as GraphicSticker & { isCustom?: boolean }).isCustom ||
          item.subCategory === 'Đồ họa của tôi' ||
          item.folder === 'Đồ họa của tôi' ||
          item.id.startsWith('custom-')
      );
    } else if (graphicCategory === 'Thuần Việt') {
      list = list.filter(
        (item) =>
          item.category === 'Thuần Việt' ||
          item.category === 'Văn hóa Việt' ||
          item.folder === 'Văn hóa Việt'
      );
    } else if (graphicCategory !== 'Tất cả') {
      list = list.filter(
        (item) =>
          item.category === graphicCategory ||
          item.folder === graphicCategory ||
          item.subCategory === graphicCategory
      );
    }
    if (graphicSearch.trim()) {
      const q = graphicSearch.toLowerCase().trim();
      list = list.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          (item.folder && item.folder.toLowerCase().includes(q)) ||
          (item.subCategory && item.subCategory.toLowerCase().includes(q))
      );
    }
    return list;
  }, [graphicsList, graphicCategory, graphicSearch]);

  return (
    <div className="flex h-full select-none z-20 relative">
      {/* 1. Narrow Vertical Icon Rail (Screenshot 1, 2, 3, 4) */}
      <div className="w-16 bg-white dark:bg-stone-900 border-r border-stone-200 dark:border-stone-800 flex flex-col items-center py-2.5 gap-0.5 z-20 shadow-xs flex-shrink-0">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setIsDrawerOpen(true);
              }}
              className={`w-14 py-2 flex flex-col items-center justify-center rounded-xl transition-all ${
                isActive
                  ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 font-semibold'
                  : 'text-stone-500 hover:text-stone-900 hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              <span className="mb-0.5">{tab.icon}</span>
              <span className="text-[10px] tracking-tight">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 2. Flyout Drawer Panel with Toggle Tab */}
      {isDrawerOpen ? (
        <div className="relative w-72 bg-white dark:bg-stone-900 border-r border-stone-200 dark:border-stone-800 flex flex-col h-full overflow-y-auto p-4 space-y-4 shadow-sm text-xs flex-shrink-0">
          {/* Pill Collapse Button on right edge (as seen in screenshots) */}
          <button
            onClick={() => setIsDrawerOpen(false)}
            className="absolute -right-3 top-1/2 -translate-y-1/2 z-30 w-5 h-10 bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-r-full shadow-md flex items-center justify-center text-stone-500 hover:text-stone-900 hover:bg-stone-50 transition-all cursor-pointer"
            title="Thu gọn thanh công cụ"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        {/* =========================================================================
            PAGES / TRANG (SCREENSHOT 2: "XEM NHANH - BẤM ĐỂ TỚI CHỖ ĐÓ")
        ========================================================================= */}
        {activeTab === 'pages' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-bold text-stone-900 dark:text-white">Xem nhanh</h3>
              <p className="text-[11px] text-stone-500 mt-0.5 leading-relaxed">
                Bấm hoặc kéo trên thiệp thu nhỏ để tới chỗ đó.
              </p>
            </div>

            <div className="space-y-3">
              {[
                { title: 'Bìa Save The Date', y: 0, img: '/assets/wedding/templates/c165/photo_01.webp' },
                { title: 'Lịch tháng & Đếm ngược', y: 700, img: '/assets/wedding/plugins/calen_heart_1.png' },
                { title: 'Thông tin Cô dâu & Chú rể', y: 1500, img: '/assets/wedding/templates/c165/photo_02.jpg' },
                { title: 'Album ảnh cưới nghệ thuật', y: 2400, img: '/assets/wedding/templates/c165/photo_05.jpg' },
                { title: 'Địa điểm & Xác nhận RSVP', y: 3500, img: '/assets/wedding/templates/c165/photo_09.jpg' },
              ].map((card, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    const canvasEl = document.getElementById('studio-main-canvas');
                    if (canvasEl) {
                      canvasEl.parentElement?.parentElement?.scrollTo({ top: card.y, behavior: 'smooth' });
                    }
                  }}
                  className="group cursor-pointer rounded-2xl overflow-hidden border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 p-2 shadow-xs hover:border-rose-400 hover:shadow-md transition-all flex items-center gap-3"
                >
                  <div className="relative w-14 h-18 rounded-lg overflow-hidden border border-stone-200 flex-shrink-0 bg-stone-200">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={card.img} alt={card.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <span className="text-[10px] text-rose-500 font-semibold uppercase tracking-wider block">
                      Trang 0{idx + 1}
                    </span>
                    <h4 className="font-semibold text-stone-800 dark:text-stone-200 text-xs mt-0.5 group-hover:text-rose-600 transition-colors">
                      {card.title}
                    </h4>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =========================================================================
            COMPONENT BLOCKS / KHỐI MẪU (REUSABLE WEDDING SECTIONS)
        ========================================================================= */}
        {activeTab === 'block' && (
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-stone-900 dark:text-white">Khối mẫu thiết kế</h3>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300">
                  {componentBlocksList.length} Khối
                </span>
              </div>
              <p className="text-[11px] text-stone-500 mt-0.5">
                Chèn nhanh các cụm thiết kế hoàn chỉnh (Tiêu đề, Lời mời, Lịch trình, Hộp mừng...)
              </p>
            </div>

            {/* Block Category Filter */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-[11px]">
              {['all', 'header', 'invitation', 'schedule', 'giftbox'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedBlockCategory(cat)}
                  className={`px-2.5 py-1 rounded-full whitespace-nowrap transition-colors cursor-pointer ${
                    selectedBlockCategory === cat
                      ? 'bg-rose-500 text-white font-semibold shadow-xs'
                      : 'bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300 hover:bg-stone-200'
                  }`}
                >
                  {cat === 'all'
                    ? 'Tất cả'
                    : cat === 'header'
                    ? 'Tên Dâu Rể'
                    : cat === 'invitation'
                    ? 'Lời Mời'
                    : cat === 'schedule'
                    ? 'Lịch Trình'
                    : 'Hộp Mừng'}
                </button>
              ))}
            </div>

            {/* Block Cards List */}
            <div className="space-y-3">
              {filteredComponentBlocks.map((block) => (
                <div
                  key={block.id}
                  className="group rounded-2xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800/90 p-3 hover:border-rose-400 hover:shadow-md transition-all space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                        {block.categoryLabel || block.category}
                      </span>
                      <h4 className="font-semibold text-stone-900 dark:text-white text-xs mt-0.5">
                        {block.name}
                      </h4>
                      <p className="text-[10px] text-stone-400 mt-0.5">
                        {block.elements?.length || 0} phần tử kết hợp
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleInsertBlock(block)}
                    className="w-full py-2 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 group-hover:bg-rose-500 group-hover:text-white group-hover:border-rose-500 text-stone-700 dark:text-stone-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-2xs cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Chèn khối vào thiệp</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =========================================================================
            SHAPES / HÌNH DẠNG (WEDDING SHAPES, FRAMES & BASIC GEOMETRY)
        ========================================================================= */}
        {activeTab === 'shape' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-bold text-stone-900 dark:text-white">Hình dạng &amp; Khung viền</h3>
              <p className="text-[11px] text-stone-500 mt-0.5">Chọn khung viền hoặc hình học để thêm vào thiệp cưới</p>
            </div>

            {/* Classical Wedding Vector Shapes & Frames */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider block">
                Khung Viền &amp; Hoa Văn Cưới
              </span>
              <div className="grid grid-cols-2 gap-2">
                {WEDDING_SHAPES_CATALOG.map((shp) => (
                  <button
                    key={shp.id}
                    onClick={() =>
                      addElement({
                        type: 'shape',
                        shapeType: 'custom_svg',
                        x: 80,
                        y: getSmartInsertY(shp.defaultHeight),
                        width: shp.defaultWidth,
                        height: shp.defaultHeight,
                        rotation: 0,
                        opacity: 1,
                        fillColor: shp.fillColor || 'transparent',
                        borderColor: shp.strokeColor || '#8B1E2D',
                        borderWidth: 2,
                        svgPath: shp.svgPath,
                        viewBox: shp.viewBox,
                      } as any)
                    }
                    className="p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 hover:border-rose-400 hover:bg-rose-50/30 transition-all flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer group"
                    title={shp.name}
                  >
                    <div className="w-12 h-12 flex items-center justify-center text-rose-700 group-hover:scale-110 transition-transform">
                      <svg
                        viewBox={shp.viewBox}
                        className="w-10 h-10"
                        fill={shp.fillColor || 'none'}
                        stroke={shp.strokeColor || '#8B1E2D'}
                        strokeWidth={2}
                      >
                        <path d={shp.svgPath} />
                      </svg>
                    </div>
                    <span className="text-[10px] font-medium text-stone-700 dark:text-stone-300 line-clamp-1">
                      {shp.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Basic Geometric Shapes */}
            <div className="space-y-2 pt-2 border-t border-stone-200 dark:border-stone-800">
              <span className="text-[11px] font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider block">
                Hình Khối Cơ Bản
              </span>
              <div className="space-y-1.5">
                <button
                  onClick={() =>
                    addElement({
                      type: 'shape',
                      shapeType: 'line',
                      x: 50,
                      y: getSmartInsertY(10),
                      width: 400,
                      height: 2,
                      rotation: 0,
                      opacity: 1,
                      fillColor: '#9c5a1a',
                    })
                  }
                  className="w-full p-2.5 bg-stone-50 dark:bg-stone-800 rounded-xl border border-stone-200 dark:border-stone-700 hover:border-rose-400 flex items-center gap-3 transition-all cursor-pointer"
                >
                  <Minus className="w-4 h-4 text-stone-600 dark:text-stone-300" />
                  <span className="font-medium text-stone-800 dark:text-stone-200 text-xs">Đường kẻ phân cách</span>
                </button>

                <button
                  onClick={() =>
                    addElement({
                      type: 'shape',
                      shapeType: 'square',
                      x: 175,
                      y: getSmartInsertY(150),
                      width: 150,
                      height: 150,
                      rotation: 0,
                      opacity: 1,
                      fillColor: '#EADBCE',
                      borderRadius: 8,
                    })
                  }
                  className="w-full p-2.5 bg-stone-50 dark:bg-stone-800 rounded-xl border border-stone-200 dark:border-stone-700 hover:border-rose-400 flex items-center gap-3 transition-all cursor-pointer"
                >
                  <Square className="w-4 h-4 text-stone-600 dark:text-stone-300" />
                  <span className="font-medium text-stone-800 dark:text-stone-200 text-xs">Hình vuông bo góc</span>
                </button>

                <button
                  onClick={() =>
                    addElement({
                      type: 'shape',
                      shapeType: 'rectangle',
                      x: 50,
                      y: getSmartInsertY(200),
                      width: 400,
                      height: 200,
                      rotation: 0,
                      opacity: 1,
                      fillColor: '#FAF7F2',
                      borderRadius: 16,
                      borderWidth: 1,
                      borderColor: '#EADBCE',
                    })
                  }
                  className="w-full p-2.5 bg-stone-50 dark:bg-stone-800 rounded-xl border border-stone-200 dark:border-stone-700 hover:border-rose-400 flex items-center gap-3 transition-all cursor-pointer"
                >
                  <Square className="w-4 h-4 text-stone-600 dark:text-stone-300 aspect-[2/1]" />
                  <span className="font-medium text-stone-800 dark:text-stone-200 text-xs">Hình chữ nhật viền</span>
                </button>

                <button
                  onClick={() =>
                    addElement({
                      type: 'shape',
                      shapeType: 'circle',
                      x: 180,
                      y: getSmartInsertY(140),
                      width: 140,
                      height: 140,
                      rotation: 0,
                      opacity: 1,
                      fillColor: '#FAF7F2',
                      borderColor: '#C5A880',
                      borderWidth: 2,
                    })
                  }
                  className="w-full p-2.5 bg-stone-50 dark:bg-stone-800 rounded-xl border border-stone-200 dark:border-stone-700 hover:border-rose-400 flex items-center gap-3 transition-all cursor-pointer"
                >
                  <Circle className="w-4 h-4 text-stone-600 dark:text-stone-300" />
                  <span className="font-medium text-stone-800 dark:text-stone-200 text-xs">Hình tròn</span>
                </button>

                <button
                  onClick={() =>
                    addElement({
                      type: 'shape',
                      shapeType: 'triangle',
                      x: 180,
                      y: getSmartInsertY(140),
                      width: 140,
                      height: 140,
                      rotation: 0,
                      opacity: 1,
                      fillColor: '#EADBCE',
                    })
                  }
                  className="w-full p-2.5 bg-stone-50 dark:bg-stone-800 rounded-xl border border-stone-200 dark:border-stone-700 hover:border-rose-400 flex items-center gap-3 transition-all cursor-pointer"
                >
                  <Triangle className="w-4 h-4 text-stone-600 dark:text-stone-300" />
                  <span className="font-medium text-stone-800 dark:text-stone-200 text-xs">Tam giác</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            GRAPHICS / ĐỒ HỌA (EXACT MATCH TO SCREENSHOT 8 & SCREENSHOT 9)
        ========================================================================= */}
        {activeTab === 'graphic' && (
          <div className="space-y-3">
            {/* Upload Graphic Dropzone from Computer (Always Visible in Graphics Tab) */}
            <div className="p-3 bg-blue-50/50 dark:bg-stone-800/80 rounded-2xl border-2 border-dashed border-blue-200 dark:border-stone-700 hover:border-blue-500 dark:hover:border-blue-400 transition-colors">
              <button
                type="button"
                onClick={() => gfxFileInputRef.current?.click()}
                disabled={isUploadingGfx}
                className="w-full flex flex-col items-center justify-center cursor-pointer text-center group"
              >
                <UploadCloud className="w-5 h-5 text-blue-500 mb-1 group-hover:scale-110 transition-transform" />
                <span className="font-semibold text-stone-800 dark:text-stone-200 text-xs">
                  {isUploadingGfx ? 'Đang tải đồ họa lên...' : 'Tải đồ họa từ máy tính'}
                </span>
                <span className="text-[10px] text-stone-500 dark:text-stone-400 mt-0.5">
                  PNG trong suốt, SVG, WebP
                </span>
              </button>
              <input
                type="file"
                ref={gfxFileInputRef}
                accept="image/png,image/svg+xml,image/webp,image/jpeg"
                multiple
                className="hidden"
                onChange={handleUploadGraphics}
              />
            </div>

            {/* Search Input for Graphics Library */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Tìm ảnh, nhãn dán, nhân vật, hoa cưới..."
                value={graphicSearch}
                onChange={(e) => {
                  setGraphicSearch(e.target.value);
                  setGraphicVisibleLimit(45);
                }}
                className="w-full pl-8 pr-7 py-1.5 bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-200 text-xs rounded-xl border border-transparent focus:border-rose-400 focus:bg-white dark:focus:bg-stone-900 outline-none transition-all placeholder:text-stone-400"
              />
              {graphicSearch && (
                <button
                  onClick={() => {
                    setGraphicSearch('');
                    setGraphicVisibleLimit(45);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {graphicCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setGraphicCategory(cat);
                    setGraphicVisibleLimit(45);
                  }}
                  className={`px-3 py-1 rounded-full text-[11px] whitespace-nowrap transition-all ${
                    graphicCategory === cat
                      ? 'bg-rose-500 text-white font-medium shadow-xs'
                      : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {graphicCategory === 'Tất cả' && !graphicSearch.trim() ? (
              /* Root Showcase View with Curated Sections */
              <div className="space-y-4 pt-1">
                {[
                  { id: 'nhanvat', name: 'Nhân vật', title: 'Nhân vật & Chibi cưới' },
                  { id: 'yeutodamcuoi', name: 'Yếu tố đám cưới', title: 'Yếu tố đám cưới' },
                  { id: 'hoacuoi', name: 'Hoa cưới', title: 'Hoa cưới nghệ thuật' },
                  { id: 'chuhy', name: 'Chữ hỷ', title: 'Chữ Hỷ Song Hỷ' },
                  { id: 'traitim', name: 'Trái tim', title: 'Trái tim lãng mạn' },
                  { id: 'thuanviet', name: 'Thuần Việt', title: 'Thuần Việt & Cổ phục' },
                  { id: 'trangtrikhonggian', name: 'Trang trí không gian', title: 'Trang trí không gian' },
                  { id: 'hoavan', name: 'Hoa văn', title: 'Họa tiết hoa văn' },
                  { id: 'bieutuong', name: 'Biểu tượng', title: 'Biểu tượng & Icon' },
                  { id: 'mevabe', name: 'Mẹ và bé', title: 'Mẹ và bé' },
                  { id: 'sinhnhat', name: 'Sinh nhật', title: 'Sinh nhật tiệc mừng' },
                ].map((sec) => {
                  const secItems = graphicsList
                    .filter((i) =>
                      sec.name === 'Thuần Việt'
                        ? i.category === 'Thuần Việt' || i.category === 'Văn hóa Việt'
                        : i.category === sec.name
                    )
                    .slice(0, 6);

                  if (secItems.length === 0) return null;

                  return (
                    <div key={sec.id} className="space-y-2 border-b border-stone-100 dark:border-stone-800 pb-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-stone-800 dark:text-stone-200">
                          {sec.title}
                        </h4>
                        <button
                          onClick={() => {
                            setGraphicCategory(sec.name);
                            setGraphicVisibleLimit(45);
                          }}
                          className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                        >
                          Xem tất cả
                        </button>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {secItems.map((item) => (
                          <button
                            key={item.id}
                            onClick={() => {
                              const targetY = getSmartInsertY(item.defaultHeight || 120);
                              addElement({
                                type: 'graphic',
                                x: 190,
                                y: targetY,
                                width: item.defaultWidth || 120,
                                height: item.defaultHeight || 120,
                                rotation: 0,
                                opacity: 1,
                                src: item.src,
                                objectFit: 'contain',
                                continuousAnimation: { type: 'floating', duration: 2.0, delay: 0 },
                              });
                            }}
                            className="aspect-square p-2 bg-stone-50 dark:bg-stone-800/60 rounded-2xl border border-stone-200/80 dark:border-stone-700/80 flex items-center justify-center hover:border-rose-400 hover:shadow-md transition-all group shadow-2xs cursor-pointer"
                            title={item.name}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={item.src}
                              alt={item.name}
                              referrerPolicy="no-referrer"
                              loading="lazy"
                              className="max-w-full max-h-full object-contain group-hover:scale-110 transition-transform duration-300"
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}

                {/* Section: Toàn bộ kho đồ họa */}
                <div className="space-y-2 pt-1">
                  <h4 className="text-xs font-bold text-stone-800 dark:text-stone-200">
                    Toàn bộ kho đồ họa ({graphicsList.length.toLocaleString()} mẫu)
                  </h4>
                  <div className="grid grid-cols-3 gap-2">
                    {filteredGraphics.slice(0, graphicVisibleLimit).map((item) => (
                      <button
                        key={item.id}
                        onClick={() => {
                          const targetY = getSmartInsertY(item.defaultHeight || 120);
                          addElement({
                            type: 'graphic',
                            x: 190,
                            y: targetY,
                            width: item.defaultWidth || 120,
                            height: item.defaultHeight || 120,
                            rotation: 0,
                            opacity: 1,
                            src: item.src,
                            objectFit: 'contain',
                            continuousAnimation: { type: 'floating', duration: 2.0, delay: 0 },
                          });
                        }}
                        className="aspect-square p-2 bg-stone-50 dark:bg-stone-800/60 rounded-2xl border border-stone-200/80 dark:border-stone-700/80 flex items-center justify-center hover:border-rose-400 hover:shadow-md transition-all group shadow-2xs cursor-pointer"
                        title={item.name}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.src}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          className="max-w-full max-h-full object-contain group-hover:scale-110 transition-transform duration-300"
                        />
                      </button>
                    ))}
                  </div>

                  {filteredGraphics.length > graphicVisibleLimit && (
                    <button
                      onClick={() => setGraphicVisibleLimit((prev) => prev + 45)}
                      className="w-full py-2 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900 rounded-xl font-medium text-xs hover:bg-rose-100 transition-colors mt-2"
                    >
                      Tải thêm 45 mẫu ({graphicVisibleLimit} / {filteredGraphics.length.toLocaleString()})
                    </button>
                  )}
                </div>
              </div>
            ) : (
              /* Specific Category Detail View or Search Results */
              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    {graphicCategory !== 'Tất cả' && (
                      <button
                        onClick={() => {
                          setGraphicCategory('Tất cả');
                          setGraphicVisibleLimit(45);
                        }}
                        className="p-1 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-lg text-stone-500 hover:text-stone-900 transition-colors cursor-pointer"
                        title="Quay lại Tất cả"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                    )}
                    <h3 className="text-sm font-bold text-stone-900 dark:text-white">
                      {graphicSearch ? `Kết quả tìm kiếm: "${graphicSearch}"` : graphicCategory}
                    </h3>
                  </div>
                  <span className="text-[11px] text-stone-400">
                    {filteredGraphics.length.toLocaleString()} mẫu
                  </span>
                </div>

                {filteredGraphics.length === 0 ? (
                  <div className="py-8 text-center text-xs text-stone-400">
                    {graphicSearch
                      ? `Không tìm thấy đồ họa nào khớp với "${graphicSearch}".`
                      : 'Chưa có đồ họa nào trong mục này.'}
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-3 gap-2">
                      {filteredGraphics.slice(0, graphicVisibleLimit).map((item) => (
                        <button
                          key={item.id}
                          onClick={() => {
                            const targetY = getSmartInsertY(item.defaultHeight || 120);
                            addElement({
                              type: 'graphic',
                              x: 190,
                              y: targetY,
                              width: item.defaultWidth || 120,
                              height: item.defaultHeight || 120,
                              rotation: 0,
                              opacity: 1,
                              src: item.src,
                              objectFit: 'contain',
                              continuousAnimation: { type: 'floating', duration: 2.0, delay: 0 },
                            });
                          }}
                          className="aspect-square p-2 bg-stone-50 dark:bg-stone-800/60 rounded-2xl border border-stone-200/80 dark:border-stone-700/80 flex items-center justify-center hover:border-rose-400 hover:shadow-md transition-all group shadow-2xs cursor-pointer"
                          title={item.name}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.src}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            className="max-w-full max-h-full object-contain group-hover:scale-110 transition-transform duration-300"
                          />
                        </button>
                      ))}
                    </div>

                    {filteredGraphics.length > graphicVisibleLimit && (
                      <button
                        onClick={() => setGraphicVisibleLimit((prev) => prev + 45)}
                        className="w-full py-2 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900 rounded-xl font-medium text-xs hover:bg-rose-100 transition-colors mt-2"
                      >
                        Tải thêm {Math.min(45, filteredGraphics.length - graphicVisibleLimit)} mẫu ({graphicVisibleLimit} / {filteredGraphics.length.toLocaleString()})
                      </button>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            IMAGES / HÌNH ẢNH (SCREENSHOT 1: "CHỌN ẢNH ĐỂ THÊM VÀO THIỆP...")
        ========================================================================= */}
        {activeTab === 'image' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-bold text-stone-900 dark:text-white">Hình ảnh</h3>
              <p className="text-[11px] text-stone-500 mt-0.5 leading-relaxed">
                Chọn ảnh để thêm vào thiệp, hoặc kéo đến vị trí bạn muốn.
              </p>
            </div>

            {/* Replace Mode Notice Banner (Screenshot 2) */}
            <div className="flex items-center justify-between p-2.5 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-xl">
              <span className="text-xs font-medium text-blue-700 dark:text-blue-300">
                {isReplaceMode ? 'Đang chọn ảnh thay thế...' : 'Chọn ảnh để thay thế'}
              </span>
              <button
                onClick={() => setIsReplaceMode(!isReplaceMode)}
                className="text-xs font-semibold text-stone-600 dark:text-stone-300 hover:text-stone-900 transition-colors"
              >
                {isReplaceMode ? 'Xong' : 'Hủy'}
              </button>
            </div>

            {/* Upload Zone (Screenshot 2: "Tải ảnh lên hoặc kéo tối đa 15 ảnh vào đây") */}
            <label className="w-full p-5 border-2 border-dashed border-stone-300 dark:border-stone-700 hover:border-blue-400 rounded-2xl flex flex-col items-center justify-center cursor-pointer bg-white dark:bg-stone-800/40 transition-colors shadow-2xs">
              <UploadCloud className="w-6 h-6 text-blue-500 mb-1" />
              <span className="font-semibold text-stone-800 dark:text-stone-200 text-xs">Tải ảnh lên</span>
              <span className="text-[10px] text-stone-400 mt-0.5">hoặc kéo tối đa 15 ảnh vào đây</span>
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={async (e) => {
                  const files = e.target.files;
                  if (!files || files.length === 0) return;
                  setIsCompressingImages(true);
                  try {
                    for (let idx = 0; idx < files.length; idx++) {
                      const file = files[idx];
                      // High-performance client-side WebP compression
                      const { dataUrl } = await compressWeddingPhoto(file, {
                        maxWidth: 1920,
                        quality: 0.85,
                      });
                      setUploadedImages((prev) => [dataUrl, ...prev]);
                      if (isReplaceMode && selectedId) {
                        updateElement(selectedId, { src: dataUrl }, true);
                        setIsReplaceMode(false);
                      } else {
                        const targetY = getSmartInsertY(380);
                        addElement({
                          type: 'image',
                          x: 50 + idx * 20,
                          y: targetY + idx * 20,
                          width: 360,
                          height: 460,
                          rotation: 0,
                          opacity: 1,
                          src: dataUrl,
                          borderRadius: 16,
                          objectFit: 'cover',
                        });
                      }
                    }
                  } catch (err) {
                    console.error('Failed to compress image:', err);
                  } finally {
                    setIsCompressingImages(false);
                    if (e.target) e.target.value = '';
                  }
                }}
              />
            </label>

            {/* Counter (Screenshot 1: "0/10 ảnh - 0 MB") */}
            <div className="flex items-center justify-between text-[11px] text-stone-400 px-1">
              <span>{uploadedImages.length} / 10 ảnh • {Math.round(uploadedImages.length * 1.2)} MB</span>
              <span>Đang lưu trữ</span>
            </div>

            {/* Library Section (Screenshot 1: Empty state or gallery) */}
            <div className="space-y-3 pt-2 border-t border-stone-200 dark:border-stone-800">
              <span className="text-[11px] font-semibold text-stone-700 dark:text-stone-300 block">
                Thư viện ảnh
              </span>

              {/* Skeleton Placeholder while compressing/loading */}
              {isCompressingImages && (
                <div className="grid grid-cols-2 gap-2 mb-2">
                  <div className="aspect-square rounded-xl overflow-hidden border border-stone-200/80">
                    <Skeleton className="w-full h-full rounded-none" />
                  </div>
                  <div className="aspect-square rounded-xl overflow-hidden border border-stone-200/80">
                    <Skeleton className="w-full h-full rounded-none" />
                  </div>
                </div>
              )}

              {uploadedImages.length === 0 && !isCompressingImages ? (
                /* Empty state matching Screenshot 1 */
                <div className="flex flex-col items-center justify-center py-8 text-center space-y-2 border border-stone-100 dark:border-stone-800 rounded-2xl bg-stone-50/50 dark:bg-stone-800/20">
                  <div className="w-16 h-16 rounded-full bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 flex items-center justify-center text-rose-500 mb-1">
                    <ImageIcon className="w-7 h-7 stroke-[1.5]" />
                  </div>
                  <h4 className="font-bold text-stone-800 dark:text-stone-200 text-xs">Chưa có ảnh nào</h4>
                  <p className="text-[11px] text-stone-400">Tải ảnh lên để dùng trong thiệp.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {uploadedImages.map((url, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        if (isReplaceMode && selectedId) {
                          updateElement(selectedId, { src: url }, true);
                          setIsReplaceMode(false);
                        } else {
                          addElement({
                            type: 'image',
                            x: 50 + (i % 3) * 20,
                            y: 350 + (i % 3) * 20,
                            width: 400,
                            height: 500,
                            rotation: 0,
                            opacity: 1,
                            src: url,
                            borderRadius: 16,
                            objectFit: 'cover',
                          });
                        }
                      }}
                      className="aspect-[3/4] rounded-xl overflow-hidden border border-stone-200 hover:border-rose-500 transition-all shadow-xs relative group"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt={`uploaded-${i}`} className="w-full h-full object-cover" />
                      <span className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-[10px] font-semibold transition-opacity">
                        {isReplaceMode ? 'Thay vào ảnh chọn' : 'Thêm vào thiệp'}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {/* Template Stock Photos */}
              <div className="pt-3 border-t border-stone-200 dark:border-stone-800 space-y-2">
                <span className="text-[11px] font-semibold text-stone-500 block">Ảnh mẫu thiệp hiện tại</span>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    '/assets/wedding/templates/c165/photo_01.webp',
                    '/assets/wedding/templates/c165/photo_02.jpg',
                    '/assets/wedding/templates/c165/photo_03.jpg',
                    '/assets/wedding/templates/c165/photo_05.jpg',
                  ].map((url, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        if (isReplaceMode && selectedId) {
                          updateElement(selectedId, { src: url }, true);
                          setIsReplaceMode(false);
                        } else {
                          addElement({
                            type: 'image',
                            x: 50,
                            y: 300,
                            width: 400,
                            height: 520,
                            rotation: 0,
                            opacity: 1,
                            src: url,
                            borderRadius: 16,
                            objectFit: 'cover',
                          });
                        }
                      }}
                      className="aspect-[3/4] rounded-xl overflow-hidden border border-stone-200 hover:border-rose-500 transition-all shadow-xs relative group"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt={`photo-${i}`} className="w-full h-full object-cover" />
                      <span className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-[10px] font-semibold transition-opacity">
                        {isReplaceMode ? 'Thay vào ảnh chọn' : 'Thêm vào thiệp'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            TEXT / VĂN BẢN (MẪU VĂN BẢN CHUẨN ĐỒ HỌA + TYPOGRAPHY PRESETS)
        ========================================================================= */}
        {activeTab === 'text' && (
          <div className="space-y-4">
            {/* Quick Wedding Profile Creator Banner */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50 dark:from-stone-850 dark:to-stone-800 border border-rose-200/80 dark:border-stone-700 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-rose-950 dark:text-rose-200 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-rose-500" />
                  <span>Điền nhanh thông tin cưới</span>
                </span>
                <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[9px] font-bold">
                  Nhanh 1-chạm
                </span>
              </div>
              <p className="text-[11px] text-stone-600 dark:text-stone-300 leading-relaxed">
                {weddingProfile.isLinked
                  ? `Đã gắn: ${resolveCoupleNames(weddingProfile).coupleNames}. Chạm để điền nhanh lên toàn bộ thiệp.`
                  : 'Tạo hồ sơ cưới để tự động điền tên cô dâu, chú rể, ngày cưới, địa điểm và các lễ lên thiệp.'}
              </p>

              {weddingProfile.isLinked ? (
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      applyWeddingProfileToCanvas(weddingProfile);
                      const names = resolveCoupleNames(weddingProfile).coupleNames;
                      setProfileToast(`✓ Đã điền thông tin ${names} lên thiệp thành công!`);
                      setTimeout(() => setProfileToast(null), 3500);
                    }}
                    className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white font-bold text-xs shadow-md shadow-rose-600/20 transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>⚡ Điền Vào Thiệp Ngay</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setProfileModalOpen(true)}
                    className="w-full py-1.5 px-3 rounded-xl bg-white dark:bg-stone-800 hover:bg-stone-100 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-700 font-semibold text-[11px] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>✏️ Sửa hồ sơ cưới</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setProfileModalOpen(true)}
                  className="w-full py-2 px-3 rounded-xl bg-stone-900 hover:bg-black text-white dark:bg-white dark:text-stone-900 font-bold text-xs shadow-xs transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tạo hồ sơ cưới</span>
                </button>
              )}

              {profileToast && (
                <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-semibold flex items-center gap-1.5 animate-in fade-in duration-200">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{profileToast}</span>
                </div>
              )}
            </div>

            {/* MẪU VĂN BẢN (Exact Match to User Screenshot) */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-stone-900 dark:text-white">Mẫu văn bản</h3>
                <span className="text-[10px] text-stone-400 font-medium">Chạm để chèn</span>
              </div>

              {/* Category Filter Pills */}
              <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none text-[11px]">
                {[
                  { id: 'all', label: 'Tất cả' },
                  { id: 'couple', label: 'Tên cặp đôi' },
                  { id: 'date', label: 'Ngày cưới' },
                  { id: 'title', label: 'Nghi lễ' },
                  { id: 'invitation', label: 'Lời mời' },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setTextTemplateCategory(cat.id)}
                    className={`px-2.5 py-1 rounded-full whitespace-nowrap transition-colors font-medium text-[10px] cursor-pointer ${
                      textTemplateCategory === cat.id
                        ? 'bg-stone-900 text-white dark:bg-white dark:text-stone-900 font-bold shadow-2xs'
                        : 'bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-700'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Preset Cards List */}
              <div className="space-y-3">
                {WEDDING_TEXT_TEMPLATES.filter(
                  (t) => textTemplateCategory === 'all' || t.category === textTemplateCategory
                ).map((item) => {
                  const displayText =
                    item.getDynamicText && weddingProfile.isLinked
                      ? item.getDynamicText(weddingProfile)
                      : item.sampleText;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        const targetY = getSmartInsertY(item.defaultHeight || 60);
                        addElementWithPush({
                          type: 'text',
                          x: Math.max(20, Math.round((canvas.width - (item.defaultWidth || 400)) / 2)),
                          y: targetY,
                          width: item.defaultWidth || 400,
                          height: item.defaultHeight || 60,
                          rotation: 0,
                          opacity: 1,
                          text: displayText,
                          fontFamily: item.fontFamily,
                          fontSize: item.fontSize,
                          fontWeight: item.fontWeight || 'normal',
                          fontStyle: item.fontStyle || 'normal',
                          color: item.color,
                          letterSpacing: item.letterSpacing || 0,
                          lineHeight: item.lineHeight || 1.3,
                          textAlign: item.textAlign || 'center',
                        });
                      }}
                      className="w-full text-left p-4 rounded-2xl bg-[#FBF1EA] dark:bg-stone-850 border border-[#EDDCD2] dark:border-stone-700/80 shadow-2xs hover:shadow-md hover:border-rose-400/80 dark:hover:border-rose-500/50 hover:bg-[#F8EAE1] transition-all cursor-pointer group flex flex-col items-center justify-center min-h-[96px] relative overflow-hidden"
                    >
                      {/* Typography Preview (Center) */}
                      <div
                        className="w-full flex items-center justify-center text-center px-2 py-1 leading-tight select-none transition-transform group-hover:scale-[1.02]"
                        style={{
                          fontFamily: resolveFontFamily(item.fontFamily),
                          fontSize: `${item.previewFontSize || Math.round(item.fontSize * 0.7)}px`,
                          fontWeight: item.fontWeight || 'normal',
                          fontStyle: item.fontStyle || 'normal',
                          color: item.color,
                          letterSpacing: item.letterSpacing ? `${item.letterSpacing}px` : undefined,
                          lineHeight: item.lineHeight || 1.3,
                        }}
                      >
                        {displayText}
                      </div>

                      {/* Subtitle Caption (Bottom) */}
                      <span className="text-[11px] text-[#8C7A6B] dark:text-stone-400 font-sans mt-2.5 text-center group-hover:text-stone-900 dark:group-hover:text-stone-200 transition-colors">
                        {item.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Blank Text Options */}
            <div className="pt-2 border-t border-stone-200 dark:border-stone-800 space-y-2">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Văn bản tùy chỉnh</h4>
              <button
                type="button"
                onClick={() =>
                  addElementWithPush({
                    type: 'text',
                    x: 50,
                    y: getSmartInsertY(60),
                    width: 400,
                    height: 60,
                    rotation: 0,
                    opacity: 1,
                    text: 'Thêm Tiêu Đề',
                    fontFamily: 'Playfair Display',
                    fontSize: 34,
                    fontWeight: '700',
                    color: '#8C7355',
                    textAlign: 'center',
                  })
                }
                className="w-full p-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 hover:bg-stone-100 dark:hover:bg-stone-700/60 text-left font-serif font-bold text-sm text-stone-800 dark:text-stone-200 transition-colors border border-stone-200 dark:border-stone-700 flex items-center justify-between"
              >
                <span>Thêm tiêu đề lớn</span>
                <Plus className="w-4 h-4 text-stone-400" />
              </button>

              <button
                type="button"
                onClick={() =>
                  addElementWithPush({
                    type: 'text',
                    x: 50,
                    y: getSmartInsertY(80),
                    width: 400,
                    height: 80,
                    rotation: 0,
                    opacity: 1,
                    text: 'Nhập nội dung đoạn văn bản lời mời cưới hoặc thông điệp của bạn tại đây.',
                    fontFamily: 'Cormorant Garamond',
                    fontSize: 15,
                    color: '#5C5248',
                    textAlign: 'center',
                    lineHeight: 1.6,
                  })
                }
                className="w-full p-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 hover:bg-stone-100 dark:hover:bg-stone-700/60 text-left text-xs text-stone-600 dark:text-stone-300 transition-colors border border-stone-200 dark:border-stone-700 flex items-center justify-between"
              >
                <span>Thêm đoạn văn bản</span>
                <Plus className="w-4 h-4 text-stone-400" />
              </button>
            </div>
          </div>
        )}

        {/* =========================================================================
            BACKGROUND / MÀU NỀN (EXACT MATCH TO SCREENSHOT 0)
        ========================================================================= */}
        {activeTab === 'background' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-bold text-stone-900 dark:text-white">Nền</h3>
            </div>

            {/* Current Active Background Card (Screenshot 0) */}
            <div className="p-3 bg-stone-50 dark:bg-stone-800 rounded-2xl border border-stone-200 dark:border-stone-700 flex items-center gap-3">
              <div
                className="w-12 h-12 rounded-xl border border-stone-300 dark:border-stone-600 shadow-inner flex-shrink-0 bg-cover bg-center"
                style={{
                  background: canvas.background,
                  ...(canvas.backgroundImage
                    ? { backgroundImage: `url("${resolveStudioAssetUrl(canvas.backgroundImage)}")`, backgroundSize: 'cover' }
                    : {}),
                }}
              />
              <div className="overflow-hidden flex-1">
                <span className="text-[10px] text-stone-400 block font-medium">Nền đang dùng</span>
                <h4 className="font-bold text-stone-800 dark:text-stone-100 text-xs">
                  {canvas.backgroundImage
                    ? 'Ảnh nền toàn thiệp'
                    : canvas.background.includes('gradient')
                    ? 'Hiệu ứng Gradient'
                    : 'Màu trơn'}
                </h4>
                <p className="font-mono text-[11px] text-stone-500 uppercase truncate">
                  {canvas.backgroundImage
                    ? canvas.backgroundImageMode || 'cover'
                    : canvas.background.includes('gradient')
                    ? 'Đa sắc dải màu'
                    : canvas.background}
                </p>
              </div>
              <div className="flex flex-col gap-1 shrink-0">
                <button
                  type="button"
                  onClick={handleSaveCurrentBackground}
                  className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-bold shadow-xs transition-colors cursor-pointer"
                  title="Lưu nền thiệp hiện tại để dùng lại"
                >
                  Lưu nền
                </button>
                <button
                  type="button"
                  onClick={handleCaptureCanvasAsBackground}
                  className="px-2.5 py-1 rounded-lg bg-stone-800 hover:bg-stone-900 text-white text-[10px] font-bold shadow-xs transition-colors cursor-pointer"
                  title="Chụp toàn bộ ảnh đã ghép trên canvas để lưu thành 1 nền thiệp"
                >
                  Lưu ghép ảnh
                </button>
              </div>
            </div>

            {/* Nền đã lưu */}
            {savedBackgrounds.length > 0 && (
              <div className="space-y-2">
                <span className="text-[11px] font-bold text-stone-600 dark:text-stone-300 block">
                  Nền thiệp đã lưu ({savedBackgrounds.length})
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {savedBackgrounds.map((bg) => (
                    <div
                      key={bg.id}
                      className="group relative rounded-xl border border-stone-200 dark:border-stone-700 overflow-hidden bg-white dark:bg-stone-900"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          useStudioStore.setState((s) => ({
                            canvas: {
                              ...s.canvas,
                              background: bg.background,
                              backgroundImage: bg.backgroundImage,
                              backgroundImageMode: (bg.backgroundImageMode as any) || 'cover',
                              backgroundImageOpacity: bg.backgroundImageOpacity ?? 1,
                              backgroundOverlayColor: bg.backgroundOverlayColor || '#000000',
                              backgroundOverlayOpacity: bg.backgroundOverlayOpacity ?? 0,
                            },
                            hasUnsavedChanges: true,
                          }));
                        }}
                        className="w-full text-left cursor-pointer"
                      >
                        <div
                          className="w-full h-12 bg-cover bg-center"
                          style={{
                            background: bg.background,
                            ...(bg.backgroundImage
                              ? { backgroundImage: `url("${resolveStudioAssetUrl(bg.backgroundImage)}")` }
                              : {}),
                          }}
                        />
                        <span className="block px-1.5 py-1 text-[10px] font-semibold text-stone-700 dark:text-stone-200 truncate">
                          {bg.name}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSavedBackground(bg.id)}
                        className="absolute top-1 right-1 w-4 h-4 rounded-full bg-black/60 text-white text-[10px] hidden group-hover:flex items-center justify-center cursor-pointer"
                        title="Xoá nền đã lưu"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Thiết kế nền Gradient nhanh */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold text-stone-600 dark:text-stone-300 block">
                Thiết kế nền Gradient
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { name: 'Kem Hoàng Gia', css: 'linear-gradient(180deg, #FAF7F2 0%, #EFE5D5 100%)' },
                  { name: 'Hồng Phấn', css: 'linear-gradient(180deg, #FFF5F7 0%, #FDE2E8 100%)' },
                  { name: 'Ngọc Lục Bảo', css: 'linear-gradient(180deg, #132A23 0%, #24473B 100%)' },
                  { name: 'Đỏ Ruby Nhung', css: 'linear-gradient(180deg, #5C101B 0%, #8B1E2F 100%)' },
                  { name: 'Trắng Sứ', css: 'linear-gradient(180deg, #FFFFFF 0%, #F3F4F6 100%)' },
                  { name: 'Xanh Pastel', css: 'linear-gradient(180deg, #F0F7FF 0%, #DCEBFF 100%)' },
                ].map((g) => (
                  <button
                    key={g.name}
                    type="button"
                    onClick={() => {
                      useStudioStore.setState((s) => ({
                        canvas: { ...s.canvas, background: g.css, backgroundImage: undefined },
                        hasUnsavedChanges: true,
                      }));
                    }}
                    className="rounded-xl border border-stone-200 dark:border-stone-700 overflow-hidden text-left hover:border-rose-400 transition-colors cursor-pointer"
                  >
                    <div className="w-full h-8" style={{ background: g.css }} />
                    <span className="block px-1.5 py-1 text-[10px] font-medium text-stone-700 dark:text-stone-300 truncate">
                      {g.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Sub-tabs: Màu nền | Hình nền */}
            <div className="flex border-b border-stone-200 dark:border-stone-700 text-xs font-semibold">
              <button
                onClick={() => setBgSubTab('color')}
                className={`pb-2 px-3 border-b-2 transition-colors ${
                  bgSubTab === 'color'
                    ? 'border-stone-900 dark:border-white text-stone-900 dark:text-white'
                    : 'border-transparent text-stone-400 hover:text-stone-600'
                }`}
              >
                Màu nền
              </button>
              <button
                onClick={() => setBgSubTab('image')}
                className={`pb-2 px-3 border-b-2 transition-colors ${
                  bgSubTab === 'image'
                    ? 'border-stone-900 dark:border-white text-stone-900 dark:text-white'
                    : 'border-transparent text-stone-400 hover:text-stone-600'
                }`}
              >
                Hình nền
              </button>
            </div>

            {bgSubTab === 'color' ? (
              <>
                {/* Đồng bộ màu: Màu trên thiệp & Màu vừa dùng */}
                <StudioColorPalette
                  currentColor={canvas.background}
                  onChange={(hex) => setCanvasBackground(hex)}
                  elements={elements}
                  canvasBackground={canvas.background}
                  label="Màu nền thiệp"
                />

                {/* Section: Màu trơn with "Màu tùy chỉnh" button */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-stone-800 dark:text-stone-200">Màu trơn</span>
                    <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-blue-400 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-[11px] font-medium cursor-pointer transition-colors shadow-2xs">
                      <span className="w-2.5 h-2.5 rounded-full border border-blue-400" />
                      <span>Màu tùy chỉnh</span>
                      <input
                        type="color"
                        value={canvas.background.startsWith('#') ? canvas.background : '#F8F8F7'}
                        onChange={(e) => setCanvasBackground(e.target.value)}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {/* 42-color swatch grid (7 rows x 6 cols) - Exact match to Screenshot 0 */}
                  <div className="grid grid-cols-6 gap-1.5">
                    {[
                      'transparent', '#000000', '#4A4A4A', '#7D7D7D', '#D0D0D0', '#FFFFFF',
                      '#8B261F', '#722F91', '#1E70BA', '#0E8575', '#2B8A3E', '#D96B00',
                      '#E03131', '#9C36B5', '#1971C2', '#0CA678', '#37B24D', '#F59F00',
                      '#FFB3BA', '#D7C4EB', '#74C0FC', '#8CE99A', '#A9E34B', '#FFD8A8',
                      '#FFD1DC', '#C5E2F6', '#B2D8B2', '#C3A6C9', '#FFF3BF', '#FFC4A4',
                      '#FFE8E8', '#D8D4F2', '#B9F5D0', '#E5C3ED', '#FFF9DB', '#F8E5D0',
                      '#FFF5F5', '#EBE6F8', '#D3F9D8', '#F3D9FA', '#FFFFE0', '#F8F8F7',
                    ].map((color, i) => (
                      <button
                        key={i}
                        onClick={() => setCanvasBackground(color === 'transparent' ? '#F8F8F7' : color)}
                        className={`aspect-square rounded-lg border transition-transform hover:scale-110 active:scale-95 shadow-2xs ${
                          color === 'transparent' ? 'bg-[linear-gradient(45deg,#ccc_25%,transparent_25%),linear-gradient(-45deg,#ccc_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#ccc_75%),linear-gradient(-45deg,transparent_75%,#ccc_75%)] bg-[size:8px_8px] bg-[position:0_0,0_4px,4px_-4px,-4px_0px]' : ''
                        } ${canvas.background.toLowerCase() === color.toLowerCase() ? 'ring-2 ring-blue-500 border-white' : 'border-stone-200 dark:border-stone-700'}`}
                        style={color !== 'transparent' ? { backgroundColor: color } : {}}
                        title={color}
                      />
                    ))}
                  </div>
                </div>

                {/* Section: Gradient with "Gradient tùy chỉnh" */}
                <div className="space-y-2.5 pt-2 border-t border-stone-200 dark:border-stone-800">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-stone-800 dark:text-stone-200">Gradient</span>
                    <button
                      onClick={() => setCanvasBackground('linear-gradient(135deg, #FF6B6B 0%, #FFA07A 100%)')}
                      className="inline-flex items-center gap-1.5 text-stone-500 hover:text-stone-800 text-[11px] font-medium"
                    >
                      <Palette className="w-3 h-3" />
                      <span>Gradient tùy chỉnh</span>
                    </button>
                  </div>

                  {/* 12 Gradient presets in 2x6 grid - Screenshot 1 */}
                  <div className="grid grid-cols-6 gap-1.5">
                    {[
                      'linear-gradient(135deg, #FF6B4A 0%, #FE8C00 100%)',
                      'linear-gradient(135deg, #6A11CB 0%, #2575FC 100%)',
                      'linear-gradient(135deg, #38A2D7 0%, #56CCF2 100%)',
                      'linear-gradient(135deg, #11998E 0%, #38EF7D 100%)',
                      'linear-gradient(135deg, #A8FF78 0%, #78FFD6 100%)',
                      'linear-gradient(135deg, #F857A6 0%, #FF5858 100%)',
                      'linear-gradient(135deg, #7F00FF 0%, #E100FF 100%)',
                      'linear-gradient(135deg, #E91E63 0%, #C2185B 100%)',
                      'linear-gradient(135deg, #0082C8 0%, #667DB6 100%)',
                      'linear-gradient(135deg, #F2994A 0%, #F2C94C 100%)',
                      'linear-gradient(135deg, #2193B0 0%, #6DD5ED 100%)',
                      'linear-gradient(135deg, #B993D6 0%, #8CA6DB 100%)',
                    ].map((grad, i) => (
                      <button
                        key={i}
                        onClick={() => setCanvasBackground(grad)}
                        className="aspect-square rounded-lg border border-stone-200 dark:border-stone-700 transition-transform hover:scale-110 active:scale-95 shadow-2xs"
                        style={{ background: grad }}
                        title={`Gradient ${i + 1}`}
                      />
                    ))}
                  </div>
                </div>
              </>
            ) : (
              /* Subtab: Ảnh nền & Họa tiết giấy texture */
              <div className="space-y-3">
                <CanvasBackgroundImageControls />

                <span className="text-xs font-bold text-stone-800 dark:text-stone-200 block pt-1">
                  Họa tiết giấy cao cấp
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { name: 'Giấy Ivory Sang Trọng', color: '#F8F8F7' },
                    { name: 'Giấy Kraft Mộc', color: '#F4ECE1' },
                    { name: 'Lụa Hồng Phấn', color: '#FFF5F5' },
                    { name: 'Tím Hoa Cà Nhẹ', color: '#F8F4FA' },
                    { name: 'Xanh Bạc Hà Dịu', color: '#F2FAF5' },
                    { name: 'Trắng Sứ Tinh Khôi', color: '#FFFFFF' },
                  ].map((tex, i) => (
                    <button
                      key={i}
                      onClick={() => setCanvasBackground(tex.color)}
                      className="p-3 rounded-2xl border border-stone-200 dark:border-stone-700 hover:border-rose-500 transition-all flex flex-col items-center justify-center text-center shadow-xs"
                      style={{ backgroundColor: tex.color }}
                    >
                      <span className="text-xs font-semibold text-stone-800 dark:text-stone-900">
                        {tex.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            MUSIC / KHO ÂM NHẠC CƯỚI (15 BÀI HÁT TẢI CỤC BỘ)
        ========================================================================= */}
        {activeTab === 'music' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-bold text-stone-900 dark:text-white">Âm nhạc</h3>
              <p className="text-[11px] text-stone-500 mt-0.5">Chọn bài hát phát nền khi khách mở thiệp</p>
            </div>

            {/* Now Playing card */}
            <div className="p-3 bg-rose-50 dark:bg-rose-950/40 rounded-2xl border border-rose-200 dark:border-rose-900 flex items-center justify-between">
              <div className="flex items-center gap-2.5 overflow-hidden">
                <div className="w-8 h-8 rounded-full bg-rose-500 text-white flex items-center justify-center flex-shrink-0">
                  <Music className="w-4 h-4" />
                </div>
                <div className="overflow-hidden">
                  <span className="text-[10px] text-rose-500 font-semibold block uppercase">Đang phát</span>
                  <h4 className="font-bold text-xs truncate text-stone-900 dark:text-stone-100">
                    {canvas.audioTitle || 'Until You'}
                  </h4>
                </div>
              </div>
              <span className="text-[10px] font-mono text-stone-400 bg-white/80 dark:bg-stone-900 px-2 py-0.5 rounded">
                MP3
              </span>
            </div>

            {/* Music list from 15 downloaded tracks */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-stone-800 dark:text-stone-200 block">
                Kho bài hát cưới ({musicCatalog.length} bài)
              </span>
              <div className="space-y-1.5">
                {musicCatalog.map((song) => {
                  const isSelected = canvas.audioUrl === song.url;
                  return (
                    <div
                      key={song.id}
                      className={`p-2.5 rounded-xl border flex items-center justify-between transition-all ${
                        isSelected
                          ? 'border-rose-500 bg-rose-50/60 dark:bg-rose-950/40 ring-1 ring-rose-500'
                          : 'border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 hover:border-stone-300'
                      }`}
                    >
                      <div className="overflow-hidden mr-2">
                        <h5 className="font-semibold text-xs text-stone-800 dark:text-stone-200 truncate">
                          {song.title}
                        </h5>
                        <p className="text-[10px] text-stone-400">{song.artist}</p>
                      </div>
                      <button
                        onClick={() =>
                          loadTemplateData(elements, {
                            ...canvas,
                            audioTitle: song.title,
                            audioUrl: song.url,
                          })
                        }
                        className={`px-2.5 py-1 rounded-full text-[10px] font-semibold whitespace-nowrap transition-colors ${
                          isSelected
                            ? 'bg-rose-500 text-white'
                            : 'bg-stone-200 dark:bg-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-300'
                        }`}
                      >
                        {isSelected ? 'Đang dùng' : 'Chọn'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            WIDGET / TIỆN ÍCH (EXACT MATCH TO SCREENSHOT 4)
        ========================================================================= */}
        {activeTab === 'widget' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-stone-900 dark:text-white">Tiện ích</h3>
                <p className="text-[11px] text-stone-500 mt-0.5 leading-relaxed">
                  Bấm để chèn tiện ích vào vị trí đang xem hoặc dưới mục đang chọn.
                </p>
              </div>
            </div>

            {/* Chế độ đẩy dãn cách khi chèn */}
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700">
              <div className="flex items-center gap-1.5">
                <ArrowDownToLine className={`w-3.5 h-3.5 ${autoPushDown ? 'text-blue-500' : 'text-stone-400'}`} />
                <span className="text-[11px] font-semibold text-stone-700 dark:text-stone-300">
                  Tự động đẩy dãn cách:
                </span>
              </div>
              <button
                type="button"
                onClick={() => setAutoPushDown(!autoPushDown)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all border ${
                  autoPushDown
                    ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                    : 'bg-stone-200 dark:bg-stone-700 text-stone-600 dark:text-stone-300 border-stone-300 dark:border-stone-600'
                }`}
                title="Khi bật: Thêm mục vào giữa sẽ tự động đẩy mọi nội dung bên dưới xuống, không bị đè nhau"
              >
                {autoPushDown ? 'ĐANG BẬT' : 'ĐANG TẮT'}
              </button>
            </div>

            {/* Nhóm 1: Thông tin sự kiện */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold text-stone-600 dark:text-stone-300 block">
                Thông tin sự kiện
              </span>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { type: 'calendar', title: 'Lịch', iconNode: <CalendarWidgetIcon />, height: 330 },
                  { type: 'countdown', title: 'Đếm ngược', iconNode: <CountdownWidgetIcon />, height: 120 },
                  { type: 'map', title: 'Bản đồ', iconNode: <MapWidgetIcon />, height: 250 },
                  { type: 'story_timeline', title: 'Dòng thời gian tình yêu', iconNode: <StoryTimelineWidgetIcon />, height: 340 },
                  { type: 'dresscode', title: 'Bảng màu trang phục', iconNode: <DressCodeWidgetIcon />, height: 180 },
                  { type: 'family_info', title: 'Thông tin hai bên gia đình', iconNode: <FamilyInfoWidgetIcon />, height: 220 },
                  { type: 'reminder', title: 'Lời nhắc lịch', iconNode: <ReminderWidgetIcon />, height: 70 },
                  { type: 'call', title: 'Nút gọi', iconNode: <CallWidgetIcon />, height: 70 },
                ].map((w, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      const targetY = getSmartInsertY(w.height);
                      let widgetConfig: any = {
                        backgroundColor: 'transparent',
                        borderWidth: 0,
                      };
                      const continuousAnimation: any = undefined;

                      const mainCeremony =
                        weddingProfile.ceremonies.find((c) => c.isMain) || weddingProfile.ceremonies[0];
                      const dateParts = (mainCeremony?.date || '2026-11-28').split('-');
                      const pYear = parseInt(dateParts[0] || '2026', 10) || 2026;
                      const pMonth = parseInt(dateParts[1] || '11', 10) || 11;
                      const pDay = parseInt(dateParts[2] || '28', 10) || 28;
                      const pTime = mainCeremony?.time || '11:00';

                      if (w.type === 'countdown') {
                        widgetConfig = {
                          ...widgetConfig,
                          style: 'boxes',
                          syncWithProfile: true,
                          quote: 'Cùng đếm ngược đến khoảnh khắc trọng đại của chúng mình',
                          targetDate: `${mainCeremony?.date || '2026-11-28'}T${pTime}:00`,
                          accentColor: '#d97706',
                        };
                      } else if (w.type === 'calendar') {
                        widgetConfig = {
                          ...widgetConfig,
                          style: 'classic-grid',
                          syncWithProfile: true,
                          date: mainCeremony?.date || '2026-11-28',
                          selectedDay: pDay,
                          selectedMonth: pMonth,
                          selectedYear: pYear,
                          markerColor: '#e11d48',
                          monthYear: `Tháng ${pMonth} / ${pYear}`,
                          monthTitle: `THÁNG ${pMonth} / ${pYear}`,
                          weddingTitle: mainCeremony?.name || 'Ngày Trọng Đại',
                          subtitle: 'SAVE THE DATE',
                        };
                      } else if (w.type === 'family_info') {
                        widgetConfig = {
                          ...widgetConfig,
                          style: 'two-column-card',
                          headerText: 'HÔN PHỐI TRÂN TRỌNG KÍNH BÁO',
                          subHeader: 'Gia Đình Hai Bên',
                          invitationNote: 'Kính mời quý quan viên hai họ và bạn bè thân hữu tới dự',
                          groomFather: weddingProfile.groom.fatherName ? `Ông: ${weddingProfile.groom.fatherName}` : 'Ông: Nguyễn Văn An',
                          groomMother: weddingProfile.groom.motherName ? `Bà: ${weddingProfile.groom.motherName}` : 'Bà: Trần Thị Mai',
                          groomTitle: 'Trưởng Nam',
                          groomName: weddingProfile.groom.shortName || weddingProfile.groom.fullName || 'Minh Trí',
                          brideFather: weddingProfile.bride.fatherName ? `Ông: ${weddingProfile.bride.fatherName}` : 'Ông: Lê Hoàng Long',
                          brideMother: weddingProfile.bride.motherName ? `Bà: ${weddingProfile.bride.motherName}` : 'Bà: Phạm Thu Cúc',
                          brideTitle: 'Út Nữ',
                          brideName: weddingProfile.bride.shortName || weddingProfile.bride.fullName || 'Ngọc Anh',
                          accentColor: '#be185d',
                        };
                      }

                      addElementWithPush({
                        type: 'widget',
                        widgetType: w.type as any,
                        x: 40,
                        y: targetY,
                        width: 420,
                        height: w.height,
                        rotation: 0,
                        opacity: 1,
                        widgetConfig,
                        animation: {
                          type: 'slide-up',
                          duration: 0.8,
                          delay: 0.1,
                        },
                        continuousAnimation,
                      });
                    }}
                    className="p-3 bg-white dark:bg-stone-800 rounded-2xl border border-stone-200/80 dark:border-stone-700/80 flex flex-col items-center justify-center hover:border-blue-400 hover:shadow-xs transition-all text-center group shadow-2xs"
                  >
                    <div className="h-10 flex items-center justify-center mb-1.5 group-hover:scale-105 transition-transform">
                      {w.iconNode}
                    </div>
                    <span className="text-xs font-semibold text-stone-800 dark:text-stone-200 leading-tight">{w.title}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Nhóm 2: Khách mời */}
            <div className="space-y-2 pt-2 border-t border-stone-200 dark:border-stone-800">
              <span className="text-[11px] font-bold text-stone-600 dark:text-stone-300 block">
                Khách mời
              </span>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { type: 'rsvp', title: 'Form xác nhận tham dự', iconNode: <RsvpWidgetIcon />, height: 340 },
                  { type: 'wishes', title: 'Sổ lưu bút & Lời chúc', iconNode: <WishesWidgetIcon />, height: 340 },
                  { type: 'giftbox', title: 'QR nhận quà', iconNode: <GiftboxWidgetIcon />, height: 280 },
                  { type: 'guest_name', title: 'Tên khách mời tự động', iconNode: <GuestNameWidgetIcon />, height: 100 },
                  { type: 'custom_form', title: 'Form tùy chỉnh', iconNode: <CustomFormWidgetIcon />, height: 340 },
                ].map((w, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      const targetY = getSmartInsertY(w.height);
                      addElementWithPush({
                        type: 'widget',
                        widgetType: w.type as any,
                        x: 40,
                        y: targetY,
                        width: 420,
                        height: w.height,
                        rotation: 0,
                        opacity: 1,
                        widgetConfig: {
                          backgroundColor: 'transparent',
                          borderWidth: 0,
                        },
                        animation: {
                          type: 'slide-up',
                          duration: 0.8,
                          delay: 0.1,
                        },
                      });
                    }}
                    className="p-3 bg-white dark:bg-stone-800 rounded-2xl border border-stone-200/80 dark:border-stone-700/80 flex flex-col items-center justify-center hover:border-blue-400 hover:shadow-xs transition-all text-center group shadow-2xs"
                  >
                    <div className="h-10 flex items-center justify-center mb-1.5 group-hover:scale-105 transition-transform">
                      {w.iconNode}
                    </div>
                    <span className="text-xs font-semibold text-stone-800 dark:text-stone-200 leading-tight">
                      {w.title}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Nhóm 3: Âm thanh và video */}
            <div className="space-y-2 pt-2 border-t border-stone-200 dark:border-stone-800">
              <span className="text-[11px] font-bold text-stone-600 dark:text-stone-300 block">
                Âm thanh và video
              </span>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { type: 'music_player', title: 'Đĩa than phát nhạc', iconNode: <MusicPlayerWidgetIcon />, height: 240 },
                  { type: 'video', title: 'Video kỷ niệm cưới', iconNode: <VideoWidgetIcon />, height: 280 },
                  { type: 'album', title: 'Album ảnh', iconNode: <AlbumWidgetIcon />, height: 300 },
                  { type: 'slideshow', title: 'Trình chiếu ảnh', iconNode: <SlideshowWidgetIcon />, height: 300 },
                ].map((w, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      const targetY = getSmartInsertY(w.height);
                      addElementWithPush({
                        type: 'widget',
                        widgetType: w.type as any,
                        x: 40,
                        y: targetY,
                        width: 420,
                        height: w.height,
                        rotation: 0,
                        opacity: 1,
                        widgetConfig: {
                          backgroundColor: 'transparent',
                          borderWidth: 0,
                        },
                        animation: {
                          type: 'slide-up',
                          duration: 0.8,
                          delay: 0.1,
                        },
                      });
                    }}
                    className="p-3 bg-white dark:bg-stone-800 rounded-2xl border border-stone-200/80 dark:border-stone-700/80 flex flex-col items-center justify-center hover:border-blue-400 hover:shadow-xs transition-all text-center group shadow-2xs"
                  >
                    <div className="h-10 flex items-center justify-center mb-1.5 group-hover:scale-105 transition-transform">
                      {w.iconNode}
                    </div>
                    <span className="text-xs font-semibold text-stone-800 dark:text-stone-200 leading-tight">{w.title}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            TEMPLATES / KHO MẪU THIỆP (TÍCH HỢP 188 MẪU VÀO TRÌNH SOẠN THẢO)
        ========================================================================= */}
        {activeTab === 'template' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-bold text-stone-900 dark:text-white">Kho Mẫu Thiệp</h3>
              <p className="text-[11px] text-stone-500 mt-0.5 leading-relaxed">
                Chọn mẫu để áp dụng trực tiếp lên Canvas biên tập.
              </p>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Tìm tên mẫu thiệp..."
                value={templateSearch}
                onChange={(e) => setTemplateSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs outline-none focus:ring-1 focus:ring-rose-500"
              />
            </div>

            {/* Category filter pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-[11px]">
              {[
                { id: 'all', label: 'Tất cả' },
                { id: 'wedding', label: 'Thiệp cưới' },
                { id: 'birthday', label: 'Sinh nhật' },
                { id: 'event', label: 'Sự kiện' },
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setTemplateFilter(cat.id as any)}
                  className={`px-3 py-1 rounded-full whitespace-nowrap transition-all ${
                    templateFilter === cat.id
                      ? 'bg-stone-900 text-white font-medium shadow-xs'
                      : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-200'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* ✨ AI Studio Designer Card Banner (Admin-only) */}
            {isAdmin && (
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-purple-600 via-pink-600 to-rose-600 text-white space-y-2.5 shadow-md shadow-purple-600/20">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4 text-white animate-pulse" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs leading-tight">AI Thiết Kế Mẫu Tự Động</h4>
                    <p className="text-[10px] text-white/80 leading-tight">Tạo mẫu thiệp scrollytelling theo yêu cầu</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setAiDesignerModalOpen(true)}
                  className="w-full py-2 px-3 rounded-xl bg-white hover:bg-stone-100 text-purple-700 font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs transition-transform active:scale-95 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                  <span>Mở Trợ Lý AI Thiết Kế</span>
                </button>
              </div>
            )}

            {/* Admin Blank Page Template Starter */}
            {isAdmin && (
              <div className="p-3 rounded-2xl bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-stone-900 dark:text-white flex items-center gap-1.5">
                    <FilePlus2 className="w-4 h-4 text-emerald-600" />
                    <span>Tạo Trang Trống (Mẫu Mới)</span>
                  </span>
                </div>
                <p className="text-[10.5px] text-stone-500 leading-snug">
                  Bắt đầu với nền trắng sạch để tự sắp xếp ảnh, chữ và tiện ích theo ý muốn.
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { label: '1 Màn', h: 850 },
                    { label: '3 Màn', h: 2550 },
                    { label: '5 Màn', h: 4250 },
                  ].map((opt) => (
                    <button
                      key={opt.h}
                      type="button"
                      onClick={() => {
                        createBlankCanvas({
                          height: opt.h,
                          background: '#FAF7F2',
                          title: 'Mẫu Thiệp Mới LoveStory',
                        });
                        if (typeof window !== 'undefined') {
                          const nextUrl = `${window.location.pathname}?blank=1`;
                          window.history.replaceState({ ...window.history.state, as: nextUrl, url: nextUrl }, '', nextUrl);
                        }
                      }}
                      className="py-1.5 px-2 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 hover:border-emerald-500 hover:text-emerald-700 text-[11px] font-semibold text-stone-700 dark:text-stone-200 cursor-pointer transition-colors"
                    >
                      + {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Pinned Active Template Card */}
            {currentTemplateSlug && (
              <div className="p-3 rounded-2xl bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-rose-500/10 border-2 border-purple-500/40 space-y-2 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-purple-600 animate-pulse" />
                    Mẫu Đang Mở Biên Tập
                  </span>
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-purple-600 text-white shadow-2xs">
                    ✓ ĐANG MỞ
                  </span>
                </div>
                <div>
                  <h4 className="font-bold text-xs text-stone-900 dark:text-white line-clamp-1">
                    {activeTemplateTitle}
                  </h4>
                  <p className="text-[10px] text-purple-700 dark:text-purple-300 font-mono mt-0.5">
                    Mã mẫu: /{currentTemplateSlug}
                  </p>
                </div>
              </div>
            )}

            {/* Curated Presets Section (4 Mẫu Thiết Kế Nổi Bật) */}
            <div className="space-y-3">
              <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block">
                Mẫu Thiết Kế Nổi Bật ({STUDIO_TEMPLATE_PRESETS.length})
              </span>

              <div className="space-y-3">
                {STUDIO_TEMPLATE_PRESETS.map((preset, pIdx) => {
                  const presetCode = `Mẫu 0${pIdx + 1}`;
                  const isCurrent = isMatchTemplateSlug(currentTemplateSlug, preset.slug);
                  return (
                    <div
                      key={preset.id}
                      className={`group rounded-2xl border ${
                        isCurrent
                          ? 'border-purple-600 dark:border-purple-500 ring-2 ring-purple-500/30 bg-purple-50/20 shadow-md'
                          : 'border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800'
                      } overflow-hidden shadow-xs hover:shadow-md hover:border-rose-400 transition-all`}
                    >
                      <div className="relative aspect-[16/10] bg-stone-200 overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={resolveStudioAssetUrl(preset.thumbnail) || '/assets/wedding/samples/sample_01.jpg'}
                          alt={preset.name}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          onError={(e) => {
                            const target = e.currentTarget;
                            if (target.dataset.hasError === 'true') return;
                            target.dataset.hasError = 'true';
                            target.src = '/assets/wedding/samples/sample_01.jpg';
                          }}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-2 left-2 flex items-center gap-1.5">
                          <span className="text-[10px] font-serif font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-stone-900/90 text-white shadow-xs">
                            {presetCode}
                          </span>
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-black/60 text-white backdrop-blur-xs">
                            {preset.tier}
                          </span>
                        </div>
                        {isCurrent && (
                          <span className="absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-600 text-white shadow-md animate-pulse">
                            ✓ ĐANG MỞ
                          </span>
                        )}
                        <span className="absolute bottom-2 right-2 text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/90 text-stone-800 font-semibold shadow-xs">
                          {preset.imagesCount} ảnh
                        </span>
                      </div>

                      <div className="p-3">
                        <div className="flex items-center gap-1.5">
                          <span className="font-serif font-black text-xs text-rose-600 dark:text-rose-400">
                            {presetCode}:
                          </span>
                          <h4 className="font-bold text-xs text-stone-800 dark:text-stone-100 line-clamp-1">
                            {preset.name}
                          </h4>
                        </div>
                        <p className="text-[10px] text-stone-500 line-clamp-2 mt-1 leading-relaxed">
                          {preset.description}
                        </p>

                        <button
                          disabled={loadingTemplateSlug === preset.slug}
                          onClick={() => handleApplyTemplate(preset.slug, preset, preset.name)}
                          className={`w-full mt-3 py-1.5 rounded-xl text-white text-[11px] font-semibold transition-all shadow-xs flex items-center justify-center gap-1.5 disabled:opacity-50 ${
                            isCurrent
                              ? 'bg-purple-600 hover:bg-purple-700'
                              : 'bg-stone-900 hover:bg-black'
                          }`}
                        >
                          {loadingTemplateSlug === preset.slug ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin text-rose-400" />
                              <span>Đang nạp dữ liệu thật...</span>
                            </>
                          ) : isCurrent ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>✓ Đang mở mẫu này</span>
                            </>
                          ) : (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Áp dụng mẫu này</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Custom Created Templates Section */}
            {(() => {
              const spotlightSlugs = new Set(['thiep-cuoi-165', 'our-love-begins', 'our-love-story-rose', 'envelope-chamomile']);
              const customCreated = marketTemplates.filter(
                (m: any) => !spotlightSlugs.has(m.slug) && !spotlightSlugs.has(m.id)
              );

              if (customCreated.length === 0) return null;

              return (
                <div className="space-y-3 pt-3 border-t border-stone-200 dark:border-stone-800">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block">
                      Mẫu Thiệp Do Bạn Tạo ({customCreated.length})
                    </span>
                    <span className="text-[10px] text-rose-600 font-medium">LoveStory Studio</span>
                  </div>

                  <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                    {customCreated
                      .filter((m: any) => {
                        const matchCat =
                          templateFilter === 'all'
                            ? true
                            : templateFilter === 'wedding'
                            ? m.category === 'wedding' || m.slug?.includes('cuoi')
                            : templateFilter === 'birthday'
                            ? m.category === 'birthday' || m.slug?.includes('sinh-nhat')
                            : m.category === 'event' || m.slug?.includes('su-kien');
                        const matchSearch = templateSearch
                          ? (m.name || '').toLowerCase().includes(templateSearch.toLowerCase()) ||
                            (m.slug || '').toLowerCase().includes(templateSearch.toLowerCase())
                          : true;
                        return matchCat && matchSearch;
                      })
                      .map((m: any, mIdx: number) => {
                        const isCurrent = isMatchTemplateSlug(currentTemplateSlug, m.slug) || isMatchTemplateSlug(currentTemplateSlug, m.id);
                        const templateCode = m.code || `Mẫu ${String(mIdx + 5).padStart(2, '0')}`;
                        const templateSubtitle = m.subtitle || m.name.replace(/^Mẫu\s*\d+\s*[-—:]\s*/i, '');
                        return (
                          <div
                            key={m.id || m.slug}
                            className={`p-2.5 rounded-xl border ${
                              isCurrent
                                ? 'border-purple-600 dark:border-purple-500 ring-2 ring-purple-500/20 bg-purple-50/25'
                                : 'border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800/80'
                            } hover:border-rose-400 transition-all flex items-center justify-between gap-2`}
                          >
                            <div className="w-12 h-16 rounded-lg bg-stone-200 overflow-hidden flex-shrink-0 relative">
                              {m.thumbnail ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={resolveStudioAssetUrl(m.thumbnail) || '/assets/wedding/samples/sample_01.jpg'}
                                  alt={m.name}
                                  referrerPolicy="no-referrer"
                                  loading="lazy"
                                  onError={(e) => {
                                    const target = e.currentTarget;
                                    if (target.dataset.hasError === 'true') return;
                                    target.dataset.hasError = 'true';
                                    target.src = '/assets/wedding/samples/sample_01.jpg';
                                  }}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-[10px] text-stone-400">
                                  Ảnh
                                </div>
                              )}
                            </div>

                            <div className="overflow-hidden flex-1 min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="font-serif font-black text-xs text-rose-600 dark:text-rose-400 shrink-0">
                                  {templateCode}
                                </span>
                                <h5 className="font-semibold text-xs text-stone-800 dark:text-stone-200 truncate">
                                  {templateSubtitle}
                                </h5>
                                {isCurrent && (
                                  <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-purple-600 text-white shrink-0">
                                    Đang mở
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-600 uppercase">
                                  {m.badge || m.tier || 'VIP'}
                                </span>
                                <span className="text-[10px] font-medium text-stone-500">
                                  {m.price ? `${m.price.toLocaleString('vi-VN')} đ` : '50.000 đ'}
                                </span>
                              </div>
                            </div>

                            <button
                              disabled={loadingTemplateSlug === m.slug}
                              onClick={() => handleApplyTemplate(m.slug || m.id, null, m.name)}
                              className={`px-2.5 py-1.5 rounded-lg text-white text-[10px] font-semibold transition-all flex-shrink-0 flex items-center gap-1 disabled:opacity-50 ${
                                isCurrent
                                  ? 'bg-purple-600 hover:bg-purple-700'
                                  : 'bg-stone-900 hover:bg-black'
                              }`}
                            >
                              {loadingTemplateSlug === m.slug ? (
                                <Loader2 className="w-3 h-3 animate-spin text-rose-400" />
                              ) : (
                                <Check className="w-3 h-3" />
                              )}
                              <span>{isCurrent ? '✓ Đang mở' : 'Áp dụng'}</span>
                            </button>
                          </div>
                        );
                      })}
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* =========================================================================
            EFFECTS / MỞ THIỆP BÌA & HIỆU ỨNG RƠI (EXACT MATCH TO SCREENSHOT 4 & 5)
        ========================================================================= */}
        {activeTab === 'effect' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <ChevronLeft
                onClick={() => setActiveTab('template')}
                className="w-4 h-4 cursor-pointer text-stone-500 hover:text-stone-900 transition-colors"
              />
              <h3 className="text-sm font-bold text-stone-900 dark:text-white">Mở thiệp bìa &amp; Hiệu ứng</h3>
            </div>

            {/* Mở thiệp bìa (Envelope opening cover) Section - Screenshot 4 */}
            <div className="p-3 bg-stone-50 dark:bg-stone-800 rounded-2xl border border-stone-200 dark:border-stone-700 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-rose-500 font-bold uppercase tracking-wider block">Mở màn phong bì</span>
                  <h4 className="text-xs font-bold text-stone-900 dark:text-white">Mở thiệp bìa</h4>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={canvas.envelopeCover?.enabled ?? true}
                    onChange={(e) =>
                      setEnvelopeCover({
                        ...canvas.envelopeCover,
                        enabled: e.target.checked,
                        coverId: canvas.envelopeCover?.coverId || 'default',
                        rememberOpened: canvas.envelopeCover?.rememberOpened ?? false,
                        autoOpen: canvas.envelopeCover?.autoOpen ?? false,
                      })
                    }
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-stone-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-rose-600"></div>
                </label>
              </div>

              {(canvas.envelopeCover?.enabled ?? true) && (
                <div className="space-y-2">
                  <span className="text-[11px] font-semibold text-stone-600 dark:text-stone-300 block">
                    Kiểu hiệu ứng mở thiệp
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { id: 'envelope', label: 'Phong bì 3D' },
                      { id: 'curtain', label: 'Rèm mở' },
                      { id: 'doors', label: 'Cửa đôi Hỷ' },
                      { id: 'fade', label: 'Màn sương tan' },
                      { id: 'book', label: 'Lật trang' },
                    ].map((opt) => {
                      const active = (canvas.envelopeCover?.effectType || 'envelope') === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            setEnvelopeCover({
                              ...canvas.envelopeCover,
                              enabled: true,
                              effectType: opt.id as 'envelope' | 'curtain' | 'doors' | 'fade' | 'book',
                              coverId: canvas.envelopeCover?.coverId || 'default',
                            })
                          }
                          className={`py-1.5 px-2 rounded-xl text-[11px] font-semibold border transition-all cursor-pointer ${
                            active
                              ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                              : 'bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700 hover:border-rose-300'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>

                  {canvas.envelopeCover?.effectType === 'curtain' && (
                    <div className="flex items-center gap-1.5 pt-1">
                      <span className="text-[11px] text-stone-500 mr-1">Màu rèm:</span>
                      {[
                        { id: 'red', label: 'Đỏ', dot: 'bg-red-600' },
                        { id: 'pink', label: 'Hồng', dot: 'bg-pink-400' },
                        { id: 'blue', label: 'Xanh', dot: 'bg-blue-600' },
                      ].map((c) => {
                        const active = (canvas.envelopeCover?.curtainColor || 'red') === c.id;
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() =>
                              setEnvelopeCover({
                                ...canvas.envelopeCover,
                                enabled: true,
                                effectType: 'curtain',
                                curtainColor: c.id as 'red' | 'blue' | 'pink',
                                coverId: canvas.envelopeCover?.coverId || 'default',
                              })
                            }
                            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium border cursor-pointer ${
                              active
                                ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300'
                                : 'border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-600 dark:text-stone-300'
                            }`}
                          >
                            <span className={`w-2.5 h-2.5 rounded-full ${c.dot}`} />
                            {c.label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-center gap-2.5 p-2 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700">
                <div
                  className="w-8 h-10 rounded shadow-xs border border-stone-300 flex items-center justify-center shrink-0 relative overflow-hidden"
                  style={{
                    backgroundColor:
                      ENVELOPE_COVER_PRESETS.find((c) => c.id === (canvas.envelopeCover?.coverId || 'default'))?.bg || '#8B1E2F',
                  }}
                >
                  <div
                    className="w-3 h-3 rounded-full border border-white/60 shadow-xs"
                    style={{
                      backgroundColor:
                        ENVELOPE_COVER_PRESETS.find((c) => c.id === (canvas.envelopeCover?.coverId || 'default'))?.sealColor || '#D4AF37',
                    }}
                  />
                </div>
                <div className="overflow-hidden flex-1">
                  <span className="text-[10px] text-stone-400 block">Bìa phong bì đang dùng:</span>
                  <span className="text-xs font-semibold text-stone-800 dark:text-stone-100 truncate block">
                    {ENVELOPE_COVER_PRESETS.find((c) => c.id === (canvas.envelopeCover?.coverId || 'default'))?.name || 'Mặc định'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsEnvelopeModalOpen(true)}
                className="w-full py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer active:scale-95"
              >
                <span>Tùy chỉnh &amp; Xem bìa mở thiệp</span>
              </button>
            </div>

            {/* Hiệu ứng rơi trên thiệp (Screenshot 5) */}
            <div className="space-y-3 pt-2 border-t border-stone-200 dark:border-stone-800">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-blue-500 font-bold uppercase tracking-wider block">Hoạt cảnh rơi</span>
                  <h4 className="text-xs font-bold text-stone-900 dark:text-white">Hiệu ứng rơi</h4>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={canvas.fallingEffect?.enabled ?? true}
                    onChange={(e) =>
                      setFallingEffect({
                        enabled: e.target.checked,
                        type: canvas.fallingEffect?.type || 'snow',
                      })
                    }
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-stone-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              {/* Subheader: Kiểu hiệu ứng */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-stone-800 dark:text-stone-200 block">
                  Kiểu hiệu ứng
                </span>

                {/* 12 Premium Vector Falling Effect cards */}
                <div className="grid grid-cols-3 gap-2">
                {[
                  {
                    id: 'petals',
                    label: 'Hoa anh đào',
                    icon: (
                      <svg className="w-7 h-7" viewBox="0 0 24 24" fill="#FDA4AF">
                        <path d="M12 18c-3.5-2.5-6-7-4-11 1.5-2 3.2-1 4 .8.8-1.8 2.5-2.8 4-.8 2 4-.5 8.5-4 11z" />
                      </svg>
                    ),
                  },
                  {
                    id: 'rose-petals',
                    label: 'Cánh hoa hồng',
                    icon: (
                      <svg className="w-7 h-7" viewBox="0 0 24 24" fill="#BE123C">
                        <path d="M12 19c-4.5-2.8-6.8-8-4-11.8 1.6-2 3.3-.6 4 1.2.7-1.8 2.4-3.2 4-1.2 2.8 3.8.5 9-4 11.8z" />
                      </svg>
                    ),
                  },
                  {
                    id: 'gold-leaf',
                    label: 'Vàng lá kim',
                    icon: (
                      <svg className="w-7 h-7" viewBox="0 0 24 24" fill="#D4AF37">
                        <polygon points="6,8 14,4 19,12 13,19 5,15" opacity="0.9" />
                        <polygon points="14,15 19,14 18,20" fill="#FDE68A" />
                      </svg>
                    ),
                  },
                  {
                    id: 'fireflies',
                    label: 'Bokeh ánh sáng',
                    icon: (
                      <svg className="w-7 h-7" viewBox="0 0 24 24">
                        <circle cx="10" cy="11" r="5" fill="#FDE68A" opacity="0.85" />
                        <circle cx="10" cy="11" r="2.2" fill="#FFFBEB" />
                        <circle cx="17" cy="16" r="3" fill="#FCD34D" opacity="0.7" />
                        <circle cx="16" cy="7" r="2" fill="#FEF3C7" opacity="0.9" />
                      </svg>
                    ),
                  },
                  {
                    id: 'eucalyptus',
                    label: 'Lá Botanical',
                    icon: (
                      <svg className="w-7 h-7" viewBox="0 0 24 24" fill="#4D7C5D">
                        <path d="M12 3C8 8 8 15 12 21c4-6 4-13 0-18z" />
                        <line x1="12" y1="6" x2="12" y2="19" stroke="#DCFCE7" strokeWidth="1.2" strokeLinecap="round" />
                      </svg>
                    ),
                  },
                  {
                    id: 'stars',
                    label: 'Bụi sao lấp lánh',
                    icon: (
                      <svg className="w-7 h-7 text-amber-400" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2 Q13.5 10.5 22 12 Q13.5 13.5 12 22 Q10.5 13.5 2 12 Q10.5 10.5 12 2 Z" />
                      </svg>
                    ),
                  },
                  {
                    id: 'snow',
                    label: 'Tuyết pha lê',
                    icon: (
                      <svg className="w-7 h-7 text-sky-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                        <line x1="12" y1="3" x2="12" y2="21" />
                        <line x1="4.2" y1="7.5" x2="19.8" y2="16.5" />
                        <line x1="19.8" y1="7.5" x2="4.2" y2="16.5" />
                        <circle cx="12" cy="12" r="2" fill="currentColor" />
                      </svg>
                    ),
                  },
                  {
                    id: 'hearts',
                    label: 'Trái tim pastel',
                    icon: (
                      <svg className="w-7 h-7" viewBox="0 0 24 24" fill="#FB7185">
                        <path d="M12 20.5l-1.3-1.2C5.6 14.8 2.5 12 2.5 8.5 2.5 5.6 4.7 3.5 7.5 3.5c1.6 0 3.2.8 4.5 2.1 1.3-1.3 2.9-2.1 4.5-2.1 2.8 0 5 2.1 5 5 0 3.5-3.1 6.3-8.2 10.8L12 20.5z" />
                      </svg>
                    ),
                  },
                  {
                    id: 'bubbles',
                    label: 'Bong bóng ngọc',
                    icon: (
                      <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none">
                        <circle cx="11" cy="12" r="6" fill="#E0F2FE" fillOpacity="0.65" stroke="#7DD3FC" strokeWidth="1.5" />
                        <circle cx="9" cy="10" r="1.4" fill="#FFFFFF" />
                        <circle cx="17" cy="16" r="2.8" fill="#FCE7F3" fillOpacity="0.7" stroke="#F9A8D4" strokeWidth="1.2" />
                      </svg>
                    ),
                  },
                  {
                    id: 'confetti',
                    label: 'Ruy băng lụa',
                    icon: (
                      <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none">
                        <rect x="4" y="7" width="8" height="3" rx="1.5" transform="rotate(-25 4 7)" fill="#D4AF37" />
                        <rect x="13" y="5" width="7" height="3" rx="1.5" transform="rotate(20 13 5)" fill="#FB7185" />
                        <rect x="9" y="15" width="8" height="3" rx="1.5" transform="rotate(15 9 15)" fill="#60A5FA" />
                      </svg>
                    ),
                  },
                  {
                    id: 'butterfly',
                    label: 'Bướm lụa bay',
                    icon: (
                      <svg className="w-7 h-7" viewBox="0 0 24 24" fill="#E2B13C">
                        <path d="M12 11C9 5 4 5.5 4.5 10c.3 2.5 3.5 3 7.5 2.5zm0 0c3-6 8-5.5 7.5-1-.3 2.5-3.5 3-7.5 2.5zm0 2c-4 1-6 4-4.5 6.5 1.5 2 4-.5 4.5-4zm0 0c4 1 6 4 4.5 6.5-1.5 2-4-.5-4.5-4z" />
                      </svg>
                    ),
                  },
                  {
                    id: 'heart-snow',
                    label: 'Tim & Pha lê',
                    icon: (
                      <div className="flex items-center justify-center gap-1">
                        <svg className="w-3.5 h-3.5 text-rose-400" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                        </svg>
                        <svg className="w-3.5 h-3.5 text-sky-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                          <line x1="12" y1="3" x2="12" y2="21" />
                          <line x1="4.2" y1="7.5" x2="19.8" y2="16.5" />
                          <line x1="19.8" y1="7.5" x2="4.2" y2="16.5" />
                        </svg>
                      </div>
                    ),
                  },
                ].map((item) => {
                  const isSelected = (canvas.fallingEffect?.type || 'snow') === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() =>
                        setFallingEffect({
                          enabled: true,
                          type: item.id as any,
                        })
                      }
                      className={`p-3 rounded-2xl flex flex-col items-center justify-center transition-all border ${
                        isSelected
                          ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/40 ring-1 ring-blue-500'
                          : 'border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 hover:border-stone-300'
                      }`}
                    >
                      <div className="h-8 flex items-center justify-center mb-1">
                        {item.icon}
                      </div>
                      <span className={`text-[11px] font-semibold truncate ${isSelected ? 'text-blue-600 dark:text-blue-400' : 'text-stone-700 dark:text-stone-300'}`}>
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          </div>
        )}
        </div>
      ) : (
        /* Expand Pill Button when Drawer is collapsed */
        <button
          onClick={() => setIsDrawerOpen(true)}
          className="absolute left-16 top-1/2 -translate-y-1/2 z-30 w-5 h-10 bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-r-full shadow-md flex items-center justify-center text-stone-500 hover:text-stone-900 hover:bg-stone-50 transition-all cursor-pointer"
          title="Mở rộng thanh công cụ"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      )}

      {/* MỞ THIỆP BÌA MODAL (EXACT MATCH TO SCREENSHOT 4) */}
      {isEnvelopeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-2xl bg-white dark:bg-stone-900 rounded-3xl shadow-2xl border border-stone-200 dark:border-stone-800 p-6 relative animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-stone-200 dark:border-stone-800">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-rose-500/10 text-rose-600 flex items-center justify-center font-bold text-sm">
                  👁
                </div>
                <h3 className="font-bold text-base text-stone-900 dark:text-white">
                  Mở thiệp bìa
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsEnvelopeModalOpen(false)}
                className="w-7 h-7 rounded-full text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 flex items-center justify-center transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto py-4 space-y-6 pr-1">
              {/* Section 0: Kiểu hiệu ứng mở thiệp */}
              <div className="mb-5">
                <h4 className="text-xs font-bold text-stone-700 dark:text-stone-300 mb-2.5 flex items-center gap-1.5">
                  <span>✨</span> Kiểu hiệu ứng mở thiệp
                </h4>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {[
                    { id: 'envelope', label: 'Phong bì 3D' },
                    { id: 'curtain', label: 'Rèm mở' },
                    { id: 'doors', label: 'Cửa đôi Hỷ' },
                    { id: 'fade', label: 'Màn sương tan' },
                    { id: 'book', label: 'Lật trang' },
                  ].map((opt) => {
                    const active = (canvas.envelopeCover?.effectType || 'envelope') === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setEnvelopeCover({
                            ...canvas.envelopeCover,
                            enabled: true,
                            effectType: opt.id as 'envelope' | 'curtain' | 'doors' | 'fade' | 'book',
                            coverId: canvas.envelopeCover?.coverId || 'default',
                          })
                        }
                        className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          active
                            ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                            : 'bg-stone-50 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700 hover:border-rose-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                {canvas.envelopeCover?.effectType === 'curtain' && (
                  <div className="flex items-center gap-2 mt-2.5">
                    <span className="text-xs text-stone-500">Màu rèm:</span>
                    {[
                      { id: 'red', label: 'Đỏ', dot: 'bg-red-600' },
                      { id: 'pink', label: 'Hồng', dot: 'bg-pink-400' },
                      { id: 'blue', label: 'Xanh', dot: 'bg-blue-600' },
                    ].map((c) => {
                      const active = (canvas.envelopeCover?.curtainColor || 'red') === c.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() =>
                            setEnvelopeCover({
                              ...canvas.envelopeCover,
                              enabled: true,
                              effectType: 'curtain',
                              curtainColor: c.id as 'red' | 'blue' | 'pink',
                              coverId: canvas.envelopeCover?.coverId || 'default',
                            })
                          }
                          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border cursor-pointer ${
                            active
                              ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300'
                              : 'border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-600 dark:text-stone-300'
                          }`}
                        >
                          <span className={`w-2.5 h-2.5 rounded-full ${c.dot}`} />
                          {c.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Section 1: Chọn bìa có sẵn */}
              <div className="space-y-3">
                <span className="text-xs font-bold text-stone-700 dark:text-stone-300 flex items-center gap-1.5">
                  <span>≡</span> Chọn bìa có sẵn
                </span>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {ENVELOPE_COVER_PRESETS.map((cover) => {
                    const isSelected = (canvas.envelopeCover?.coverId || 'default') === cover.id;
                    return (
                      <button
                        key={cover.id}
                        type="button"
                        onClick={() =>
                          setEnvelopeCover({
                            enabled: true,
                            coverId: cover.id,
                            rememberOpened: canvas.envelopeCover?.rememberOpened ?? false,
                            autoOpen: canvas.envelopeCover?.autoOpen ?? false,
                          })
                        }
                        className={`group relative p-2 rounded-2xl border text-center transition-all flex flex-col items-center cursor-pointer ${
                          isSelected
                            ? 'border-rose-500 bg-rose-50/50 dark:bg-rose-950/30 ring-2 ring-rose-500 shadow-md'
                            : 'border-stone-200 dark:border-stone-700 hover:border-rose-300 bg-stone-50/50 dark:bg-stone-800/60'
                        }`}
                      >
                        {/* Cover preview mini envelope */}
                        <div
                          className="w-full aspect-[9/16] rounded-xl shadow-inner mb-2 relative overflow-hidden flex flex-col items-center justify-center border border-black/10 group-hover:scale-105 transition-transform"
                          style={{ backgroundColor: cover.bg }}
                        >
                          {/* Flap shape */}
                          <div
                            className="absolute top-0 inset-x-0 h-1/3 [clip-path:polygon(0_0,100%_0,50%_100%)] opacity-90 shadow-sm"
                            style={{ backgroundColor: cover.flapColor }}
                          />
                          {/* Wax seal */}
                          <div
                            className="w-6 h-6 rounded-full border border-white/50 shadow-md z-10 flex items-center justify-center text-[8px] font-bold text-white/90"
                            style={{ backgroundColor: cover.sealColor }}
                          >
                            LS
                          </div>
                        </div>

                        <span className="text-xs font-semibold text-stone-800 dark:text-stone-200 truncate w-full">
                          {cover.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Section 2: Cài đặt */}
              <div className="pt-4 border-t border-stone-200 dark:border-stone-800 space-y-3">
                <span className="text-xs font-bold text-stone-700 dark:text-stone-300 flex items-center gap-1.5">
                  <span>⚙</span> Cài đặt
                </span>

                <div className="space-y-2.5">
                  <label className="flex items-center gap-2.5 text-xs text-stone-700 dark:text-stone-300 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={canvas.envelopeCover?.enabled ?? true}
                      onChange={(e) =>
                        setEnvelopeCover({
                          enabled: e.target.checked,
                          coverId: canvas.envelopeCover?.coverId || 'default',
                          rememberOpened: canvas.envelopeCover?.rememberOpened ?? false,
                          autoOpen: canvas.envelopeCover?.autoOpen ?? false,
                        })
                      }
                      className="w-4 h-4 rounded text-rose-600 focus:ring-rose-500 border-stone-300 dark:border-stone-600"
                    />
                    <span className="font-medium">Bật màn hình mở thiệp</span>
                  </label>

                  <label className="flex items-center gap-2.5 text-xs text-stone-700 dark:text-stone-300 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={canvas.envelopeCover?.rememberOpened ?? false}
                      onChange={(e) =>
                        setEnvelopeCover({
                          enabled: canvas.envelopeCover?.enabled ?? true,
                          coverId: canvas.envelopeCover?.coverId || 'default',
                          rememberOpened: e.target.checked,
                          autoOpen: canvas.envelopeCover?.autoOpen ?? false,
                        })
                      }
                      className="w-4 h-4 rounded text-rose-600 focus:ring-rose-500 border-stone-300 dark:border-stone-600"
                    />
                    <span>Nhớ đã mở (tắt để reload lần nào cũng hiện bìa)</span>
                  </label>

                  <label className="flex items-center gap-2.5 text-xs text-stone-700 dark:text-stone-300 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={canvas.envelopeCover?.autoOpen ?? false}
                      onChange={(e) =>
                        setEnvelopeCover({
                          enabled: canvas.envelopeCover?.enabled ?? true,
                          coverId: canvas.envelopeCover?.coverId || 'default',
                          rememberOpened: canvas.envelopeCover?.rememberOpened ?? false,
                          autoOpen: e.target.checked,
                        })
                      }
                      className="w-4 h-4 rounded text-rose-600 focus:ring-rose-500 border-stone-300 dark:border-stone-600"
                    />
                    <span>Tự động mở thiệp</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="pt-4 border-t border-stone-200 dark:border-stone-800 flex justify-end">
              <button
                type="button"
                onClick={() => setIsEnvelopeModalOpen(false)}
                className="px-6 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-all shadow-md active:scale-95 cursor-pointer"
              >
                Xong
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
