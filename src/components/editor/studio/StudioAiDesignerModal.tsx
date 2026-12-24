'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Wand2,
  Palette,
  FileText,
  X,
  Check,
  Loader2,
  Copy,
  Plus,
  Crown,
  Layers,
  ArrowRight,
  CheckCircle2,
  RefreshCw,
  Image as ImageIcon,
  Link2,
  Upload,
  ChevronDown,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { useStudioStore } from './studioStore';
import {
  AI_COLOR_PALETTES,
  AiDesignResult,
  AiLayoutVariant,
  AiMiddleSectionKey,
  AiSectionOrder,
  LAYOUT_LABELS,
  MIDDLE_SECTION_OPTIONS,
  SECTION_ORDER_LABELS,
  sanitizeTemplateNameForWarehouse,
} from '@/lib/ai/aiStudioService';
import { STUDIO_TEMPLATE_PRESETS } from '@/data/studioTemplatePresets';
import { analyzeImageElement, type PaletteAnalysis } from '@/lib/ai/imagePaletteAnalysis';

interface StudioAiDesignerModalProps {
  isOpen?: boolean;
  onClose?: () => void;
  isAdmin?: boolean;
}

interface AiModalSelectOption {
  value: string;
  label: string;
}

function AiModalSelect({
  value,
  options,
  onChange,
  ariaLabel,
}: {
  value: string;
  options: AiModalSelectOption[];
  onChange: (val: string) => void;
  ariaLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const currentOption = options.find((opt) => opt.value === value) || options[0];

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white dark:bg-stone-800 hover:bg-stone-50 dark:hover:bg-stone-700/70 border border-stone-200 dark:border-stone-700 text-xs font-medium text-stone-900 dark:text-white outline-none focus:border-rose-600 transition-colors cursor-pointer text-left"
      >
        <span className="truncate">{currentOption?.label ?? value}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-stone-500 shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={ariaLabel}
          className="absolute z-[70] left-0 right-0 mt-1 max-h-60 overflow-y-auto rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 shadow-2xl py-1"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 font-bold'
                    : 'text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800'
                }`}
              >
                <span className="leading-snug">{opt.label}</span>
                {isSelected && <Check className="w-3.5 h-3.5 text-rose-600 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

const QUICK_PROMPT_PRESETS = [
  {
    title: 'Hàn Quốc Tinh Khôi',
    desc: 'Be kem pastel, vòm ảnh cong & hoa bay nhẹ nhàng',
    prompt: 'Thiệp cưới phong cách Hàn Quốc nhẹ nhàng tone be pastel, khung vòm cong thanh lịch, hoa rơi tinh tế, font chữ viết tay bay bổng',
    style: 'korean_pastel',
    layout: 'editorial_arch' as AiLayoutVariant,
    order: 'calendar_first' as AiSectionOrder,
  },
  {
    title: 'Đỏ Rượu Hoàng Gia',
    desc: 'Burgundy & vàng gold sang trọng, dạ tiệc hoàng gia',
    prompt: 'Thiệp cưới hoàng gia phong cách dạ tiệc hoàng hôn, sắc đỏ rượu vang burgundy quý phái kết hợp ánh kim và huy hiệu sang trọng',
    style: 'royal_burgundy',
    layout: 'floral_classic' as AiLayoutVariant,
    order: 'classic_story' as AiSectionOrder,
  },
  {
    title: 'Vintage Botanical',
    desc: 'Xanh rêu olive & hoa cỏ thiên nhiên kiểu châu Âu',
    prompt: 'Thiệp cưới phong cách sân vườn rustic botanical, xanh rêu olive mộc mạc tự nhiên kết hợp cành lá ôm khung ảnh',
    style: 'sage_botanical',
    layout: 'editorial_arch' as AiLayoutVariant,
    order: 'gallery_spotlight' as AiSectionOrder,
  },
  {
    title: 'Tạp Chí Parisian',
    desc: 'Đen trắng Vogue bất đối xứng, typography thời trang',
    prompt: 'Thiệp cưới tối giản phong cách bìa tạp chí thời trang Paris Vogue, tương phản cao, bố cục ảnh nghiêng bất đối xứng hiện đại',
    style: 'minimal_parisian',
    layout: 'split_magazine' as AiLayoutVariant,
    order: 'gallery_spotlight' as AiSectionOrder,
  },
  {
    title: 'Báo Cưới Retro Gazette',
    desc: 'Giấy báo cổ điển, tiêu đề biên niên sử tình yêu (Trend GitHub)',
    prompt: 'Thiệp cưới phong cách tờ báo cổ điển Wedding Gazette trên giấy vintage ngà vàng, đường kẻ báo chí sắc nét và kỷ niệm tình yêu',
    style: 'newspaper_gazette',
    layout: 'newspaper_gazette' as AiLayoutVariant,
    order: 'classic_story' as AiSectionOrder,
  },
  {
    title: 'Old Money Ngọc Lục Bảo',
    desc: 'Xanh rừng sâu & vàng champagne kiểu Bliss & Bone',
    prompt: 'Thiệp cưới phong cách Old Money thượng lưu tone xanh ngọc lục bảo đậm kết hợp ánh vàng champagne tối giản đầy uy quyền',
    style: 'emerald_old_money',
    layout: 'full_bleed_cinema' as AiLayoutVariant,
    order: 'invite_rsvp_fast' as AiSectionOrder,
  },
  {
    title: 'Đôi Chân Dung Song Hỷ',
    desc: 'Truyền thống Việt Nam đỏ son giấy dó & 2 ảnh song song',
    prompt: 'Thiệp cưới Việt Nam truyền thống sơn mài đỏ son trên nền giấy dó kem ấm, chữ Song Hỷ và hai khung chân dung cô dâu chú rể song song',
    style: 'viet_heritage',
    layout: 'dual_portrait_card' as AiLayoutVariant,
    order: 'classic_story' as AiSectionOrder,
  },
  {
    title: 'Anh Đào Phấn Hồng',
    desc: 'Hồng sakura dịu ngọt, thẻ kính mờ & cánh hoa rơi',
    prompt: 'Thiệp cưới mùa xuân hoa anh đào phấn hồng dịu dàng, hiệu ứng cánh hoa rơi lãng mạn và lời mời ngọt ngào',
    style: 'blush_sakura',
    layout: 'editorial_arch' as AiLayoutVariant,
    order: 'calendar_first' as AiSectionOrder,
  },
  {
    title: 'Cam Đất Hoàng Hôn',
    desc: 'Terracotta boho ấm áp, tiệc cưới ngoài trời',
    prompt: 'Thiệp cưới phong cách hoàng hôn cam đất terracotta ấm áp, phong vị Địa Trung Hải phóng khoáng bên bờ biển',
    style: 'terracotta_sunset',
    layout: 'split_magazine' as AiLayoutVariant,
    order: 'classic_story' as AiSectionOrder,
  },
  {
    title: 'Dạ Khúc Ngân Hà',
    desc: 'Xanh navy đêm tiệc tràn viền & ánh sao lấp lánh',
    prompt: 'Thiệp cưới tiệc tối ngoài trời lãng mạn dưới bầu trời sao đêm xanh navy tràn viền lấp lánh',
    style: 'midnight_navy',
    layout: 'full_bleed_cinema' as AiLayoutVariant,
    order: 'invite_rsvp_fast' as AiSectionOrder,
  },
  {
    title: 'Biển Xanh Amalfi',
    desc: 'Xanh coban Địa Trung Hải & trắng sứ thanh mát',
    prompt: 'Thiệp cưới phong cách bờ biển Amalfi nước Ý, tone xanh coban tươi mát trên nền kem trắng tinh khôi',
    style: 'coastal_amalfi',
    layout: 'split_magazine' as AiLayoutVariant,
    order: 'gallery_spotlight' as AiSectionOrder,
  },
  {
    title: 'Quiet Luxury Champagne',
    desc: 'Nâu taupe & champagne gold tinh tế chuẩn Paperless Post',
    prompt: 'Thiệp cưới Quiet Luxury tone champagne taupe nhẹ nhàng tinh tế, khoảng trắng thoáng đãng và khung viền cổ điển thanh nhã',
    style: 'quiet_luxury',
    layout: 'floral_classic' as AiLayoutVariant,
    order: 'invite_rsvp_fast' as AiSectionOrder,
  },
];

export default function StudioAiDesignerModal({
  isOpen: propIsOpen,
  onClose: propOnClose,
  isAdmin = false,
}: StudioAiDesignerModalProps) {
  const {
    isAiDesignerModalOpen,
    setAiDesignerModalOpen,
    elements,
    canvas,
    weddingProfile,
    loadTemplateData,
    updateElementsBatch,
    setCanvasBackground,
    addElementWithPush,
  } = useStudioStore();

  const isOpen = propIsOpen !== undefined ? propIsOpen : isAiDesignerModalOpen;
  const handleClose = propOnClose || (() => setAiDesignerModalOpen(false));

  const [activeTab, setActiveTab] = useState<'create' | 'clone' | 'restyle' | 'wording' | 'curated'>('create');

  // Tab 1B: Clone from Image or Reference URL
  const [cloneUrl, setCloneUrl] = useState('');
  const [cloneImageDataUrl, setCloneImageDataUrl] = useState<string | null>(null);
  const [cloneImageMime, setCloneImageMime] = useState('image/jpeg');
  const [cloneImageAnalysis, setCloneImageAnalysis] = useState<PaletteAnalysis | null>(null);
  const [cloneFidelity, setCloneFidelity] = useState<'exact' | 'inspired'>('exact');
  const [cloneNote, setCloneNote] = useState('');
  const [isCloning, setIsCloning] = useState(false);
  const [cloneError, setCloneError] = useState<string | null>(null);
  const cloneFileInputRef = React.useRef<HTMLInputElement>(null);

  // Tab 1: AI Generate Form
  const mainCeremony = weddingProfile?.ceremonies?.find((c) => c.isMain) || weddingProfile?.ceremonies?.[0];
  const [prompt, setPrompt] = useState(QUICK_PROMPT_PRESETS[0].prompt);
  const [selectedStyle, setSelectedStyle] = useState(QUICK_PROMPT_PRESETS[0].style);
  const [selectedLayout, setSelectedLayout] = useState<AiLayoutVariant | 'auto'>('auto');
  const [selectedOrder, setSelectedOrder] = useState<AiSectionOrder | 'auto' | 'custom'>('auto');
  const [customSectionSequence, setCustomSectionSequence] = useState<AiMiddleSectionKey[]>([
    'invite',
    'schedule',
    'countdown_calendar',
    'album',
    'venue_rsvp',
  ]);
  const [variationSeed, setVariationSeed] = useState<number>(() => Math.floor(Math.random() * 12) + 1);
  const recentLayoutsRef = React.useRef<AiLayoutVariant[]>([]);
  const recentOrdersRef = React.useRef<AiSectionOrder[]>([]);
  const [tweakNote, setTweakNote] = useState<string>('');
  const [showAllPresets, setShowAllPresets] = useState(true);
  const [groomName, setGroomName] = useState(
    weddingProfile?.groom?.fullName || weddingProfile?.groom?.shortName || 'Minh Thành'
  );
  const [brideName, setBrideName] = useState(
    weddingProfile?.bride?.fullName || weddingProfile?.bride?.shortName || 'Bảo Ngọc'
  );
  const [weddingDate, setWeddingDate] = useState(
    mainCeremony?.date || '2026-11-28'
  );
  const [venue, setVenue] = useState(
    mainCeremony?.venue || 'Trung Tâm Tiệc Cưới Trống Đồng Palace'
  );

  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedResult, setGeneratedResult] = useState<AiDesignResult | null>(null);
  const [generateError, setGenerateError] = useState<string | null>(null);

  // Tab 2: Restyle
  const [isRestyling, setIsRestyling] = useState(false);
  const [restyleSuccess, setRestyleSuccess] = useState<string | null>(null);

  // Tab 3: Wording
  const [wordingTone, setWordingTone] = useState<'romantic' | 'formal' | 'modern' | 'minimal'>('romantic');
  const [isGeneratingWording, setIsGeneratingWording] = useState(false);
  const [wordingResult, setWordingResult] = useState<string | null>(null);
  const [wordingModelUsed, setWordingModelUsed] = useState<string | null>(null);
  const [copiedWording, setCopiedWording] = useState(false);
  const [aiStatus, setAiStatus] = useState<{
    hasExternalAi: boolean;
    provider: string;
    configuredModel: string;
  } | null>(null);

  // State for saving directly to warehouse
  const [isSavingToWarehouse, setIsSavingToWarehouse] = useState(false);
  const [warehouseSavedMsg, setWarehouseSavedMsg] = useState<string | null>(null);

  React.useEffect(() => {
    if (!isOpen || !isAdmin) return;
    fetch('/api/ai/studio-design')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.configuredModel) {
          setAiStatus({
            hasExternalAi: Boolean(data.hasExternalAi),
            provider: String(data.provider || ''),
            configuredModel: String(data.configuredModel),
          });
        }
      })
      .catch(() => {});
  }, [isOpen, isAdmin]);

  if (!isOpen || !isAdmin) return null;

  // Handle Generate Template
  const handleGenerateTemplate = async (
    e?: React.FormEvent,
    overrideSeed?: number,
    overrideLayout?: AiLayoutVariant | 'auto',
    overrideOrder?: AiSectionOrder | 'auto' | 'custom'
  ) => {
    if (e) e.preventDefault();
    const activeSeed = overrideSeed !== undefined ? overrideSeed : variationSeed;
    const activeLayout = overrideLayout !== undefined ? overrideLayout : selectedLayout;
    const activeOrder = overrideOrder !== undefined ? overrideOrder : selectedOrder;

    setIsGenerating(true);
    setGenerateError(null);
    setGeneratedResult(null);

    try {
      const res = await fetch('/api/ai/studio-design', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'generate_template',
          prompt,
          tweakNote: tweakNote.trim() || undefined,
          variationSeed: activeSeed,
          avoidLayouts: recentLayoutsRef.current.slice(-4),
          avoidOrders: recentOrdersRef.current.slice(-4),
          stylePreset: selectedStyle,
          layoutVariant: activeLayout,
          sectionOrder: activeOrder,
          customSectionSequence: activeOrder === 'custom' ? customSectionSequence : undefined,
          groomName,
          brideName,
          weddingDate,
          venue,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Lỗi khi tạo thiết kế bằng AI');
      }

      if (data.layoutVariant) {
        recentLayoutsRef.current = [...recentLayoutsRef.current.slice(-5), data.layoutVariant];
      }
      if (data.sectionOrder) {
        recentOrdersRef.current = [...recentOrdersRef.current.slice(-5), data.sectionOrder];
      }
      setGeneratedResult(data);
    } catch (err: unknown) {
      setGenerateError(err instanceof Error ? err.message : 'Lỗi kết nối AI Studio');
    } finally {
      setIsGenerating(false);
    }
  };

  // Apply to Canvas
  const handleApplyToCanvas = () => {
    if (!generatedResult || !generatedResult.elements) return;

    loadTemplateData(
      generatedResult.elements,
      generatedResult.config,
      generatedResult.name,
      `ai-${Date.now().toString(36)}`
    );

    handleClose();
  };

  // Compress & read uploaded/pasted screenshot into compact JPEG data URL
  const processReferenceImageFile = (file: File) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const img = new Image();
      img.onload = () => {
        const maxDim = 1280;
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));
        const off = document.createElement('canvas');
        off.width = targetW;
        off.height = targetH;
        const ctx = off.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, targetW, targetH);
          setCloneImageDataUrl(off.toDataURL('image/jpeg', 0.85));
          setCloneImageMime('image/jpeg');
        } else {
          setCloneImageDataUrl(dataUrl);
          setCloneImageMime(file.type || 'image/jpeg');
        }
        setCloneError(null);
        // Trích xuất bảng màu ngay trên trình duyệt cho Studio Engine Pro fallback.
        void analyzeImageElement(img)
          .then((analysis) => setCloneImageAnalysis(analysis))
          .catch(() => setCloneImageAnalysis(null));
      };
      img.onerror = () => {
        setCloneImageDataUrl(dataUrl);
        setCloneImageMime(file.type || 'image/jpeg');
        setCloneImageAnalysis(null);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleCloneFromReference = async () => {
    if (!cloneUrl.trim() && !cloneImageDataUrl) {
      setCloneError('Vui lòng tải/dán ảnh mẫu hoặc nhập đường dẫn thiệp muốn sao chép.');
      return;
    }
    setIsCloning(true);
    setCloneError(null);
    setGeneratedResult(null);

    try {
      const res = await fetch('/api/ai/studio-design', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'clone_from_reference',
          prompt: cloneNote.trim(),
          referenceUrl: cloneUrl.trim() || undefined,
          referenceImageBase64: cloneImageDataUrl || undefined,
          referenceImageMimeType: cloneImageMime,
          referencePalette: cloneImageAnalysis || undefined,
          cloneFidelity,
          groomName,
          brideName,
          weddingDate,
          venue,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Không thể sao chép mẫu thiết kế từ nguồn tham chiếu.');
      }
      setGeneratedResult(data);
    } catch (err: unknown) {
      setCloneError(err instanceof Error ? err.message : 'Lỗi kết nối khi sao chép mẫu.');
    } finally {
      setIsCloning(false);
    }
  };

  // Admin Save Directly to Warehouse
  const handleSaveToWarehouseDirectly = async () => {
    if (!generatedResult || !generatedResult.elements) return;
    setIsSavingToWarehouse(true);
    setWarehouseSavedMsg(null);

    try {
      const { cleanName: safeTemplateName } = sanitizeTemplateNameForWarehouse(generatedResult.name, {
        groomNames: [groomName],
        brideNames: [brideName],
        background: generatedResult.config?.background,
        fallbackName: 'Mẫu Thiệp Cưới AI Sáng Tạo',
      });
      const slug = `ai-${safeTemplateName
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '')}-${Date.now().toString(36).slice(-4)}`;

      const coverThumbFallback =
        generatedResult.elements?.find(
          (e) => e.type === 'image' && typeof e.src === 'string' && e.src.trim().length > 0
        )?.src || '/assets/wedding/samples/sample_01.jpg';

      const res = await fetch('/api/admin/templates/save-preset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: safeTemplateName,
          slug,
          category: 'wedding',
          tier: 'PREMIUM',
          price: 30000,
          badge: 'AI Pro',
          description: generatedResult.description || 'Mẫu thiệp scrollytelling điện ảnh do AI Studio sáng tạo.',
          thumbnail: coverThumbFallback,
          elements: generatedResult.elements,
          config: generatedResult.config,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Lỗi khi lưu vào kho mẫu');
      }

      if (typeof window !== 'undefined') {
        const savedSlug = data.preset?.slug || slug;
        window.dispatchEvent(
          new CustomEvent('lovestory:templates-updated', {
            detail: {
              action: 'create',
              catalogItem: {
                id: savedSlug,
                slug: savedSlug,
                name: safeTemplateName,
                category: 'wedding',
                tier: 'PREMIUM',
                price: 30000,
                badge: 'AI Pro',
                thumbnail: data.preset?.thumbnail || coverThumbFallback,
                description:
                  generatedResult.description || 'Mẫu thiệp scrollytelling điện ảnh do AI Studio sáng tạo.',
                isCustom: true,
              },
            },
          })
        );
      }

      setWarehouseSavedMsg(`Đã lưu mẫu "${safeTemplateName}" vào Kho Mẫu thành công!`);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Lỗi lưu kho');
    } finally {
      setIsSavingToWarehouse(false);
    }
  };

  // Handle Palette Restyle
  const handleRestylePalette = async (paletteKey: string) => {
    setIsRestyling(true);
    setRestyleSuccess(null);

    try {
      const res = await fetch('/api/ai/studio-design', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'restyle_palette',
          targetPalette: paletteKey,
          currentElements: elements,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Lỗi khi đổi màu');
      }

      if (data.elements && data.config?.background) {
        const updates = data.elements.map((el: any) => ({
          id: el.id,
          updates:
            el.type === 'widget'
              ? { widgetConfig: el.widgetConfig }
              : { color: el.color },
        }));
        updateElementsBatch(updates);
        setCanvasBackground(data.config.background);
        setRestyleSuccess(`Đã chuyển toàn bộ thiệp sang tone "${data.paletteName}"!`);
        setTimeout(() => setRestyleSuccess(null), 3500);
      }
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Lỗi khi đổi bảng màu');
    } finally {
      setIsRestyling(false);
    }
  };

  // Handle Wording Generation
  const handleGenerateWording = async () => {
    setIsGeneratingWording(true);
    setWordingResult(null);

    try {
      const res = await fetch('/api/ai/studio-design', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'rewrite_wording',
          wordingTone,
          groomName,
          brideName,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Lỗi khi tạo lời mời');
      }

      setWordingResult(data.generatedText);
      setWordingModelUsed(data.modelUsed || (data.aiEngineUsed !== 'algorithmic_studio_engine' ? data.aiEngineUsed : 'Studio Engine Pro'));
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Lỗi khi viết lời mời');
    } finally {
      setIsGeneratingWording(false);
    }
  };

  const handleInsertWordingToCanvas = () => {
    if (!wordingResult) return;
    addElementWithPush({
      type: 'text',
      x: 35,
      y: 1200,
      width: 430,
      height: 90,
      rotation: 0,
      opacity: 1,
      text: wordingResult,
      fontSize: 14,
      fontFamily: 'Be Vietnam Pro',
      color: '#4A3E3D',
      textAlign: 'center',
    });
    handleClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl max-h-[92vh] bg-white dark:bg-stone-900 rounded-3xl shadow-2xl border border-stone-200 dark:border-stone-800 flex flex-col overflow-hidden">
        {/* Modal Top Header */}
        <div className="p-5 sm:px-6 sm:py-4 border-b border-stone-100 dark:border-stone-800 flex items-center justify-between bg-rose-50/50 dark:bg-stone-900">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-600 flex items-center justify-center shadow-md shadow-rose-500/20 shrink-0">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base sm:text-lg font-serif font-bold text-stone-900 dark:text-white">
                  LoveStory AI Designer
                </h3>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase shadow-2xs inline-flex items-center gap-1.5 ${
                  isGenerating || isRestyling || isGeneratingWording
                    ? 'bg-sky-600 text-white'
                    : aiStatus === null
                      ? 'bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300'
                      : aiStatus.hasExternalAi
                        ? 'bg-emerald-600 text-white'
                        : 'bg-amber-100 text-amber-900 border border-amber-300 dark:bg-amber-950/60 dark:text-amber-200'
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${
                    isGenerating || isRestyling || isGeneratingWording
                      ? 'bg-white animate-ping'
                      : aiStatus === null
                        ? 'bg-stone-500 animate-pulse'
                        : aiStatus.hasExternalAi
                          ? 'bg-white'
                          : 'bg-amber-600'
                  }`} />
                  {isGenerating || isRestyling || isGeneratingWording
                    ? `Đang kết nối ${aiStatus?.configuredModel || 'AI'}...`
                    : aiStatus === null
                      ? 'Đang kiểm tra kết nối...'
                      : aiStatus.hasExternalAi
                        ? `Đã kết nối: ${aiStatus.configuredModel}`
                        : 'Chưa kết nối Gemini (Nội bộ)'}
                </span>
              </div>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                {aiStatus && !aiStatus.hasExternalAi ? (
                  <>
                    Đang chạy chế độ nội bộ Studio Engine Pro —{' '}
                    {isAdmin ? (
                      <Link
                        href="/admin/ai-settings"
                        className="font-semibold text-rose-700 hover:underline"
                      >
                        gắn Gemini API Key trong Quản trị AI
                      </Link>
                    ) : (
                      'chưa cấu hình Gemini API Key'
                    )}
                  </>
                ) : (
                  'Tự động sáng tạo nội dung, bảng màu và bố cục 6 màn hình chuẩn tiếng Việt'
                )}
              </p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="p-2 rounded-xl text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Tabs Navigation */}
        <div className="px-5 pt-3 border-b border-stone-100 dark:border-stone-800 flex items-center gap-2 bg-stone-50/50 dark:bg-stone-900/50 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('create')}
            className={`pb-2.5 px-3 text-xs font-semibold flex items-center gap-2 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'create'
                ? 'border-rose-600 text-rose-600 dark:text-rose-400'
                : 'border-transparent text-stone-500 hover:text-stone-900 dark:hover:text-stone-300'
            }`}
          >
            <Wand2 className="w-4 h-4" />
            <span>AI Tạo Mẫu Mới</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('clone')}
            className={`pb-2.5 px-3 text-xs font-semibold flex items-center gap-2 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'clone'
                ? 'border-rose-600 text-rose-600 dark:text-rose-400'
                : 'border-transparent text-stone-500 hover:text-stone-900 dark:hover:text-stone-300'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            <span>Sao Chép Từ Ảnh / Link</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('restyle')}
            className={`pb-2.5 px-3 text-xs font-semibold flex items-center gap-2 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'restyle'
                ? 'border-purple-600 text-purple-600 dark:text-purple-400'
                : 'border-transparent text-stone-500 hover:text-stone-900 dark:hover:text-stone-300'
            }`}
          >
            <Palette className="w-4 h-4" />
            <span>AI Phối Bảng Màu</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('wording')}
            className={`pb-2.5 px-3 text-xs font-semibold flex items-center gap-2 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'wording'
                ? 'border-purple-600 text-purple-600 dark:text-purple-400'
                : 'border-transparent text-stone-500 hover:text-stone-900 dark:hover:text-stone-300'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>AI Soạn Lời Mời</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('curated')}
            className={`pb-2.5 px-3 text-xs font-semibold flex items-center gap-2 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'curated'
                ? 'border-purple-600 text-purple-600 dark:text-purple-400'
                : 'border-transparent text-stone-500 hover:text-stone-900 dark:hover:text-stone-300'
            }`}
          >
            <Crown className="w-4 h-4 text-amber-500" />
            <span>👑 Mẫu VIP Tuyển Chọn ({STUDIO_TEMPLATE_PRESETS.length})</span>
          </button>
        </div>

        {/* Modal Body with Custom Scroll */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* ======================================================== */}
          {/* TAB 1: AI GENERATE FULL TEMPLATE */}
          {/* ======================================================== */}
          {activeTab === 'create' && (
            <div className="space-y-5">
              {/* Preset Style Chips (12 Curated Themes) */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-bold text-stone-700 dark:text-stone-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-rose-600" />
                    <span>Chọn phong cách gợi ý nhanh ({QUICK_PROMPT_PRESETS.length} chủ đề):</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowAllPresets((prev) => !prev)}
                    className="text-[11px] font-semibold text-rose-700 dark:text-rose-400 hover:underline cursor-pointer"
                  >
                    {showAllPresets ? 'Thu gọn bớt' : `Xem tất cả (${QUICK_PROMPT_PRESETS.length})`}
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(showAllPresets ? QUICK_PROMPT_PRESETS : QUICK_PROMPT_PRESETS.slice(0, 6)).map((p) => {
                    const isSelected = selectedStyle === p.style;
                    const pal = AI_COLOR_PALETTES[p.style];
                    return (
                      <button
                        key={p.style}
                        type="button"
                        onClick={() => {
                          setSelectedStyle(p.style);
                          setPrompt(p.prompt);
                        }}
                        className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'border-rose-600 bg-rose-50/70 dark:bg-rose-950/40 shadow-xs ring-1 ring-rose-600'
                            : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-800/60 hover:border-stone-300 dark:hover:border-stone-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5 mb-1">
                          <div className="flex items-center gap-1.5 min-w-0">
                            {pal && (
                              <span
                                className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0 flex items-center justify-center"
                                style={{ backgroundColor: pal.bg }}
                              >
                                <span
                                  className="w-1.5 h-1.5 rounded-full"
                                  style={{ backgroundColor: pal.accent }}
                                />
                              </span>
                            )}
                            <span
                              className={`text-xs font-bold truncate ${
                                isSelected ? 'text-rose-700 dark:text-rose-300' : 'text-stone-800 dark:text-stone-200'
                              }`}
                            >
                              {p.title}
                            </span>
                          </div>
                          {isSelected && <Check className="w-3.5 h-3.5 text-rose-600 shrink-0" />}
                        </div>
                        <p className="text-[11px] text-stone-500 dark:text-stone-400 line-clamp-2 leading-snug">
                          {p.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Layout Architecture & Section Ordering Selectors */}
              <div className="p-3.5 rounded-2xl bg-stone-50/80 dark:bg-stone-800/40 border border-stone-200/80 dark:border-stone-800 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-stone-700 dark:text-stone-300 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-rose-600" />
                      <span>Kiến trúc bìa & bố cục ảnh</span>
                    </label>
                    <AiModalSelect
                      ariaLabel="Chọn kiến trúc bìa và bố cục ảnh"
                      value={selectedLayout}
                      onChange={(val) => setSelectedLayout(val as AiLayoutVariant | 'auto')}
                      options={[
                        { value: 'auto', label: 'Tự động (AI đề xuất theo phong cách)' },
                        ...Object.entries(LAYOUT_LABELS).map(([k, label]) => ({
                          value: k,
                          label,
                        })),
                      ]}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-stone-700 dark:text-stone-300 flex items-center gap-1.5">
                      <Wand2 className="w-3.5 h-3.5 text-rose-600" />
                      <span>Thứ tự sắp xếp các màn</span>
                    </label>
                    <AiModalSelect
                      ariaLabel="Chọn thứ tự sắp xếp các màn"
                      value={selectedOrder}
                      onChange={(val) => setSelectedOrder(val as AiSectionOrder | 'auto' | 'custom')}
                      options={[
                        { value: 'auto', label: 'Tự động (AI tự đổi mới thứ tự)' },
                        { value: 'custom', label: 'Tự sắp xếp thứ tự từng màn theo ý muốn...' },
                        ...Object.entries(SECTION_ORDER_LABELS).map(([k, label]) => ({
                          value: k,
                          label,
                        })),
                      ]}
                    />
                  </div>
                </div>

                {selectedOrder === 'custom' && (
                  <div className="p-3 rounded-xl bg-white dark:bg-stone-900 border border-rose-200/80 dark:border-rose-900/50 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-stone-800 dark:text-stone-200">
                        Sắp xếp thứ tự các màn giữa (sau Trang bìa → trước Hộp mừng cưới):
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      {customSectionSequence.map((secKey, idx) => {
                        const secMeta = MIDDLE_SECTION_OPTIONS.find((item) => item.key === secKey);
                        return (
                          <div
                            key={secKey}
                            className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 text-xs"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="w-5 h-5 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                                {idx + 2}
                              </span>
                              <span className="font-medium text-stone-800 dark:text-stone-200 truncate">
                                {secMeta?.label || secKey}
                              </span>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => {
                                  if (idx === 0) return;
                                  const next = [...customSectionSequence];
                                  [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                                  setCustomSectionSequence(next);
                                }}
                                className="p-1 rounded-md border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 hover:bg-stone-100 disabled:opacity-35 cursor-pointer"
                                title="Đưa lên trên"
                              >
                                <ArrowUp className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === customSectionSequence.length - 1}
                                onClick={() => {
                                  if (idx === customSectionSequence.length - 1) return;
                                  const next = [...customSectionSequence];
                                  [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                                  setCustomSectionSequence(next);
                                }}
                                className="p-1 rounded-md border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 hover:bg-stone-100 disabled:opacity-35 cursor-pointer"
                                title="Đưa xuống dưới"
                              >
                                <ArrowDown className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                disabled={customSectionSequence.length <= 1}
                                onClick={() =>
                                  setCustomSectionSequence((prev) => prev.filter((item) => item !== secKey))
                                }
                                className="p-1 rounded-md border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-35 cursor-pointer"
                                title="Bỏ màn này khỏi thiệp"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {MIDDLE_SECTION_OPTIONS.some((opt) => !customSectionSequence.includes(opt.key)) && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="text-[10px] text-stone-500">Thêm lại màn:</span>
                        {MIDDLE_SECTION_OPTIONS.filter((opt) => !customSectionSequence.includes(opt.key)).map((opt) => (
                          <button
                            key={opt.key}
                            type="button"
                            onClick={() => setCustomSectionSequence((prev) => [...prev, opt.key])}
                            className="px-2 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 hover:bg-rose-50 hover:text-rose-700 text-[10px] font-semibold border border-stone-200 dark:border-stone-700 cursor-pointer"
                          >
                            + {opt.shortLabel}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Prompt Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-700 dark:text-stone-300 block">
                  Câu lệnh mô tả chi tiết cho AI (Prompt):
                </label>
                <textarea
                  rows={3}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Nhập mô tả phong cách, màu sắc, cảm xúc thiệp cưới bạn mong muốn..."
                  className="w-full p-3 rounded-2xl bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 text-xs text-stone-900 dark:text-white placeholder:text-stone-400 outline-none focus:bg-white dark:focus:bg-stone-800 focus:border-purple-600 focus:ring-1 focus:ring-purple-600/20 transition-all resize-none"
                />
              </div>

              {/* Metadata Fields (Couple & Date) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/40 border border-stone-200/80 dark:border-stone-800">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-stone-600 dark:text-stone-400">
                    Tên Chú Rể
                  </label>
                  <input
                    type="text"
                    value={groomName}
                    onChange={(e) => setGroomName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs text-stone-900 dark:text-white outline-none focus:border-purple-600"
                    placeholder="Minh Thành"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-stone-600 dark:text-stone-400">
                    Tên Cô Dâu
                  </label>
                  <input
                    type="text"
                    value={brideName}
                    onChange={(e) => setBrideName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs text-stone-900 dark:text-white outline-none focus:border-purple-600"
                    placeholder="Bảo Ngọc"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-stone-600 dark:text-stone-400">
                    Ngày Cưới
                  </label>
                  <input
                    type="date"
                    value={weddingDate}
                    onChange={(e) => setWeddingDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs text-stone-900 dark:text-white outline-none focus:border-purple-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-stone-600 dark:text-stone-400">
                    Địa Điểm Tổ Chức
                  </label>
                  <input
                    type="text"
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs text-stone-900 dark:text-white outline-none focus:border-purple-600"
                    placeholder="Trống Đồng Palace, Hà Nội"
                  />
                </div>
              </div>

              {/* Action Button */}
              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-stone-500">
                  ⚡ Khởi tạo cấu trúc 6 màn hình chuẩn scrollytelling với đầy đủ widget
                </span>

                <button
                  type="button"
                  onClick={() => {
                    const nextSeed = variationSeed + 1;
                    setVariationSeed(nextSeed);
                    handleGenerateTemplate(undefined, nextSeed);
                  }}
                  disabled={isGenerating}
                  className="px-6 py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-lg shadow-rose-600/25 flex items-center gap-2 transition-transform active:scale-95 disabled:opacity-50"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>AI Đang Thiết Kế...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-white" />
                      <span>Bắt Đầu Thiết Kế Mẫu Bằng AI</span>
                    </>
                  )}
                </button>
              </div>

              {/* Errors */}
              {generateError && (
                <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs">
                  {generateError}
                </div>
              )}

              {/* Generated Result Preview Box */}
              {generatedResult && (
                <div className="p-4 rounded-3xl bg-rose-50/50 dark:bg-stone-800/80 border border-rose-200 dark:border-stone-700 space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300">
                          {generatedResult.modelUsed || (generatedResult.aiEngineUsed === 'gemini' ? 'Gemini Studio' : 'Studio Engine Pro')}
                        </span>
                        <span className="text-xs font-bold text-stone-900 dark:text-white">
                          {generatedResult.name}
                        </span>
                      </div>
                      <p className="text-xs text-stone-600 dark:text-stone-300">
                        {generatedResult.description}
                      </p>
                    </div>
                  </div>

                  {/* Template Highlights */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-center">
                    <div className="p-2.5 rounded-2xl bg-white/90 dark:bg-stone-900/80 border border-stone-200 dark:border-stone-700">
                      <span className="text-[10px] text-stone-500 block">Số khối phần tử</span>
                      <span className="text-xs font-bold text-stone-900 dark:text-stone-100">
                        {generatedResult.elements?.length || 25} khối
                      </span>
                    </div>
                    <div className="p-2.5 rounded-2xl bg-white/90 dark:bg-stone-900/80 border border-stone-200 dark:border-stone-700">
                      <span className="text-[10px] text-stone-500 block">Chiều cao Canvas</span>
                      <span className="text-xs font-bold text-stone-900 dark:text-stone-100">
                        {generatedResult.config?.height || 5200}px
                      </span>
                    </div>
                    <div className="p-2.5 rounded-2xl bg-white/90 dark:bg-stone-900/80 border border-stone-200 dark:border-stone-700">
                      <span className="text-[10px] text-stone-500 block">Kiến trúc &amp; Thứ tự</span>
                      <span
                        className="text-[11px] font-bold text-rose-700 dark:text-rose-300 line-clamp-2 leading-snug block"
                        title={generatedResult.paletteName || 'Editorial'}
                      >
                        {generatedResult.paletteName || 'Editorial'}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-2xl bg-white/90 dark:bg-stone-900/80 border border-stone-200 dark:border-stone-700">
                      <span className="text-[10px] text-stone-500 block">Hiệu ứng rơi</span>
                      <span className="text-xs font-bold text-stone-900 dark:text-stone-100">
                        {generatedResult.config?.fallingEffect?.type || 'petals'}
                      </span>
                    </div>
                  </div>

                  {/* Interactive Redesign / Switch Architecture Box */}
                  <div className="p-3 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 space-y-2">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-[11px] font-bold text-stone-800 dark:text-stone-200 flex items-center gap-1.5">
                        <RefreshCw className="w-3.5 h-3.5 text-rose-600" />
                        <span>Chưa ưng kiểu này? Đổi kiến trúc hoặc yêu cầu AI thiết kế kiểu khác:</span>
                      </span>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={tweakNote}
                        onChange={(e) => setTweakNote(e.target.value)}
                        placeholder="Ghi chú sửa lại (vd: đổi sang ảnh tròn chữ cong, ít chữ hơn, phong cách báo retro...)"
                        className="flex-1 px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs text-stone-900 dark:text-white outline-none focus:border-rose-600"
                      />
                      <button
                        type="button"
                        disabled={isGenerating}
                        onClick={() => {
                          const nextSeed = variationSeed + 1;
                          setVariationSeed(nextSeed);
                          handleGenerateTemplate(undefined, nextSeed);
                        }}
                        className="px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 dark:bg-white dark:text-stone-900 text-white font-bold text-xs flex items-center justify-center gap-1.5 shrink-0 cursor-pointer active:scale-95 disabled:opacity-50"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Thiết kế lại kiểu khác</span>
                      </button>
                    </div>
                  </div>

                  {warehouseSavedMsg && (
                    <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 text-emerald-800 dark:text-emerald-300 text-xs font-medium flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{warehouseSavedMsg}</span>
                    </div>
                  )}

                  {/* Actions to apply or save */}
                  <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-stone-200 dark:border-stone-700">
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={handleSaveToWarehouseDirectly}
                        disabled={isSavingToWarehouse}
                        className="px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-600 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 font-semibold text-xs transition-colors disabled:opacity-50"
                      >
                        {isSavingToWarehouse ? 'Đang lưu vào kho...' : 'Lưu Vào Kho Mẫu'}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleApplyToCanvas}
                      className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md shadow-rose-600/20 flex items-center gap-2 transition-transform active:scale-95"
                    >
                      <Check className="w-4 h-4" />
                      <span>Áp Dụng Lên Canvas Ngay</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 1B: CLONE DESIGN FROM IMAGE OR URL */}
          {/* ======================================================== */}
          {activeTab === 'clone' && (
            <div
              className="space-y-4"
              onPaste={(e) => {
                const items = Array.from(e.clipboardData?.items || []);
                const imgItem = items.find((it) => it.type.startsWith('image/'));
                if (imgItem) {
                  const file = imgItem.getAsFile();
                  if (file) processReferenceImageFile(file);
                }
              }}
            >
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-stone-900 dark:text-white flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-rose-600" />
                  <span>Sao chép bố cục &amp; màu sắc từ Ảnh hoặc Đường dẫn</span>
                </h4>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  Tải ảnh mẫu / dán ảnh chụp màn hình (<kbd className="px-1.5 py-0.5 rounded bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-mono text-[10px]">Ctrl+V</kbd>) hoặc dán link mẫu thiệp — AI sẽ tự phân tích kiến trúc, bảng màu, font chữ để dựng lại thành thiệp Studio chỉnh sửa được.
                </p>
              </div>

              {/* Reference Image Upload / Paste Zone */}
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-stone-700 dark:text-stone-300 block">
                  1. Ảnh mẫu thiết kế (Upload hoặc nhấn Ctrl+V dán ảnh trực tiếp)
                </label>
                {cloneImageDataUrl ? (
                  <div className="relative rounded-2xl border border-rose-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800/60 p-3 flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={cloneImageDataUrl}
                      alt="Ảnh mẫu tham chiếu"
                      className="w-20 h-28 object-cover rounded-xl border border-stone-200 dark:border-stone-700 shrink-0"
                    />
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <span className="text-xs font-bold text-stone-900 dark:text-white block">
                        Đã nạp ảnh mẫu tham chiếu
                      </span>
                      <p className="text-[11px] text-stone-500 dark:text-stone-400">
                        Studio Engine Pro sẽ đọc bảng màu, tông ảnh và chất liệu để tái tạo thiết kế từ bức ảnh này.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setCloneImageDataUrl(null);
                          setCloneImageAnalysis(null);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-[11px] font-semibold text-rose-600 hover:bg-rose-50"
                      >
                        Xoá ảnh này
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => cloneFileInputRef.current?.click()}
                    className="rounded-2xl border-2 border-dashed border-stone-300 dark:border-stone-700 hover:border-rose-500 bg-stone-50/70 dark:bg-stone-800/40 p-5 text-center cursor-pointer transition-colors space-y-1.5"
                  >
                    <Upload className="w-6 h-6 text-rose-600 mx-auto" />
                    <div className="text-xs font-semibold text-stone-800 dark:text-stone-200">
                      Bấm chọn ảnh mẫu hoặc nhấn Ctrl + V để dán ảnh chụp màn hình
                    </div>
                    <div className="text-[11px] text-stone-400">
                      Hỗ trợ PNG, JPG, WEBP — ảnh thiệp cưới, Pinterest, Canva hoặc ảnh web khác
                    </div>
                    <input
                      ref={cloneFileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) processReferenceImageFile(f);
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Reference URL Input */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-stone-700 dark:text-stone-300 flex items-center gap-1.5">
                  <Link2 className="w-3.5 h-3.5 text-rose-600" />
                  <span>2. Hoặc dán đường dẫn thiệp / mẫu thiết kế (URL)</span>
                </label>
                <input
                  type="text"
                  value={cloneUrl}
                  onChange={(e) => setCloneUrl(e.target.value)}
                  placeholder="vd: https://... hoặc /thiep/ten-tai-khoan/le-thanh-hon"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs text-stone-900 dark:text-white font-mono outline-none focus:border-rose-600"
                />
                <span className="text-[10.5px] text-stone-400 block">
                  • Nếu dán link thiệp nội bộ LoveStory (`/thiep/...` hoặc link mẫu): sao chép giữ nguyên 100% các khối. Nếu dán link web ngoài: AI phân tích màu sắc, chữ &amp; bố cục để dựng lại.
                </span>
              </div>

              {/* Fidelity & Optional Note */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-800/40 border border-stone-200/80 dark:border-stone-800">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-stone-700 dark:text-stone-300 block">
                    Mức độ mô phỏng
                  </label>
                  <select
                    value={cloneFidelity}
                    onChange={(e) => setCloneFidelity(e.target.value as 'exact' | 'inspired')}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs text-stone-900 dark:text-white outline-none focus:border-rose-600"
                  >
                    <option value="exact">Bám sát bố cục &amp; bảng màu gốc</option>
                    <option value="inspired">Biến tấu sáng tạo dựa trên mẫu</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-stone-700 dark:text-stone-300 block">
                    Ghi chú chỉnh thêm (tuỳ chọn)
                  </label>
                  <input
                    type="text"
                    value={cloneNote}
                    onChange={(e) => setCloneNote(e.target.value)}
                    placeholder="vd: giữ màu nhưng đổi sang khung vòm"
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs text-stone-900 dark:text-white outline-none focus:border-rose-600"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleCloneFromReference}
                  disabled={isCloning || (!cloneUrl.trim() && !cloneImageDataUrl)}
                  className="px-6 py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-lg shadow-rose-600/20 flex items-center gap-2 transition-transform active:scale-95 disabled:opacity-50"
                >
                  {isCloning ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>Đang Phân Tích &amp; Sao Chép Mẫu...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-white" />
                      <span>Phân Tích &amp; Sao Chép Mẫu Ngay</span>
                    </>
                  )}
                </button>
              </div>

              {cloneError && (
                <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs">
                  {cloneError}
                </div>
              )}

              {generatedResult && (
                <div className="p-4 rounded-3xl bg-rose-50/50 dark:bg-stone-800/80 border border-rose-200 dark:border-stone-700 space-y-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800 border border-emerald-300">
                        {generatedResult.modelUsed || 'Studio Clone'}
                      </span>
                      <span className="text-xs font-bold text-stone-900 dark:text-white">
                        {generatedResult.name}
                      </span>
                    </div>
                    <p className="text-xs text-stone-600 dark:text-stone-300">
                      {generatedResult.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-stone-200 dark:border-stone-700">
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={handleSaveToWarehouseDirectly}
                        disabled={isSavingToWarehouse}
                        className="px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-600 text-stone-800 dark:text-stone-200 hover:bg-stone-100 text-xs font-semibold disabled:opacity-50"
                      >
                        {isSavingToWarehouse ? 'Đang lưu...' : 'Lưu Vào Kho Mẫu'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleApplyToCanvas}
                      className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center gap-2 shadow-md shadow-rose-600/20"
                    >
                      <Check className="w-4 h-4" />
                      <span>Áp Dụng Lên Canvas Ngay</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 2: AI RESTYLE CANVAS PALETTE */}
          {/* ======================================================== */}
          {activeTab === 'restyle' && (
            <div className="space-y-4">
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-stone-800 dark:text-stone-200">
                  Đổi tông màu toàn bộ thiệp cưới chỉ với 1 click
                </h4>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  AI tự động phân tích và thay đổi toàn bộ mã màu văn bản, màu nhấn, màu nền Canvas theo chuẩn phối màu thiết kế cao cấp.
                </p>
              </div>

              {restyleSuccess && (
                <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2 animate-in fade-in duration-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{restyleSuccess}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {Object.entries(AI_COLOR_PALETTES).map(([key, pal]) => {
                  return (
                    <div
                      key={key}
                      className="p-4 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-800/60 hover:shadow-md transition-all flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-stone-900 dark:text-white">
                            {pal.name}
                          </span>
                          <span className="text-[10px] text-stone-400 uppercase font-mono">
                            {pal.fallingType}
                          </span>
                        </div>

                        {/* Swatches preview */}
                        <div className="flex items-center gap-1.5">
                          <div
                            className="w-8 h-8 rounded-xl border border-stone-300 dark:border-stone-700 flex items-center justify-center text-[9px] font-bold shadow-2xs"
                            style={{ backgroundColor: pal.bg, color: pal.primaryText }}
                            title="Màu nền Canvas"
                          >
                            Nền
                          </div>
                          <div
                            className="w-8 h-8 rounded-xl border border-stone-300 dark:border-stone-700 flex items-center justify-center text-[9px] font-bold shadow-2xs"
                            style={{ backgroundColor: pal.cardBg, color: pal.primaryText }}
                            title="Màu thẻ card"
                          >
                            Thẻ
                          </div>
                          <div
                            className="w-8 h-8 rounded-xl flex items-center justify-center text-[9px] font-bold text-white shadow-2xs"
                            style={{ backgroundColor: pal.primaryText }}
                            title="Màu chữ chính"
                          >
                            Chữ
                          </div>
                          <div
                            className="w-8 h-8 rounded-xl flex items-center justify-center text-[9px] font-bold text-white shadow-2xs"
                            style={{ backgroundColor: pal.accent }}
                            title="Màu điểm nhấn"
                          >
                            Nhấn
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRestylePalette(key)}
                        disabled={isRestyling}
                        className="w-full py-2 px-3 rounded-xl bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-800 dark:bg-rose-950/50 dark:text-rose-200 dark:hover:bg-rose-600 font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 active:scale-95"
                      >
                        <Palette className="w-3.5 h-3.5" />
                        <span>Áp dụng tone này</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 3: AI WORDING WRITER */}
          {/* ======================================================== */}
          {activeTab === 'wording' && (
            <div className="space-y-4">
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-stone-800 dark:text-stone-200">
                  Soạn thảo lời mời cưới tinh tế theo 4 tông giọng
                </h4>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  AI Gemini và Studio Engine gợi ý lời ngỏ, lời cảm ơn sâu lắng và chuẩn văn hóa cưới hỏi Việt Nam.
                </p>
              </div>

              {/* Tone selector */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'romantic', label: 'Lãng Mạn & Ngọt Ngào' },
                  { id: 'formal', label: 'Trang Trọng & Tôn Nghiêm' },
                  { id: 'modern', label: 'Hiện Đại & Gần Gũi' },
                  { id: 'minimal', label: 'Tối Giản & Tinh Tế' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setWordingTone(t.id as any)}
                    className={`p-3 rounded-2xl border text-xs font-semibold transition-all ${
                      wordingTone === t.id
                        ? 'border-purple-600 bg-purple-50/60 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 ring-1 ring-purple-600'
                        : 'border-stone-200 dark:border-stone-800 hover:border-stone-300 text-stone-700 dark:text-stone-300'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Generate wording button */}
              <button
                type="button"
                onClick={handleGenerateWording}
                disabled={isGeneratingWording}
                className="w-full py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md shadow-rose-600/20 flex items-center justify-center gap-2 transition-transform active:scale-95 disabled:opacity-50"
              >
                {isGeneratingWording ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>AI Đang Viết Lời Mời...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-white" />
                    <span>Soạn Lời Mời Cưới Bằng AI</span>
                  </>
                )}
              </button>

              {/* Wording Result Box */}
              {wordingResult && (
                <div className="p-4 rounded-2xl bg-rose-50/60 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 space-y-3 animate-in fade-in duration-200">
                  {wordingModelUsed && (
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-white dark:bg-stone-900 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                        {wordingModelUsed}
                      </span>
                    </div>
                  )}
                  <div className="text-xs italic text-stone-800 dark:text-stone-200 leading-relaxed font-serif">
                    “{wordingResult}”
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-purple-200/60 dark:border-purple-800">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(wordingResult);
                        setCopiedWording(true);
                        setTimeout(() => setCopiedWording(false), 2000);
                      }}
                      className="px-3 py-1.5 rounded-xl border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-white dark:hover:bg-stone-800 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      {copiedWording ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedWording ? 'Đã sao chép!' : 'Sao chép'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleInsertWordingToCanvas}
                      className="px-4 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-transform active:scale-95"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Chèn Ngay Vào Canvas</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 4: CURATED VIP MASTER PRESETS (DESIGNER CRAFTED) */}
          {/* ======================================================== */}
          {activeTab === 'curated' && (
            <div className="space-y-4">
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-stone-800 dark:text-stone-200 flex items-center gap-2">
                  <Crown className="w-4 h-4 text-amber-500" />
                  <span>Kho Mẫu Tuyển Chọn Nghệ Thuật (Khung Vàng Hoàn Hảo)</span>
                </h4>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  Từng mẫu thiệp dưới đây đều được Designer căn chỉnh thủ công chuẩn từng pixel theo tỷ lệ vàng. Bạn có thể nạp mẫu lên Canvas, sau đó dùng Tab &quot;AI Phối Bảng Màu&quot; để đổi tone màu theo sở thích!
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                {STUDIO_TEMPLATE_PRESETS.map((preset, idx) => (
                  <div
                    key={preset.id}
                    className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-800/80 overflow-hidden shadow-xs hover:shadow-md hover:border-purple-500 transition-all flex flex-col justify-between group"
                  >
                    <div className="relative aspect-[16/10] bg-stone-100 dark:bg-stone-900 overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={preset.thumbnail || '/assets/wedding/samples/sample_01.jpg'}
                        alt={preset.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                        <span className="text-[10px] font-serif font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-stone-900/90 text-white shadow-xs">
                          Mẫu 0{idx + 1}
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500 text-amber-950 shadow-xs">
                          {preset.tier}
                        </span>
                      </div>
                      <span className="absolute bottom-2.5 right-2.5 text-[10px] font-mono px-2 py-0.5 rounded-full bg-black/60 text-white backdrop-blur-xs font-semibold">
                        {preset.imagesCount} ảnh cưới
                      </span>
                    </div>

                    <div className="p-3.5 space-y-3 flex-1 flex flex-col justify-between">
                      <div>
                        <h4 className="font-bold text-xs text-stone-900 dark:text-white line-clamp-1">
                          {preset.name}
                        </h4>
                        <p className="text-[11px] text-stone-500 dark:text-stone-400 line-clamp-2 mt-1">
                          {preset.description}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          loadTemplateData(preset.elements, preset.config, preset.name, preset.slug);
                          handleClose();
                        }}
                        className="w-full py-2 px-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-purple-600/20 transition-transform active:scale-95 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Nạp Mẫu Lên Canvas Ngay</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
