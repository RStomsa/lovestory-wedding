'use client';

import React, { useState, useRef, useEffect } from 'react';

function makeInspectorBlockSyncMeta() {
  return {
    blockId: `block-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    clientId: `client_${Math.random().toString(36).slice(2, 8)}`,
    timestamp: Date.now(),
  };
}
import Image from 'next/image';
import {
  Trash2,
  Copy,
  ChevronDown,
  ChevronRight,
  RefreshCw,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Bold,
  Italic,
  Play,
  Sparkles,
  ArrowDownToLine,
  ArrowUpToLine,
  MoveVertical,
  Maximize2,
  Lock,
  Unlock,
  Group,
  Ungroup,
  FolderPlus,
  Wand2,
  X,
  Check,
  UploadCloud,
  Image as ImageIcon,
  Link as LinkIcon,
  Layers,
  CheckCircle2,
  Plus,
  Grid,
  Sliders,
  SlidersHorizontal,
  Eye,
  EyeOff,
  Type,
  Palette,
  Film,
  ArrowUp,
  ArrowDown,
  Crop,
  MousePointerClick,
  Code2,
  RotateCcw,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useStudioStore } from './studioStore';
import type { CanvasElement } from './studioTypes';
import { resolveCoupleNames } from '@/lib/weddingProfileHelpers';
import { evaluateStudioCardChecklist } from '@/lib/studioChecklist';
import { resolveFontFamily } from '@/lib/studioFonts';
import { resolveStudioAssetUrl } from '@/lib/studioUtils';
import { ENTRANCE_ANIMATION_OPTIONS, CONTINUOUS_ANIMATION_OPTIONS } from '@/lib/studioElementRenderHelpers';
import { computeBackgroundHarmonySuggestions } from '@/lib/studioColorHarmony';
import { removeImageBackgroundClient, type BgRemovalProgress } from '@/lib/clientAiBackgroundRemoval';
import CanvasBackgroundImageControls from './CanvasBackgroundImageControls';
import StudioFontPicker from './StudioFontPicker';
import StudioColorPalette from './StudioColorPalette';
import {
  ALBUM_LAYOUT_OPTIONS,
  ALBUM_PHOTO_EFFECT_OPTIONS,
  ALBUM_PHOTO_FILTER_OPTIONS,
} from './StudioAlbumGallery';
import { VIDEO_STYLE_OPTIONS, parseVideoSource } from './StudioVideoPlayer';

function formatElementShortLabel(el: CanvasElement): string {
  if (el.type === 'text') return `"${el.text?.slice(0, 22) || 'Văn bản'}"`;
  if (el.type === 'image') return 'Ảnh cưới';
  if (el.type === 'graphic') return 'Đồ họa trang trí';
  if (el.type === 'shape') return 'Hình khối';
  return `Tiện ích (${el.widgetType || 'widget'})`;
}

const WIDGET_STYLES_MAP: Record<string, { id: string; name: string; desc: string }[]> = {
  wishes: [
    { id: 'bubble-wall', name: 'Tường Bong Bóng', desc: 'Bong bóng tin nhắn mềm mại' },
    { id: 'glass-card', name: 'Pha Lê Kính Mờ', desc: 'Kính mờ ánh kim sang trọng' },
    { id: 'vintage-scroll', name: 'Thiệp Giấy Thư Tay', desc: 'Giấy Kraft hoài niệm' },
    { id: 'minimal-list', name: 'Danh Sách Tinh Gọn', desc: 'Giao diện phẳng tối giản' },
  ],
  rsvp: [
    { id: 'elegant-form', name: 'Form Sang Trọng', desc: 'Form bo góc cao cấp' },
    { id: 'compact-modal', name: 'Thanh Nút Bật Nhanh', desc: 'Thanh nút xác nhận mini' },
    { id: 'classic-card', name: 'Thẻ Cổ Điển', desc: 'Hoàng gia viền vàng' },
    { id: 'glass-morphism', name: 'Kính Mờ Hiện Đại', desc: 'Kính mờ xuyên thấu' },
  ],
  giftbox: [
    { id: 'qr-card', name: 'Thẻ Mã QR VietQR', desc: 'Mã QR ngân hàng 1-chạm' },
    { id: 'dual-qr', name: '2 Mã QR Nhà Trai & Gái', desc: 'Tách biệt tài khoản 2 họ' },
    { id: 'red-envelope', name: 'Bao Lì Xì May Mắn', desc: 'Phong bao đỏ chữ Hỷ' },
    { id: 'bank-card', name: 'Thẻ Ngân Hàng VIP', desc: 'Thẻ kim loại sang trọng' },
  ],
  calendar: [
    { id: 'heart-handdrawn', name: 'Khoanh Trái Tim Viết Tay', desc: 'Hot trend Pinterest: tim vẽ tay khoanh ngày cưới' },
    { id: 'swiss-minimal', name: 'Tối Giản Thụy Sĩ', desc: 'Số ngày cỡ đại bất đối xứng chuẩn Bliss & Bone' },
    { id: 'ticket-pass', name: 'Vé Cưới Boarding Pass', desc: 'Thiết kế vé mời VIP xé góc cá tính' },
    { id: 'polaroid-torn', name: 'Bưu Ảnh Washi Tape', desc: 'Dán băng washi & khoanh bút mực tự nhiên' },
    { id: 'arch-mirror', name: 'Gương Vòm Hoàng Gia', desc: 'Khung vòm gương Old Money thanh lịch' },
    { id: 'floating-pill', name: 'Kính Lỏng Digital UI', desc: 'Kèm nút Lưu Lịch Google/iOS 2026' },
    { id: 'editorial-poster', name: 'Tạp Chí Vogue Poster', desc: 'Số ngày khổng lồ + thư pháp Save the Date' },
    { id: 'botanical-arch', name: 'Vòm Hoa Lá Botanical', desc: 'Cành hoa góc thiệp & khung vòm tinh tế' },
    { id: 'classic-grid', name: 'Lưới Tháng Cổ Điển', desc: 'Lưới 31 ngày truyền thống' },
    { id: 'mini-strip', name: 'Thanh Ngang Tối Giản', desc: 'Tuần lễ đám cưới mini' },
    { id: 'card-pin', name: 'Bưu Thiếp Vintage', desc: 'Bưu thiếp cổ điển đóng dấu' },
    { id: 'frosted-glass', name: 'Pha Lê Kính Mờ', desc: 'Kính mờ Glassmorphism 2026' },
  ],
  countdown: [
    { id: 'boxes', name: 'Hộp Số Hiện Đại', desc: 'Khối hộp số bo góc nổi bật' },
    { id: 'editorial-split', name: 'Tạp Chí Chia Cột Vogue', desc: 'Số lớn sắc nét phân tách đường kẻ mảnh' },
    { id: 'minimal', name: 'Tối Giản Tinh Tế', desc: 'Dãy số thanh mảnh không viền hộp' },
    { id: 'circles', name: 'Vòng Tròn Đồng Hồ', desc: 'Hình tròn hiển thị thời gian' },
    { id: 'flip-card', name: 'Thẻ Lật Cổ Điển', desc: 'Hiệu ứng đồng hồ lật vintage' },
    { id: 'glass', name: 'Pha Lê Kính Mờ', desc: 'Khối kính mờ bóng bẩy' },
    { id: 'romantic', name: 'Trái Tim Lãng Mạn', desc: 'Hộp số nhịp đập trái tim tình yêu' },
  ],
  family_info: [
    { id: 'editorial-vogue', name: 'Tạp Chí Vogue & Dấu Nối', desc: 'Đối xứng không khung hộp với dấu & cỡ đại' },
    { id: 'quiet-luxury', name: 'Quiet Luxury Song Ngữ', desc: 'Đường viền mảnh thanh lịch cùng nhãn song ngữ' },
    { id: 'royal-arch', name: 'Khung Vòm Song Hỷ', desc: 'Hai vòm cong mềm đồng bộ màu nhấn chủ đạo' },
    { id: 'envelope-seal', name: 'Thư Mời Dấu Sáp Hỷ', desc: 'Dấu sáp Song Hỷ ở đỉnh & đường kẻ ngang' },
    { id: 'two-column-card', name: 'Hai Cột Trang Trọng', desc: 'Nhà trai & gái cân xứng' },
    { id: 'minimal-divider', name: 'Đường Kẻ Tối Giản', desc: 'Không đóng khung, chỉ đường hairline chia đôi' },
    { id: 'stacked-flow', name: 'Xếp Tầng Đứng Hiện Đại', desc: 'Nhà Trai trên - Nhà Gái dưới nối tim' },
  ],
  map: [
    { id: 'interactive-card', name: 'Thẻ Tương Tác Kèm Nút', desc: 'Bản đồ kèm Google Maps & Hotline' },
    { id: 'editorial-concierge', name: 'Thẻ Concierge Tạp Chí', desc: 'Bố cục tối giản chuẩn Paperless Post' },
    { id: 'dark-luxury-map', name: 'Thẻ Sảnh Tiệc Sang Trọng', desc: 'Huy hiệu sảnh tiệc kèm nút GPS' },
    { id: 'split-venue', name: 'Chia Đôi Giờ & Địa Điểm', desc: 'Cột trái giờ đón khách, cột phải địa chỉ' },
    { id: 'minimal-pin', name: 'Ghim Vị Trí Tối Giản', desc: 'Tên địa điểm và nút mở bản đồ' },
    { id: 'directions-card', name: 'Chỉ Đường Chi Tiết', desc: 'Thẻ thông tin lộ trình GPS' },
  ],
  music_player: [
    { id: 'vinyl-retro', name: 'Đĩa Than Retro Xoay 360', desc: 'Đĩa than vinyl có cần gạt' },
    { id: 'cassette', name: 'Băng Cassette Vintage', desc: 'Băng từ cổ điển cuộn băng quay' },
    { id: 'compact-bar', name: 'Thanh Mini Nổi Tối Giản', desc: 'Thanh sóng âm waveform' },
    { id: 'glass-pill-player', name: 'Thanh Kính Mờ Playing', desc: 'Thanh pill kính mờ hiện đại' },
    { id: 'editorial-track', name: 'Thẻ Tạp Chí Minimalist', desc: 'Thẻ nhạc tối giản Apple Music' },
  ],
  guest_name: [
    { id: 'gold-badge', name: 'Huy Hiệu Mạ Vàng', desc: 'Khung mạ vàng trang trọng' },
    { id: 'calligraphy', name: 'Thư Pháp Bay Bổng', desc: 'Chữ viết tay nghệ thuật' },
    { id: 'ticket-seal', name: 'Vé Mời Vintage Đóng Dấu', desc: 'Vé mời có tem niêm phong' },
    { id: 'editorial-name', name: 'Nhãn Tên Tạp Chí', desc: 'Đường kẻ ngang Vogue trang trọng' },
    { id: 'ribbon-banner', name: 'Dải Ruy Băng Danh Thiếp', desc: 'Nhãn nổi bật phía trên tên khách' },
    { id: 'glass-name', name: 'Thẻ Kính Mờ VIP', desc: 'Khung kính mờ bo góc hiện đại' },
  ],
  reminder: [
    { id: 'pill-button', name: 'Nút Bo Tròn Nổi Bật', desc: 'Nút icon chuông kèm Thêm vào lịch' },
    { id: 'editorial-date-bar', name: 'Thanh Tạp Chí Vogue', desc: 'Đường kẻ mảnh kèm nhãn + LƯU LỊCH' },
    { id: 'floating-glass', name: 'Nút Nổi Đậm Sắc Màu', desc: 'Nút nổi đồng bộ màu nhấn chủ đạo' },
    { id: 'minimal-outline', name: 'Viền Mảnh Tối Giản', desc: 'Nút trong suốt viền mảnh' },
  ],
  call: [
    { id: 'hotline-bar', name: 'Thanh Pill Đôi', desc: 'Hai nút tròn đồng bộ màu nhấn' },
    { id: 'editorial-concierge', name: 'Thẻ Concierge Tạp Chí', desc: 'Nhãn HOTLINE kèm nút Nhà Trai / Gái' },
    { id: 'glass-buttons', name: 'Nút Kính Mờ Hiện Đại', desc: 'Hai nút kính mờ bo góc' },
    { id: 'minimal-line', name: 'Gạch Chân Tối Giản', desc: 'Đường gạch dưới thanh mảnh' },
  ],
  story_timeline: [
    { id: 'vertical-dots', name: 'Trục Dọc Điểm Chấm', desc: 'Đường line dọc thanh thoát' },
    { id: 'milestone-cards', name: 'Thẻ Cột Mốc Xen Kẽ', desc: 'Thẻ zigzag trái phải quanh tim' },
    { id: 'editorial-chronicle', name: 'Biên Niên Sử Tạp Chí', desc: 'Bố cục tạp chí Vogue năm lớn' },
    { id: 'floral-ribbon', name: 'Nhánh Hoa Kỷ Niệm', desc: 'Thẻ bo tròn hiện đại kèm badge' },
    { id: 'polaroid-story', name: 'Thẻ Cột Mốc 3 Cột', desc: 'Chia 3 thẻ kỷ niệm nằm ngang' },
    { id: 'minimal-chapters', name: 'Chương Tình Yêu (01.02.03)', desc: 'Đánh số chương tối giản nghệ thuật' },
  ],
  dresscode: [
    { id: 'color-swatches', name: 'Bảng Mẫu Tròn Màu', desc: 'Chấm tròn màu gợi ý' },
    { id: 'palette-cards', name: 'Thẻ Pantone Thời Trang', desc: 'Thẻ bảng màu kèm tên' },
    { id: 'editorial-strip', name: 'Dải Màu Tạp Chí', desc: 'Dải thanh màu Lookbook 2026' },
    { id: 'lookbook-arch', name: 'Vòm Lookbook Thời Trang', desc: '4 khung vòm màu sắc tinh tế' },
    { id: 'fabric-tags', name: 'Thẻ Nhãn Vải (Color Tags)', desc: 'Nhãn màu bo tròn kèm tên' },
    { id: 'minimal-dots', name: 'Chấm Màu Tối Giản', desc: 'Chấm màu trang phục siêu gọn' },
  ],
  album: ALBUM_LAYOUT_OPTIONS.map((o) => ({ id: o.id, name: o.label, desc: o.desc })),
  slideshow: ALBUM_LAYOUT_OPTIONS.map((o) => ({ id: o.id, name: o.label, desc: o.desc })),
  video: VIDEO_STYLE_OPTIONS.map((o) => ({ id: o.id, name: o.label, desc: o.desc })),
};

interface StudioSelectOption {
  value: string;
  label: string;
}

function StudioSelect({
  value,
  options,
  onChange,
  ariaLabel,
}: {
  value: string;
  options: StudioSelectOption[];
  onChange: (val: string) => void;
  ariaLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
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
        className="w-full flex items-center justify-between gap-2 bg-stone-50 dark:bg-stone-800 hover:bg-stone-100 dark:hover:bg-stone-700/70 border border-stone-200 dark:border-stone-700 rounded-lg px-2.5 py-2 text-xs text-stone-800 dark:text-stone-200 font-semibold transition-colors cursor-pointer text-left"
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
          className="absolute z-50 left-0 right-0 mt-1 max-h-56 overflow-y-auto rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 shadow-xl py-1"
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
                className={`w-full px-3 py-1.5 text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 font-bold'
                    : 'text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && <Check className="w-3.5 h-3.5 text-rose-600 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function StudioRightInspector() {
  const {
    canvas,
    elements,
    selectedId,
    selectedIds,
    selectElement,
    removeSelectedElements,
    duplicateSelectedElements,
    alignSelectedElements,
    groupSelectedElements,
    ungroupSelectedElements,
    setElementsLocked,
    updateElementsBatch,
    hiddenElementIds,
    updateElement,
    removeElement,
    duplicateElement,
    setCanvasTitle,
    setCanvasDescription,
    setCanvasBackground,
    promoteImageToCardBackground,
    templateBaselineTexts,
    triggerPreviewAnim,
    toggleInspector,
    weddingProfile,
    applyWeddingProfileToCanvas,
    setProfileModalOpen,
    setEnvelopeCover,
    setFallingEffect,
    setActiveTab,
    pushElementsBelow,
    autoPushDown,
    setAutoPushDown,
    currentTemplateSlug,
    croppingElementId,
    setCroppingElementId,
  } = useStudioStore();

  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  // Save graphic to warehouse modal
  const [showSaveGfxModal, setShowSaveGfxModal] = useState(false);
  const [gfxName, setGfxName] = useState('');
  const [gfxCategory, setGfxCategory] = useState('Yếu tố đám cưới');
  const [gfxSubCategory, setGfxSubCategory] = useState('');
  const [isSavingGfx, setIsSavingGfx] = useState(false);
  const [gfxToast, setGfxToast] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Save element as component block modal
  const [showSaveBlockModal, setShowSaveBlockModal] = useState(false);
  const [blockName, setBlockName] = useState('');
  const [blockCategory, setBlockCategory] = useState<'header' | 'invitation' | 'schedule' | 'giftbox' | 'custom'>('custom');
  const [isSavingBlock, setIsSavingBlock] = useState(false);
  const [widgetInspectorTab, setWidgetInspectorTab] = useState<'content' | 'style' | 'motion'>('content');
  const [aiWidgetPrompt, setAiWidgetPrompt] = useState('');
  const [isGeneratingWidgetAi, setIsGeneratingWidgetAi] = useState(false);
  const [aiWidgetVariants, setAiWidgetVariants] = useState<Array<{
    id: string;
    name: string;
    desc: string;
    style?: string;
    backgroundColor: string;
    accentColor: string;
    markerColor?: string;
    textColor?: string;
    borderColor?: string;
    borderWidth: number;
    borderStyle?: 'solid' | 'dashed' | 'double';
    borderRadius: number;
    fontFamily?: string;
    backdropBlur?: boolean;
    shadowStyle?: 'none' | 'soft' | 'elevated' | 'glow';
    ornament?: string;
    scriptHeader?: string;
  }>>([]);
  const [activeAiVariantId, setActiveAiVariantId] = useState<string | null>(null);
  const [aiWidgetModelUsed, setAiWidgetModelUsed] = useState<string | null>(null);
  const [aiWidgetError, setAiWidgetError] = useState<string | null>(null);

  // Comprehensive AI Co-Pilot state (edits selected element: text, image, widget, shape, motion, layout)
  const [aiEditExpanded, setAiEditExpanded] = useState(true);
  const [aiEditPrompt, setAiEditPrompt] = useState('');
  const [isRunningAiEdit, setIsRunningAiEdit] = useState(false);
  const [aiEditChanges, setAiEditChanges] = useState<string[]>([]);
  const [aiEditModelUsed, setAiEditModelUsed] = useState<string | null>(null);
  const [aiEditError, setAiEditError] = useState<string | null>(null);
  const [preAiElementSnapshot, setPreAiElementSnapshot] = useState<{ id: string; data: Partial<CanvasElement> } | null>(null);

  // Quick AI Rewrite Text Copy state
  const [aiTextPrompt, setAiTextPrompt] = useState('');
  const [isRunningAiText, setIsRunningAiText] = useState(false);
  const [aiTextError, setAiTextError] = useState<string | null>(null);
  const [preAiTextSnapshot, setPreAiTextSnapshot] = useState<{ id: string; text: string } | null>(null);
  const [showAiTextPanel, setShowAiTextPanel] = useState(true);

  // Whole-canvas AI Co-Pilot state
  const [aiCanvasPrompt, setAiCanvasPrompt] = useState('');
  const [isRunningCanvasAi, setIsRunningCanvasAi] = useState(false);
  const [aiCanvasChanges, setAiCanvasChanges] = useState<string[]>([]);
  const [aiCanvasModelUsed, setAiCanvasModelUsed] = useState<string | null>(null);
  const [aiCanvasError, setAiCanvasError] = useState<string | null>(null);

  // Selected Group / Block AI Co-Pilot state
  const [aiGroupPrompt, setAiGroupPrompt] = useState('');
  const [isRunningGroupAi, setIsRunningGroupAi] = useState(false);
  const [aiGroupChanges, setAiGroupChanges] = useState<string[]>([]);
  const [aiGroupModelUsed, setAiGroupModelUsed] = useState<string | null>(null);
  const [aiGroupError, setAiGroupError] = useState<string | null>(null);
  const [preAiGroupSnapshot, setPreAiGroupSnapshot] = useState<Array<{ id: string; updates: Partial<CanvasElement> }> | null>(null);

  useEffect(() => {
    setAiWidgetVariants([]);
    setActiveAiVariantId(null);
    setAiWidgetModelUsed(null);
    setAiWidgetError(null);
    setAiEditChanges([]);
    setAiEditError(null);
    setPreAiElementSnapshot(null);
    setAiTextError(null);
    setPreAiTextSnapshot(null);
    setAiGroupChanges([]);
    setAiGroupError(null);
    setPreAiGroupSnapshot(null);
  }, [selectedId, selectedIds.length]);
  const [profileAppliedToast, setProfileAppliedToast] = useState<string | null>(null);
  const [inspectorTab, setInspectorTab] = useState<'content' | 'position' | 'effects' | 'action' | 'advanced'>('content');
  const [imageSubTab, setImageSubTab] = useState<'image' | 'overlay' | 'filter'>('image');

  const handleOpenSaveBlockModal = () => {
    const defaultName = selectedElement?.type === 'text'
      ? `Khối Chữ: ${(selectedElement as any).text?.slice(0, 20) || 'Tiêu đề'}`
      : selectedElement?.type === 'widget'
      ? `Khối Tiện Ích: ${(selectedElement as any).widgetType || 'Widget'}`
      : `Khối Mẫu Thiết Kế Mới`;
    setBlockName(defaultName);
    setBlockCategory('custom');
    setShowSaveBlockModal(true);
  };

  const handleConfirmSaveBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedElement || !blockName.trim()) return;

    setIsSavingBlock(true);
    try {
      const { blockId, clientId, timestamp } = makeInspectorBlockSyncMeta();
      const categoryLabels: Record<string, string> = {
        header: 'Tiêu Đề & Tên',
        invitation: 'Lời Mời & Cảm Ơn',
        schedule: 'Lịch Trình',
        giftbox: 'Hộp Mừng Cưới',
        custom: 'Khối Tùy Chỉnh',
      };

      const normalizedElement = {
        ...selectedElement,
        id: `blk-${selectedElement.id}`,
        x: 0,
        y: 0,
      };

      const newBlock = {
        id: blockId,
        name: blockName.trim(),
        category: blockCategory,
        categoryLabel: categoryLabels[blockCategory] || 'Khối Tùy Chỉnh',
        width: selectedElement.width,
        height: selectedElement.height,
        elements: [normalizedElement],
      };

      const res = await fetch('/api/realtime/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: typeof window !== 'undefined' && Boolean((window as any).__TAURI__) ? 'desktop' : 'web',
          clientId,
          entityType: 'block',
          action: 'create',
          id: blockId,
          data: newBlock,
          timestamp,
        }),
      });

      if (!res.ok) throw new Error('Không thể lưu khối mẫu');

      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('lovestory:blocks-updated', { detail: { block: newBlock } }));
      }
      setShowSaveBlockModal(false);
      setGfxToast({ text: `Đã lưu khối mẫu "${blockName}" thành công!`, type: 'success' });
      setTimeout(() => setGfxToast(null), 4000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Lỗi khi lưu khối mẫu';
      setGfxToast({ text: msg, type: 'error' });
    } finally {
      setIsSavingBlock(false);
    }
  };

  const handleOpenSaveGfxModal = (src: string, defaultName?: string) => {
    setGfxName(defaultName || 'Đồ họa trang trí mới');
    setGfxCategory('Yếu tố đám cưới');
    setGfxSubCategory('');
    setShowSaveGfxModal(true);
  };

  const handleConfirmSaveGfx = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedElement || !selectedElement.src) return;
    if (!gfxName.trim()) {
      alert('Vui lòng nhập tên đồ họa');
      return;
    }

    setIsSavingGfx(true);
    try {
      const res = await fetch('/api/admin/assets/graphics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: gfxName.trim(),
          src: selectedElement.src,
          category: gfxCategory,
          subCategory: gfxSubCategory.trim() || undefined,
          defaultWidth: selectedElement.width || 120,
          defaultHeight: selectedElement.height || 120,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Lỗi khi lưu đồ họa');
      }

      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('lovestory:assets-updated', {
            detail: { graphic: data.graphic || undefined },
          })
        );
      }
      setShowSaveGfxModal(false);
      setGfxToast({ text: `Đã lưu đồ họa "${gfxName}" vào kho thành công!`, type: 'success' });
      setTimeout(() => setGfxToast(null), 4000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Lỗi lưu đồ họa';
      setGfxToast({ text: msg, type: 'error' });
      setTimeout(() => setGfxToast(null), 4000);
    } finally {
      setIsSavingGfx(false);
    }
  };

  // Stock Wedding Photos & Direct Upload State
  const photoFileInputRef = useRef<HTMLInputElement>(null);
  const albumPhotoFileInputRef = useRef<HTMLInputElement>(null);
  const videoFileInputRef = useRef<HTMLInputElement>(null);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [videoUploadError, setVideoUploadError] = useState<string | null>(null);
  const [replacingPhotoIndex, setReplacingPhotoIndex] = useState<number | null>(null);
  const [showStockPickerModal, setShowStockPickerModal] = useState(false);
  const [stockCategoryFilter, setStockCategoryFilter] = useState('all');
  const [customUrlInput, setCustomUrlInput] = useState('');
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [bgRemovalProgress, setBgRemovalProgress] = useState<BgRemovalProgress | null>(null);

  const WEDDING_STOCK_PHOTOS = [
    { id: 'sample-01', title: 'Lễ đường & Váy cưới', src: '/assets/wedding/samples/sample_01.jpg', tag: 'vay-cuoi' },
    { id: 'sample-02', title: 'Cô dâu lãng mạn', src: '/assets/wedding/samples/sample_02.jpg', tag: 'co-dau' },
    { id: 'sample-03', title: 'Cặp đôi tay trong tay', src: '/assets/wedding/samples/sample_03.jpg', tag: 'cap-doi' },
    { id: 'sample-04', title: 'Nụ cười hạnh phúc', src: '/assets/wedding/samples/sample_04.jpg', tag: 'cap-doi' },
    { id: 'sample-05', title: 'Bó hoa cưới Pastel', src: '/assets/wedding/samples/sample_05.jpg', tag: 'hoa-cuoi' },
    { id: 'sample-06', title: 'Cổng hoa lãng mạn', src: '/assets/wedding/samples/sample_06.jpg', tag: 'le-duong' },
    { id: 'sample-07', title: 'Khoảnh khắc trao nhẫn', src: '/assets/wedding/samples/sample_07.jpg', tag: 'nhan-cuoi' },
    { id: 'sample-08', title: 'Cặp đôi hoàng hôn', src: '/assets/wedding/samples/sample_08.jpg', tag: 'cap-doi' },
    { id: 'sample-09', title: 'Chân dung cô dâu kiêu sa', src: '/assets/wedding/samples/sample_09.jpg', tag: 'co-dau' },
    { id: 'sample-10', title: 'Chú rể & Cô dâu thanh lịch', src: '/assets/wedding/samples/sample_10.jpg', tag: 'cap-doi' },
    { id: 'sample-11', title: 'Tiệc cưới ngoài trời', src: '/assets/wedding/samples/sample_11.jpg', tag: 'le-duong' },
    { id: 'sample-12', title: 'Lãng mạn vườn hoa', src: '/assets/wedding/samples/sample_12.jpg', tag: 'ngoai-canh' },
    { id: 'sample-13', title: 'Ánh hoàng hôn ngọt ngào', src: '/assets/wedding/samples/sample_13.jpg', tag: 'cap-doi' },
    { id: 'sample-14', title: 'Ánh mắt yêu thương', src: '/assets/wedding/samples/sample_14.jpg', tag: 'cap-doi' },
    { id: 'sample-15', title: 'Bước đi bên nhau', src: '/assets/wedding/samples/sample_15.jpg', tag: 'cap-doi' },
    { id: 'sample-16', title: 'Nụ hôn ngày cưới', src: '/assets/wedding/samples/sample_16.jpg', tag: 'cap-doi' },
    { id: 'sample-18', title: 'Lễ đường hoàng gia', src: '/assets/wedding/samples/sample_18.jpg', tag: 'le-duong' },
    { id: 'sample-20', title: 'Bình minh tình yêu', src: '/assets/wedding/samples/sample_20.jpg', tag: 'ngoai-canh' },
  ];

  const handleDirectPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedElement) return;

    setIsUploadingPhoto(true);

    // 1. Read as local DataURL for instant 0ms preview
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      updateElement(selectedElement.id, { src: dataUrl }, true);
      setGfxToast({ text: 'Đã tải và thay đổi ảnh thành công!', type: 'success' });
      setTimeout(() => setGfxToast(null), 3000);
    };
    reader.readAsDataURL(file);

    // 2. Also try uploading to server assets
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('quality', 'high');
      const res = await fetch('/api/admin/assets/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.success && data.url) {
        updateElement(selectedElement.id, { src: data.url }, true);
      }
    } catch {
      // Local DataURL is already in place
    } finally {
      setIsUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const handleSelectStockPhoto = (photoUrl: string) => {
    if (!selectedElement) return;
    updateElement(selectedElement.id, { src: photoUrl }, true);
    setShowStockPickerModal(false);
    setGfxToast({ text: 'Đã chọn ảnh cưới mẫu thành công!', type: 'success' });
    setTimeout(() => setGfxToast(null), 3000);
  };

  const handleApplyCustomUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedElement || !customUrlInput.trim()) return;
    updateElement(selectedElement.id, { src: customUrlInput.trim() }, true);
    setCustomUrlInput('');
    setShowStockPickerModal(false);
    setGfxToast({ text: 'Đã cập nhật ảnh từ đường dẫn URL!', type: 'success' });
    setTimeout(() => setGfxToast(null), 3000);
  };

  const selectedElement = elements.find((e) => e.id === selectedId);
  const [lockRatio, setLockRatio] = useState(false);

  // Keep track of committed font for live preview rollbacks
  const committedFontRef = useRef(selectedElement?.fontFamily || 'sans-serif');
  useEffect(() => {
    if (selectedElement?.fontFamily) {
      committedFontRef.current = selectedElement.fontFamily;
    }
  }, [selectedElement?.id]);

  const handleRemoveBackground = async () => {
    if (!selectedElement || selectedElement.type !== 'image' || !selectedElement.src) return;
    try {
      const cutOutDataUrl = await removeImageBackgroundClient(selectedElement.src, (p) => {
        setBgRemovalProgress(p);
      });
      updateElement(
        selectedElement.id,
        {
          src: cutOutDataUrl,
          isCutout: true,
          borderRadius: 0,
        },
        true
      );
      setGfxToast({ text: 'Tách nền AI thành công!', type: 'success' });
      setTimeout(() => setGfxToast(null), 3000);
    } catch {
      alert('Không thể tách nền ảnh này. Vui lòng thử lại với ảnh rõ nét hơn!');
    } finally {
      setBgRemovalProgress(null);
    }
  };

  // Accordion open/close states
  const descInputRef = useRef<HTMLTextAreaElement>(null);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    checklist: true,
    symmetry: false,
    border: false,
    shadow: false,
    clickAction: false,
    entranceAnim: true,
    continuousAnim: true, // open by default as in screenshot 3 & 4
    padding: false,
    display: false,
    interaction: false,
    other: false,
  });

  const toggleSection = (key: string) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const applyEntranceToElement = (el: CanvasElement, animType: string) => {
    updateElement(
      el.id,
      {
        animation: {
          type: animType as any,
          duration: el.animation?.duration || 1.0,
          delay: el.animation?.delay || 0.0,
        },
      },
      true
    );
    triggerPreviewAnim();
  };

  const applyEntranceToAllByType = (targetType: 'image' | 'widget', animType?: string) => {
    const defaultFallback = targetType === 'image' ? 'fade-in' : 'slide-up';
    const chosenType =
      animType && animType !== 'none'
        ? animType
        : selectedElement?.animation?.type && selectedElement.animation.type !== 'none'
        ? selectedElement.animation.type
        : defaultFallback;
    const targets = elements.filter((item) => item.type === targetType);
    if (targets.length === 0) return;
    updateElementsBatch(
      targets.map((item, idx) => ({
        id: item.id,
        updates: {
          animation: {
            type: chosenType as any,
            duration: item.animation?.duration ?? (targetType === 'image' ? 0.9 : 0.85),
            delay: item.animation?.delay ?? (idx % 3) * 0.08,
          },
        },
      })),
      true
    );
    triggerPreviewAnim();
    const unitLabel = targetType === 'image' ? 'ảnh' : 'tiện ích';
    setGfxToast({
      text: `Đã áp dụng hiệu ứng xuất hiện cho ${targets.length} ${unitLabel}!`,
      type: 'success',
    });
    setTimeout(() => setGfxToast(null), 3000);
  };

  return (
    <aside className="relative w-80 bg-white dark:bg-stone-900 border-l border-stone-200 dark:border-stone-800 flex flex-col h-full overflow-hidden select-none shadow-sm z-20 text-stone-800 dark:text-stone-200 text-xs">
      {/* Pill Collapse Button on left edge */}
      <button
        onClick={toggleInspector}
        className="absolute -left-3 top-1/2 -translate-y-1/2 z-30 w-5 h-10 bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-l-full shadow-md flex items-center justify-center text-stone-500 hover:text-stone-900 dark:hover:text-white hover:bg-stone-50 dark:hover:bg-stone-800 transition-all cursor-pointer"
        title="Thu gọn thanh thuộc tính"
      >
        <ChevronRight className="w-3.5 h-3.5" />
      </button>

      {/* =========================================================================
          CASE 0: MULTIPLE ELEMENTS SELECTED (MULTI-SELECTION INSPECTOR)
      ========================================================================= */}
      {selectedIds.length > 1 ? (
        <div className="p-4 space-y-4 flex-1 overflow-y-auto overflow-x-hidden">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] text-blue-500 block uppercase font-bold tracking-wider">
                Chọn Nhiều Khối
              </span>
              <h3 className="text-base font-bold text-stone-900 dark:text-white mt-0.5 flex items-center gap-2">
                <span>Đã chọn {selectedIds.length} phần tử</span>
              </h3>
            </div>
            <button
              onClick={() => selectElement(null)}
              className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-200 transition-colors"
            >
              Bỏ chọn
            </button>
          </div>

          {/* Persistent Group & Group Lock Controls */}
          {(() => {
            const selectedItems = elements.filter((e) => selectedIds.includes(e.id));
            const anyLocked = selectedItems.some((e) => e.isLocked);
            const allLocked = selectedItems.length > 0 && selectedItems.every((e) => e.isLocked);
            const groupIds = new Set(selectedItems.map((e) => e.groupId).filter(Boolean));
            const isSingleGroup = groupIds.size === 1 && selectedItems.every((e) => Boolean(e.groupId));

            return (
              <div className="p-3 bg-indigo-50/60 dark:bg-indigo-950/20 rounded-2xl border border-indigo-200/80 dark:border-indigo-800/60 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-indigo-800 dark:text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Group className="w-3.5 h-3.5" />
                    <span>Nhóm & Khoá chung</span>
                  </span>
                  {isSingleGroup && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-200">
                      Đã gom nhóm
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {isSingleGroup ? (
                    <button
                      type="button"
                      onClick={() => ungroupSelectedElements()}
                      className="py-2 px-2.5 rounded-xl bg-white dark:bg-stone-900 hover:bg-indigo-50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-700 font-semibold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-all"
                    >
                      <Ungroup className="w-3.5 h-3.5" />
                      <span>Rã nhóm</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => groupSelectedElements()}
                      className="py-2 px-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-xs active:scale-95 transition-all"
                    >
                      <Group className="w-3.5 h-3.5" />
                      <span>Nhóm lại</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setElementsLocked(selectedIds, !allLocked)}
                    className={`py-2 px-2.5 rounded-xl border font-semibold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-all ${
                      anyLocked
                        ? 'bg-amber-100 hover:bg-amber-200 text-amber-800 border-amber-300 dark:bg-amber-900/50 dark:text-amber-200 dark:border-amber-700'
                        : 'bg-white dark:bg-stone-900 hover:bg-stone-100 text-stone-700 dark:text-stone-200 border-stone-200 dark:border-stone-700'
                    }`}
                  >
                    {allLocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                    <span>{allLocked ? 'Mở khoá chung' : 'Khoá chung'}</span>
                  </button>
                </div>

                {anyLocked && (
                  <p className="text-[10px] text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-800 rounded-lg px-2 py-1.5">
                    Có phần tử đang bị khoá — đã tạm tắt kéo thả cả cụm để tránh kéo nhầm.
                  </p>
                )}
              </div>
            );
          })()}

          {/* AI CHỈNH SỬA KHỐI / NHÓM ĐANG CHỌN (Admin-only) */}
          {isAdmin && (() => {
            const selectedItems = elements.filter((e) => selectedIds.includes(e.id));
            const runGroupAi = async (promptOverride?: string) => {
              if (isRunningGroupAi || selectedItems.length === 0) return;
              const effectivePrompt = (promptOverride ?? aiGroupPrompt).trim();
              if (!effectivePrompt) return;
              if (promptOverride !== undefined) setAiGroupPrompt(promptOverride);

              setIsRunningGroupAi(true);
              setAiGroupError(null);
              setAiGroupChanges([]);

              const snapshot = selectedItems.map((el) => ({
                id: el.id,
                updates: {
                  x: el.x,
                  y: el.y,
                  width: el.width,
                  height: el.height,
                  opacity: el.opacity,
                  rotation: el.rotation,
                  text: el.text,
                  fontFamily: el.fontFamily,
                  fontSize: el.fontSize,
                  color: el.color,
                  fontWeight: el.fontWeight,
                  fontStyle: el.fontStyle,
                  textAlign: el.textAlign,
                  letterSpacing: el.letterSpacing,
                  lineHeight: el.lineHeight,
                  foilEffect: el.foilEffect,
                  textEffect: el.textEffect,
                  borderRadius: el.borderRadius,
                  fillColor: el.fillColor,
                  borderColor: el.borderColor,
                  borderWidth: el.borderWidth,
                  filter: el.filter,
                  shadow: el.shadow,
                  animation: el.animation,
                  continuousAnimation: el.continuousAnimation,
                  widgetConfig: el.widgetConfig ? { ...el.widgetConfig } : undefined,
                } as Partial<CanvasElement>,
              }));
              setPreAiGroupSnapshot(snapshot);

              try {
                const res = await fetch('/api/ai/studio-design', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    mode: 'edit_canvas',
                    selectionOnly: true,
                    prompt: effectivePrompt,
                    canvasWidth: canvas.width,
                    currentConfig: { background: canvas.background, fallingEffect: canvas.fallingEffect },
                    currentElements: selectedItems,
                  }),
                });
                const data = await res.json();
                if (!res.ok || !data.success) {
                  throw new Error(data.message || 'Không thể chỉnh sửa khối bằng AI');
                }
                if (Array.isArray(data.elementPatches) && data.elementPatches.length > 0) {
                  updateElementsBatch(data.elementPatches, true);
                  if (data.elementPatches.some((p: any) => p?.updates?.animation || p?.updates?.continuousAnimation)) {
                    triggerPreviewAnim();
                  }
                }
                setAiGroupChanges(
                  Array.isArray(data.appliedChanges) && data.appliedChanges.length > 0
                    ? data.appliedChanges
                    : [`Đã chỉnh sửa ${selectedItems.length} phần tử trong khối`]
                );
                setAiGroupModelUsed(data.modelUsed || 'AI');
              } catch (err: unknown) {
                setAiGroupError(err instanceof Error ? err.message : 'Lỗi kết nối AI');
              } finally {
                setIsRunningGroupAi(false);
              }
            };

            const groupAiPresets = [
              { label: 'Căn giữa khối', prompt: 'Căn giữa ngang đồng bộ toàn bộ các phần tử trong khối đang chọn' },
              { label: 'Ép kim Champagne', prompt: 'Đồng bộ chữ sang kiểu sang trọng với hiệu ứng ép kim champagne và font Serif cổ điển' },
              { label: 'Tone Ngọc Lục Bảo', prompt: 'Đổi màu sắc khối sang phong cách Old Money xanh ngọc lục bảo và ánh vàng champagne' },
              { label: 'Hiệu ứng mượt', prompt: 'Thêm hiệu ứng xuất hiện fade-in mượt mà và chuyển động bồng bềnh nhẹ cho khối' },
              { label: 'Bo góc & Bóng mịn', prompt: 'Bo góc mềm mại, đổ bóng mịn sang trọng và hài hòa độ trong suốt' },
            ];

            return (
              <div className="p-3 rounded-2xl bg-white dark:bg-stone-900 border border-rose-200/80 dark:border-rose-900/50 space-y-2 shadow-2xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-rose-700 dark:text-rose-300 uppercase tracking-wide flex items-center gap-1.5 min-w-0">
                    <Sparkles className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                    <span className="truncate">AI Sửa Khối ({selectedItems.length})</span>
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    {aiGroupModelUsed && (
                      <span className="text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded-full bg-emerald-600 text-white max-w-[84px] truncate">
                        {aiGroupModelUsed.replace('-preview', '')}
                      </span>
                    )}
                    {preAiGroupSnapshot && preAiGroupSnapshot.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          updateElementsBatch(preAiGroupSnapshot, true);
                          setAiGroupChanges([]);
                          setPreAiGroupSnapshot(null);
                        }}
                        className="text-[10px] font-semibold px-1.5 py-0.5 rounded border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-200 hover:bg-stone-100 cursor-pointer"
                      >
                        Hoàn tác
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1">
                  {groupAiPresets.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      disabled={isRunningGroupAi}
                      onClick={() => runGroupAi(preset.prompt)}
                      className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-stone-50 hover:bg-stone-200 text-stone-800 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700 border border-stone-200 dark:border-stone-700 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={aiGroupPrompt}
                    onChange={(e) => setAiGroupPrompt(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        runGroupAi();
                      }
                    }}
                    placeholder="Ra lệnh AI sửa đồng loạt khối đang chọn..."
                    className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-[11px] text-stone-800 dark:text-stone-100 outline-none focus:border-rose-500"
                  />
                  <button
                    type="button"
                    disabled={isRunningGroupAi || !aiGroupPrompt.trim()}
                    onClick={() => runGroupAi()}
                    className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold shrink-0 flex items-center gap-1 cursor-pointer disabled:opacity-50"
                  >
                    {isRunningGroupAi ? <Loader2 className="w-3 h-3 animate-spin" /> : <Wand2 className="w-3 h-3" />}
                    <span>{isRunningGroupAi ? 'Đang sửa' : 'AI Sửa'}</span>
                  </button>
                </div>

                {aiGroupError && (
                  <p className="text-[10px] text-rose-700 dark:text-rose-300 font-medium">{aiGroupError}</p>
                )}

                {aiGroupChanges.length > 0 && (
                  <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-1">
                    {aiGroupChanges.map((item, i) => (
                      <div key={i} className="flex items-start gap-1.5 text-[10px] text-emerald-800 dark:text-emerald-200 leading-snug">
                        <Check className="w-3 h-3 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}

          {/* Quick Alignments Group */}
          <div className="p-3 bg-stone-50 dark:bg-stone-800/60 rounded-2xl border border-stone-200 dark:border-stone-700/80 space-y-2.5">
            <span className="text-[11px] font-bold text-stone-600 dark:text-stone-400 block uppercase tracking-wider">
              Căn chỉnh hàng loạt
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => alignSelectedElements('left')}
                className="py-1.5 px-2 bg-white dark:bg-stone-850 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-200 rounded-xl border border-stone-200 dark:border-stone-700 flex items-center justify-center gap-1 font-medium text-[11px] active:scale-95 transition-all"
                title="Canh thẳng lề trái"
              >
                <AlignLeft className="w-3.5 h-3.5" /> Canh trái
              </button>
              <button
                type="button"
                onClick={() => alignSelectedElements('center')}
                className="py-1.5 px-2 bg-white dark:bg-stone-850 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-200 rounded-xl border border-stone-200 dark:border-stone-700 flex items-center justify-center gap-1 font-medium text-[11px] active:scale-95 transition-all"
                title="Canh giữa chiều ngang"
              >
                <AlignCenter className="w-3.5 h-3.5" /> Canh giữa
              </button>
              <button
                type="button"
                onClick={() => alignSelectedElements('right')}
                className="py-1.5 px-2 bg-white dark:bg-stone-850 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-200 rounded-xl border border-stone-200 dark:border-stone-700 flex items-center justify-center gap-1 font-medium text-[11px] active:scale-95 transition-all"
                title="Canh thẳng lề phải"
              >
                <AlignRight className="w-3.5 h-3.5" /> Canh phải
              </button>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => alignSelectedElements('top')}
                className="py-1.5 px-2 bg-white dark:bg-stone-850 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-200 rounded-xl border border-stone-200 dark:border-stone-700 flex items-center justify-center gap-1 font-medium text-[11px] active:scale-95 transition-all"
                title="Canh mép trên"
              >
                Canh trên
              </button>
              <button
                type="button"
                onClick={() => alignSelectedElements('middle')}
                className="py-1.5 px-2 bg-white dark:bg-stone-850 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-200 rounded-xl border border-stone-200 dark:border-stone-700 flex items-center justify-center gap-1 font-medium text-[11px] active:scale-95 transition-all"
                title="Canh giữa chiều dọc"
              >
                Canh giữa dọc
              </button>
              <button
                type="button"
                onClick={() => alignSelectedElements('bottom')}
                className="py-1.5 px-2 bg-white dark:bg-stone-850 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-200 rounded-xl border border-stone-200 dark:border-stone-700 flex items-center justify-center gap-1 font-medium text-[11px] active:scale-95 transition-all"
                title="Canh mép dưới"
              >
                Canh dưới
              </button>
            </div>
          </div>

          {/* Batch Actions: Duplicate & Delete */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => duplicateSelectedElements()}
              className="w-full py-2 px-3 rounded-xl bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 font-semibold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-all"
            >
              <Copy className="w-4 h-4" />
              <span>Nhân bản tất cả</span>
            </button>
            <button
              type="button"
              onClick={() => removeSelectedElements()}
              className="w-full py-2 px-3 rounded-xl bg-red-50 hover:bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 font-semibold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-all"
            >
              <Trash2 className="w-4 h-4" />
              <span>Xóa tất cả</span>
            </button>
          </div>

          {/* Batch Text Controls */}
          {(() => {
            const selectedItems = elements.filter((e) => selectedIds.includes(e.id));
            const textElements = selectedItems.filter((e) => e.type === 'text');
            const imageElements = selectedItems.filter((e) => e.type === 'image');
            const widgetElements = selectedItems.filter((e) => e.type === 'widget');

            return (
              <>
                {/* 1. Batch Text Controls */}
                {textElements.length > 0 && (
                  <div className="p-3.5 bg-rose-50/50 dark:bg-rose-950/20 rounded-2xl border border-rose-200/80 dark:border-rose-800/60 space-y-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-rose-700 dark:text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Type className="w-3.5 h-3.5" />
                        Thiết lập văn bản ({textElements.length} khối chữ)
                      </span>
                      <span className="text-[10px] text-rose-600 bg-rose-100 dark:bg-rose-900/50 px-2 py-0.5 rounded-full font-semibold">
                        Đồng loạt
                      </span>
                    </div>

                    {/* Màu chữ chung */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-semibold text-stone-600 dark:text-stone-400 block uppercase">
                        Màu chữ chung
                      </label>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {[
                          { name: 'Vàng Gold', color: '#C5A880' },
                          { name: 'Đỏ Rượu', color: '#800020' },
                          { name: 'Nâu Cổ Điển', color: '#5c4033' },
                          { name: 'Đen Than', color: '#1c1917' },
                          { name: 'Hồng Phấn', color: '#db7093' },
                          { name: 'Trắng Sữa', color: '#ffffff' },
                          { name: 'Xanh Rêu', color: '#2d5a4c' },
                        ].map((c) => (
                          <button
                            key={c.color}
                            type="button"
                            title={c.name}
                            onClick={() =>
                              updateElementsBatch(
                                textElements.map((el) => ({ id: el.id, updates: { color: c.color } })),
                                true
                              )
                            }
                            className="w-6 h-6 rounded-full border border-stone-300 dark:border-stone-600 shadow-2xs hover:scale-110 active:scale-95 transition-all"
                            style={{ backgroundColor: c.color }}
                          />
                        ))}

                        {/* Custom color input */}
                        <label
                          title="Tự chọn màu tùy ý"
                          className="w-6 h-6 rounded-full border border-dashed border-stone-400 dark:border-stone-500 flex items-center justify-center cursor-pointer hover:scale-110 transition-transform overflow-hidden bg-white dark:bg-stone-800"
                        >
                          <Palette className="w-3.5 h-3.5 text-stone-600 dark:text-stone-300" />
                          <input
                            type="color"
                            defaultValue="#C5A880"
                            onChange={(e) =>
                              updateElementsBatch(
                                textElements.map((el) => ({ id: el.id, updates: { color: e.target.value } })),
                                false
                              )
                            }
                            onBlur={(e) =>
                              updateElementsBatch(
                                textElements.map((el) => ({ id: el.id, updates: { color: e.target.value } })),
                                true
                              )
                            }
                            className="opacity-0 w-0 h-0 absolute pointer-events-none"
                          />
                        </label>
                      </div>
                    </div>

                    {/* Cỡ chữ chung */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-semibold text-stone-600 dark:text-stone-400 block uppercase">
                        Cỡ chữ chung
                      </label>
                      <div className="grid grid-cols-4 gap-1.5">
                        {[-2, +2, -10, +10].map((delta) => (
                          <button
                            key={delta}
                            type="button"
                            onClick={() =>
                              updateElementsBatch(
                                textElements.map((el) => ({
                                  id: el.id,
                                  updates: { fontSize: Math.max(10, (el.fontSize || 16) + delta) },
                                })),
                                true
                              )
                            }
                            className="py-1 px-1.5 rounded-lg bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs font-semibold text-stone-700 dark:text-stone-300 hover:bg-stone-100 transition-all active:scale-95 text-center"
                          >
                            {delta > 0 ? `+${delta}px` : `${delta}px`}
                          </button>
                        ))}
                      </div>
                      <div className="flex items-center gap-1.5 pt-1">
                        <span className="text-[10px] text-stone-400">Gán cỡ nhanh:</span>
                        {[14, 18, 24, 32, 42].map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={() =>
                              updateElementsBatch(
                                textElements.map((el) => ({ id: el.id, updates: { fontSize: sz } })),
                                true
                              )
                            }
                            className="px-2 py-0.5 rounded-md bg-stone-100 dark:bg-stone-800 text-[10px] font-semibold text-stone-700 dark:text-stone-300 hover:bg-rose-100 dark:hover:bg-rose-950 transition-all"
                          >
                            {sz}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Phông chữ chung */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-semibold text-stone-600 dark:text-stone-400 block uppercase">
                        Phông chữ chung
                      </label>
                      <select
                        onChange={(e) => {
                          if (!e.target.value) return;
                          updateElementsBatch(
                            textElements.map((el) => ({ id: el.id, updates: { fontFamily: e.target.value } })),
                            true
                          );
                        }}
                        defaultValue=""
                        className="w-full py-1.5 px-2 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs font-medium text-stone-800 dark:text-stone-200 outline-none focus:ring-1 focus:ring-rose-500"
                      >
                        <option value="" disabled>-- Chọn phông áp dụng cho tất cả --</option>
                        <option value="Playfair Display">Playfair Display (Quý phái & Cổ điển)</option>
                        <option value="Cormorant Garamond">Cormorant Garamond (Hoàng gia & Nghệ thuật)</option>
                        <option value="Great Vibes">Great Vibes (Chữ ký lãng mạn)</option>
                        <option value="Pinyon Script">Pinyon Script (Thư pháp hoàng tộc)</option>
                        <option value="Montserrat">Montserrat (Hiện đại & Tinh tế)</option>
                        <option value="Cinzel">Cinzel (Điện ảnh & Đẳng cấp)</option>
                        <option value="Alex Brush">Alex Brush (Mềm mại & Bay bổng)</option>
                        <option value="Be Vietnam Pro">Be Vietnam Pro (Chuẩn mực & Dễ đọc)</option>
                      </select>
                    </div>

                    {/* Căn lề chữ chung */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-semibold text-stone-600 dark:text-stone-400 block uppercase">
                        Căn lề chữ chung
                      </label>
                      <div className="grid grid-cols-3 gap-1.5">
                        {[
                          { align: 'left', label: 'Trái', icon: AlignLeft },
                          { align: 'center', label: 'Giữa', icon: AlignCenter },
                          { align: 'right', label: 'Phải', icon: AlignRight },
                        ].map((btn) => {
                          const Icon = btn.icon;
                          return (
                            <button
                              key={btn.align}
                              type="button"
                              onClick={() =>
                                updateElementsBatch(
                                  textElements.map((el) => ({ id: el.id, updates: { textAlign: btn.align as any } })),
                                  true
                                )
                              }
                              className="py-1 px-2 rounded-lg bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs font-medium text-stone-700 dark:text-stone-300 hover:bg-rose-50 flex items-center justify-center gap-1 active:scale-95 transition-all"
                            >
                              <Icon className="w-3.5 h-3.5" />
                              <span>{btn.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Chuyển động chung */}
                    <div className="space-y-1.5 pt-1 border-t border-rose-200/60 dark:border-rose-900/40">
                      <label className="text-[10px] font-semibold text-stone-600 dark:text-stone-400 block uppercase flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-amber-500" />
                        Chuyển động chung (Animations)
                      </label>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-[9px] text-stone-400 block mb-0.5">Xuất hiện:</span>
                          <select
                            onChange={(e) =>
                              updateElementsBatch(
                                textElements.map((el) => ({
                                  id: el.id,
                                  updates: {
                                    animation: {
                                      type: e.target.value as any,
                                      duration: el.animation?.duration ?? 1.2,
                                      delay: el.animation?.delay ?? 0,
                                    },
                                  },
                                })),
                                true
                              )
                            }
                            defaultValue=""
                            className="w-full py-1 px-1.5 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg text-xs"
                          >
                            <option value="" disabled>-- Chọn hiệu ứng --</option>
                            <option value="none">Không hiệu ứng</option>
                            <option value="fade-in">Mờ dần (Fade In)</option>
                            <option value="slide-up">Trượt lên (Slide Up)</option>
                            <option value="zoom-in">Phóng to (Zoom In)</option>
                            <option value="bounce-in">Nảy nhẹ (Bounce)</option>
                            <option value="flip">Lật thẻ (Flip)</option>
                          </select>
                        </div>

                        <div>
                          <span className="text-[9px] text-stone-400 block mb-0.5">Hiệu ứng liên tục:</span>
                          <select
                            onChange={(e) =>
                              updateElementsBatch(
                                textElements.map((el) => ({
                                  id: el.id,
                                  updates: {
                                    continuousAnimation: {
                                      type: e.target.value as any,
                                      duration: el.continuousAnimation?.duration ?? 2.0,
                                      delay: el.continuousAnimation?.delay ?? 0,
                                    },
                                  },
                                })),
                                true
                              )
                            }
                            defaultValue=""
                            className="w-full py-1 px-1.5 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg text-xs"
                          >
                            <option value="" disabled>-- Chọn hiệu ứng --</option>
                            <option value="none">Tắt liên tục</option>
                            <option value="floating">Lơ lửng bay bổng (Floating)</option>
                            <option value="pulse">Nhịp thở nhẹ (Pulse)</option>
                            <option value="heartbeat">Nhịp tim (Heartbeat)</option>
                            <option value="glow">Phát sáng (Glow)</option>
                            <option value="sway">Đung đưa (Sway)</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. Batch Image Controls */}
                {imageElements.length > 0 && (
                  <div className="p-3.5 bg-blue-50/50 dark:bg-blue-950/20 rounded-2xl border border-blue-200/80 dark:border-blue-800/60 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-blue-700 dark:text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
                        <ImageIcon className="w-3.5 h-3.5" />
                        Thiết lập hình ảnh ({imageElements.length} ảnh)
                      </span>
                      <span className="text-[10px] text-blue-600 bg-blue-100 dark:bg-blue-900/50 px-2 py-0.5 rounded-full font-semibold">
                        Đồng loạt
                      </span>
                    </div>

                    {/* Bo góc viền chung */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-semibold text-stone-600 dark:text-stone-400 block uppercase">
                        Bo góc viền ảnh chung
                      </label>
                      <div className="grid grid-cols-5 gap-1 text-xs">
                        {[
                          { label: '0px', val: 0 },
                          { label: '8px', val: 8 },
                          { label: '16px', val: 16 },
                          { label: '24px', val: 24 },
                          { label: 'Tròn', val: 9999 },
                        ].map((r) => (
                          <button
                            key={r.label}
                            type="button"
                            onClick={() =>
                              updateElementsBatch(
                                imageElements.map((el) => ({ id: el.id, updates: { borderRadius: r.val } })),
                                true
                              )
                            }
                            className="py-1 px-1 rounded-lg bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-medium text-stone-700 dark:text-stone-300 hover:bg-blue-100 text-center active:scale-95 transition-all"
                          >
                            {r.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Chuyển động xuất hiện & lơ lửng chung */}
                    <div className="space-y-2 pt-1 border-t border-blue-200/60 dark:border-blue-900/40">
                      <div>
                        <label className="text-[10px] font-semibold text-stone-600 dark:text-stone-400 block uppercase mb-1">
                          Hiệu ứng xuất hiện chung
                        </label>
                        <select
                          onChange={(e) => {
                            updateElementsBatch(
                              imageElements.map((el, idx) => ({
                                id: el.id,
                                updates: {
                                  animation: {
                                    type: e.target.value as any,
                                    duration: el.animation?.duration ?? 0.9,
                                    delay: el.animation?.delay ?? (idx % 3) * 0.08,
                                  },
                                },
                              })),
                              true
                            );
                            triggerPreviewAnim();
                          }}
                          defaultValue=""
                          className="w-full py-1 px-1.5 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg text-xs"
                        >
                          <option value="" disabled>-- Chọn hiệu ứng xuất hiện --</option>
                          {ENTRANCE_ANIMATION_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-semibold text-stone-600 dark:text-stone-400 block uppercase">
                          Hiệu ứng chuyển động ảnh chung
                        </label>
                      <div className="grid grid-cols-3 gap-1.5">
                        {[
                          { label: 'Tắt hiệu ứng', val: 'none' },
                          { label: 'Lơ lửng bay', val: 'floating' },
                          { label: 'Nhịp thở', val: 'pulse' },
                        ].map((anim) => (
                          <button
                            key={anim.val}
                            type="button"
                            onClick={() =>
                              updateElementsBatch(
                                imageElements.map((el) => ({
                                  id: el.id,
                                  updates: {
                                    continuousAnimation: {
                                      type: anim.val as any,
                                      duration: el.continuousAnimation?.duration ?? 2.0,
                                      delay: el.continuousAnimation?.delay ?? 0,
                                    },
                                  },
                                })),
                                true
                              )
                            }
                            className="py-1 px-1.5 rounded-lg bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs font-medium text-stone-700 dark:text-stone-300 hover:bg-blue-100 text-center active:scale-95 transition-all truncate"
                          >
                            {anim.label}
                          </button>
                        ))}
                      </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 3. Batch Widget Controls */}
                {widgetElements.length > 0 && (
                  <div className="p-3.5 bg-purple-50/50 dark:bg-purple-950/20 rounded-2xl border border-purple-200/80 dark:border-purple-800/60 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-purple-700 dark:text-purple-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        Thiết lập tiện ích ({widgetElements.length} khối)
                      </span>
                      <span className="text-[10px] text-purple-600 bg-purple-100 dark:bg-purple-900/50 px-2 py-0.5 rounded-full font-semibold">
                        Đồng loạt
                      </span>
                    </div>

                    <div>
                      <label className="text-[10px] font-semibold text-stone-600 dark:text-stone-400 block uppercase mb-1">
                        Hiệu ứng xuất hiện chung
                      </label>
                      <select
                        onChange={(e) => {
                          updateElementsBatch(
                            widgetElements.map((el, idx) => ({
                              id: el.id,
                              updates: {
                                animation: {
                                  type: e.target.value as any,
                                  duration: el.animation?.duration ?? 0.85,
                                  delay: el.animation?.delay ?? (idx % 3) * 0.08,
                                },
                              },
                            })),
                            true
                          );
                          triggerPreviewAnim();
                        }}
                        defaultValue=""
                        className="w-full py-1 px-1.5 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg text-xs"
                      >
                        <option value="" disabled>-- Chọn hiệu ứng xuất hiện --</option>
                        {ENTRANCE_ANIMATION_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </>
            );
          })()}

          {/* List of Selected Elements */}
          <div className="space-y-2">
            <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block">
              Danh sách phần tử đang chọn
            </span>
            <div className="space-y-1.5 max-h-72 overflow-y-auto">
              {elements
                .filter((e) => selectedIds.includes(e.id))
                .map((item) => (
                  <div
                    key={item.id}
                    className={`p-2 rounded-xl border flex items-center justify-between gap-2 ${
                      item.isLocked
                        ? 'bg-amber-50/60 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800'
                        : 'bg-stone-50 dark:bg-stone-800/80 border-stone-200 dark:border-stone-700'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          item.isLocked ? 'bg-amber-500' : 'bg-blue-500'
                        }`}
                      />
                      <span className="font-semibold text-xs text-stone-800 dark:text-stone-200 truncate">
                        {formatElementShortLabel(item)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => setElementsLocked([item.id], !item.isLocked)}
                        className={`p-1 rounded-lg transition-colors ${
                          item.isLocked
                            ? 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                            : 'hover:bg-stone-200/80 dark:hover:bg-stone-700 text-stone-500'
                        }`}
                        title={item.isLocked ? 'Mở khoá riêng phần tử này' : 'Khoá riêng phần tử này'}
                      >
                        {item.isLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => selectElement(item.id, true)}
                        className="text-[10px] text-blue-600 dark:text-blue-400 hover:underline font-semibold px-1"
                      >
                        Chỉ chọn mục này
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      ) : !selectedElement ? (
        <div className="p-4 space-y-4 flex-1 overflow-y-auto overflow-x-hidden">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] text-stone-400 block uppercase font-medium">Thiết lập chung</span>
              <h3 className="text-base font-bold text-stone-900 dark:text-white mt-0.5">Cài đặt thiệp</h3>
            </div>
            <button
              onClick={toggleInspector}
              className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
              title="Thu gọn bảng công cụ"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Pre-Publish Card Readiness Checklist ("Kiểm tra thiệp") */}
          {(() => {
            const checklist = evaluateStudioCardChecklist({
              canvas,
              elements,
              weddingProfile,
              templateBaselineTexts,
            });
            const isChecklistOpen = openSections.checklist !== false;

            return (
              <div className="rounded-2xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 overflow-hidden shadow-2xs">
                <button
                  type="button"
                  onClick={() => toggleSection('checklist')}
                  className="w-full px-3.5 py-2.5 flex items-center justify-between text-left hover:bg-stone-50 dark:hover:bg-stone-800/60 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-stone-500 transition-transform ${
                        isChecklistOpen ? '' : '-rotate-90'
                      }`}
                    />
                    <span className="text-xs font-bold text-stone-900 dark:text-stone-100">
                      Kiểm tra thiệp
                    </span>
                  </div>
                  <span
                    className={`min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-bold flex items-center justify-center ${
                      checklist.warningCount > 0
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                        : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                    }`}
                  >
                    {checklist.warningCount > 0 ? checklist.warningCount : '✓'}
                  </span>
                </button>

                {isChecklistOpen && (
                  <div className="px-3.5 pb-3.5 pt-1 border-t border-stone-100 dark:border-stone-800 space-y-3">
                    <p className="text-[11px] text-stone-500 dark:text-stone-400 leading-relaxed">
                      Gợi ý để thiệp hiện đẹp khi gửi khách. Không bắt buộc.
                    </p>

                    <div className="space-y-2.5">
                      {/* 1. Share Description */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2 min-w-0">
                          {checklist.hasDescription ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          ) : (
                            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                          )}
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-stone-900 dark:text-stone-100">
                              {checklist.hasDescription ? 'Đã có mô tả chia sẻ' : 'Chưa có mô tả'}
                            </div>
                            <p className="text-[11px] text-stone-500 dark:text-stone-400 leading-snug">
                              {checklist.hasDescription
                                ? canvas.description?.slice(0, 60)
                                : 'Một câu ngắn hiện dưới tên thiệp khi chia sẻ.'}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            descInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                            setTimeout(() => descInputRef.current?.focus(), 200);
                          }}
                          className="text-[11px] font-semibold text-blue-600 hover:underline shrink-0 cursor-pointer"
                        >
                          Sửa
                        </button>
                      </div>

                      {/* 2. Untouched Template Text Elements */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2 min-w-0">
                          {checklist.untouchedTextElements.length === 0 ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          ) : (
                            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                          )}
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-stone-900 dark:text-stone-100 leading-snug">
                              {checklist.untouchedTextElements.length === 0
                                ? 'Đã sửa toàn bộ nội dung chữ mẫu'
                                : `Còn ${checklist.untouchedTextElements.length} ô chữ giữ nguyên chữ của mẫu`}
                            </div>
                            <p className="text-[11px] text-stone-500 dark:text-stone-400 leading-snug">
                              {checklist.untouchedTextElements.length === 0
                                ? 'Tên, ngày, địa điểm đã được cập nhật riêng.'
                                : 'Ô tên, ngày, địa điểm chưa sửa. Gắn Hồ sơ cưới để điền nhanh.'}
                            </p>
                          </div>
                        </div>
                        {checklist.untouchedTextElements.length > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              const first = checklist.untouchedTextElements[0];
                              if (first) {
                                selectElement(first.id, true);
                                const node = document.getElementById(`canvas-node-${first.id}`);
                                node?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                              } else {
                                setProfileModalOpen(true);
                              }
                            }}
                            className="text-[11px] font-semibold text-blue-600 hover:underline shrink-0 cursor-pointer"
                          >
                            Sửa
                          </button>
                        )}
                      </div>

                      {/* 3. Cover Image / Avatar */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2 min-w-0">
                          {checklist.hasAvatarCover ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          ) : (
                            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                          )}
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-stone-900 dark:text-stone-100">
                              {checklist.hasAvatarCover ? 'Đã có ảnh đại diện' : 'Chưa có ảnh đại diện'}
                            </div>
                            <p className="text-[11px] text-stone-500 dark:text-stone-400 leading-snug">
                              Ảnh hiện khi gửi đường dẫn thiệp qua Zalo, Messenger, Facebook.
                            </p>
                          </div>
                        </div>
                        {!checklist.hasAvatarCover && (
                          <button
                            type="button"
                            onClick={() => setActiveTab('image')}
                            className="text-[11px] font-semibold text-blue-600 hover:underline shrink-0 cursor-pointer"
                          >
                            Sửa
                          </button>
                        )}
                      </div>

                      {/* 4. Opening Envelope / Intro Info */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2 min-w-0">
                          {checklist.envelopeReady ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          ) : (
                            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                          )}
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-stone-900 dark:text-stone-100 leading-snug">
                              {checklist.envelopeReady
                                ? 'Đã sửa thông tin hiệu ứng mở màn'
                                : 'Chưa đồng bộ tên trên màn mở thiệp'}
                            </div>
                            <p className="text-[11px] text-stone-500 dark:text-stone-400 leading-snug">
                              {checklist.envelopeReady
                                ? 'Tên, ngày trên màn mở thiệp đã khác của mẫu.'
                                : 'Gắn Hồ sơ cưới để cập nhật tên trên phong bì mở màn.'}
                            </p>
                          </div>
                        </div>
                        {!checklist.envelopeReady && (
                          <button
                            type="button"
                            onClick={() => setProfileModalOpen(true)}
                            className="text-[11px] font-semibold text-blue-600 hover:underline shrink-0 cursor-pointer"
                          >
                            Sửa
                          </button>
                        )}
                      </div>

                      {/* 5. Wedding Date */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2 min-w-0">
                          {checklist.formattedWeddingDate ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          ) : (
                            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                          )}
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-stone-900 dark:text-stone-100">
                              {checklist.formattedWeddingDate
                                ? `Ngày cưới ${checklist.formattedWeddingDate}`
                                : 'Chưa thiết lập ngày cưới'}
                            </div>
                            <p className="text-[11px] text-stone-500 dark:text-stone-400 leading-snug">
                              Ngày lấy từ Hồ sơ cưới hoặc Đếm ngược trên thiệp.
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setProfileModalOpen(true)}
                          className="text-[11px] font-semibold text-blue-600 hover:underline shrink-0 cursor-pointer"
                        >
                          Sửa
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* Invitation Card Info */}
          <div className="space-y-3">
            <span className="text-[11px] font-semibold text-rose-500 uppercase tracking-wider block">
              | Thông tin thiệp
            </span>
            <div className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-stone-200 dark:border-stone-700 bg-stone-100 dark:bg-stone-800 shadow-sm flex items-center justify-center">
              <Image
                src="/assets/wedding/templates/c165/photo_01.webp"
                alt="Thiệp cưới cover"
                fill
                className="object-cover opacity-90"
              />
              <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-white">
                <span className="font-serif italic text-lg tracking-wide">LoveStory</span>
                <span className="text-[10px] text-stone-300">Make your love story.</span>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-stone-50 dark:bg-stone-850 border border-stone-200 dark:border-stone-700/80 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-stone-500 font-bold uppercase tracking-wider">
                  Mẫu đang mở
                </span>
                {currentTemplateSlug && (
                  <span className="text-[9px] font-bold text-purple-600 bg-purple-50 dark:bg-purple-950/60 px-1.5 py-0.5 rounded-full border border-purple-200 dark:border-purple-800">
                    Kho hệ thống
                  </span>
                )}
              </div>
              <h4 className="font-bold text-xs text-stone-900 dark:text-white">
                {canvas.title || 'Thiết kế chưa đặt tên'}
              </h4>
              {currentTemplateSlug && (
                <p className="text-[10px] text-purple-600 dark:text-purple-400 font-mono">
                  Slug: /{currentTemplateSlug}
                </p>
              )}
              <button
                onClick={() => {
                  const newTitle = prompt('Nhập tên thiệp cưới:', canvas.title);
                  if (newTitle && newTitle.trim()) setCanvasTitle(newTitle.trim());
                }}
                className="text-[11px] text-rose-500 hover:underline font-medium block pt-0.5 cursor-pointer"
              >
                ✏️ Đổi tên hiển thị thiệp
              </button>
              <div className="pt-2 space-y-1">
                <label className="text-[10px] font-semibold text-stone-600 dark:text-stone-400 block">
                  Mô tả ngắn khi chia sẻ (Zalo / Facebook)
                </label>
                <textarea
                  ref={descInputRef}
                  rows={2}
                  value={canvas.description || ''}
                  onChange={(e) => setCanvasDescription(e.target.value)}
                  placeholder="VD: Trân trọng kính mời bạn tới dự bữa tiệc chung vui cùng chúng mình..."
                  className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl px-2.5 py-1.5 text-[11px] text-stone-900 dark:text-stone-100 outline-none focus:border-rose-500 resize-none"
                />
              </div>
            </div>

            {/* AI CHỈNH SỬA TOÀN THIỆP (Admin-only) */}
            {isAdmin && (() => {
              const runCanvasAi = async (promptOverride?: string) => {
                if (isRunningCanvasAi) return;
                const effectivePrompt = (promptOverride ?? aiCanvasPrompt).trim();
                if (!effectivePrompt) return;
                if (promptOverride !== undefined) setAiCanvasPrompt(promptOverride);

                setIsRunningCanvasAi(true);
                setAiCanvasError(null);
                setAiCanvasChanges([]);
                try {
                  const res = await fetch('/api/ai/studio-design', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      mode: 'edit_canvas',
                      prompt: effectivePrompt,
                      canvasWidth: canvas.width,
                      currentConfig: { background: canvas.background, fallingEffect: canvas.fallingEffect },
                      currentElements: elements,
                    }),
                  });
                  const data = await res.json();
                  if (!res.ok || !data.success) {
                    throw new Error(data.message || 'Không thể chỉnh sửa toàn thiệp');
                  }
                  if (data.canvasPatch?.background) {
                    setCanvasBackground(data.canvasPatch.background);
                  }
                  if (data.canvasPatch?.fallingEffect) {
                    setFallingEffect(data.canvasPatch.fallingEffect);
                  }
                  if (Array.isArray(data.elementPatches) && data.elementPatches.length > 0) {
                    updateElementsBatch(data.elementPatches, true);
                  }
                  setAiCanvasChanges(Array.isArray(data.appliedChanges) ? data.appliedChanges : ['Đã đồng bộ toàn thiệp']);
                  setAiCanvasModelUsed(data.modelUsed || 'AI');
                } catch (err: unknown) {
                  setAiCanvasError(err instanceof Error ? err.message : 'Lỗi kết nối AI');
                } finally {
                  setIsRunningCanvasAi(false);
                }
              };

              const canvasPresets = [
                { label: 'Editorial 2026', prompt: 'Đồng bộ toàn thiệp phong cách Editorial Vogue sắc nét, nền trắng ngà, căn giữa các khối' },
                { label: 'Pastel + Hoa rơi', prompt: 'Đổi tông pastel dịu ngọt, bật cánh hoa rơi và hiệu ứng fade-in cho các khối' },
                { label: 'Căn giữa tất cả', prompt: 'Căn giữa đồng bộ toàn bộ văn bản, ảnh và tiện ích trên thiệp' },
                { label: 'Dạ tiệc Nocturne', prompt: 'Chuyển toàn thiệp sang phong cách Nocturne nền tối sang trọng ánh vàng' },
              ];

              return (
                <div className="p-3 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 space-y-2 shadow-2xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-rose-700 dark:text-rose-300 uppercase tracking-wide flex items-center gap-1.5 whitespace-nowrap">
                      <Sparkles className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                      <span>AI Sửa Toàn Thiệp</span>
                    </span>
                    {aiCanvasModelUsed && (
                      <span className="text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded-full bg-emerald-600 text-white max-w-[96px] truncate whitespace-nowrap">
                        {aiCanvasModelUsed.replace('-preview', '')}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {canvasPresets.map((p) => (
                      <button
                        key={p.label}
                        type="button"
                        disabled={isRunningCanvasAi}
                        onClick={() => runCanvasAi(p.prompt)}
                        className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-stone-100 hover:bg-stone-200 text-stone-800 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700 border border-stone-200/80 dark:border-stone-700 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={aiCanvasPrompt}
                      onChange={(e) => setAiCanvasPrompt(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          runCanvasAi();
                        }
                      }}
                      placeholder="VD: Căn giữa toàn bộ, tone ấm..."
                      className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-[11px] text-stone-800 dark:text-stone-100 outline-none focus:border-rose-500"
                    />
                    <button
                      type="button"
                      disabled={isRunningCanvasAi || !aiCanvasPrompt.trim()}
                      onClick={() => runCanvasAi()}
                      className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold shrink-0 flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      {isRunningCanvasAi ? <Loader2 className="w-3 h-3 animate-spin" /> : <Wand2 className="w-3 h-3" />}
                      <span>{isRunningCanvasAi ? 'Đang sửa' : 'Áp dụng'}</span>
                    </button>
                  </div>

                  {aiCanvasError && (
                    <p className="text-[10px] text-rose-700 dark:text-rose-300 font-medium">{aiCanvasError}</p>
                  )}

                  {aiCanvasChanges.length > 0 && (
                    <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-1">
                      {aiCanvasChanges.map((item, i) => (
                        <div key={i} className="flex items-start gap-1.5 text-[10px] text-emerald-800 dark:text-emerald-200">
                          <Check className="w-3 h-3 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Wedding Profile Quick Manager */}
            <div className="p-3 rounded-2xl bg-stone-50 dark:bg-stone-850 border border-stone-200 dark:border-stone-700/80 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-stone-500 font-bold uppercase tracking-wider">Hồ sơ cưới</span>
                {weddingProfile.isLinked ? (
                  <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                    Đã gắn
                  </span>
                ) : (
                  <span className="text-[9px] font-medium text-stone-400 bg-stone-200/60 dark:bg-stone-800 px-1.5 py-0.5 rounded-full">
                    Chưa gắn
                  </span>
                )}
              </div>
              <p className="text-xs font-semibold text-stone-800 dark:text-stone-200">
                {weddingProfile.isLinked
                  ? resolveCoupleNames(weddingProfile).coupleNames
                  : 'Chưa gắn hồ sơ cô dâu chú rể'}
              </p>
              {weddingProfile.isLinked ? (
                <div className="space-y-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      applyWeddingProfileToCanvas(weddingProfile);
                      const names = resolveCoupleNames(weddingProfile).coupleNames;
                      setProfileAppliedToast(`✓ Đã điền thông tin ${names} lên thiệp!`);
                      setTimeout(() => setProfileAppliedToast(null), 3500);
                    }}
                    className="w-full py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>⚡ Điền Vào Thiệp Ngay</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setProfileModalOpen(true)}
                    className="w-full py-1.5 px-3 rounded-xl bg-white dark:bg-stone-800 hover:bg-stone-100 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-700 text-[11px] font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>✏️ Sửa hồ sơ cưới</span>
                  </button>
                  {profileAppliedToast && (
                    <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-semibold flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{profileAppliedToast}</span>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setProfileModalOpen(true)}
                  className="w-full py-1.5 px-3 rounded-xl bg-purple-50 hover:bg-purple-100 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 text-[11px] font-semibold transition-colors flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-purple-500" />
                  <span>Tạo hồ sơ cưới nhanh</span>
                </button>
              )}
            </div>
          </div>

          {/* Category Dropdown */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium text-stone-600 dark:text-stone-400">
              Danh mục *
            </label>
            <select
              className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl px-3 py-2 text-xs font-medium outline-none focus:ring-1 focus:ring-rose-500"
              defaultValue="Thiệp cưới"
            >
              <option value="Thiệp cưới">Thiệp cưới</option>
              <option value="Sinh nhật">Sinh nhật</option>
              <option value="Sự kiện">Sự kiện</option>
              <option value="Kỷ niệm">Kỷ niệm</option>
            </select>
          </div>

          {/* Status Dropdown */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium text-stone-600 dark:text-stone-400">
              Trạng thái
            </label>
            <select
              className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl px-3 py-2 text-xs font-medium outline-none focus:ring-1 focus:ring-rose-500"
              defaultValue="Công khai"
            >
              <option value="Công khai">Công khai</option>
              <option value="Bản nháp">Bản nháp</option>
              <option value="Riêng tư">Riêng tư (Chỉ khách mời có link)</option>
            </select>
          </div>

          {/* Canvas Background Color Quick Palette with Document Colors & Recent Colors */}
          <div className="pt-2 border-t border-stone-200 dark:border-stone-800">
            <StudioColorPalette
              currentColor={canvas.background || '#ffffff'}
              onChange={(hex) => setCanvasBackground(hex)}
              elements={elements}
              canvasBackground={canvas.background}
              label="Màu nền toàn thiệp"
            />
          </div>

          <div className="pt-2 border-t border-stone-200 dark:border-stone-800">
            <CanvasBackgroundImageControls />
          </div>

          {/* General Accordions */}
          <div className="space-y-2 pt-2 border-t border-stone-200 dark:border-stone-800">
            {/* Hiển thị */}
            <div className="border border-stone-200 dark:border-stone-700 rounded-xl overflow-hidden">
              <button
                onClick={() => toggleSection('display')}
                className="w-full px-3 py-2.5 flex items-center justify-between text-left font-semibold text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800/60"
              >
                <span>Hiển thị</span>
                {openSections.display ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              </button>
              {openSections.display && (
                <div className="p-3 bg-stone-50/60 dark:bg-stone-800/40 space-y-3 border-t border-stone-200 dark:border-stone-700">
                  <div className="space-y-1.5">
                    <label className="flex items-center justify-between cursor-pointer">
                      <span className="font-medium">Mở màn phong bì</span>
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
                        className="rounded text-rose-500 focus:ring-rose-500"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setActiveTab('effect')}
                      className="w-full py-1 px-2 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-[11px] text-rose-600 dark:text-rose-400 font-semibold hover:bg-rose-100 transition-colors flex items-center justify-between"
                    >
                      <span>Mẫu bìa: {canvas.envelopeCover?.coverId || 'Mặc định'}</span>
                      <span className="underline">Đổi mẫu ➔</span>
                    </button>
                  </div>

                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="font-medium">Hiệu ứng hoa rơi</span>
                    <input
                      type="checkbox"
                      checked={canvas.fallingEffect?.enabled ?? true}
                      onChange={(e) =>
                        setFallingEffect({
                          enabled: e.target.checked,
                          type: canvas.fallingEffect?.type || 'snow',
                        })
                      }
                      className="rounded text-rose-500 focus:ring-rose-500"
                    />
                  </label>

                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="font-medium">Trình phát nhạc nền</span>
                    <input
                      type="checkbox"
                      defaultChecked
                      className="rounded text-rose-500 focus:ring-rose-500"
                    />
                  </label>
                </div>
              )}
            </div>

            {/* Tương tác */}
            <div className="border border-stone-200 dark:border-stone-700 rounded-xl overflow-hidden">
              <button
                onClick={() => toggleSection('interaction')}
                className="w-full px-3 py-2.5 flex items-center justify-between text-left font-semibold text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800/60"
              >
                <span>Tương tác</span>
                {openSections.interaction ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              </button>
              {openSections.interaction && (
                <div className="p-3 bg-stone-50/60 dark:bg-stone-800/40 space-y-2 border-t border-stone-200 dark:border-stone-700">
                  <label className="flex items-center justify-between">
                    <span>Xác nhận tham dự (RSVP)</span>
                    <input type="checkbox" defaultChecked className="rounded text-rose-500" />
                  </label>
                  <label className="flex items-center justify-between">
                    <span>Hộp mừng cưới VietQR</span>
                    <input type="checkbox" defaultChecked className="rounded text-rose-500" />
                  </label>
                  <label className="flex items-center justify-between">
                    <span>Sổ lời chúc online</span>
                    <input type="checkbox" defaultChecked className="rounded text-rose-500" />
                  </label>
                </div>
              )}
            </div>

            {/* Tùy chọn khác */}
            <div className="border border-stone-200 dark:border-stone-700 rounded-xl overflow-hidden">
              <button
                onClick={() => toggleSection('other')}
                className="w-full px-3 py-2.5 flex items-center justify-between text-left font-semibold text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800/60"
              >
                <span>Tùy chọn khác</span>
                {openSections.other ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              </button>
              {openSections.other && (
                <div className="p-3 bg-stone-50/60 dark:bg-stone-800/40 space-y-2 border-t border-stone-200 dark:border-stone-700">
                  <label className="flex items-center justify-between">
                    <span>Đặt mật khẩu thiệp</span>
                    <input type="checkbox" className="rounded text-rose-500" />
                  </label>
                  <label className="flex items-center justify-between">
                    <span>Ẩn tên trên Google tìm kiếm</span>
                    <input type="checkbox" className="rounded text-rose-500" />
                  </label>
                </div>
              )}
            </div>
          </div>

          {/* Layer & Individual Lock Manager */}
          <div className="p-3 rounded-2xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-stone-600 dark:text-stone-300" />
                <span className="text-[11px] font-bold text-stone-800 dark:text-stone-100 uppercase tracking-wider">
                  Lớp & Khoá phần tử ({elements.length})
                </span>
              </div>
              {elements.some((e) => e.isLocked) && (
                <button
                  type="button"
                  onClick={() =>
                    setElementsLocked(
                      elements.filter((e) => e.isLocked).map((e) => e.id),
                      false
                    )
                  }
                  className="text-[10px] font-semibold text-amber-700 hover:underline"
                >
                  Mở khoá tất cả
                </button>
              )}
            </div>

            {elements.length === 0 ? (
              <p className="text-[11px] text-stone-400 text-center py-2">
                Chưa có phần tử nào trên thiệp
              </p>
            ) : (
              <div className="space-y-1 max-h-64 overflow-y-auto pr-0.5">
                {[...elements]
                  .sort((a, b) => (b.zIndex || 0) - (a.zIndex || 0))
                  .map((el) => {
                    return (
                      <div
                        key={el.id}
                        className={`px-2 py-1.5 rounded-xl border flex items-center justify-between gap-2 text-[11px] transition-colors ${
                          el.isLocked
                            ? 'bg-amber-50/70 dark:bg-amber-950/20 border-amber-200/80 dark:border-amber-800/60'
                            : 'bg-stone-50/70 dark:bg-stone-800/50 border-stone-200/70 dark:border-stone-700/60 hover:bg-stone-100 dark:hover:bg-stone-800'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => selectElement(el.id)}
                          className="flex items-center gap-1.5 min-w-0 flex-1 text-left"
                          title={el.groupId ? 'Nhóm phần tử (bấm để chọn cả nhóm)' : 'Bấm để chọn phần tử này'}
                        >
                          {el.groupId && <Group className="w-3 h-3 text-indigo-500 shrink-0" />}
                          <span className="truncate font-medium text-stone-800 dark:text-stone-200">
                            {formatElementShortLabel(el)}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => updateElement(el.id, { isLocked: !el.isLocked }, true)}
                          className={`p-1 rounded-lg shrink-0 transition-colors ${
                            el.isLocked
                              ? 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                              : 'text-stone-400 hover:text-stone-700 hover:bg-stone-200/70'
                          }`}
                          title={el.isLocked ? 'Mở khoá phần tử này' : 'Khoá riêng phần tử này (chống kéo nhầm)'}
                        >
                          {el.isLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* =========================================================================
            CASE 2: ELEMENT SELECTED (CLEAN 5-TAB COMPACT INSPECTOR)
        ========================================================================= */
        <div className="flex flex-1 min-h-0 h-full overflow-hidden">
          {/* Main Tab Content Scroll Area */}
          <div className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden p-3.5 space-y-3.5">
            {/* Compact Header matching reference: "Ảnh: image" / "Văn bản: text" */}
            <div className="flex items-center justify-between pb-2.5 border-b border-stone-200 dark:border-stone-800">
              <div className="min-w-0">
                <h3 className="text-xs font-bold text-stone-900 dark:text-white truncate">
                  {selectedElement.type === 'text'
                    ? 'Văn bản: text'
                    : selectedElement.type === 'image'
                    ? 'Ảnh: image'
                    : selectedElement.type === 'graphic'
                    ? 'Đồ họa: graphic'
                    : selectedElement.type === 'shape'
                    ? 'Hình dạng: shape'
                    : `Tiện ích: ${selectedElement.widgetType || 'widget'}`}
                </h3>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => updateElement(selectedElement.id, { isLocked: !selectedElement.isLocked }, true)}
                  className={`px-2 py-1 rounded-lg transition-colors flex items-center gap-1 text-[11px] font-semibold ${
                    selectedElement.isLocked
                      ? 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                      : 'bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200'
                  }`}
                  title={selectedElement.isLocked ? 'Mở khóa riêng đối tượng này' : 'Khóa riêng đối tượng này để không kéo nhầm'}
                >
                  {selectedElement.isLocked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                  <span>{selectedElement.isLocked ? 'Đã khoá' : 'Khoá'}</span>
                </button>
                <button
                  onClick={() => duplicateElement(selectedElement.id)}
                  className="p-1 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-500 hover:text-stone-900"
                  title="Nhân bản"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => removeElement(selectedElement.id)}
                  className="p-1 rounded-lg hover:bg-red-50 text-red-500"
                  title="Xóa phần tử"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {selectedElement.groupId && (() => {
              const siblings = elements.filter((e) => e.groupId === selectedElement.groupId);
              if (siblings.length <= 1) return null;
              return (
                <div className="px-2.5 py-2 rounded-xl bg-indigo-50/80 dark:bg-indigo-950/30 border border-indigo-200/80 dark:border-indigo-800/60 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0 text-[11px] font-semibold text-indigo-800 dark:text-indigo-200">
                    <Group className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Đang thuộc Nhóm ({siblings.length} khối)</span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => selectElement(selectedElement.id)}
                      className="px-2 py-0.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-semibold transition-colors"
                    >
                      Chọn cả nhóm
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        selectElement(selectedElement.id);
                        ungroupSelectedElements();
                      }}
                      className="p-1 rounded-lg hover:bg-indigo-100 text-indigo-700 dark:text-indigo-300"
                      title="Rã nhóm"
                    >
                      <Ungroup className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })()}

            {/* AI CHỈNH SỬA TOÀN DIỆN (Admin-only — Hoạt động với Văn bản, Ảnh, Đồ họa, Hình dạng & Tiện ích) */}
            {isAdmin && (() => {
              const wTypeCur = selectedElement.widgetType || '';
              const activeWidgetStyleList =
                selectedElement.type === 'widget'
                  ? (WIDGET_STYLES_MAP[wTypeCur] || []).map((s) => ({ id: s.id, name: s.name }))
                  : [];

              const runElementAiEdit = async (promptOverride?: string) => {
                if (isRunningAiEdit || !selectedElement) return;
                const effectivePrompt = (promptOverride ?? aiEditPrompt).trim();
                if (!effectivePrompt) return;
                if (promptOverride !== undefined) setAiEditPrompt(promptOverride);

                setIsRunningAiEdit(true);
                setAiEditError(null);
                setAiEditChanges([]);

                const snapshot: Partial<CanvasElement> = {
                  x: selectedElement.x,
                  y: selectedElement.y,
                  width: selectedElement.width,
                  height: selectedElement.height,
                  opacity: selectedElement.opacity,
                  rotation: selectedElement.rotation,
                  text: selectedElement.text,
                  fontFamily: selectedElement.fontFamily,
                  fontSize: selectedElement.fontSize,
                  color: selectedElement.color,
                  fontWeight: selectedElement.fontWeight,
                  fontStyle: selectedElement.fontStyle,
                  textAlign: selectedElement.textAlign,
                  letterSpacing: selectedElement.letterSpacing,
                  lineHeight: selectedElement.lineHeight,
                  foilEffect: selectedElement.foilEffect,
                  textEffect: selectedElement.textEffect,
                  isCurved: selectedElement.isCurved,
                  curvature: selectedElement.curvature,
                  strokeColor: selectedElement.strokeColor,
                  strokeWidth: selectedElement.strokeWidth,
                  textGlowColor: selectedElement.textGlowColor,
                  borderRadius: selectedElement.borderRadius,
                  fillColor: selectedElement.fillColor,
                  borderColor: selectedElement.borderColor,
                  borderWidth: selectedElement.borderWidth,
                  overlayColor: selectedElement.overlayColor,
                  overlayOpacity: selectedElement.overlayOpacity,
                  filter: selectedElement.filter,
                  shadow: selectedElement.shadow,
                  animation: selectedElement.animation,
                  continuousAnimation: selectedElement.continuousAnimation,
                  widgetConfig: selectedElement.widgetConfig ? { ...selectedElement.widgetConfig } : undefined,
                };
                setPreAiElementSnapshot({ id: selectedElement.id, data: snapshot });

                try {
                  const res = await fetch('/api/ai/studio-design', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      mode: 'edit_element',
                      prompt: effectivePrompt,
                      element: selectedElement,
                      canvasBackground: canvas.background,
                      canvasWidth: canvas.width,
                      availableStyles: activeWidgetStyleList,
                    }),
                  });
                  const data = await res.json();
                  if (!res.ok || !data.success || !data.elementPatch) {
                    throw new Error(data.message || 'Không thể áp dụng chỉnh sửa AI');
                  }
                  updateElement(selectedElement.id, data.elementPatch, true);
                  if (data.elementPatch.animation || data.elementPatch.continuousAnimation) {
                    triggerPreviewAnim();
                  }
                  setAiEditChanges(Array.isArray(data.appliedChanges) ? data.appliedChanges : ['Đã cập nhật phần tử']);
                  setAiEditModelUsed(data.modelUsed || 'AI');
                } catch (err: unknown) {
                  setAiEditError(err instanceof Error ? err.message : 'Lỗi kết nối AI');
                } finally {
                  setIsRunningAiEdit(false);
                }
              };

              const quickChips =
                selectedElement.type === 'text'
                  ? [
                      { label: 'Ép kim Champagne', prompt: 'Áp dụng hiệu ứng ép kim Champagne sang trọng, căn giữa và thêm hiệu ứng fade-in' },
                      { label: 'Phát sáng Neon', prompt: 'Bật hiệu ứng chữ phát sáng Neon nhẹ lung linh, font bay bổng và căn giữa' },
                      { label: 'Nổi khối 3D', prompt: 'Tạo hiệu ứng chữ nổi khối 3D ấn tượng, font Serif sang trọng' },
                      { label: 'Viền rỗng Vogue', prompt: 'Chuyển chữ sang kiểu viền rỗng Outline tạp chí thời trang Editorial' },
                    ]
                  : selectedElement.type === 'image'
                  ? [
                      { label: 'Lọc Hàn Quốc', prompt: 'Áp dụng bộ lọc pastel Hàn Quốc sáng trong, bo góc mềm 20px và bóng mịn' },
                      { label: 'Film Vintage', prompt: 'Màu phim điện ảnh nhẹ, bo góc tinh tế và thêm hiệu ứng xuất hiện fade-in' },
                      { label: 'Bo vòm + Bóng nổi', prompt: 'Bo tròn mềm mại, đổ bóng nổi khối sang trọng và căn giữa khung' },
                      { label: 'Chuyển động nhẹ', prompt: 'Thêm hiệu ứng zoom-in mượt và chuyển động bồng bềnh nhẹ' },
                    ]
                  : selectedElement.type === 'widget'
                  ? [
                      { label: 'Chữ trang trọng + Kính mờ', prompt: 'Viết lại tiêu đề và lời mời trang trọng hơn, chuyển nền kính mờ Glassmorphism nổi khối, bo góc mềm và thêm hiệu ứng fade-in' },
                      { label: 'Editorial + Căn giữa', prompt: 'Chuyển sang phong cách Editorial Vogue trắng sứ viền mảnh sắc nét, font Cormorant Garamond, căn giữa chuẩn khung' },
                      { label: 'Ấm áp + Hiệu ứng', prompt: 'Viết lại lời nhắn ấm áp chân thành, tông Quiet Luxury thanh lịch và thêm hiệu ứng slide-up' },
                      { label: 'Nocturne sang trọng', prompt: 'Phong cách Dạ tiệc Nocturne nền tối sâu thẳm, chữ sáng, điểm nhấn vàng champagne phát sáng' },
                    ]
                  : [
                      { label: 'Vàng Champagne', prompt: 'Đổi sang tông vàng champagne sang trọng, đổ bóng mịn và căn giữa' },
                      { label: 'Mờ nhẹ + Fade', prompt: 'Giảm nhẹ độ đậm cho tinh tế và thêm hiệu ứng xuất hiện fade-in' },
                      { label: 'Bồng bềnh nhẹ', prompt: 'Thêm chuyển động bồng bềnh floating nhẹ nhàng thu hút ánh nhìn' },
                    ];

              return (
                <div className="rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/70 dark:bg-stone-800/60 overflow-hidden">
                  <div className="px-2.5 py-2 flex items-center justify-between gap-2 bg-white dark:bg-stone-900 border-b border-stone-200/80 dark:border-stone-700/80">
                    <button
                      type="button"
                      onClick={() => setAiEditExpanded((v) => !v)}
                      className="flex items-center gap-1.5 text-[11px] font-bold text-rose-700 dark:text-rose-300 uppercase tracking-wide cursor-pointer min-w-0"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                      <span className="truncate">AI Sửa Toàn Diện</span>
                      {aiEditExpanded ? <ChevronDown className="w-3 h-3 shrink-0" /> : <ChevronRight className="w-3 h-3 shrink-0" />}
                    </button>
                    <div className="flex items-center gap-1 shrink-0">
                      {aiEditModelUsed && (
                        <span className="text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded-full bg-emerald-600 text-white max-w-[88px] truncate whitespace-nowrap">
                          {aiEditModelUsed.replace('-preview', '')}
                        </span>
                      )}
                      {preAiElementSnapshot && preAiElementSnapshot.id === selectedElement.id && (
                        <button
                          type="button"
                          onClick={() => {
                            updateElement(selectedElement.id, preAiElementSnapshot.data, true);
                            setAiEditChanges([]);
                            setPreAiElementSnapshot(null);
                          }}
                          className="text-[10px] font-semibold px-1.5 py-0.5 rounded border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-200 hover:bg-stone-100 cursor-pointer"
                          title="Hoàn tác thay đổi AI vừa áp dụng"
                        >
                          Hoàn tác
                        </button>
                      )}
                    </div>
                  </div>

                  {aiEditExpanded && (
                    <div className="p-2.5 space-y-2">
                      <div className="flex flex-wrap gap-1">
                        {quickChips.map((chip) => (
                          <button
                            key={chip.label}
                            type="button"
                            disabled={isRunningAiEdit}
                            onClick={() => runElementAiEdit(chip.prompt)}
                            className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-white hover:bg-stone-200 text-stone-800 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700 border border-stone-200 dark:border-stone-700 transition-colors cursor-pointer disabled:opacity-50"
                          >
                            {chip.label}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={aiEditPrompt}
                          onChange={(e) => setAiEditPrompt(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              runElementAiEdit();
                            }
                          }}
                          placeholder="Ra lệnh sửa chữ, màu, cỡ, căn lề, hiệu ứng..."
                          className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-[11px] text-stone-800 dark:text-stone-100 outline-none focus:border-rose-500"
                        />
                        <button
                          type="button"
                          disabled={isRunningAiEdit || !aiEditPrompt.trim()}
                          onClick={() => runElementAiEdit()}
                          className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold shrink-0 flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        >
                          {isRunningAiEdit ? <Loader2 className="w-3 h-3 animate-spin" /> : <Wand2 className="w-3 h-3" />}
                          <span>{isRunningAiEdit ? 'Đang sửa' : 'AI Sửa'}</span>
                        </button>
                      </div>

                      {aiEditError && (
                        <p className="text-[10px] text-rose-700 dark:text-rose-300 font-medium">{aiEditError}</p>
                      )}

                      {aiEditChanges.length > 0 && (
                        <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-1">
                          {aiEditChanges.map((item, i) => (
                            <div key={i} className="flex items-start gap-1.5 text-[10px] text-emerald-800 dark:text-emerald-200 leading-snug">
                              <Check className="w-3 h-3 text-emerald-600 shrink-0 mt-0.5" />
                              <span>{item}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })()}

          {inspectorTab === 'position' && (
          <div className="space-y-3.5">

          {/* Overlapping Layers Quick Switcher (Chọn nhanh lớp đè bên dưới) */}
          {(() => {
            const overlappingWithCurrent = elements
              .filter(
                (other) =>
                  other.id !== selectedElement.id &&
                  !other.isLocked &&
                  !hiddenElementIds?.includes(other.id) &&
                  !(
                    other.x >= selectedElement.x + selectedElement.width ||
                    other.x + other.width <= selectedElement.x ||
                    other.y >= selectedElement.y + selectedElement.height ||
                    other.y + other.height <= selectedElement.y
                  )
              )
              .sort((a, b) => (b.zIndex || 0) - (a.zIndex || 0));

            if (overlappingWithCurrent.length === 0) return null;

            return (
              <div className="p-3 bg-blue-50/70 dark:bg-blue-950/40 rounded-2xl border border-blue-200 dark:border-blue-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-blue-700 dark:text-blue-300 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" />
                    <span>Có {overlappingWithCurrent.length} lớp đè cùng vị trí</span>
                  </span>
                </div>
                <p className="text-[10px] text-blue-600/80 dark:text-blue-400 leading-tight">
                  Bấm để chọn ngay lớp đè bên dưới mà không cần di chuyển đối tượng:
                </p>
                <div className="space-y-1">
                  {overlappingWithCurrent.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectElement(item.id)}
                      className="w-full flex items-center justify-between p-2 rounded-xl bg-white dark:bg-stone-900 border border-blue-200/60 dark:border-blue-800/60 hover:border-blue-400 text-left text-xs font-semibold text-stone-800 dark:text-stone-200 transition-all hover:scale-[1.01]"
                    >
                      <span className="truncate">
                        {item.type === 'text'
                          ? `"${item.text?.slice(0, 22) || 'Văn bản'}"`
                          : item.type === 'image'
                          ? 'Ảnh cưới'
                          : item.type === 'graphic'
                          ? 'Đồ họa'
                          : item.type === 'shape'
                          ? 'Hình khối'
                          : 'Tiện ích'}
                      </span>
                      <span className="text-[10px] text-blue-500 font-mono shrink-0 ml-2">
                        Chọn lớp này ➔
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* Push-Down & Vertical Spacing Control (Chế độ đẩy chèn mục vào giữa) */}
          <div className="p-3 bg-stone-50 dark:bg-stone-850 rounded-2xl border border-stone-200 dark:border-stone-700/80 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-stone-700 dark:text-stone-300 font-semibold text-xs">
                <MoveVertical className="w-3.5 h-3.5 text-blue-600" />
                <span>Khoảng cách &amp; Đẩy vị trí</span>
              </div>
              <button
                type="button"
                onClick={() => setAutoPushDown(!autoPushDown)}
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border transition-all ${
                  autoPushDown
                    ? 'bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-950/60 dark:border-blue-800'
                    : 'bg-stone-100 text-stone-400 border-stone-200 dark:bg-stone-800 dark:border-stone-700'
                }`}
                title="Tự động dãn cách khi chèn mục mới vào giữa"
              >
                Tự đẩy: {autoPushDown ? 'BẬT' : 'TẮT'}
              </button>
            </div>

            <p className="text-[10px] text-stone-500 leading-tight">
              Đẩy các mục bên dưới xuống để tạo khoảng trống chèn nội dung vào giữa không bị đè lên nhau.
            </p>

            <button
              type="button"
              onClick={() => {
                const pushAmount = (selectedElement.height || 100) + 24;
                pushElementsBelow(selectedElement.y + selectedElement.height - 10, pushAmount, true);
              }}
              className="w-full py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-xs transition-all active:scale-98"
            >
              <ArrowDownToLine className="w-3.5 h-3.5" />
              <span>Đẩy các mục dưới xuống (+{(selectedElement.height || 100) + 24}px)</span>
            </button>

            <div className="grid grid-cols-4 gap-1.5 pt-0.5">
              <button
                type="button"
                onClick={() => pushElementsBelow(selectedElement.y + selectedElement.height - 10, 50, true)}
                className="py-1 px-1.5 rounded-lg bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-[10px] font-semibold text-stone-700 dark:text-stone-300 hover:border-blue-400 transition-colors"
                title="Đẩy các mục dưới xuống thêm 50px"
              >
                +50px
              </button>
              <button
                type="button"
                onClick={() => pushElementsBelow(selectedElement.y + selectedElement.height - 10, 100, true)}
                className="py-1 px-1.5 rounded-lg bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-[10px] font-semibold text-stone-700 dark:text-stone-300 hover:border-blue-400 transition-colors"
                title="Đẩy các mục dưới xuống thêm 100px"
              >
                +100px
              </button>
              <button
                type="button"
                onClick={() => pushElementsBelow(selectedElement.y + selectedElement.height - 10, 200, true)}
                className="py-1 px-1.5 rounded-lg bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-[10px] font-semibold text-stone-700 dark:text-stone-300 hover:border-blue-400 transition-colors"
                title="Đẩy các mục dưới xuống thêm 200px"
              >
                +200px
              </button>
              <button
                type="button"
                onClick={() => pushElementsBelow(selectedElement.y + selectedElement.height - 10, -50, true)}
                className="py-1 px-1.5 rounded-lg bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-[10px] font-semibold text-stone-500 hover:text-stone-800 hover:border-stone-400 transition-colors flex items-center justify-center gap-0.5"
                title="Kéo các mục dưới lên bớt 50px"
              >
                <ArrowUpToLine className="w-2.5 h-2.5" />
                <span>-50px</span>
              </button>
            </div>
          </div>

          {/* Kích thước & Vị trí (Dimensions, Resizing & Positioning) */}
          <div className="p-3 bg-stone-50 dark:bg-stone-850 rounded-2xl border border-stone-200 dark:border-stone-700/80 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-stone-700 dark:text-stone-300 font-semibold text-xs">
                <Maximize2 className="w-3.5 h-3.5 text-rose-500" />
                <span>Kích thước &amp; Vị trí</span>
              </div>
              <button
                type="button"
                onClick={() => setLockRatio(!lockRatio)}
                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border transition-all flex items-center gap-1 ${
                  lockRatio
                    ? 'bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-950/60 dark:border-rose-800'
                    : 'bg-white text-stone-400 border-stone-200 dark:bg-stone-800 dark:border-stone-700'
                }`}
                title="Khóa tỉ lệ khung hình khi kéo dãn"
              >
                {lockRatio ? <Lock className="w-2.5 h-2.5" /> : <Unlock className="w-2.5 h-2.5" />}
                <span>{lockRatio ? 'Khóa tỉ lệ' : 'Tự do'}</span>
              </button>
            </div>

            {/* Width & Height inputs */}
            <div className="grid grid-cols-2 gap-2">
              {/* Width */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[10px] text-stone-500 font-medium">
                  <span>Rộng (W)</span>
                  <span className="font-mono">{Math.round(selectedElement.width)}px</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      const newW = Math.max(20, Math.round(selectedElement.width - 20));
                      const updates: any = { width: newW };
                      if (lockRatio && selectedElement.width > 0) {
                        updates.height = Math.max(20, Math.round(selectedElement.height * (newW / selectedElement.width)));
                      }
                      updateElement(selectedElement.id, updates, true);
                    }}
                    className="w-6 h-7 rounded-lg bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 flex items-center justify-center font-bold text-xs hover:bg-stone-100"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    value={Math.round(selectedElement.width)}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      if (!isNaN(val) && val >= 10) {
                        const updates: any = { width: val };
                        if (lockRatio && selectedElement.width > 0) {
                          updates.height = Math.max(20, Math.round(selectedElement.height * (val / selectedElement.width)));
                        }
                        updateElement(selectedElement.id, updates, true);
                      }
                    }}
                    className="w-full text-center py-1 rounded-lg bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-mono text-xs font-semibold focus:outline-none focus:border-rose-500"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const newW = Math.min(canvas.width * 2, Math.round(selectedElement.width + 20));
                      const updates: any = { width: newW };
                      if (lockRatio && selectedElement.width > 0) {
                        updates.height = Math.max(20, Math.round(selectedElement.height * (newW / selectedElement.width)));
                      }
                      updateElement(selectedElement.id, updates, true);
                    }}
                    className="w-6 h-7 rounded-lg bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 flex items-center justify-center font-bold text-xs hover:bg-stone-100"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Height */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[10px] text-stone-500 font-medium">
                  <span>Cao (H)</span>
                  <span className="font-mono">{Math.round(selectedElement.height)}px</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      const newH = Math.max(20, Math.round(selectedElement.height - 20));
                      const updates: any = { height: newH };
                      if (lockRatio && selectedElement.height > 0) {
                        updates.width = Math.max(20, Math.round(selectedElement.width * (newH / selectedElement.height)));
                      }
                      updateElement(selectedElement.id, updates, true);
                    }}
                    className="w-6 h-7 rounded-lg bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 flex items-center justify-center font-bold text-xs hover:bg-stone-100"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    value={Math.round(selectedElement.height)}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      if (!isNaN(val) && val >= 10) {
                        const updates: any = { height: val };
                        if (lockRatio && selectedElement.height > 0) {
                          updates.width = Math.max(20, Math.round(selectedElement.width * (val / selectedElement.height)));
                        }
                        updateElement(selectedElement.id, updates, true);
                      }
                    }}
                    className="w-full text-center py-1 rounded-lg bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-mono text-xs font-semibold focus:outline-none focus:border-rose-500"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const newH = Math.round(selectedElement.height + 20);
                      const updates: any = { height: newH };
                      if (lockRatio && selectedElement.height > 0) {
                        updates.width = Math.max(20, Math.round(selectedElement.width * (newH / selectedElement.height)));
                      }
                      updateElement(selectedElement.id, updates, true);
                    }}
                    className="w-6 h-7 rounded-lg bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 flex items-center justify-center font-bold text-xs hover:bg-stone-100"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Width Buttons */}
            <div className="flex items-center gap-1.5 pt-1">
              {[
                { label: '500px', w: 500, x: 0 },
                { label: '420px', w: 420, x: 40 },
                { label: '300px', w: 300, x: 100 },
                { label: '200px', w: 200, x: 150 },
              ].map((btn, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    const updates: any = { width: btn.w, x: btn.x };
                    if (lockRatio && selectedElement.width > 0) {
                      updates.height = Math.max(20, Math.round(selectedElement.height * (btn.w / selectedElement.width)));
                    }
                    updateElement(selectedElement.id, updates, true);
                  }}
                  className="flex-1 py-1 px-1 rounded-lg bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-[10px] font-semibold text-stone-600 dark:text-stone-300 hover:border-rose-400 hover:text-rose-600 text-center transition-colors"
                >
                  {btn.w}px
                </button>
              ))}
            </div>

            {/* Position X, Y and Center */}
            <div className="grid grid-cols-2 gap-2 pt-1.5 border-t border-stone-200 dark:border-stone-700/60">
              <div className="flex items-center gap-1.5 text-[10px]">
                <span className="text-stone-500 font-medium shrink-0">Vị trí X:</span>
                <input
                  type="number"
                  value={Math.round(selectedElement.x)}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    if (!isNaN(val)) updateElement(selectedElement.id, { x: val }, true);
                  }}
                  className="w-full text-center py-1 rounded-lg bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-mono text-xs font-semibold focus:outline-none focus:border-rose-500"
                />
              </div>
              <div className="flex items-center gap-1.5 text-[10px]">
                <span className="text-stone-500 font-medium shrink-0">Vị trí Y:</span>
                <input
                  type="number"
                  value={Math.round(selectedElement.y)}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    if (!isNaN(val)) updateElement(selectedElement.id, { y: val }, true);
                  }}
                  className="w-full text-center py-1 rounded-lg bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-mono text-xs font-semibold focus:outline-none focus:border-rose-500"
                />
              </div>
            </div>

            {selectedElement.type === 'image' && (
              <div className="pt-1.5 border-t border-stone-200 dark:border-stone-700/60 space-y-1">
                <span className="text-[10px] text-stone-500 font-medium block">Hiển thị ảnh theo khung:</span>
                <div className="grid grid-cols-3 gap-1">
                  {[
                    { id: 'cover' as const, label: 'Lấp khung' },
                    { id: 'contain' as const, label: 'Nguyên ảnh' },
                    { id: 'fill' as const, label: 'Kéo dãn' },
                  ].map((mode) => {
                    const active = (selectedElement.objectFit || 'cover') === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => updateElement(selectedElement.id, { objectFit: mode.id }, true)}
                        className={`py-1 px-1.5 rounded-lg text-[10px] font-semibold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-rose-600 text-white border-rose-600'
                            : 'bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700'
                        }`}
                      >
                        {mode.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex items-center justify-end pt-1">
              <button
                type="button"
                onClick={() => {
                  const centeredX = Math.round((canvas.width - selectedElement.width) / 2);
                  updateElement(selectedElement.id, { x: centeredX }, true);
                }}
                className="w-full py-1.5 px-2.5 rounded-lg bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-[11px] font-semibold text-stone-700 dark:text-stone-300 hover:border-rose-400 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                title="Căn giữa phần tử theo chiều ngang"
              >
                <AlignCenter className="w-3.5 h-3.5 text-rose-500" />
                <span>Căn giữa trang</span>
              </button>
            </div>
          </div>
          </div>
          )}

          {inspectorTab === 'content' && (
          <div className="space-y-3.5">
          {/* Graphic / Image Content & Sub-tabs (Ảnh | Lớp phủ | Bộ lọc) */}
          {(selectedElement.type === 'graphic' || selectedElement.type === 'image') && selectedElement.src && (
            <div className="space-y-3">
              {selectedElement.type === 'image' && (
                <div className="flex items-center gap-1 bg-stone-100 dark:bg-stone-800 p-1 rounded-xl text-[11px] font-semibold">
                  {[
                    { id: 'image' as const, label: '🖼️ Ảnh' },
                    { id: 'overlay' as const, label: '🎨 Lớp phủ' },
                    { id: 'filter' as const, label: '✨ Bộ lọc' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setImageSubTab(t.id)}
                      className={`flex-1 py-1.5 px-2 rounded-lg transition-all cursor-pointer ${
                        imageSubTab === t.id
                          ? 'bg-white dark:bg-stone-900 text-rose-600 shadow-2xs border border-stone-200 dark:border-stone-700'
                          : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Hidden file input for Phone / PC direct photo upload */}
              <input
                type="file"
                ref={photoFileInputRef}
                accept="image/*"
                onChange={handleDirectPhotoUpload}
                className="hidden"
              />

              {/* SUBTAB 1: ẢNH & CĂN CHỈNH TRONG KHUNG */}
              {(selectedElement.type === 'graphic' || imageSubTab === 'image') && (
                <div className="space-y-3">
                  {/* Clickable Thumbnail + Quick Replace Row */}
                  <div
                    onClick={() => setShowStockPickerModal(true)}
                    className="p-2 rounded-2xl border border-stone-200 dark:border-stone-700 bg-stone-50/70 dark:bg-stone-800/60 flex items-center gap-3 cursor-pointer hover:border-rose-400 transition-colors"
                    title="Chạm để đổi ảnh"
                  >
                    <div className="w-14 h-14 rounded-xl overflow-hidden bg-stone-200/60 shrink-0 border border-stone-200 dark:border-stone-700">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={resolveStudioAssetUrl(selectedElement.src)}
                        alt="Ảnh xem trước"
                        onError={(e) => {
                          const target = e.currentTarget;
                          if (target.src.includes('/stock/')) {
                            const fn = target.src.split('/stock/').pop()?.split('?')[0];
                            if (fn) {
                              target.src = `/assets/m-invite/stock/${fn}`;
                            }
                          }
                        }}
                        className="w-full h-full object-cover"
                        style={{
                          filter: selectedElement.filter
                            ? `brightness(${selectedElement.filter.brightness ?? 100}%) contrast(${selectedElement.filter.contrast ?? 100}%) saturate(${selectedElement.filter.saturate ?? 100}%) sepia(${selectedElement.filter.sepia ?? 0}%)`
                            : undefined,
                        }}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-xs font-semibold text-stone-800 dark:text-stone-200 block">
                        Chạm để đổi ảnh
                      </span>
                      <span className="text-[10px] text-stone-400 block mt-0.5">
                        Kho mẫu 18+ ảnh hoặc tải từ ĐT
                      </span>
                    </div>
                  </div>

                  {/* Primary Upload & Stock Buttons */}
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => photoFileInputRef.current?.click()}
                      disabled={isUploadingPhoto}
                      className="py-1.5 px-2 rounded-xl bg-stone-900 text-white hover:bg-stone-800 text-[11px] font-semibold transition-all shadow-xs flex items-center justify-center gap-1.5 active:scale-95"
                    >
                      {isUploadingPhoto ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <UploadCloud className="w-3.5 h-3.5 text-rose-400" />
                      )}
                      <span>{isUploadingPhoto ? 'Đang tải...' : 'Tải ảnh máy/ĐT'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowStockPickerModal(true)}
                      className="py-1.5 px-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-semibold transition-all shadow-xs flex items-center justify-center gap-1.5 active:scale-95"
                    >
                      <ImageIcon className="w-3.5 h-3.5 text-rose-500" />
                      <span>Kho ảnh mẫu</span>
                    </button>

                    {selectedElement.type === 'image' && (
                      <button
                        type="button"
                        onClick={handleRemoveBackground}
                        disabled={bgRemovalProgress !== null}
                        className="py-1.5 px-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 text-[11px] font-semibold transition-all shadow-xs flex items-center justify-center gap-1.5 active:scale-95"
                        title="Tách nền AI miễn phí trên trình duyệt"
                      >
                        {bgRemovalProgress ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin text-purple-600" />
                        ) : (
                          <Wand2 className="w-3.5 h-3.5 text-purple-500" />
                        )}
                        <span>{bgRemovalProgress ? `${bgRemovalProgress.percent}%` : 'Xóa phông AI'}</span>
                      </button>
                    )}
                  </div>

                  {/* Bo góc & Chế độ fit (2 columns like reference) */}
                  {selectedElement.type === 'image' && (
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] text-stone-500 font-medium block mb-1">Bo góc (px)</label>
                        <input
                          type="number"
                          min={0}
                          max={9999}
                          value={selectedElement.borderRadius ?? 0}
                          onChange={(e) =>
                            updateElement(selectedElement.id, { borderRadius: Math.max(0, Number(e.target.value) || 0) }, true)
                          }
                          className="w-full px-2.5 py-1.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-xs font-mono outline-none focus:border-rose-500"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-stone-500 font-medium block mb-1">Chế độ fit</label>
                        <select
                          value={selectedElement.objectFit || 'cover'}
                          onChange={(e) =>
                            updateElement(selectedElement.id, { objectFit: e.target.value as 'cover' | 'contain' | 'fill' }, true)
                          }
                          className="w-full px-2.5 py-1.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-xs font-medium outline-none focus:border-rose-500"
                        >
                          <option value="cover">cover (Lấp khung)</option>
                          <option value="contain">contain (Nguyên ảnh)</option>
                          <option value="fill">fill (Kéo dãn)</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {/* Căn chỉnh trong khung (In-Frame Zoom & Pan card matching reference) */}
                  {selectedElement.type === 'image' && (
                    <div className="p-3 rounded-2xl border border-stone-200 dark:border-stone-700 bg-stone-50/70 dark:bg-stone-850 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-stone-800 dark:text-stone-200">
                          Căn chỉnh trong khung
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateElement(
                              selectedElement.id,
                              { imageZoom: 100, imagePosX: 50, imagePosY: 50 },
                              true
                            )
                          }
                          className="text-[10px] font-semibold text-rose-600 hover:underline flex items-center gap-0.5 cursor-pointer"
                        >
                          <RotateCcw className="w-2.5 h-2.5" />
                          <span>Về mặc định</span>
                        </button>
                      </div>

                      {/* Zoom slider */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[10px] text-stone-500">
                          <span>Thu phóng</span>
                          <span className="font-mono font-bold text-stone-700 dark:text-stone-300">
                            {selectedElement.imageZoom ?? 100}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min={100}
                          max={250}
                          step={5}
                          value={selectedElement.imageZoom ?? 100}
                          onChange={(e) =>
                            updateElement(selectedElement.id, { imageZoom: Number(e.target.value) }, true)
                          }
                          className="w-full accent-rose-500 h-1.5 bg-stone-200 dark:bg-stone-700 rounded-lg cursor-pointer"
                        />
                      </div>

                      {/* Horizontal & Vertical Position Sliders */}
                      <div className="grid grid-cols-2 gap-2.5">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[10px] text-stone-500">
                            <span>Vị trí ngang</span>
                            <span className="font-mono">{selectedElement.imagePosX ?? 50}%</span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={selectedElement.imagePosX ?? 50}
                            onChange={(e) =>
                              updateElement(selectedElement.id, { imagePosX: Number(e.target.value) }, true)
                            }
                            className="w-full accent-rose-500 h-1 bg-stone-200 dark:bg-stone-700 rounded-lg cursor-pointer"
                          />
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[10px] text-stone-500">
                            <span>Vị trí dọc</span>
                            <span className="font-mono">{selectedElement.imagePosY ?? 50}%</span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={selectedElement.imagePosY ?? 50}
                            onChange={(e) =>
                              updateElement(selectedElement.id, { imagePosY: Number(e.target.value) }, true)
                            }
                            className="w-full accent-rose-500 h-1 bg-stone-200 dark:bg-stone-700 rounded-lg cursor-pointer"
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setCroppingElementId(croppingElementId === selectedElement.id ? null : selectedElement.id)
                        }
                        className={`w-full py-1.5 px-2.5 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          croppingElementId === selectedElement.id
                            ? 'bg-rose-600 text-white shadow-xs'
                            : 'bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:border-rose-400'
                        }`}
                      >
                        <Crop className="w-3.5 h-3.5" />
                        <span>
                          {croppingElementId === selectedElement.id
                            ? 'Đang căn ảnh (Bấm để xong)'
                            : 'Kéo trực tiếp ảnh trong khung'}
                        </span>
                      </button>

                      <p className="text-[9px] text-stone-400 leading-snug">
                        Mẹo PC: Giữ phím Alt và kéo trực tiếp trên ảnh để căn nhanh.
                      </p>
                    </div>
                  )}

                  {/* Quick Flip & Blur/Brightness like reference */}
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateElement(selectedElement.id, { flipX: !selectedElement.flipX }, true)}
                      className={`py-1.5 rounded-xl border text-[11px] font-medium transition-all ${
                        selectedElement.flipX
                          ? 'bg-rose-500 text-white border-rose-500'
                          : 'bg-white dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300'
                      }`}
                    >
                      Lật ngang
                    </button>
                    <button
                      type="button"
                      onClick={() => updateElement(selectedElement.id, { flipY: !selectedElement.flipY }, true)}
                      className={`py-1.5 rounded-xl border text-[11px] font-medium transition-all ${
                        selectedElement.flipY
                          ? 'bg-rose-500 text-white border-rose-500'
                          : 'bg-white dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300'
                      }`}
                    >
                      Lật dọc
                    </button>
                  </div>

                  {/* Blur & Brightness sliders */}
                  <div className="space-y-2 p-2.5 rounded-xl bg-stone-50/70 dark:bg-stone-800/50 border border-stone-200/80 dark:border-stone-700">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="text-stone-500">Làm mờ (px)</span>
                        <span className="font-mono">{selectedElement.filter?.blur ?? 0}px</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={20}
                        value={selectedElement.filter?.blur ?? 0}
                        onChange={(e) =>
                          updateElement(
                            selectedElement.id,
                            { filter: { ...selectedElement.filter, blur: Number(e.target.value) } },
                            true
                          )
                        }
                        className="w-full accent-rose-500 h-1 bg-stone-200 dark:bg-stone-700 rounded-lg cursor-pointer"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="text-stone-500">Độ sáng</span>
                        <span className="font-mono">{selectedElement.filter?.brightness ?? 100}%</span>
                      </div>
                      <input
                        type="range"
                        min={50}
                        max={150}
                        value={selectedElement.filter?.brightness ?? 100}
                        onChange={(e) =>
                          updateElement(
                            selectedElement.id,
                            { filter: { ...selectedElement.filter, brightness: Number(e.target.value) } },
                            true
                          )
                        }
                        className="w-full accent-rose-500 h-1 bg-stone-200 dark:bg-stone-700 rounded-lg cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* AI Tools & Admin Warehouse */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleRemoveBackground}
                      disabled={bgRemovalProgress !== null}
                      className={`flex-1 py-1.5 px-2 rounded-xl text-[11px] font-semibold transition-all shadow-xs flex items-center justify-center gap-1 ${
                        selectedElement.isCutout
                          ? 'bg-rose-500 text-white'
                          : 'bg-gradient-to-r from-violet-600 to-rose-500 text-white hover:opacity-90'
                      }`}
                      title="Tách nền chân dung bằng AI miễn phí"
                    >
                      {bgRemovalProgress ? (
                        <RefreshCw className="w-3 h-3 animate-spin" />
                      ) : (
                        <Wand2 className="w-3 h-3" />
                      )}
                      <span>
                        {bgRemovalProgress
                          ? `${bgRemovalProgress.percent}%`
                          : selectedElement.isCutout
                          ? 'Tách lại AI'
                          : 'Tách nền AI'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const curFilter = selectedElement.filter || { brightness: 100, contrast: 100, saturate: 100, sepia: 0, preset: 'none' };
                        const isHighContrast = (curFilter.contrast ?? 100) > 110;
                        updateElement(
                          selectedElement.id,
                          {
                            filter: {
                              ...curFilter,
                              contrast: isHighContrast ? 100 : 125,
                              brightness: isHighContrast ? 100 : 105,
                              saturate: isHighContrast ? 100 : 115,
                            },
                          },
                          true
                        );
                      }}
                      className="flex-1 py-1.5 px-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 hover:bg-stone-50 text-[11px] font-medium text-stone-700 dark:text-stone-300 transition-all flex items-center justify-center gap-1"
                    >
                      <Sparkles className="w-3 h-3 text-amber-500" />
                      <span>Làm nét AI</span>
                    </button>
                  </div>

                  {/* Quick Entrance Animation Control right inside Image panel */}
                  <div className="p-2.5 rounded-xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200/70 dark:border-rose-900/50 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-stone-700 dark:text-stone-200 flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-rose-500" />
                        Hiệu ứng xuất hiện ảnh
                      </span>
                      <button
                        type="button"
                        onClick={() => setInspectorTab('effects')}
                        className="text-[10px] font-semibold text-rose-600 hover:underline cursor-pointer"
                      >
                        Tùy chỉnh sâu
                      </button>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <select
                        value={selectedElement.animation?.type || 'none'}
                        onChange={(e) => applyEntranceToElement(selectedElement, e.target.value)}
                        aria-label="Hiệu ứng xuất hiện ảnh"
                        className="flex-1 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg px-2 py-1 text-[11px] font-medium outline-none focus:border-rose-500"
                      >
                        {ENTRANCE_ANIMATION_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => triggerPreviewAnim()}
                        title="Phát thử hiệu ứng xuất hiện"
                        className="px-2 py-1 rounded-lg bg-stone-900 hover:bg-black text-white text-[11px] font-semibold flex items-center gap-1 shrink-0 cursor-pointer"
                      >
                        <Play className="w-3 h-3 text-rose-400 fill-rose-400" />
                        <span>Thử</span>
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => applyEntranceToAllByType('image')}
                      className="w-full py-1 px-2 rounded-lg bg-white dark:bg-stone-900 border border-rose-200 dark:border-rose-800/60 hover:bg-rose-50 text-rose-700 dark:text-rose-300 text-[10px] font-semibold transition-colors cursor-pointer"
                    >
                      Áp dụng hiệu ứng này cho tất cả ảnh trong thiệp
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      promoteImageToCardBackground(selectedElement.id);
                      setGfxToast({ text: 'Đã đặt ảnh làm nền cho toàn bộ thiệp!', type: 'success' });
                      setTimeout(() => setGfxToast(null), 3000);
                    }}
                    className="w-full py-2 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-950/70 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    Biến ảnh này thành nền cả thiệp
                  </button>

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => handleOpenSaveGfxModal(selectedElement.src || '', 'Đồ họa trang trí')}
                      className="w-full py-1.5 px-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-[11px] font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 active:scale-95"
                    >
                      <FolderPlus className="w-3.5 h-3.5" />
                      <span>Lưu vào kho đồ họa</span>
                    </button>
                  )}
                </div>
              )}

              {/* SUBTAB 2: LỚP PHỦ */}
              {selectedElement.type === 'image' && imageSubTab === 'overlay' && (
                <div className="space-y-3 p-3 rounded-2xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                  <StudioColorPalette
                    currentColor={selectedElement.overlayColor || '#000000'}
                    onChange={(hex) =>
                      updateElement(
                        selectedElement.id,
                        {
                          overlayColor: hex,
                          overlayOpacity: selectedElement.overlayOpacity ?? 25,
                        },
                        true
                      )
                    }
                    elements={elements}
                    canvasBackground={canvas.background}
                    label="Màu lớp phủ"
                  />
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="text-stone-500">Độ đậm lớp phủ</span>
                      <span className="font-mono font-bold">{selectedElement.overlayOpacity ?? 0}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={80}
                      value={selectedElement.overlayOpacity ?? 0}
                      onChange={(e) =>
                        updateElement(selectedElement.id, { overlayOpacity: Number(e.target.value) }, true)
                      }
                      className="w-full accent-rose-500 h-1.5 bg-stone-200 dark:bg-stone-700 rounded-lg cursor-pointer"
                    />
                  </div>
                </div>
              )}

              {/* SUBTAB 3: BỘ LỌC */}
              {selectedElement.type === 'image' && imageSubTab === 'filter' && (
                <div className="space-y-2.5 p-3 rounded-2xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                  <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block">
                    Bộ Lọc Màu (Color Grading)
                  </span>
                  <div className="grid grid-cols-3 gap-1.5 text-[10px]">
                    {[
                      { id: 'none', label: 'Gốc', b: 100, c: 100, s: 100, sep: 0 },
                      { id: 'pastel', label: 'Pastel Hàn', b: 108, c: 92, s: 115, sep: 0 },
                      { id: 'vintage', label: 'Film 35mm', b: 95, c: 110, s: 120, sep: 35 },
                      { id: 'sunset', label: 'Hoàng Hôn', b: 105, c: 105, s: 140, sep: 25 },
                      { id: 'noir', label: 'Đen Trắng', b: 95, c: 125, s: 0, sep: 0 },
                    ].map((preset) => {
                      const isCurrent = (selectedElement.filter?.preset || 'none') === preset.id;
                      return (
                        <button
                          key={preset.id}
                          onClick={() =>
                            updateElement(
                              selectedElement.id,
                              {
                                filter: {
                                  ...selectedElement.filter,
                                  preset: preset.id as 'none' | 'vintage' | 'warm' | 'cool' | 'bnw' | 'romance' | 'golden' | 'film',
                                  brightness: preset.b,
                                  contrast: preset.c,
                                  saturate: preset.s,
                                  sepia: preset.sep,
                                },
                              },
                              true
                            )
                          }
                          className={`py-1 px-2 rounded-lg font-medium border transition-all truncate ${
                            isCurrent
                              ? 'bg-rose-500 text-white border-rose-500 shadow-xs'
                              : 'bg-white dark:bg-stone-900 border-stone-200 hover:border-stone-400'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-1.5 pt-2">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="text-stone-500">Độ bão hòa màu</span>
                      <span className="font-mono">{selectedElement.filter?.saturate ?? 100}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="200"
                      value={selectedElement.filter?.saturate ?? 100}
                      onChange={(e) =>
                        updateElement(
                          selectedElement.id,
                          {
                            filter: {
                              ...selectedElement.filter,
                              saturate: Number(e.target.value),
                            },
                          },
                          true
                        )
                      }
                      className="w-full accent-rose-500 h-1 bg-stone-200 dark:bg-stone-700 rounded-lg cursor-pointer"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TEXT SPECIFIC CONTROLS */}
          {selectedElement.type === 'text' && (() => {
            const runTextRewriteWithAi = async (customInstruction?: string, tone?: string) => {
              const promptToSend = (customInstruction ?? aiTextPrompt).trim();
              if (!promptToSend || isRunningAiText) return;
              setIsRunningAiText(true);
              setAiTextError(null);
              const beforeText = selectedElement.text || '';
              setPreAiTextSnapshot({ id: selectedElement.id, text: beforeText });

              try {
                const res = await fetch('/api/ai/studio-design', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    mode: 'rewrite_element_text',
                    currentText: beforeText,
                    prompt: promptToSend,
                    tone,
                    groomName: weddingProfile?.groom?.shortName || weddingProfile?.groom?.fullName || '',
                    brideName: weddingProfile?.bride?.shortName || weddingProfile?.bride?.fullName || '',
                  }),
                });
                const data = await res.json();
                if (!res.ok || !data.success || !data.generatedText) {
                  throw new Error(data.message || 'Không thể chỉnh sửa nội dung chữ bằng AI');
                }
                updateElement(selectedElement.id, { text: data.generatedText }, true);
                if (!customInstruction) setAiTextPrompt('');
              } catch (err: unknown) {
                setAiTextError(err instanceof Error ? err.message : 'Lỗi kết nối AI');
              } finally {
                setIsRunningAiText(false);
              }
            };

            const textToneChips = [
              { label: 'Lãng mạn', tone: 'romantic', prompt: 'Viết lại đoạn chữ này lãng mạn, ngọt ngào và sâu lắng hơn' },
              { label: 'Trang trọng', tone: 'formal', prompt: 'Viết lại theo văn phong trang trọng, lịch thiệp chuẩn thiệp mời gia đình' },
              { label: 'Ngắn gọn', tone: 'short', prompt: 'Rút gọn lại thật súc tích, cô đọng mà vẫn giữ đủ ý chính' },
              { label: 'Thơ mộng', tone: 'poetic', prompt: 'Viết lại bay bổng chất thơ, tinh tế phong cách tạp chí cưới' },
              { label: 'Đổi cách viết', tone: 'variant', prompt: 'Viết lại một phiên bản mới tự nhiên, khác hẳn cách diễn đạt hiện tại' },
            ];

            return (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-[11px] font-medium text-stone-500">Nội dung chữ</label>
                  <div className="flex items-center gap-1.5">
                    {preAiTextSnapshot && preAiTextSnapshot.id === selectedElement.id && (
                      <button
                        type="button"
                        onClick={() => {
                          updateElement(selectedElement.id, { text: preAiTextSnapshot.text }, true);
                          setPreAiTextSnapshot(null);
                        }}
                        className="text-[10px] font-semibold px-1.5 py-0.5 rounded border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-200 hover:bg-stone-100 cursor-pointer"
                        title="Hoàn tác nội dung chữ trước khi AI sửa"
                      >
                        Hoàn tác
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowAiTextPanel((v) => !v)}
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 border transition-colors cursor-pointer ${
                        showAiTextPanel
                          ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                          : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-700'
                      }`}
                    >
                      <Sparkles className="w-2.5 h-2.5" />
                      <span>AI Viết Chữ</span>
                    </button>
                  </div>
                </div>

                <textarea
                  value={selectedElement.text || ''}
                  onChange={(e) => updateElement(selectedElement.id, { text: e.target.value })}
                  onBlur={(e) => updateElement(selectedElement.id, { text: e.target.value }, true)}
                  rows={4}
                  className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl p-2.5 text-xs outline-none focus:ring-1 focus:ring-blue-500 font-sans leading-relaxed"
                  placeholder="Nhập nội dung văn bản..."
                />

                {showAiTextPanel && (
                  <div className="p-2 rounded-xl bg-stone-50 dark:bg-stone-800/70 border border-stone-200/80 dark:border-stone-700/80 space-y-2">
                    <div className="flex flex-wrap gap-1">
                      {textToneChips.map((chip) => (
                        <button
                          key={chip.label}
                          type="button"
                          disabled={isRunningAiText}
                          onClick={() => runTextRewriteWithAi(chip.prompt, chip.tone)}
                          className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-white hover:bg-stone-200 text-stone-800 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-700 border border-stone-200 dark:border-stone-700 transition-colors cursor-pointer disabled:opacity-50"
                        >
                          {chip.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={aiTextPrompt}
                        onChange={(e) => setAiTextPrompt(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            void runTextRewriteWithAi();
                          }
                        }}
                        placeholder="Yêu cầu AI sửa lời (vd: bỏ tên riêng, thêm giờ tiệc...)"
                        className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-[11px] text-stone-800 dark:text-stone-100 outline-none focus:border-rose-500"
                      />
                      <button
                        type="button"
                        disabled={isRunningAiText || !aiTextPrompt.trim()}
                        onClick={() => void runTextRewriteWithAi()}
                        className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold shrink-0 flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        {isRunningAiText ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                        <span>{isRunningAiText ? 'Đang viết' : 'AI Viết'}</span>
                      </button>
                    </div>

                    {aiTextError && (
                      <p className="text-[10px] text-rose-700 dark:text-rose-300 font-medium">{aiTextError}</p>
                    )}
                  </div>
                )}
              </div>

              {/* Font Family & Size */}
              <div className="space-y-2">
                <div>
                  <label className="text-[10px] text-stone-400 block mb-1">Phông chữ</label>
                  <StudioFontPicker
                    currentFont={selectedElement.fontFamily || 'sans-serif'}
                    onSelect={(font) => {
                      committedFontRef.current = font;
                      updateElement(selectedElement.id, { fontFamily: font }, true);
                    }}
                    onPreview={(font) => {
                      updateElement(selectedElement.id, { fontFamily: font }, false);
                    }}
                    onResetPreview={() => {
                      updateElement(selectedElement.id, { fontFamily: committedFontRef.current }, false);
                    }}
                  />
                </div>

                <div>
                  <label className="text-[10px] text-stone-400 block mb-1">Cỡ chữ (px)</label>
                  <input
                    type="number"
                    value={selectedElement.fontSize || 16}
                    onChange={(e) => updateElement(selectedElement.id, { fontSize: Number(e.target.value) })}
                    onBlur={(e) => updateElement(selectedElement.id, { fontSize: Number(e.target.value) }, true)}
                    className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg px-2.5 py-1.5 text-xs font-mono font-medium"
                  />
                </div>

                {/* Live Font Typography Preview Box */}
                <div
                  className="p-2.5 bg-stone-50 dark:bg-stone-800/60 rounded-xl border border-stone-200/80 dark:border-stone-700/80 text-center select-none"
                  style={{
                    fontFamily: resolveFontFamily(selectedElement.fontFamily),
                    color: selectedElement.color || '#8C7355',
                  }}
                >
                  <span className="text-xl block leading-tight truncate">
                    {selectedElement.text || 'VIPO'}
                  </span>
                  <span className="text-[9px] text-stone-400 font-sans block mt-1 tracking-wide">
                    Xem trước: {selectedElement.fontFamily || 'Mặc định'}
                  </span>
                </div>
              </div>

              {/* Text Styles & Alignment */}
              <div className="flex items-center justify-between gap-1 pt-1">
                <div className="flex items-center gap-1 bg-stone-100 dark:bg-stone-800 p-1 rounded-lg">
                  <button
                    onClick={() => updateElement(selectedElement.id, { textAlign: 'left' }, true)}
                    className={`p-1.5 rounded ${selectedElement.textAlign === 'left' ? 'bg-white shadow-xs' : ''}`}
                  >
                    <AlignLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => updateElement(selectedElement.id, { textAlign: 'center' }, true)}
                    className={`p-1.5 rounded ${selectedElement.textAlign === 'center' ? 'bg-white shadow-xs' : ''}`}
                  >
                    <AlignCenter className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => updateElement(selectedElement.id, { textAlign: 'right' }, true)}
                    className={`p-1.5 rounded ${selectedElement.textAlign === 'right' ? 'bg-white shadow-xs' : ''}`}
                  >
                    <AlignRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-1 bg-stone-100 dark:bg-stone-800 p-1 rounded-lg">
                  <button
                    onClick={() =>
                      updateElement(
                        selectedElement.id,
                        { fontWeight: selectedElement.fontWeight === 'bold' ? 'normal' : 'bold' },
                        true
                      )
                    }
                    className={`p-1.5 rounded ${selectedElement.fontWeight === 'bold' ? 'bg-white shadow-xs' : ''}`}
                  >
                    <Bold className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() =>
                      updateElement(
                        selectedElement.id,
                        { fontStyle: selectedElement.fontStyle === 'italic' ? 'normal' : 'italic' },
                        true
                      )
                    }
                    className={`p-1.5 rounded ${selectedElement.fontStyle === 'italic' ? 'bg-white shadow-xs' : ''}`}
                  >
                    <Italic className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Curved Text Toggle & Curvature Slider */}
              <div className="pt-2 border-t border-stone-200 dark:border-stone-700 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-stone-700 dark:text-stone-300">
                    Uốn cong chữ (Curved Text)
                  </span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedElement.isCurved || false}
                      onChange={(e) =>
                        updateElement(
                          selectedElement.id,
                          {
                            isCurved: e.target.checked,
                            curvature: selectedElement.curvature ?? 40,
                          },
                          true
                        )
                      }
                      className="sr-only peer"
                    />
                    <div className="w-8 h-4 bg-stone-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-rose-500"></div>
                  </label>
                </div>

                {selectedElement.isCurved && (
                  <div className="space-y-1 bg-stone-50 dark:bg-stone-800/60 p-2 rounded-xl">
                    <div className="flex items-center justify-between text-[10px] text-stone-500">
                      <span>Độ cong vòng cung</span>
                      <span className="font-mono">{selectedElement.curvature ?? 40}</span>
                    </div>
                    <input
                      type="range"
                      min="-100"
                      max="100"
                      step="5"
                      value={selectedElement.curvature ?? 40}
                      onChange={(e) =>
                        updateElement(selectedElement.id, { curvature: Number(e.target.value) }, true)
                      }
                      className="w-full accent-rose-500 h-1 bg-stone-200 dark:bg-stone-700 rounded-lg cursor-pointer"
                    />
                  </div>
                )}
              </div>

              {/* Luxury Metallic Foil Shimmer Effect */}
              <div className="pt-2 border-t border-stone-200 dark:border-stone-700 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-stone-700 dark:text-stone-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Hiệu ứng Ép Kim Lấp Lánh</span>
                  </span>
                  {selectedElement.foilEffect && selectedElement.foilEffect !== 'none' && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 font-bold uppercase tracking-wider">
                      Đang bật
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: 'none', label: 'Tắt', swatch: 'bg-stone-200 dark:bg-stone-700', activeCls: 'border-stone-900 bg-stone-900 text-white dark:border-white dark:bg-white dark:text-stone-900', baseCls: 'text-stone-700 dark:text-stone-300' },
                    { id: 'gold', label: 'Vàng Gold', swatch: 'bg-gradient-to-br from-amber-700 via-yellow-200 to-amber-500', activeCls: 'border-amber-500 bg-amber-500/15 text-amber-800 ring-1 ring-amber-400/50', baseCls: 'text-amber-800 dark:text-amber-300 font-semibold' },
                    { id: 'rosegold', label: 'Vàng Hồng', swatch: 'bg-gradient-to-br from-rose-700 via-rose-200 to-rose-400', activeCls: 'border-rose-400 bg-rose-500/15 text-rose-800 ring-1 ring-rose-400/50', baseCls: 'text-rose-800 dark:text-rose-300 font-semibold' },
                    { id: 'silver', label: 'Ánh Bạc', swatch: 'bg-gradient-to-br from-slate-600 via-white to-slate-400', activeCls: 'border-slate-500 bg-slate-500/15 text-slate-900 ring-1 ring-slate-400/50', baseCls: 'text-slate-700 dark:text-slate-300 font-semibold' },
                    { id: 'champagne', label: 'Champagne', swatch: 'bg-gradient-to-br from-amber-800 via-amber-100 to-stone-400', activeCls: 'border-amber-600 bg-amber-100/80 text-amber-900 ring-1 ring-amber-500/50', baseCls: 'text-amber-900 dark:text-amber-200 font-semibold' },
                    { id: 'emerald', label: 'Ngọc Lục Bảo', swatch: 'bg-gradient-to-br from-emerald-900 via-emerald-300 to-emerald-600', activeCls: 'border-emerald-600 bg-emerald-500/15 text-emerald-900 ring-1 ring-emerald-500/50', baseCls: 'text-emerald-800 dark:text-emerald-300 font-semibold' },
                    { id: 'pearl', label: 'Ngọc Trai', swatch: 'bg-gradient-to-br from-slate-500 via-white to-rose-100', activeCls: 'border-slate-500 bg-slate-100 text-slate-900 ring-1 ring-slate-400', baseCls: 'text-slate-700 dark:text-slate-200 font-semibold' },
                    { id: 'crimson', label: 'Đỏ Nhung', swatch: 'bg-gradient-to-br from-rose-950 via-rose-300 to-rose-700', activeCls: 'border-rose-700 bg-rose-700/15 text-rose-900 ring-1 ring-rose-600/50', baseCls: 'text-rose-800 dark:text-rose-300 font-semibold' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => updateElement(selectedElement.id, { foilEffect: item.id as any }, true)}
                      className={`py-1.5 px-2 rounded-lg text-[10.5px] border flex items-center gap-1.5 text-left transition-all cursor-pointer ${
                        (selectedElement.foilEffect || 'none') === item.id
                          ? item.activeCls
                          : `border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 ${item.baseCls}`
                      }`}
                    >
                      <span className={`w-3.5 h-3.5 rounded-full shrink-0 border border-black/15 ${item.swatch}`} />
                      <span className="truncate">{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Artistic Text Style Effects (Neon, 3D, Outline, Gradient, Letterpress, Double Shadow) */}
              <div className="pt-2 border-t border-stone-200 dark:border-stone-700 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-stone-700 dark:text-stone-300">
                    Hiệu ứng Chữ Nghệ Thuật
                  </span>
                  {selectedElement.textEffect && selectedElement.textEffect !== 'none' && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold uppercase">
                      {selectedElement.textEffect}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: 'none', label: 'Thường' },
                    { id: 'neon', label: 'Phát sáng Neon' },
                    { id: 'shadow-3d', label: 'Nổi khối 3D' },
                    { id: 'outline', label: 'Viền rỗng' },
                    { id: 'gradient-sunset', label: 'Chuyển sắc Đào' },
                    { id: 'letterpress', label: 'Dập chìm giấy' },
                    { id: 'double-shadow', label: 'Bóng đôi Retro' },
                  ].map((fx) => {
                    const isActive = (selectedElement.textEffect || 'none') === fx.id;
                    return (
                      <button
                        key={fx.id}
                        type="button"
                        onClick={() => updateElement(selectedElement.id, { textEffect: fx.id as any }, true)}
                        className={`py-1.5 px-1.5 rounded-lg text-[10px] font-semibold border text-center transition-all cursor-pointer truncate ${
                          isActive
                            ? 'border-rose-600 bg-rose-600 text-white shadow-2xs'
                            : 'border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 hover:border-stone-400'
                        }`}
                      >
                        {fx.label}
                      </button>
                    );
                  })}
                </div>

                {(selectedElement.textEffect === 'outline' || selectedElement.textEffect === 'neon' || selectedElement.textEffect === 'double-shadow') && (
                  <div className="grid grid-cols-2 gap-2 p-2 rounded-xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700">
                    <div>
                      <label className="text-[9.5px] font-medium text-stone-500 block mb-0.5">
                        {selectedElement.textEffect === 'outline' ? 'Màu viền chữ' : 'Màu ánh sáng'}
                      </label>
                      <input
                        type="color"
                        value={
                          selectedElement.textEffect === 'outline'
                            ? selectedElement.strokeColor || selectedElement.color || '#1c1917'
                            : selectedElement.textGlowColor || selectedElement.color || '#e11d48'
                        }
                        onChange={(e) =>
                          updateElement(
                            selectedElement.id,
                            selectedElement.textEffect === 'outline'
                              ? { strokeColor: e.target.value }
                              : { textGlowColor: e.target.value },
                            true
                          )
                        }
                        className="w-full h-6 rounded border border-stone-300 cursor-pointer"
                      />
                    </div>
                    {selectedElement.textEffect === 'outline' && (
                      <div>
                        <label className="text-[9.5px] font-medium text-stone-500 block mb-0.5">
                          Độ dày viền ({selectedElement.strokeWidth ?? 1.5}px)
                        </label>
                        <input
                          type="range"
                          min="0.5"
                          max="4"
                          step="0.5"
                          value={selectedElement.strokeWidth ?? 1.5}
                          onChange={(e) =>
                            updateElement(selectedElement.id, { strokeWidth: Number(e.target.value) }, true)
                          }
                          className="w-full accent-rose-600 h-1.5 mt-2 cursor-pointer"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
            );
          })()}

          {/* WIDGET SPECIFIC CONTROLS */}
          {selectedElement.type === 'widget' && (() => {
            const wType = selectedElement.widgetType || '';
            const wConfig = selectedElement.widgetConfig || {};
            const isTitleShown = wConfig.showTitle !== false;
            const supportsTitleToggle = wType !== 'call' && wType !== 'reminder';
            const styleOptions = WIDGET_STYLES_MAP[wType] || [];

            return (
              <div className="space-y-3 p-3.5 bg-stone-50 dark:bg-stone-800/80 rounded-2xl border border-stone-200 dark:border-stone-700 shadow-2xs">
                {/* Tiêu đề tiện ích */}
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-stone-200 dark:border-stone-700">
                  <span className="text-xs font-bold text-rose-700 dark:text-rose-300 uppercase tracking-wider flex items-center gap-1.5 min-w-0">
                    <Sparkles className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                    <span className="truncate">
                      {wType === 'countdown'
                        ? 'Đếm Ngược Ngày Cưới'
                        : wType === 'calendar'
                        ? 'Lịch Ngày Cưới'
                        : wType === 'family_info'
                        ? 'Thông Tin Hai Bên Gia Đình'
                        : wType === 'album' || wType === 'slideshow'
                        ? 'Album Ảnh Cưới'
                        : wType === 'rsvp' || wType === 'custom_form'
                        ? 'Xác Nhận Tham Dự (RSVP)'
                        : wType === 'map'
                        ? 'Bản Đồ & Chỉ Đường'
                        : wType === 'giftbox'
                        ? 'Mừng Cưới & QR Code'
                        : wType === 'call'
                        ? 'Nút Gọi Nhanh'
                        : wType === 'reminder'
                        ? 'Lời Nhắc Lịch'
                        : wType === 'guest_name'
                        ? 'Tên Khách Mời Tự Động'
                        : wType === 'wishes'
                        ? 'Sổ Lưu Bút & Lời Chúc'
                        : wType === 'music_player'
                        ? 'Trình Phát Nhạc Nền'
                        : wType === 'story_timeline'
                        ? 'Dòng Thời Gian Tình Yêu'
                        : wType === 'dresscode'
                        ? 'Bảng Màu Trang Phục'
                        : wType === 'video'
                        ? 'Video Kỷ Niệm Cưới'
                        : `Tiện ích: ${wType}`}
                    </span>
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 font-bold uppercase tracking-wider shrink-0">
                    Tiện ích
                  </span>
                </div>

                {/* Tab Switcher gọn gàng tránh rối */}
                <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-stone-200/70 dark:bg-stone-900 border border-stone-200 dark:border-stone-700">
                  {[
                    { id: 'content' as const, label: 'Nội dung' },
                    { id: 'style' as const, label: 'Kiểu & Màu' },
                    { id: 'motion' as const, label: 'Hiệu ứng' },
                  ].map((tab) => {
                    const active = widgetInspectorTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setWidgetInspectorTab(tab.id)}
                        className={`py-1.5 px-1 rounded-lg text-[10.5px] font-bold transition-all cursor-pointer truncate ${
                          active
                            ? 'bg-white dark:bg-stone-800 text-rose-700 dark:text-rose-300 shadow-xs'
                            : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* TAB 2: KIỂU DÁNG & MÀU SẮC */}
                {widgetInspectorTab === 'style' && (
                  <div className="space-y-3">
                    {styleOptions.length > 0 && (() => {
                      const isAlbumWidget = wType === 'album' || wType === 'slideshow';
                      const activeStyleId = isAlbumWidget
                        ? wConfig.layout ||
                          wConfig.style ||
                          (wType === 'slideshow' ? 'slideshow' : styleOptions[0]?.id)
                        : wConfig.style || styleOptions[0]?.id;
                      return (
                      <div className="p-2.5 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 space-y-2 shadow-2xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider flex items-center gap-1.5">
                            <Layers className="w-3 h-3 text-rose-500" />
                            <span>Kiểu dáng ({styleOptions.length})</span>
                          </span>
                          <span className="text-[10px] font-mono text-stone-500 truncate">
                            {activeStyleId}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-1.5">
                          {styleOptions.map((st) => {
                            const isCurrent = activeStyleId === st.id;
                            return (
                              <button
                                key={st.id}
                                type="button"
                                onClick={() => {
                                  const nextPatch: any = {
                                    widgetConfig: {
                                      ...wConfig,
                                      style: st.id,
                                      ...(isAlbumWidget ? { layout: st.id } : {}),
                                    },
                                  };
                                  if (wType === 'calendar') {
                                    nextPatch.height =
                                      st.id === 'mini-strip'
                                        ? Math.min(selectedElement.height, 160)
                                        : Math.max(selectedElement.height, 310);
                                  } else if (wType === 'family_info' && st.id === 'stacked-flow') {
                                    nextPatch.height = Math.max(selectedElement.height, 260);
                                  } else if (wType === 'map') {
                                    nextPatch.height =
                                      st.id === 'minimal-pin'
                                        ? Math.max(selectedElement.height, 105)
                                        : Math.max(selectedElement.height, 190);
                                  }
                                  updateElement(selectedElement.id, nextPatch, true);
                                }}
                                className={`p-2 rounded-xl text-left border transition-all cursor-pointer ${
                                  isCurrent
                                    ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-700 dark:text-rose-300 font-bold shadow-xs'
                                    : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-stone-400'
                                }`}
                              >
                                <span className="block text-xs font-semibold truncate">{st.name}</span>
                                <span className="text-[10px] text-stone-500 dark:text-stone-400 truncate block mt-0.5 font-normal">
                                  {st.desc}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      );
                    })()}

                    {/* AI TẠO NHIỀU KIỂU DÁNG TIỆN ÍCH (Admin-only 2025-2026 MODERN ENGINE) */}
                    {isAdmin && (() => {
                      const runWidgetStyleAi = async (promptOverride?: string) => {
                        if (isGeneratingWidgetAi) return;
                        const effectivePrompt = (promptOverride ?? aiWidgetPrompt).trim();
                        if (promptOverride !== undefined) {
                          setAiWidgetPrompt(promptOverride);
                        }
                        setIsGeneratingWidgetAi(true);
                        setAiWidgetError(null);
                        try {
                          const res = await fetch('/api/ai/studio-design', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              mode: 'generate_widget_styles',
                              widgetType: wType,
                              prompt:
                                effectivePrompt ||
                                '4 phong cách 2026: Editorial Vogue, Frosted Glassmorphism, Quiet Luxury, Nocturne Dark',
                              canvasBackground: canvas.background,
                              availableStyles: styleOptions.map((s) => ({ id: s.id, name: s.name })),
                            }),
                          });
                          const data = await res.json();
                          if (!res.ok || !data.success || !Array.isArray(data.variants)) {
                            throw new Error(data.message || 'Không tạo được mẫu AI');
                          }
                          setAiWidgetVariants(data.variants);
                          setActiveAiVariantId(null);
                          setAiWidgetModelUsed(data.modelUsed || 'AI');
                        } catch (err: unknown) {
                          setAiWidgetError(err instanceof Error ? err.message : 'Lỗi kết nối AI');
                        } finally {
                          setIsGeneratingWidgetAi(false);
                        }
                      };

                      const quickPresets = [
                        { label: 'Editorial', prompt: 'Editorial tạp chí Vogue tương phản cao, tối giản sắc nét' },
                        { label: 'Kính mờ', prompt: 'Kính mờ Glassmorphism trong suốt sang trọng hiện đại' },
                        { label: 'Quiet Luxury', prompt: 'Quiet Luxury ngọc lục bảo & trắng sứ thanh thoát' },
                        { label: 'Nocturne', prompt: 'Dạ tiệc Nocturne nền tối ánh kim champagne' },
                      ];

                      const shadowPreviewMap: Record<string, string> = {
                        soft: '0 3px 10px -2px rgba(15,23,42,0.12)',
                        elevated: '0 6px 14px -3px rgba(15,23,42,0.2)',
                        glow: '0 4px 12px -2px rgba(234,179,8,0.35)',
                      };

                      return (
                        <div className="p-2.5 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 space-y-2.5 shadow-2xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold text-rose-700 dark:text-rose-300 uppercase tracking-wide flex items-center gap-1.5 whitespace-nowrap">
                              <Sparkles className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                              <span>AI Sáng Tạo</span>
                            </span>
                            {aiWidgetModelUsed && (
                              <span
                                title={aiWidgetModelUsed}
                                className="text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded-full bg-emerald-600 text-white max-w-[110px] truncate whitespace-nowrap"
                              >
                                {aiWidgetModelUsed.replace('-preview', '')}
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap gap-1">
                            {quickPresets.map((preset) => (
                              <button
                                key={preset.label}
                                type="button"
                                disabled={isGeneratingWidgetAi}
                                onClick={() => runWidgetStyleAi(preset.prompt)}
                                className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-stone-100 hover:bg-stone-200 text-stone-800 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700 border border-stone-200/80 dark:border-stone-700 transition-colors cursor-pointer disabled:opacity-50"
                              >
                                {preset.label}
                              </button>
                            ))}
                          </div>

                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={aiWidgetPrompt}
                              onChange={(e) => setAiWidgetPrompt(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  runWidgetStyleAi();
                                }
                              }}
                              placeholder="Mô tả gu (VD: tối giản, kính mờ...)"
                              className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-[11px] text-stone-800 dark:text-stone-100 outline-none focus:border-rose-500 focus:bg-white dark:focus:bg-stone-900"
                            />
                            <button
                              type="button"
                              disabled={isGeneratingWidgetAi}
                              onClick={() => runWidgetStyleAi()}
                              className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold shrink-0 flex items-center gap-1 cursor-pointer disabled:opacity-50"
                            >
                              {isGeneratingWidgetAi ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <Sparkles className="w-3 h-3" />
                              )}
                              <span>{isGeneratingWidgetAi ? 'Đang tạo' : 'Tạo 4 kiểu'}</span>
                            </button>
                          </div>

                          {aiWidgetError && (
                            <p className="text-[10px] text-rose-700 dark:text-rose-300 font-medium">{aiWidgetError}</p>
                          )}

                          {aiWidgetVariants.length > 0 && (
                            <div className="space-y-1.5 pt-0.5">
                              {aiWidgetVariants.map((variant) => {
                                const isSelected = activeAiVariantId === variant.id;
                                const previewBg =
                                  variant.backgroundColor === 'transparent'
                                    ? canvas.background
                                    : variant.backgroundColor;

                                return (
                                  <button
                                    key={variant.id}
                                    type="button"
                                    onClick={() => {
                                      setActiveAiVariantId(variant.id);
                                      const nextPatch: any = {
                                        widgetConfig: {
                                          ...wConfig,
                                          ...(variant.style
                                            ? {
                                                style: variant.style,
                                                ...(wType === 'album' || wType === 'slideshow'
                                                  ? { layout: variant.style }
                                                  : {}),
                                              }
                                            : {}),
                                          backgroundColor: variant.backgroundColor,
                                          accentColor: variant.accentColor,
                                          markerColor: variant.markerColor || variant.accentColor,
                                          ...(variant.textColor ? { textColor: variant.textColor } : {}),
                                          borderWidth: variant.borderWidth,
                                          borderColor: variant.borderColor || variant.accentColor,
                                          borderStyle: variant.borderStyle || 'solid',
                                          borderRadius: variant.borderRadius,
                                          backdropBlur: Boolean(variant.backdropBlur),
                                          shadowStyle: variant.shadowStyle || 'none',
                                          ...(variant.ornament ? { ornament: variant.ornament } : {}),
                                          ...(variant.scriptHeader ? { scriptHeader: variant.scriptHeader } : {}),
                                          ...(variant.fontFamily ? { fontFamily: variant.fontFamily } : {}),
                                        },
                                      };
                                      updateElement(selectedElement.id, nextPatch, true);
                                    }}
                                    className={`w-full p-2 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-2.5 group ${
                                      isSelected
                                        ? 'border-rose-500 bg-rose-50/70 dark:bg-rose-950/30 shadow-xs'
                                        : 'border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 hover:border-rose-400'
                                    }`}
                                  >
                                    {/* Visual miniature widget swatch */}
                                    <div
                                      className="w-14 h-12 rounded-lg shrink-0 relative overflow-hidden p-1.5 flex flex-col justify-between"
                                      style={{
                                        backgroundColor: previewBg,
                                        color: variant.textColor || '#111827',
                                        border:
                                          variant.borderWidth > 0
                                            ? `${variant.borderWidth}px ${variant.borderStyle || 'solid'} ${
                                                variant.borderColor || variant.accentColor
                                              }`
                                            : '1px solid rgba(120,113,108,0.2)',
                                        borderRadius: `${Math.min(12, Math.max(4, Math.round(variant.borderRadius / 2)))}px`,
                                        boxShadow: variant.shadowStyle ? shadowPreviewMap[variant.shadowStyle] : undefined,
                                        backdropFilter: variant.backdropBlur ? 'blur(8px)' : undefined,
                                      }}
                                    >
                                      <span
                                        className="text-[9px] font-semibold leading-none block truncate"
                                        style={{ fontFamily: variant.fontFamily || 'Be Vietnam Pro' }}
                                      >
                                        Aa 28
                                      </span>
                                      <div className="flex items-center justify-between gap-1">
                                        <span
                                          className="h-1.5 flex-1 rounded-full opacity-35"
                                          style={{ backgroundColor: variant.textColor || '#111827' }}
                                        />
                                        <span
                                          className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/60"
                                          style={{ backgroundColor: variant.accentColor }}
                                        />
                                      </div>
                                    </div>

                                    {/* Full non-clipped copy & material badges */}
                                    <div className="min-w-0 flex-1">
                                      <div className="flex items-center justify-between gap-1">
                                        <span className="text-[11.5px] font-bold text-stone-900 dark:text-stone-100 leading-snug group-hover:text-rose-600">
                                          {variant.name}
                                        </span>
                                        {isSelected && (
                                          <Check className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                                        )}
                                      </div>
                                      <p className="text-[10px] text-stone-500 dark:text-stone-400 leading-snug line-clamp-2 mt-0.5">
                                        {variant.desc}
                                      </p>
                                      <div className="flex flex-wrap items-center gap-1 mt-1">
                                        {variant.fontFamily && (
                                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 font-medium">
                                            {variant.fontFamily}
                                          </span>
                                        )}
                                        {variant.backdropBlur && (
                                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 font-medium">
                                            Kính mờ
                                          </span>
                                        )}
                                        {variant.shadowStyle && variant.shadowStyle !== 'none' && (
                                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 font-medium">
                                            {variant.shadowStyle === 'glow'
                                              ? 'Ánh glow'
                                              : variant.shadowStyle === 'elevated'
                                              ? 'Nổi khối'
                                              : 'Bóng mịn'}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })()}

                    {/* TUỲ BIẾN MÀU SẮC & GIAO DIỆN TIỆN ÍCH (Xếp hàng thoáng, không đè chữ) */}
                    {(() => {
                      const harmony = computeBackgroundHarmonySuggestions(canvas.background);
                      return (
                    <div className="p-2.5 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 space-y-3 shadow-2xs">
                      <span className="text-[11px] font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider flex items-center gap-1.5">
                        <Palette className="w-3 h-3 text-amber-500" />
                        <span>Tuỳ biến thiết kế &amp; màu sắc</span>
                      </span>

                      {/* Gợi ý 1-click hợp với màu nền thiệp hiện tại */}
                      <div className="p-2 rounded-xl bg-stone-50 dark:bg-stone-800/70 border border-stone-200/80 dark:border-stone-700 space-y-1.5">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-[10.5px] font-bold text-stone-700 dark:text-stone-200 flex items-center gap-1">
                            <Sparkles className="w-3 h-3 text-rose-500" />
                            <span>Hợp với màu nền thiệp</span>
                          </span>
                          <span className="inline-flex items-center gap-1 text-[9.5px] font-mono text-stone-500 dark:text-stone-400">
                            <span
                              className="w-2.5 h-2.5 rounded-full border border-stone-300"
                              style={{ backgroundColor: harmony.baseHex }}
                            />
                            {harmony.baseHex}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {harmony.themes.map((preset) => {
                            const isMatched =
                              (wConfig.backgroundColor || 'transparent') === preset.backgroundColor &&
                              (wConfig.textColor || '') === preset.textColor &&
                              (wConfig.accentColor || '') === preset.accentColor;
                            return (
                              <button
                                key={preset.id}
                                type="button"
                                onClick={() =>
                                  updateElement(
                                    selectedElement.id,
                                    {
                                      widgetConfig: {
                                        ...wConfig,
                                        backgroundColor: preset.backgroundColor,
                                        textColor: preset.textColor,
                                        accentColor: preset.accentColor,
                                        markerColor: preset.accentColor,
                                        borderColor: preset.borderColor,
                                        borderWidth: preset.borderWidth,
                                        backdropBlur: Boolean(preset.backdropBlur),
                                      },
                                    },
                                    true
                                  )
                                }
                                className={`px-2 py-1.5 rounded-lg border text-left transition-all cursor-pointer flex items-center gap-1.5 ${
                                  isMatched
                                    ? 'border-rose-500 bg-rose-50/70 dark:bg-rose-950/40 ring-1 ring-rose-500/40'
                                    : 'border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 hover:border-rose-400'
                                }`}
                                title={`Áp dụng nhanh phối màu "${preset.label}" hợp với nền ${harmony.baseHex}`}
                              >
                                <span
                                  className="w-5 h-5 rounded-md border border-stone-300 dark:border-stone-600 shrink-0 flex items-center justify-center text-[9px] font-bold"
                                  style={{
                                    backgroundColor:
                                      preset.backgroundColor === 'transparent'
                                        ? harmony.baseHex
                                        : preset.backgroundColor,
                                    color: preset.textColor,
                                  }}
                                >
                                  A
                                </span>
                                <div className="min-w-0 flex-1">
                                  <span className="text-[10px] font-semibold text-stone-800 dark:text-stone-100 block truncate">
                                    {preset.label}
                                  </span>
                                  <span className="flex items-center gap-1 mt-0.5">
                                    <span
                                      className="w-2 h-2 rounded-full border border-black/15"
                                      style={{ backgroundColor: preset.accentColor }}
                                    />
                                    <span
                                      className="w-2 h-2 rounded-full border border-black/15"
                                      style={{ backgroundColor: preset.textColor }}
                                    />
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* 1. Màu nền tiện ích */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-stone-600 dark:text-stone-400 font-medium">Màu nền khối:</span>
                          <span className="font-mono text-[10px] text-stone-500">
                            {!wConfig.backgroundColor || wConfig.backgroundColor === 'transparent'
                              ? 'Trong suốt'
                              : wConfig.backgroundColor}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {[
                            { val: 'transparent', label: 'Trong suốt' },
                            { val: '#ffffff', label: 'Trắng' },
                            { val: 'rgba(255, 255, 255, 0.75)', label: 'Kính mờ' },
                            { val: '#faf6f0', label: 'Kraft' },
                            { val: '#fdf8f0', label: 'Kem' },
                            { val: '#fff1f2', label: 'Hồng' },
                            { val: '#4c0519', label: 'Đỏ rượu' },
                            { val: '#0f172a', label: 'Navy' },
                            { val: '#1c1917', label: 'Đen' },
                          ].map((bg) => (
                            <button
                              key={bg.val}
                              type="button"
                              onClick={() =>
                                updateElement(
                                  selectedElement.id,
                                  {
                                    widgetConfig: {
                                      ...wConfig,
                                      backgroundColor: bg.val,
                                    },
                                  },
                                  true
                                )
                              }
                              className={`px-2 py-1 rounded-lg text-[10px] font-medium border transition-all cursor-pointer ${
                                (wConfig.backgroundColor || 'transparent') === bg.val
                                  ? 'bg-rose-600 text-white border-rose-600 font-bold'
                                  : 'bg-stone-50 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700'
                              }`}
                            >
                              {bg.label}
                            </button>
                          ))}
                          <input
                            type="color"
                            value={wConfig.backgroundColor && wConfig.backgroundColor.startsWith('#') ? wConfig.backgroundColor : '#4c0519'}
                            onChange={(e) =>
                              updateElement(
                                selectedElement.id,
                                {
                                  widgetConfig: {
                                    ...wConfig,
                                    backgroundColor: e.target.value,
                                  },
                                },
                                true
                              )
                            }
                            className="w-6 h-6 rounded cursor-pointer border border-stone-300"
                            title="Chọn màu nền tự do"
                          />
                        </div>
                      </div>

                      {/* 2. Màu điểm nhấn (Ưu tiên màu gợi ý hợp nền + bảng cơ bản) */}
                      <div className="space-y-1.5 pt-2 border-t border-stone-100 dark:border-stone-800">
                        <label className="text-[11px] text-stone-600 dark:text-stone-400 font-medium block">
                          Màu điểm nhấn:
                        </label>
                        <div className="flex flex-wrap items-center gap-2">
                          {Array.from(
                            new Set([
                              ...harmony.recommendedAccentColors.slice(0, 4),
                              '#e11d48',
                              '#d97706',
                              '#be185d',
                              '#059669',
                              '#2563eb',
                              '#7c3aed',
                            ])
                          ).map((col) => (
                            <button
                              key={col}
                              type="button"
                              onClick={() =>
                                updateElement(
                                  selectedElement.id,
                                  {
                                    widgetConfig: {
                                      ...wConfig,
                                      accentColor: col,
                                      markerColor: col,
                                    },
                                  },
                                  true
                                )
                              }
                              className={`w-5 h-5 rounded-full border cursor-pointer transition-transform ${
                                (wConfig.accentColor || '').toUpperCase() === col.toUpperCase()
                                  ? 'scale-115 border-stone-900 dark:border-white shadow-xs'
                                  : 'border-stone-300 dark:border-stone-600'
                              }`}
                              style={{ backgroundColor: col }}
                              title={`Chọn màu điểm nhấn: ${col}`}
                            />
                          ))}
                          <input
                            type="color"
                            value={wConfig.accentColor || '#e11d48'}
                            onChange={(e) =>
                              updateElement(
                                selectedElement.id,
                                {
                                  widgetConfig: {
                                    ...wConfig,
                                    accentColor: e.target.value,
                                    markerColor: e.target.value,
                                  },
                                },
                                true
                              )
                            }
                            className="w-6 h-5 rounded cursor-pointer border border-stone-300"
                            title="Chọn màu điểm nhấn tự do"
                          />
                        </div>
                      </div>

                      {/* 3. Màu chữ chính (Tự gợi ý độ tương phản hợp nền) */}
                      <div className="space-y-1.5 pt-2 border-t border-stone-100 dark:border-stone-800">
                        <label className="text-[11px] text-stone-600 dark:text-stone-400 font-medium block">
                          Màu chữ chính:
                        </label>
                        <div className="flex flex-wrap items-center gap-2">
                          {Array.from(
                            new Set([
                              ...harmony.recommendedTextColors,
                              '#1c1917',
                              '#ffffff',
                              '#854d0e',
                              '#d97706',
                              '#be185d',
                            ])
                          ).map((col) => (
                            <button
                              key={col}
                              type="button"
                              onClick={() =>
                                updateElement(
                                  selectedElement.id,
                                  {
                                    widgetConfig: {
                                      ...wConfig,
                                      textColor: col,
                                    },
                                  },
                                  true
                                )
                              }
                              className={`w-5 h-5 rounded-full border cursor-pointer transition-transform ${
                                (wConfig.textColor || '').toUpperCase() === col.toUpperCase()
                                  ? 'scale-115 border-stone-900 dark:border-white shadow-xs'
                                  : 'border-stone-300'
                              }`}
                              style={{ backgroundColor: col }}
                              title={`Chọn màu chữ: ${col}`}
                            />
                          ))}
                          <input
                            type="color"
                            value={wConfig.textColor || '#1c1917'}
                            onChange={(e) =>
                              updateElement(
                                selectedElement.id,
                                {
                                  widgetConfig: {
                                    ...wConfig,
                                    textColor: e.target.value,
                                  },
                                },
                                true
                              )
                            }
                            className="w-6 h-5 rounded cursor-pointer border border-stone-300"
                            title="Chọn màu chữ tự do"
                          />
                        </div>
                      </div>

                      {/* 4. Bo góc - hàng riêng thoáng */}
                      <div className="space-y-1.5 pt-2 border-t border-stone-100 dark:border-stone-800">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-stone-600 dark:text-stone-400 font-medium">Bo góc khung:</span>
                          <span className="font-mono text-[10px] font-bold text-stone-700 dark:text-stone-300">
                            {wConfig.borderRadius ?? 16}px
                          </span>
                        </div>
                        <div className="grid grid-cols-4 gap-1.5">
                          {[0, 8, 16, 24].map((r) => (
                            <button
                              key={r}
                              type="button"
                              onClick={() =>
                                updateElement(
                                  selectedElement.id,
                                  {
                                    widgetConfig: {
                                      ...wConfig,
                                      borderRadius: r,
                                    },
                                  },
                                  true
                                )
                              }
                              className={`py-1.5 rounded-lg text-[10px] border font-semibold whitespace-nowrap cursor-pointer ${
                                (wConfig.borderRadius ?? 16) === r
                                  ? 'bg-stone-900 text-white border-stone-900 dark:bg-stone-100 dark:text-stone-900'
                                  : 'bg-stone-50 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700'
                              }`}
                            >
                              {r}px
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* 5. Đường viền - hàng riêng thoáng */}
                      <div className="space-y-1.5 pt-2 border-t border-stone-100 dark:border-stone-800">
                        <label className="text-[11px] text-stone-600 dark:text-stone-400 font-medium block">
                          Đường viền khung:
                        </label>
                        <div className="grid grid-cols-2 gap-1.5">
                          {[
                            { w: 0, s: 'solid', label: 'Không viền' },
                            { w: 1, s: 'solid', label: 'Nét liền' },
                            { w: 2, s: 'dashed', label: 'Đứt nét' },
                          ].map((b, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() =>
                                updateElement(
                                  selectedElement.id,
                                  {
                                    widgetConfig: {
                                      ...wConfig,
                                      borderWidth: b.w,
                                      borderStyle: b.s,
                                    },
                                  },
                                  true
                                )
                              }
                              className={`py-1.5 rounded-lg text-[10px] border font-semibold whitespace-nowrap cursor-pointer ${
                                (wConfig.borderWidth ?? 0) === b.w
                                  ? 'bg-stone-900 text-white border-stone-900 dark:bg-stone-100 dark:text-stone-900'
                                  : 'bg-stone-50 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700'
                              }`}
                            >
                              {b.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                      );
                    })()}
                  </div>
                )}

                {/* TAB 3: HIỆU ỨNG TIỆN ÍCH */}
                {widgetInspectorTab === 'motion' && (
                  <div className="p-3 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 space-y-3 shadow-2xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider flex items-center gap-1.5">
                        <Play className="w-3 h-3 text-purple-600 dark:text-purple-400" />
                        <span>Hiệu ứng tiện ích</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => triggerPreviewAnim()}
                        className="text-[10px] px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 font-semibold border border-purple-200 dark:border-purple-800 flex items-center gap-1 transition-all active:scale-95 cursor-pointer"
                        title="Xem thử hiệu ứng xuất hiện ngay trên Canvas"
                      >
                        <Play className="w-2.5 h-2.5 fill-purple-600 dark:fill-purple-300" />
                        <span>Xem thử</span>
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      <div>
                        <label className="text-[11px] text-stone-600 dark:text-stone-400 font-medium block mb-1">
                          Hiệu ứng xuất hiện:
                        </label>
                        <StudioSelect
                          ariaLabel="Chọn hiệu ứng xuất hiện"
                          value={selectedElement.animation?.type || 'none'}
                          onChange={(val) => applyEntranceToElement(selectedElement, val)}
                          options={ENTRANCE_ANIMATION_OPTIONS}
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => applyEntranceToAllByType('widget')}
                        className="w-full py-1.5 px-2 rounded-lg bg-purple-50 hover:bg-purple-100 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 text-[11px] font-semibold transition-colors cursor-pointer"
                      >
                        Áp dụng hiệu ứng này cho tất cả tiện ích trong thiệp
                      </button>

                      <div>
                        <label className="text-[11px] text-stone-600 dark:text-stone-400 font-medium block mb-1">
                          Chuyển động liên tục:
                        </label>
                        <StudioSelect
                          ariaLabel="Chọn chuyển động liên tục"
                          value={selectedElement.continuousAnimation?.type || 'none'}
                          onChange={(val) =>
                            updateElement(
                              selectedElement.id,
                              {
                                continuousAnimation: {
                                  type: val as any,
                                  duration: selectedElement.continuousAnimation?.duration ?? 2.0,
                                  delay: selectedElement.continuousAnimation?.delay ?? 0,
                                },
                              },
                              true
                            )
                          }
                          options={CONTINUOUS_ANIMATION_OPTIONS}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 1: NỘI DUNG TIỆN ÍCH */}
                {widgetInspectorTab === 'content' && (
                  <div className="space-y-3">
                    {supportsTitleToggle && (
                      <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 shadow-2xs">
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-stone-800 dark:text-stone-200 block">
                            Hiển thị tiêu đề khối
                          </span>
                          <span className="text-[10px] text-stone-500 block truncate">
                            {isTitleShown ? 'Đang hiện tiêu đề trên thiệp' : 'Đã ẩn tiêu đề khỏi khối'}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            updateElement(
                              selectedElement.id,
                              {
                                widgetConfig: {
                                  ...wConfig,
                                  showTitle: !isTitleShown,
                                },
                              },
                              true
                            )
                          }
                          aria-pressed={isTitleShown}
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 shrink-0 border transition-colors cursor-pointer ${
                            isTitleShown
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                              : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 border-stone-300 dark:border-stone-700'
                          }`}
                        >
                          {isTitleShown ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                          <span>{isTitleShown ? 'Đang hiện' : 'Đang ẩn'}</span>
                        </button>
                      </div>
                    )}

              {/* 0. ALBUM & SLIDESHOW WIDGET INSPECTOR */}
              {(selectedElement.widgetType === 'album' || selectedElement.widgetType === 'slideshow') && (
                <div className="space-y-4 text-xs">
                  {/* Hidden file input for album photos */}
                  <input
                    type="file"
                    ref={albumPhotoFileInputRef}
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={async (e) => {
                      const fileList = e.target.files;
                      if (!fileList || fileList.length === 0) return;
                      const pickedFiles = Array.from(fileList);
                      e.target.value = '';

                      const targetElId = selectedElement.id;
                      const replaceIdx = replacingPhotoIndex;
                      setReplacingPhotoIndex(null);

                      const currentPhotos = Array.isArray(selectedElement.widgetConfig?.photos)
                        ? [...selectedElement.widgetConfig.photos]
                        : WEDDING_STOCK_PHOTOS.slice(0, 6).map((p) => p.src);

                      const dataUrls = await Promise.all(
                        pickedFiles.map(
                          (file) =>
                            new Promise<string>((resolve) => {
                              const reader = new FileReader();
                              reader.onload = () => resolve(String(reader.result || ''));
                              reader.onerror = () => resolve('');
                              reader.readAsDataURL(file);
                            })
                        )
                      );

                      const pairs = pickedFiles
                        .map((file, idx) => ({ file, dataUrl: dataUrls[idx] }))
                        .filter((p) => Boolean(p.dataUrl));

                      if (pairs.length === 0) return;

                      const optimisticPhotos = [...currentPhotos];
                      pairs.forEach(({ dataUrl }, idx) => {
                        if (replaceIdx !== null && replaceIdx >= 0 && idx === 0 && replaceIdx < optimisticPhotos.length) {
                          optimisticPhotos[replaceIdx] = dataUrl;
                        } else {
                          optimisticPhotos.push(dataUrl);
                        }
                      });

                      updateElement(
                        targetElId,
                        {
                          widgetConfig: {
                            ...selectedElement.widgetConfig,
                            photos: optimisticPhotos,
                          },
                        },
                        true
                      );

                      // Upload each image cleanly in background and swap temporary DataURL with persistent server URL
                      for (const { file, dataUrl } of pairs) {
                        try {
                          const formData = new FormData();
                          formData.append('file', file);
                          const res = await fetch('/api/admin/assets/upload', {
                            method: 'POST',
                            body: formData,
                          });
                          const data = await res.json();
                          if (res.ok && data.success && data.url) {
                            const latestEl = useStudioStore
                              .getState()
                              .elements.find((el) => el.id === targetElId);
                            if (latestEl && Array.isArray(latestEl.widgetConfig?.photos)) {
                              const swappedPhotos = latestEl.widgetConfig.photos.map((src: string) =>
                                src === dataUrl ? (data.url as string) : src
                              );
                              updateElement(
                                targetElId,
                                {
                                  widgetConfig: {
                                    ...latestEl.widgetConfig,
                                    photos: swappedPhotos,
                                  },
                                },
                                false
                              );
                            }
                          }
                        } catch {
                          // Retain optimistic DataURL if upload fails
                        }
                      }
                    }}
                  />

                  {/* 1. Layout Chooser (10 Luxury Wedding Gallery Styles) */}
                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-stone-700 dark:text-stone-300 block uppercase tracking-wider">
                      Kiểu bố cục Album ({selectedElement.widgetConfig?.layout || selectedElement.widgetConfig?.style || 'bento-spotlight'})
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {ALBUM_LAYOUT_OPTIONS.map((item) => {
                        const isCurrentLayout =
                          (selectedElement.widgetConfig?.layout ||
                            selectedElement.widgetConfig?.style ||
                            (selectedElement.widgetType === 'slideshow' ? 'slideshow' : 'bento-spotlight')) ===
                          item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() =>
                              updateElement(
                                selectedElement.id,
                                {
                                  widgetConfig: {
                                    ...selectedElement.widgetConfig,
                                    layout: item.id,
                                    style: item.id,
                                  },
                                },
                                true
                              )
                            }
                            className={`p-2 rounded-xl text-left border transition-all cursor-pointer ${
                              isCurrentLayout
                                ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-700 dark:text-rose-300 font-bold shadow-xs'
                                : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-stone-400'
                            }`}
                          >
                            <span className="block text-[11px] leading-tight">{item.label}</span>
                            <span className="block text-[9px] text-stone-400 font-normal mt-0.5 line-clamp-1">
                              {item.desc}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 1b. Photo Motion Effect & Tone Filter */}
                  <div className="space-y-2.5 pt-2 border-t border-stone-200 dark:border-stone-700">
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-stone-700 dark:text-stone-300 flex items-center gap-1.5 uppercase tracking-wider">
                        <Sparkles className="w-3.5 h-3.5 text-rose-500" />
                        <span>Hiệu ứng chuyển động ảnh</span>
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {ALBUM_PHOTO_EFFECT_OPTIONS.map((fx) => {
                          const isActive = (selectedElement.widgetConfig?.photoEffect || 'none') === fx.id;
                          return (
                            <button
                              key={fx.id}
                              type="button"
                              onClick={() =>
                                updateElement(
                                  selectedElement.id,
                                  {
                                    widgetConfig: {
                                      ...selectedElement.widgetConfig,
                                      photoEffect: fx.id,
                                    },
                                  },
                                  true
                                )
                              }
                              className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold border transition-all cursor-pointer ${
                                isActive
                                  ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                                  : 'bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700 hover:bg-stone-50'
                              }`}
                            >
                              {fx.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-semibold text-stone-600 dark:text-stone-400 block uppercase">
                        Tone màu bộ lọc đồng bộ
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {ALBUM_PHOTO_FILTER_OPTIONS.map((flt) => {
                          const isActive = (selectedElement.widgetConfig?.photoFilter || 'none') === flt.id;
                          return (
                            <button
                              key={flt.id}
                              type="button"
                              onClick={() =>
                                updateElement(
                                  selectedElement.id,
                                  {
                                    widgetConfig: {
                                      ...selectedElement.widgetConfig,
                                      photoFilter: flt.id,
                                    },
                                  },
                                  true
                                )
                              }
                              className={`px-2 py-1 rounded-lg text-[10px] font-medium border transition-all cursor-pointer ${
                                isActive
                                  ? 'bg-stone-900 text-white dark:bg-white dark:text-stone-900 border-stone-900 dark:border-white'
                                  : 'bg-white dark:bg-stone-900 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-700 hover:bg-stone-50'
                              }`}
                            >
                              {flt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div>
                        <div className="flex items-center justify-between text-[10px] text-stone-500 mb-1">
                          <span>Bo góc</span>
                          <span className="font-mono">{selectedElement.widgetConfig?.borderRadius ?? 16}px</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={32}
                          value={selectedElement.widgetConfig?.borderRadius ?? 16}
                          onChange={(e) =>
                            updateElement(selectedElement.id, {
                              widgetConfig: {
                                ...selectedElement.widgetConfig,
                                borderRadius: Number(e.target.value),
                              },
                            }, true)
                          }
                          className="w-full accent-rose-600 h-1.5 bg-stone-200 dark:bg-stone-700 rounded-lg cursor-pointer"
                        />
                      </div>
                      <div>
                        <div className="flex items-center justify-between text-[10px] text-stone-500 mb-1">
                          <span>Khe hở ảnh</span>
                          <span className="font-mono">{selectedElement.widgetConfig?.gap ?? 8}px</span>
                        </div>
                        <input
                          type="range"
                          min={2}
                          max={20}
                          value={selectedElement.widgetConfig?.gap ?? 8}
                          onChange={(e) =>
                            updateElement(selectedElement.id, {
                              widgetConfig: {
                                ...selectedElement.widgetConfig,
                                gap: Number(e.target.value),
                              },
                            }, true)
                          }
                          className="w-full accent-rose-600 h-1.5 bg-stone-200 dark:bg-stone-700 rounded-lg cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>

                  {/* 2. Tiêu đề & Phụ đề Album */}
                  <div className="space-y-2 pt-1 border-t border-stone-200 dark:border-stone-700">
                    <div>
                      <label className="text-[10px] text-stone-500 block mb-1">Tiêu đề Album</label>
                      <input
                        type="text"
                        value={selectedElement.widgetConfig?.title ?? 'Album Kỷ Niệm Cưới'}
                        onChange={(e) =>
                          updateElement(selectedElement.id, {
                            widgetConfig: { ...selectedElement.widgetConfig, title: e.target.value },
                          })
                        }
                        onBlur={(e) =>
                          updateElement(
                            selectedElement.id,
                            { widgetConfig: { ...selectedElement.widgetConfig, title: e.target.value } },
                            true
                          )
                        }
                        className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-2 text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-stone-500 block mb-1">Phụ đề hướng dẫn</label>
                      <input
                        type="text"
                        value={selectedElement.widgetConfig?.subtitle ?? 'Chạm vào ảnh để mở xem toàn màn hình'}
                        onChange={(e) =>
                          updateElement(selectedElement.id, {
                            widgetConfig: { ...selectedElement.widgetConfig, subtitle: e.target.value },
                          })
                        }
                        onBlur={(e) =>
                          updateElement(
                            selectedElement.id,
                            { widgetConfig: { ...selectedElement.widgetConfig, subtitle: e.target.value } },
                            true
                          )
                        }
                        className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-2 text-xs outline-none"
                      />
                    </div>
                  </div>

                  {/* 3. Quản lý danh sách ảnh */}
                  <div className="space-y-2.5 pt-2 border-t border-stone-200 dark:border-stone-700">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider block">
                        Bộ ảnh cưới ({
                          (Array.isArray(selectedElement.widgetConfig?.photos)
                            ? selectedElement.widgetConfig.photos
                            : WEDDING_STOCK_PHOTOS.slice(0, 6)
                          ).length
                        } tấm)
                      </label>
                    </div>

                    {/* Upload Buttons Row */}
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setReplacingPhotoIndex(null);
                          albumPhotoFileInputRef.current?.click();
                        }}
                        className="py-2 px-2.5 rounded-xl bg-stone-900 text-white hover:bg-stone-800 text-[11px] font-semibold transition-all shadow-xs flex items-center justify-center gap-1.5 active:scale-95"
                      >
                        <UploadCloud className="w-3.5 h-3.5 text-rose-400" />
                        <span>Tải ảnh từ máy / ĐT</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const currentPhotos = Array.isArray(selectedElement.widgetConfig?.photos)
                            ? [...selectedElement.widgetConfig.photos]
                            : [];
                          // Add 4 sample photos from WEDDING_STOCK_PHOTOS
                          const samplesToAdd = WEDDING_STOCK_PHOTOS.slice(0, 4).map((p) => p.src);
                          updateElement(
                            selectedElement.id,
                            {
                              widgetConfig: {
                                ...selectedElement.widgetConfig,
                                photos: [...currentPhotos, ...samplesToAdd],
                              },
                            },
                            true
                          );
                        }}
                        className="py-2 px-2.5 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-[11px] font-semibold transition-all shadow-xs flex items-center justify-center gap-1.5 active:scale-95"
                      >
                        <Plus className="w-3.5 h-3.5 text-rose-500" />
                        <span>Thêm ảnh mẫu</span>
                      </button>
                    </div>

                    {/* Photos Preview & Actions List */}
                    <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                      {(Array.isArray(selectedElement.widgetConfig?.photos) &&
                      selectedElement.widgetConfig.photos.length > 0
                        ? selectedElement.widgetConfig.photos
                        : WEDDING_STOCK_PHOTOS.slice(0, 6).map((p) => p.src)
                      ).map((photoUrl: string, pIdx: number) => (
                        <div
                          key={pIdx}
                          className="p-2 bg-white dark:bg-stone-900 rounded-xl border border-stone-200 dark:border-stone-700 flex items-center justify-between gap-2 shadow-2xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={photoUrl}
                              alt={`Ảnh cưới ${pIdx + 1}`}
                              className="w-10 h-10 rounded-lg object-cover bg-stone-100 shrink-0 border border-stone-200 dark:border-stone-700"
                            />
                            <div className="truncate">
                              <span className="font-semibold text-xs text-stone-800 dark:text-stone-200 block truncate">
                                Ảnh #{pIdx + 1}
                              </span>
                              <span className="text-[9px] text-stone-400 block truncate">
                                {photoUrl.startsWith('data:') ? 'Ảnh tải từ máy' : photoUrl.split('/').pop()}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            {/* Thay ảnh button */}
                            <button
                              type="button"
                              onClick={() => {
                                setReplacingPhotoIndex(pIdx);
                                albumPhotoFileInputRef.current?.click();
                              }}
                              className="px-2 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 text-[10px] font-semibold transition-all active:scale-95"
                              title="Thay đổi bức ảnh này"
                            >
                              Thay ảnh
                            </button>

                            {/* Xóa ảnh button */}
                            <button
                              type="button"
                              onClick={() => {
                                const currentPhotos = Array.isArray(selectedElement.widgetConfig?.photos)
                                  ? [...selectedElement.widgetConfig.photos]
                                  : WEDDING_STOCK_PHOTOS.slice(0, 6).map((p) => p.src);
                                const updated = currentPhotos.filter((_, idx) => idx !== pIdx);
                                updateElement(
                                  selectedElement.id,
                                  {
                                    widgetConfig: {
                                      ...selectedElement.widgetConfig,
                                      photos: updated,
                                    },
                                  },
                                  true
                                );
                              }}
                              className="p-1 rounded-lg text-stone-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-all"
                              title="Xóa ảnh này khỏi Album"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 4. Tùy chỉnh Khoảng cách & Bo góc */}
                  <div className="space-y-2 pt-2 border-t border-stone-200 dark:border-stone-700">
                    <div>
                      <label className="text-[10px] text-stone-500 block mb-1">Khoảng cách giữa các ảnh</label>
                      <div className="grid grid-cols-4 gap-1">
                        {[4, 8, 12, 16].map((g) => (
                          <button
                            key={g}
                            type="button"
                            onClick={() =>
                              updateElement(
                                selectedElement.id,
                                { widgetConfig: { ...selectedElement.widgetConfig, gap: g } },
                                true
                              )
                            }
                            className={`py-1 rounded-lg text-xs font-semibold border transition-all ${
                              (selectedElement.widgetConfig?.gap ?? 8) === g
                                ? 'bg-rose-50 border-rose-400 text-rose-700 font-bold'
                                : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-700 text-stone-600'
                            }`}
                          >
                            {g}px
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] text-stone-500 block mb-1">Bo góc viền ảnh</label>
                      <div className="grid grid-cols-4 gap-1">
                        {[0, 8, 16, 24].map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() =>
                              updateElement(
                                selectedElement.id,
                                { widgetConfig: { ...selectedElement.widgetConfig, borderRadius: r } },
                                true
                              )
                            }
                            className={`py-1 rounded-lg text-xs font-semibold border transition-all ${
                              (selectedElement.widgetConfig?.borderRadius ?? 16) === r
                                ? 'bg-rose-50 border-rose-400 text-rose-700 font-bold'
                                : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-700 text-stone-600'
                            }`}
                          >
                            {r}px
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 1. Countdown */}
              {selectedElement.widgetType === 'countdown' && (() => {
                const mainCeremony =
                  weddingProfile.ceremonies.find((c) => c.isMain) || weddingProfile.ceremonies[0];
                const isSynced = selectedElement.widgetConfig?.syncWithProfile !== false;
                const activeTargetIso =
                  isSynced && mainCeremony?.date
                    ? `${mainCeremony.date}T${mainCeremony.time || '11:00'}:00`
                    : selectedElement.widgetConfig?.targetDate || '2026-11-28T11:00:00';
                const [datePart = '2026-11-28', timeRaw = '11:00:00'] = activeTargetIso.split('T');
                const timePart = timeRaw.slice(0, 5);

                const handleCountdownDateTimeChange = (newDate: string, newTime: string) => {
                  const cleanDate = newDate || '2026-11-28';
                  const cleanTime = newTime || '11:00';
                  if (isSynced && weddingProfile.ceremonies.length > 0) {
                    const targetCeremonyId = mainCeremony?.id;
                    const nextCeremonies = weddingProfile.ceremonies.map((c) =>
                      c.id === targetCeremonyId ? { ...c, date: cleanDate, time: cleanTime } : c
                    );
                    applyWeddingProfileToCanvas({
                      ...weddingProfile,
                      ceremonies: nextCeremonies,
                    });
                  } else {
                    updateElement(
                      selectedElement.id,
                      {
                        widgetConfig: {
                          ...selectedElement.widgetConfig,
                          targetDate: `${cleanDate}T${cleanTime}:00`,
                        },
                      },
                      true
                    );
                  }
                };

                return (
                  <div className="space-y-3 text-xs">
                    {/* Sync Banner with Wedding Profile */}
                    <div className="p-2.5 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 space-y-2 shadow-2xs">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-[11px] font-bold text-stone-800 dark:text-stone-200 block truncate">
                            Đồng bộ Hồ sơ cưới
                          </span>
                          <span className="text-[10px] text-stone-500 block truncate">
                            {mainCeremony ? `${mainCeremony.name} (${mainCeremony.date})` : 'Chưa có ngày cưới'}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            updateElement(
                              selectedElement.id,
                              {
                                widgetConfig: {
                                  ...selectedElement.widgetConfig,
                                  syncWithProfile: !isSynced,
                                },
                              },
                              true
                            )
                          }
                          className={`px-2 py-1 rounded-lg text-[10px] font-bold border shrink-0 cursor-pointer ${
                            isSynced
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                              : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 border-stone-300 dark:border-stone-700'
                          }`}
                        >
                          {isSynced ? 'Đang đồng bộ' : 'Chỉnh riêng'}
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] text-stone-600 dark:text-stone-400 font-medium block mb-1">
                            Ngày sự kiện
                          </label>
                          <input
                            type="date"
                            value={datePart}
                            onChange={(e) => handleCountdownDateTimeChange(e.target.value, timePart)}
                            className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg px-2 py-1.5 text-xs outline-none font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-stone-600 dark:text-stone-400 font-medium block mb-1">
                            Giờ bắt đầu
                          </label>
                          <input
                            type="time"
                            value={timePart}
                            onChange={(e) => handleCountdownDateTimeChange(datePart, e.target.value)}
                            className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg px-2 py-1.5 text-xs outline-none font-mono"
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setProfileModalOpen(true)}
                        className="w-full py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 text-[11px] font-semibold transition-colors cursor-pointer"
                      >
                        Mở Hồ sơ cưới
                      </button>
                    </div>

                    <div>
                      <label className="text-[11px] text-stone-600 dark:text-stone-400 font-medium block mb-1">
                        Câu đề tựa đếm ngược
                      </label>
                      <input
                        type="text"
                        value={selectedElement.widgetConfig?.quote ?? 'Cùng đếm ngược đến khoảnh khắc trọng đại của chúng mình'}
                        onChange={(e) =>
                          updateElement(selectedElement.id, {
                            widgetConfig: { ...selectedElement.widgetConfig, quote: e.target.value },
                          })
                        }
                        onBlur={(e) =>
                          updateElement(
                            selectedElement.id,
                            { widgetConfig: { ...selectedElement.widgetConfig, quote: e.target.value } },
                            true
                          )
                        }
                        placeholder="Nhập tiêu đề hoặc để trống..."
                        className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-2 text-xs outline-none focus:border-rose-400"
                      />
                    </div>
                  </div>
                );
              })()}

              {/* 2. Calendar */}
              {selectedElement.widgetType === 'calendar' && (() => {
                const mainCeremony =
                  weddingProfile.ceremonies.find((c) => c.isMain) || weddingProfile.ceremonies[0];
                const isSynced = selectedElement.widgetConfig?.syncWithProfile !== false;
                const activeDateStr =
                  isSynced && mainCeremony?.date
                    ? mainCeremony.date
                    : selectedElement.widgetConfig?.date || mainCeremony?.date || '2026-11-28';
                const [yStr = '2026', mStr = '11', dStr = '28'] = activeDateStr.split('-');
                const activeMonthNum = parseInt(mStr, 10) || 11;
                const activeYearNum = parseInt(yStr, 10) || 2026;
                const activeDayNum = parseInt(dStr, 10) || 28;

                const handleCalendarDateChange = (newDate: string) => {
                  if (!newDate) return;
                  const [ny = '2026', nm = '11', nd = '28'] = newDate.split('-');
                  const yr = parseInt(ny, 10) || 2026;
                  const mo = parseInt(nm, 10) || 11;
                  const dy = parseInt(nd, 10) || 28;

                  if (isSynced && weddingProfile.ceremonies.length > 0) {
                    const targetCeremonyId = mainCeremony?.id;
                    const nextCeremonies = weddingProfile.ceremonies.map((c) =>
                      c.id === targetCeremonyId ? { ...c, date: newDate } : c
                    );
                    applyWeddingProfileToCanvas({
                      ...weddingProfile,
                      ceremonies: nextCeremonies,
                    });
                  } else {
                    updateElement(
                      selectedElement.id,
                      {
                        widgetConfig: {
                          ...selectedElement.widgetConfig,
                          date: newDate,
                          selectedYear: yr,
                          selectedMonth: mo,
                          selectedDay: dy,
                          monthYear: `Tháng ${mo} / ${yr}`,
                          monthTitle: `THÁNG ${mo} / ${yr}`,
                        },
                      },
                      true
                    );
                  }
                };

                return (
                  <div className="space-y-3 text-xs">
                    {/* Sync Banner with Wedding Profile */}
                    <div className="p-2.5 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 space-y-2 shadow-2xs">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-[11px] font-bold text-stone-800 dark:text-stone-200 block truncate">
                            Đồng bộ Hồ sơ cưới
                          </span>
                          <span className="text-[10px] text-stone-500 block truncate">
                            {mainCeremony ? `${mainCeremony.name} (${mainCeremony.date})` : 'Chưa có ngày cưới'}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            updateElement(
                              selectedElement.id,
                              {
                                widgetConfig: {
                                  ...selectedElement.widgetConfig,
                                  syncWithProfile: !isSynced,
                                },
                              },
                              true
                            )
                          }
                          className={`px-2 py-1 rounded-lg text-[10px] font-bold border shrink-0 cursor-pointer ${
                            isSynced
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                              : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 border-stone-300 dark:border-stone-700'
                          }`}
                        >
                          {isSynced ? 'Đang đồng bộ' : 'Chỉnh riêng'}
                        </button>
                      </div>

                      <div>
                        <label className="text-[10px] text-stone-600 dark:text-stone-400 font-medium block mb-1">
                          Chọn ngày cưới (tự động cập nhật lịch &amp; đếm ngược)
                        </label>
                        <input
                          type="date"
                          value={activeDateStr}
                          onChange={(e) => handleCalendarDateChange(e.target.value)}
                          className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg px-2.5 py-1.5 text-xs outline-none font-mono"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => setProfileModalOpen(true)}
                        className="w-full py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 text-[11px] font-semibold transition-colors cursor-pointer"
                      >
                        Mở Hồ sơ cưới
                      </button>
                    </div>

                    {!isSynced && (
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[11px] text-stone-600 dark:text-stone-400 font-medium block mb-1">Tháng / Năm</label>
                          <input
                            type="text"
                            value={selectedElement.widgetConfig?.monthYear ?? `Tháng ${activeMonthNum} / ${activeYearNum}`}
                            onChange={(e) =>
                              updateElement(selectedElement.id, {
                                widgetConfig: { ...selectedElement.widgetConfig, monthYear: e.target.value },
                              })
                            }
                            onBlur={(e) =>
                              updateElement(
                                selectedElement.id,
                                { widgetConfig: { ...selectedElement.widgetConfig, monthYear: e.target.value } },
                                true
                              )
                            }
                            className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-2 text-xs outline-none focus:border-rose-400"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-stone-600 dark:text-stone-400 font-medium block mb-1">Ngày cưới (1 - 31)</label>
                          <input
                            type="number"
                            min="1"
                            max="31"
                            value={selectedElement.widgetConfig?.selectedDay ?? activeDayNum}
                            onChange={(e) =>
                              updateElement(selectedElement.id, {
                                widgetConfig: { ...selectedElement.widgetConfig, selectedDay: Number(e.target.value) },
                              }, true)
                            }
                            className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-2 text-xs outline-none font-mono font-bold text-rose-600"
                          />
                        </div>
                      </div>
                    )}

                    {/* Ẩn / Hiện các dòng chữ trên lịch */}
                    <div className="p-2.5 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 space-y-2 shadow-2xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-stone-800 dark:text-stone-200">
                          Ẩn / Hiện chữ trên lịch
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const onlyGrid =
                              selectedElement.widgetConfig?.showTitle === false &&
                              selectedElement.widgetConfig?.showMonthYear === false &&
                              selectedElement.widgetConfig?.showNote === false;
                            updateElement(
                              selectedElement.id,
                              {
                                widgetConfig: {
                                  ...selectedElement.widgetConfig,
                                  showTitle: onlyGrid,
                                  showMonthYear: onlyGrid,
                                  showNote: onlyGrid,
                                },
                              },
                              true
                            );
                          }}
                          className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-colors cursor-pointer ${
                            selectedElement.widgetConfig?.showTitle === false &&
                            selectedElement.widgetConfig?.showMonthYear === false &&
                            selectedElement.widgetConfig?.showNote === false
                              ? 'bg-rose-600 text-white border-rose-600'
                              : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-stone-300 dark:border-stone-700 hover:bg-stone-200'
                          }`}
                        >
                          {selectedElement.widgetConfig?.showTitle === false &&
                          selectedElement.widgetConfig?.showMonthYear === false &&
                          selectedElement.widgetConfig?.showNote === false
                            ? 'Hiện đầy đủ'
                            : 'Chỉ để lịch không thôi'}
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-1.5">
                        {[
                          { key: 'showMonthYear', label: 'Tháng / Năm' },
                          { key: 'showTitle', label: 'Tiêu đề' },
                          { key: 'showNote', label: 'Lời mời cuối' },
                        ].map((item) => {
                          const isVisible = selectedElement.widgetConfig?.[item.key] !== false;
                          return (
                            <button
                              key={item.key}
                              type="button"
                              onClick={() =>
                                updateElement(
                                  selectedElement.id,
                                  {
                                    widgetConfig: {
                                      ...selectedElement.widgetConfig,
                                      [item.key]: !isVisible,
                                    },
                                  },
                                  true
                                )
                              }
                              className={`py-1.5 px-2 rounded-lg text-[10px] font-semibold border flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                                isVisible
                                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                                  : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 border-stone-200 dark:border-stone-700'
                              }`}
                            >
                              {isVisible ? <Eye className="w-3 h-3 shrink-0" /> : <EyeOff className="w-3 h-3 shrink-0" />}
                              <span className="truncate">{item.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {weddingProfile.ceremonies.length > 1 && (
                      <div className="space-y-1">
                        <span className="text-[10px] text-stone-600 dark:text-stone-400 font-medium block">
                          Lấy nhanh ngày từ buổi lễ trong Hồ sơ:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {weddingProfile.ceremonies.map((cer) => (
                            <button
                              key={cer.id}
                              type="button"
                              onClick={() => {
                                const nextCeremonies = weddingProfile.ceremonies.map((c) => ({
                                  ...c,
                                  isMain: c.id === cer.id,
                                }));
                                applyWeddingProfileToCanvas({
                                  ...weddingProfile,
                                  ceremonies: nextCeremonies,
                                });
                              }}
                              className={`px-2 py-1 rounded-lg text-[10px] font-semibold border cursor-pointer ${
                                cer.id === mainCeremony?.id
                                  ? 'bg-rose-600 text-white border-rose-600'
                                  : 'bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700'
                              }`}
                            >
                              {cer.name} ({cer.date})
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {selectedElement.widgetConfig?.showTitle !== false && (
                      <div>
                        <label className="text-[11px] text-stone-600 dark:text-stone-400 font-medium block mb-1">Tiêu đề lịch</label>
                        <input
                          type="text"
                          value={selectedElement.widgetConfig?.weddingTitle ?? 'Ngày Trọng Đại'}
                          onChange={(e) =>
                            updateElement(selectedElement.id, {
                              widgetConfig: { ...selectedElement.widgetConfig, weddingTitle: e.target.value },
                            })
                          }
                          onBlur={(e) =>
                            updateElement(
                              selectedElement.id,
                              { widgetConfig: { ...selectedElement.widgetConfig, weddingTitle: e.target.value } },
                              true
                            )
                          }
                          placeholder="Nhập tiêu đề lịch hoặc tắt ở trên..."
                          className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-2 text-xs outline-none focus:border-rose-400"
                        />
                      </div>
                    )}

                    {selectedElement.widgetConfig?.showNote !== false && (
                      <div>
                        <label className="text-[11px] text-stone-600 dark:text-stone-400 font-medium block mb-1">Lời mời cuối lịch</label>
                        <input
                          type="text"
                          value={selectedElement.widgetConfig?.invitationNote ?? 'Trân trọng kính mời quý khách tới tham dự buổi tiệc thành hôn'}
                          onChange={(e) =>
                            updateElement(selectedElement.id, {
                              widgetConfig: { ...selectedElement.widgetConfig, invitationNote: e.target.value },
                            })
                          }
                          onBlur={(e) =>
                            updateElement(
                              selectedElement.id,
                              { widgetConfig: { ...selectedElement.widgetConfig, invitationNote: e.target.value } },
                              true
                            )
                          }
                          placeholder="Để trống nếu không muốn hiện..."
                          className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-2 text-xs outline-none focus:border-rose-400"
                        />
                      </div>
                    )}

                    <div>
                      <label className="text-[11px] text-stone-600 dark:text-stone-400 font-medium block mb-1">Màu đánh dấu ngày cưới</label>
                      <div className="flex items-center gap-2">
                        {['#f43f5e', '#dc2626', '#d97706', '#8b5cf6', '#059669', '#1e293b'].map((color) => (
                          <button
                            key={color}
                            type="button"
                            onClick={() =>
                              updateElement(
                                selectedElement.id,
                                { widgetConfig: { ...selectedElement.widgetConfig, markerColor: color } },
                                true
                              )
                            }
                            className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer ${
                              (selectedElement.widgetConfig?.markerColor || '#f43f5e') === color
                                ? 'scale-110 border-stone-900 dark:border-white shadow-xs'
                                : 'border-transparent hover:scale-105'
                            }`}
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1 border-t border-stone-100 dark:border-stone-800">
                      <div>
                        <label className="text-[10.5px] text-stone-600 dark:text-stone-400 font-medium block mb-1">Kiểu đánh dấu</label>
                        <select
                          value={selectedElement.widgetConfig?.markerShape || 'ring'}
                          onChange={(e) =>
                            updateElement(
                              selectedElement.id,
                              { widgetConfig: { ...selectedElement.widgetConfig, markerShape: e.target.value } },
                              true
                            )
                          }
                          className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-1.5 text-xs outline-none"
                        >
                          <option value="heart-sketch">Tim vẽ tay</option>
                          <option value="circle-ink">Khoanh bút mực</option>
                          <option value="heart-fill">Trái tim đặc</option>
                          <option value="ring">Vòng tròn mảnh</option>
                          <option value="badge">Khối nổi</option>
                          <option value="sparkle">Ngôi sao</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[10.5px] text-stone-600 dark:text-stone-400 font-medium block mb-1">Đầu tuần</label>
                        <select
                          value={selectedElement.widgetConfig?.weekStartsOn || 'sunday'}
                          onChange={(e) =>
                            updateElement(
                              selectedElement.id,
                              { widgetConfig: { ...selectedElement.widgetConfig, weekStartsOn: e.target.value } },
                              true
                            )
                          }
                          className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-1.5 text-xs outline-none"
                        >
                          <option value="sunday">Chủ Nhật (CN)</option>
                          <option value="monday">Thứ Hai (T2)</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10.5px] text-stone-600 dark:text-stone-400 font-medium block mb-1">Định dạng tháng</label>
                        <select
                          value={selectedElement.widgetConfig?.headerFormat || 'vi'}
                          onChange={(e) =>
                            updateElement(
                              selectedElement.id,
                              { widgetConfig: { ...selectedElement.widgetConfig, headerFormat: e.target.value } },
                              true
                            )
                          }
                          className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-1.5 text-xs outline-none"
                        >
                          <option value="vi">Tháng 12 / 2026</option>
                          <option value="en">DECEMBER 2026</option>
                          <option value="numeric">12 . 2026</option>
                        </select>
                      </div>
                      <label className="flex items-center gap-1.5 cursor-pointer pt-5">
                        <input
                          type="checkbox"
                          checked={Boolean(selectedElement.widgetConfig?.showAddCalendarBtn)}
                          onChange={(e) =>
                            updateElement(
                              selectedElement.id,
                              { widgetConfig: { ...selectedElement.widgetConfig, showAddCalendarBtn: e.target.checked } },
                              true
                            )
                          }
                          className="rounded border-stone-300 text-rose-500"
                        />
                        <span className="text-[11px] font-medium text-stone-700 dark:text-stone-300">Nút Lưu Lịch</span>
                      </label>
                    </div>
                  </div>
                );
              })()}

              {/* 3. Family Info / Thông tin hai bên gia đình */}
              {selectedElement.widgetType === 'family_info' && (
                <div className="space-y-3 text-xs">
                  {/* Header text */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] text-stone-600 dark:text-stone-400 font-medium block mb-1">Tựa đề trên</label>
                      <input
                        type="text"
                        value={selectedElement.widgetConfig?.headerText ?? 'HÔN PHỐI TRÂN TRỌNG KÍNH BÁO'}
                        onChange={(e) =>
                          updateElement(selectedElement.id, {
                            widgetConfig: { ...selectedElement.widgetConfig, headerText: e.target.value },
                          })
                        }
                        onBlur={(e) =>
                          updateElement(
                            selectedElement.id,
                            { widgetConfig: { ...selectedElement.widgetConfig, headerText: e.target.value } },
                            true
                          )
                        }
                        className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-2 text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-stone-600 dark:text-stone-400 font-medium block mb-1">Tiêu đề phụ</label>
                      <input
                        type="text"
                        value={selectedElement.widgetConfig?.subHeader ?? 'Gia Đình Hai Bên'}
                        onChange={(e) =>
                          updateElement(selectedElement.id, {
                            widgetConfig: { ...selectedElement.widgetConfig, subHeader: e.target.value },
                          })
                        }
                        onBlur={(e) =>
                          updateElement(
                            selectedElement.id,
                            { widgetConfig: { ...selectedElement.widgetConfig, subHeader: e.target.value } },
                            true
                          )
                        }
                        className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-2 text-xs outline-none"
                      />
                    </div>
                  </div>

                  {/* NHÀ TRAI */}
                  <div className="p-2.5 rounded-xl bg-blue-50/60 dark:bg-stone-900/60 border border-blue-200/80 space-y-2">
                    <span className="text-[10px] font-bold text-blue-700 dark:text-blue-300 uppercase tracking-wider block">
                      ♂ Thông tin Nhà Trai
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[9px] text-stone-500 block mb-0.5">Tên Bố:</label>
                        <input
                          type="text"
                          value={selectedElement.widgetConfig?.groomFather || 'Ông: Nguyễn Văn An'}
                          onChange={(e) =>
                            updateElement(selectedElement.id, {
                              widgetConfig: { ...selectedElement.widgetConfig, groomFather: e.target.value },
                            })
                          }
                          onBlur={(e) =>
                            updateElement(
                              selectedElement.id,
                              { widgetConfig: { ...selectedElement.widgetConfig, groomFather: e.target.value } },
                              true
                            )
                          }
                          className="w-full bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded p-1.5 text-xs outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] text-stone-500 block mb-0.5">Tên Mẹ:</label>
                        <input
                          type="text"
                          value={selectedElement.widgetConfig?.groomMother || 'Bà: Trần Thị Mai'}
                          onChange={(e) =>
                            updateElement(selectedElement.id, {
                              widgetConfig: { ...selectedElement.widgetConfig, groomMother: e.target.value },
                            })
                          }
                          onBlur={(e) =>
                            updateElement(
                              selectedElement.id,
                              { widgetConfig: { ...selectedElement.widgetConfig, groomMother: e.target.value } },
                              true
                            )
                          }
                          className="w-full bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded p-1.5 text-xs outline-none"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[9px] text-stone-500 block mb-0.5">Thứ tự / Danh xưng:</label>
                        <input
                          type="text"
                          value={selectedElement.widgetConfig?.groomTitle || 'Trưởng Nam'}
                          onChange={(e) =>
                            updateElement(selectedElement.id, {
                              widgetConfig: { ...selectedElement.widgetConfig, groomTitle: e.target.value },
                            })
                          }
                          onBlur={(e) =>
                            updateElement(
                              selectedElement.id,
                              { widgetConfig: { ...selectedElement.widgetConfig, groomTitle: e.target.value } },
                              true
                            )
                          }
                          className="w-full bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded p-1.5 text-xs outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] text-stone-500 block mb-0.5">Tên Chú Rể:</label>
                        <input
                          type="text"
                          value={selectedElement.widgetConfig?.groomName || 'Minh Trí'}
                          onChange={(e) =>
                            updateElement(selectedElement.id, {
                              widgetConfig: { ...selectedElement.widgetConfig, groomName: e.target.value },
                            })
                          }
                          onBlur={(e) =>
                            updateElement(
                              selectedElement.id,
                              { widgetConfig: { ...selectedElement.widgetConfig, groomName: e.target.value } },
                              true
                            )
                          }
                          className="w-full bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded p-1.5 text-xs outline-none font-bold text-blue-900 dark:text-blue-200"
                        />
                      </div>
                    </div>
                  </div>

                  {/* NHÀ GÁI */}
                  <div className="p-2.5 rounded-xl bg-rose-50/60 dark:bg-stone-900/60 border border-rose-200/80 space-y-2">
                    <span className="text-[10px] font-bold text-rose-700 dark:text-rose-300 uppercase tracking-wider block">
                      ♀ Thông tin Nhà Gái
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[9px] text-stone-500 block mb-0.5">Tên Bố:</label>
                        <input
                          type="text"
                          value={selectedElement.widgetConfig?.brideFather || 'Ông: Lê Hoàng Long'}
                          onChange={(e) =>
                            updateElement(selectedElement.id, {
                              widgetConfig: { ...selectedElement.widgetConfig, brideFather: e.target.value },
                            })
                          }
                          onBlur={(e) =>
                            updateElement(
                              selectedElement.id,
                              { widgetConfig: { ...selectedElement.widgetConfig, brideFather: e.target.value } },
                              true
                            )
                          }
                          className="w-full bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded p-1.5 text-xs outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] text-stone-500 block mb-0.5">Tên Mẹ:</label>
                        <input
                          type="text"
                          value={selectedElement.widgetConfig?.brideMother || 'Bà: Phạm Thu Cúc'}
                          onChange={(e) =>
                            updateElement(selectedElement.id, {
                              widgetConfig: { ...selectedElement.widgetConfig, brideMother: e.target.value },
                            })
                          }
                          onBlur={(e) =>
                            updateElement(
                              selectedElement.id,
                              { widgetConfig: { ...selectedElement.widgetConfig, brideMother: e.target.value } },
                              true
                            )
                          }
                          className="w-full bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded p-1.5 text-xs outline-none"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[9px] text-stone-500 block mb-0.5">Thứ tự / Danh xưng:</label>
                        <input
                          type="text"
                          value={selectedElement.widgetConfig?.brideTitle || 'Út Nữ'}
                          onChange={(e) =>
                            updateElement(selectedElement.id, {
                              widgetConfig: { ...selectedElement.widgetConfig, brideTitle: e.target.value },
                            })
                          }
                          onBlur={(e) =>
                            updateElement(
                              selectedElement.id,
                              { widgetConfig: { ...selectedElement.widgetConfig, brideTitle: e.target.value } },
                              true
                            )
                          }
                          className="w-full bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded p-1.5 text-xs outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] text-stone-500 block mb-0.5">Tên Cô Dâu:</label>
                        <input
                          type="text"
                          value={selectedElement.widgetConfig?.brideName || 'Ngọc Anh'}
                          onChange={(e) =>
                            updateElement(selectedElement.id, {
                              widgetConfig: { ...selectedElement.widgetConfig, brideName: e.target.value },
                            })
                          }
                          onBlur={(e) =>
                            updateElement(
                              selectedElement.id,
                              { widgetConfig: { ...selectedElement.widgetConfig, brideName: e.target.value } },
                              true
                            )
                          }
                          className="w-full bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded p-1.5 text-xs outline-none font-bold text-rose-900 dark:text-rose-200"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Lời mời */}
                  <div>
                    <label className="text-[10px] text-stone-400 block mb-1">Lời mời kết</label>
                    <input
                      type="text"
                      value={selectedElement.widgetConfig?.invitationNote || 'Kính mời quý quan viên hai họ và bạn bè thân hữu tới dự'}
                      onChange={(e) =>
                        updateElement(selectedElement.id, {
                          widgetConfig: { ...selectedElement.widgetConfig, invitationNote: e.target.value },
                        })
                      }
                      onBlur={(e) =>
                        updateElement(
                          selectedElement.id,
                          { widgetConfig: { ...selectedElement.widgetConfig, invitationNote: e.target.value } },
                          true
                        )
                      }
                      className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-2 text-xs outline-none"
                    />
                  </div>
                </div>
              )}

              {/* 3. RSVP */}
              {(selectedElement.widgetType === 'rsvp' || selectedElement.widgetType === 'custom_form') && (
                <div className="space-y-2 text-xs">
                  <div>
                    <label className="text-[11px] text-stone-600 dark:text-stone-400 font-medium block mb-1">Tiêu đề xác nhận</label>
                    <input
                      type="text"
                      value={selectedElement.widgetConfig?.title ?? 'Xác Nhận Tham Dự Tiệc Cưới'}
                      onChange={(e) =>
                        updateElement(selectedElement.id, {
                          widgetConfig: { ...selectedElement.widgetConfig, title: e.target.value },
                        })
                      }
                      onBlur={(e) =>
                        updateElement(
                          selectedElement.id,
                          { widgetConfig: { ...selectedElement.widgetConfig, title: e.target.value } },
                          true
                        )
                      }
                      className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-2 text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-stone-600 dark:text-stone-400 font-medium block mb-1">Mô tả phụ</label>
                    <input
                      type="text"
                      value={selectedElement.widgetConfig?.subtitle ?? 'Sự hiện diện của quý khách là niềm vinh hạnh lớn của gia đình'}
                      onChange={(e) =>
                        updateElement(selectedElement.id, {
                          widgetConfig: { ...selectedElement.widgetConfig, subtitle: e.target.value },
                        })
                      }
                      onBlur={(e) =>
                        updateElement(
                          selectedElement.id,
                          { widgetConfig: { ...selectedElement.widgetConfig, subtitle: e.target.value } },
                          true
                        )
                      }
                      className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-2 text-xs outline-none"
                    />
                  </div>
                </div>
              )}

              {/* 4. Map */}
              {selectedElement.widgetType === 'map' && (
                <div className="space-y-2 text-xs">
                  <div>
                    <label className="text-[11px] text-stone-600 dark:text-stone-400 font-medium block mb-1">Tên địa điểm</label>
                    <input
                      type="text"
                      value={selectedElement.widgetConfig?.venueName ?? selectedElement.widgetConfig?.title ?? 'Trung Tâm Hội Nghị White Palace'}
                      onChange={(e) =>
                        updateElement(selectedElement.id, {
                          widgetConfig: { ...selectedElement.widgetConfig, title: e.target.value, venueName: e.target.value },
                        })
                      }
                      onBlur={(e) =>
                        updateElement(
                          selectedElement.id,
                          { widgetConfig: { ...selectedElement.widgetConfig, title: e.target.value, venueName: e.target.value } },
                          true
                        )
                      }
                      className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-2 text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-stone-600 dark:text-stone-400 font-medium block mb-1">Địa chỉ chi tiết</label>
                    <textarea
                      rows={2}
                      value={selectedElement.widgetConfig?.address ?? '194 Hoàng Văn Thụ, Phường 9, Quận Phú Nhuận, TP. Hồ Chí Minh'}
                      onChange={(e) =>
                        updateElement(selectedElement.id, {
                          widgetConfig: { ...selectedElement.widgetConfig, address: e.target.value },
                        })
                      }
                      onBlur={(e) =>
                        updateElement(
                          selectedElement.id,
                          { widgetConfig: { ...selectedElement.widgetConfig, address: e.target.value } },
                          true
                        )
                      }
                      className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-2 text-xs outline-none"
                    />
                  </div>
                </div>
              )}

              {/* 5. Call Buttons */}
              {selectedElement.widgetType === 'call' && (
                <div className="space-y-2 text-xs">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] text-stone-600 dark:text-stone-400 font-medium block mb-1">Số đt Nhà Trai</label>
                      <input
                        type="text"
                        value={selectedElement.widgetConfig?.groomPhone ?? '0988888888'}
                        onChange={(e) =>
                          updateElement(selectedElement.id, {
                            widgetConfig: { ...selectedElement.widgetConfig, groomPhone: e.target.value },
                          })
                        }
                        onBlur={(e) =>
                          updateElement(
                            selectedElement.id,
                            { widgetConfig: { ...selectedElement.widgetConfig, groomPhone: e.target.value } },
                            true
                          )
                        }
                        className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-2 text-xs outline-none font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-stone-600 dark:text-stone-400 font-medium block mb-1">Số đt Nhà Gái</label>
                      <input
                        type="text"
                        value={selectedElement.widgetConfig?.bridePhone ?? '0977777777'}
                        onChange={(e) =>
                          updateElement(selectedElement.id, {
                            widgetConfig: { ...selectedElement.widgetConfig, bridePhone: e.target.value },
                          })
                        }
                        onBlur={(e) =>
                          updateElement(
                            selectedElement.id,
                            { widgetConfig: { ...selectedElement.widgetConfig, bridePhone: e.target.value } },
                            true
                          )
                        }
                        className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-2 text-xs outline-none font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* 6. Giftbox / QR Mừng cưới */}
              {selectedElement.widgetType === 'giftbox' && (
                <div className="space-y-2 text-xs">
                  <div>
                    <label className="text-[11px] text-stone-600 dark:text-stone-400 font-medium block mb-1">Tiêu đề hộp mừng cưới</label>
                    <input
                      type="text"
                      value={selectedElement.widgetConfig?.title ?? 'Hộp Mừng Cưới Chúc Phúc'}
                      onChange={(e) =>
                        updateElement(selectedElement.id, {
                          widgetConfig: { ...selectedElement.widgetConfig, title: e.target.value },
                        })
                      }
                      onBlur={(e) =>
                        updateElement(
                          selectedElement.id,
                          { widgetConfig: { ...selectedElement.widgetConfig, title: e.target.value } },
                          true
                        )
                      }
                      className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-2 text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-stone-600 dark:text-stone-400 font-medium block mb-1">Ngân hàng</label>
                    <input
                      type="text"
                      value={selectedElement.widgetConfig?.bankName ?? 'Ngân hàng Quân Đội (MB Bank)'}
                      onChange={(e) =>
                        updateElement(selectedElement.id, {
                          widgetConfig: { ...selectedElement.widgetConfig, bankName: e.target.value },
                        })
                      }
                      onBlur={(e) =>
                        updateElement(
                          selectedElement.id,
                          { widgetConfig: { ...selectedElement.widgetConfig, bankName: e.target.value } },
                          true
                        )
                      }
                      className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-2 text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-stone-600 dark:text-stone-400 font-medium block mb-1">Số tài khoản</label>
                    <input
                      type="text"
                      value={selectedElement.widgetConfig?.accountNumber ?? '1903678888'}
                      onChange={(e) =>
                        updateElement(selectedElement.id, {
                          widgetConfig: { ...selectedElement.widgetConfig, accountNumber: e.target.value },
                        })
                      }
                      onBlur={(e) =>
                        updateElement(
                          selectedElement.id,
                          { widgetConfig: { ...selectedElement.widgetConfig, accountNumber: e.target.value } },
                          true
                        )
                      }
                      className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-2 text-xs outline-none font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-stone-600 dark:text-stone-400 font-medium block mb-1">Tên chủ tài khoản</label>
                    <input
                      type="text"
                      value={selectedElement.widgetConfig?.accountHolder ?? 'NGUYEN VAN A'}
                      onChange={(e) =>
                        updateElement(selectedElement.id, {
                          widgetConfig: { ...selectedElement.widgetConfig, accountHolder: e.target.value },
                        })
                      }
                      onBlur={(e) =>
                        updateElement(
                          selectedElement.id,
                          { widgetConfig: { ...selectedElement.widgetConfig, accountHolder: e.target.value } },
                          true
                        )
                      }
                      className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-2 text-xs outline-none uppercase"
                    />
                  </div>
                </div>
              )}

              {/* 7. Wishes / Sổ lưu bút */}
              {selectedElement.widgetType === 'wishes' && (
                <div className="space-y-2 text-xs">
                  <div>
                    <label className="text-[11px] text-stone-600 dark:text-stone-400 font-medium block mb-1">Tiêu đề sổ lưu bút</label>
                    <input
                      type="text"
                      value={selectedElement.widgetConfig?.title ?? 'Sổ Lưu Bút & Lời Chúc'}
                      onChange={(e) =>
                        updateElement(selectedElement.id, {
                          widgetConfig: { ...selectedElement.widgetConfig, title: e.target.value },
                        })
                      }
                      onBlur={(e) =>
                        updateElement(
                          selectedElement.id,
                          { widgetConfig: { ...selectedElement.widgetConfig, title: e.target.value } },
                          true
                        )
                      }
                      className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-2 text-xs outline-none"
                    />
                  </div>
                </div>
              )}

              {/* 8. Music Player / Đĩa than */}
              {selectedElement.widgetType === 'music_player' && (
                <div className="space-y-2 text-xs">
                  <div>
                    <label className="text-[11px] text-stone-600 dark:text-stone-400 font-medium block mb-1">Tên bài hát</label>
                    <input
                      type="text"
                      value={selectedElement.widgetConfig?.audioTitle ?? 'Beautiful In White'}
                      onChange={(e) =>
                        updateElement(selectedElement.id, {
                          widgetConfig: { ...selectedElement.widgetConfig, audioTitle: e.target.value },
                        })
                      }
                      onBlur={(e) =>
                        updateElement(
                          selectedElement.id,
                          { widgetConfig: { ...selectedElement.widgetConfig, audioTitle: e.target.value } },
                          true
                        )
                      }
                      className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-2 text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-stone-600 dark:text-stone-400 font-medium block mb-1">Ca sĩ / Thông tin nghệ sĩ</label>
                    <input
                      type="text"
                      value={selectedElement.widgetConfig?.artist ?? 'Shane Filan • Nhạc nền LoveStory'}
                      onChange={(e) =>
                        updateElement(selectedElement.id, {
                          widgetConfig: { ...selectedElement.widgetConfig, artist: e.target.value },
                        })
                      }
                      onBlur={(e) =>
                        updateElement(
                          selectedElement.id,
                          { widgetConfig: { ...selectedElement.widgetConfig, artist: e.target.value } },
                          true
                        )
                      }
                      className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-2 text-xs outline-none"
                    />
                  </div>
                </div>
              )}

              {/* 9. Guest Name */}
              {selectedElement.widgetType === 'guest_name' && (
                <div className="space-y-2 text-xs">
                  <div>
                    <label className="text-[11px] text-stone-600 dark:text-stone-400 font-medium block mb-1">Lời mở đầu</label>
                    <input
                      type="text"
                      value={selectedElement.widgetConfig?.prefix ?? 'Trân Trọng Kính Mời'}
                      onChange={(e) =>
                        updateElement(selectedElement.id, {
                          widgetConfig: { ...selectedElement.widgetConfig, prefix: e.target.value },
                        })
                      }
                      onBlur={(e) =>
                        updateElement(
                          selectedElement.id,
                          { widgetConfig: { ...selectedElement.widgetConfig, prefix: e.target.value } },
                          true
                        )
                      }
                      className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-2 text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-stone-600 dark:text-stone-400 font-medium block mb-1">Tên khách mặc định</label>
                    <input
                      type="text"
                      value={selectedElement.widgetConfig?.defaultGuestName ?? selectedElement.widgetConfig?.defaultName ?? '[Tên Khách Mời]'}
                      onChange={(e) =>
                        updateElement(selectedElement.id, {
                          widgetConfig: { ...selectedElement.widgetConfig, defaultGuestName: e.target.value },
                        })
                      }
                      onBlur={(e) =>
                        updateElement(
                          selectedElement.id,
                          { widgetConfig: { ...selectedElement.widgetConfig, defaultGuestName: e.target.value } },
                          true
                        )
                      }
                      className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-2 text-xs outline-none"
                    />
                  </div>
                </div>
              )}

              {/* 10. Story Timeline & Dresscode */}
              {(selectedElement.widgetType === 'story_timeline' || selectedElement.widgetType === 'dresscode') && (
                <div className="space-y-2 text-xs">
                  <div>
                    <label className="text-[11px] text-stone-600 dark:text-stone-400 font-medium block mb-1">Nhãn phụ phía trên</label>
                    <input
                      type="text"
                      value={
                        selectedElement.widgetConfig?.subtitle ??
                        (selectedElement.widgetType === 'story_timeline'
                          ? 'Câu chuyện của chúng mình'
                          : 'Gợi Ý Trang Phục')
                      }
                      onChange={(e) =>
                        updateElement(selectedElement.id, {
                          widgetConfig: { ...selectedElement.widgetConfig, subtitle: e.target.value },
                        })
                      }
                      onBlur={(e) =>
                        updateElement(
                          selectedElement.id,
                          { widgetConfig: { ...selectedElement.widgetConfig, subtitle: e.target.value } },
                          true
                        )
                      }
                      className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-2 text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-stone-600 dark:text-stone-400 font-medium block mb-1">Tiêu đề chính</label>
                    <input
                      type="text"
                      value={
                        selectedElement.widgetConfig?.title ??
                        (selectedElement.widgetType === 'story_timeline'
                          ? 'Dòng Thời Gian Tình Yêu'
                          : 'Dress Code Tham Dự')
                      }
                      onChange={(e) =>
                        updateElement(selectedElement.id, {
                          widgetConfig: { ...selectedElement.widgetConfig, title: e.target.value },
                        })
                      }
                      onBlur={(e) =>
                        updateElement(
                          selectedElement.id,
                          { widgetConfig: { ...selectedElement.widgetConfig, title: e.target.value } },
                          true
                        )
                      }
                      className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-2 text-xs outline-none"
                    />
                  </div>
                </div>
              )}

              {/* 11. Video Widget */}
              {selectedElement.widgetType === 'video' && (() => {
                const parsedVideo = parseVideoSource(selectedElement.widgetConfig?.videoUrl);
                const curVideoStyle = selectedElement.widgetConfig?.style || 'cinema-frame';
                const handleUploadVideoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setIsUploadingVideo(true);
                  setVideoUploadError(null);
                  try {
                    const formData = new FormData();
                    formData.append('file', file);
                    const res = await fetch('/api/admin/assets/upload', {
                      method: 'POST',
                      body: formData,
                    });
                    const data = await res.json();
                    if (!res.ok || !data.success || !data.url) {
                      throw new Error(data.error || 'Tải video thất bại');
                    }
                    updateElement(
                      selectedElement.id,
                      {
                        widgetConfig: {
                          ...selectedElement.widgetConfig,
                          videoUrl: data.url,
                          videoTitle:
                            selectedElement.widgetConfig?.videoTitle ||
                            file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' '),
                        },
                      },
                      true
                    );
                  } catch (err: unknown) {
                    setVideoUploadError(err instanceof Error ? err.message : 'Lỗi tải video lên');
                  } finally {
                    setIsUploadingVideo(false);
                    if (videoFileInputRef.current) videoFileInputRef.current.value = '';
                  }
                };

                return (
                  <div className="space-y-3 text-xs">
                    <input
                      ref={videoFileInputRef}
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v"
                      onChange={handleUploadVideoFile}
                      className="hidden"
                    />

                    {/* Style Chooser */}
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider block">
                        Kiểu khung Video
                      </label>
                      <div className="grid grid-cols-2 gap-1.5">
                        {VIDEO_STYLE_OPTIONS.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              updateElement(
                                selectedElement.id,
                                { widgetConfig: { ...selectedElement.widgetConfig, style: opt.id } },
                                true
                              )
                            }
                            className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                              curVideoStyle === opt.id
                                ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-700 dark:text-rose-300 font-bold'
                                : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-stone-400'
                            }`}
                          >
                            <span className="block text-[11px] leading-tight">{opt.label}</span>
                            <span className="block text-[9px] text-stone-400 font-normal mt-0.5 line-clamp-1">
                              {opt.desc}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Video Link & Upload */}
                    <div className="space-y-2 pt-2 border-t border-stone-200 dark:border-stone-700">
                      <div className="flex items-center justify-between gap-2">
                        <label className="text-[11px] font-semibold text-stone-700 dark:text-stone-300">
                          Link hoặc Tệp Video
                        </label>
                        <span
                          className={`text-[9.5px] font-bold px-2 py-0.5 rounded-full ${
                            parsedVideo.kind === 'empty' || parsedVideo.kind === 'unknown'
                              ? 'bg-stone-200 text-stone-600 dark:bg-stone-800 dark:text-stone-300'
                              : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                          }`}
                        >
                          {parsedVideo.label}
                        </span>
                      </div>
                      <input
                        type="text"
                        value={selectedElement.widgetConfig?.videoUrl ?? ''}
                        onChange={(e) =>
                          updateElement(selectedElement.id, {
                            widgetConfig: { ...selectedElement.widgetConfig, videoUrl: e.target.value },
                          })
                        }
                        onBlur={(e) =>
                          updateElement(
                            selectedElement.id,
                            { widgetConfig: { ...selectedElement.widgetConfig, videoUrl: e.target.value } },
                            true
                          )
                        }
                        placeholder="Dán link YouTube, Shorts, Vimeo, TikTok hoặc .mp4..."
                        className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-2 text-xs outline-none focus:border-rose-500"
                      />

                      <button
                        type="button"
                        disabled={isUploadingVideo}
                        onClick={() => videoFileInputRef.current?.click()}
                        className="w-full py-2 px-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {isUploadingVideo ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Đang tải video lên...</span>
                          </>
                        ) : (
                          <>
                            <UploadCloud className="w-3.5 h-3.5 text-rose-400" />
                            <span>Tải video MP4 / WebM / MOV (≤ 60MB)</span>
                          </>
                        )}
                      </button>

                      {videoUploadError && (
                        <p className="text-[10px] text-rose-600 dark:text-rose-400 font-medium">{videoUploadError}</p>
                      )}
                    </div>

                    {/* Title, Subtitle, Poster & Playback */}
                    <div className="space-y-2 pt-2 border-t border-stone-200 dark:border-stone-700">
                      <div>
                        <label className="text-[10px] text-stone-500 block mb-1">Tiêu đề video kỷ niệm</label>
                        <input
                          type="text"
                          value={selectedElement.widgetConfig?.videoTitle ?? 'Our Wedding Film'}
                          onChange={(e) =>
                            updateElement(selectedElement.id, {
                              widgetConfig: { ...selectedElement.widgetConfig, videoTitle: e.target.value },
                            })
                          }
                          onBlur={(e) =>
                            updateElement(
                              selectedElement.id,
                              { widgetConfig: { ...selectedElement.widgetConfig, videoTitle: e.target.value } },
                              true
                            )
                          }
                          className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-2 text-xs outline-none"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] text-stone-500 block mb-1">Phụ đề ngắn</label>
                          <input
                            type="text"
                            value={selectedElement.widgetConfig?.videoSubtitle ?? 'Khoảnh khắc hạnh phúc của chúng mình'}
                            onChange={(e) =>
                              updateElement(selectedElement.id, {
                                widgetConfig: { ...selectedElement.widgetConfig, videoSubtitle: e.target.value },
                              })
                            }
                            onBlur={(e) =>
                              updateElement(
                                selectedElement.id,
                                { widgetConfig: { ...selectedElement.widgetConfig, videoSubtitle: e.target.value } },
                                true
                              )
                            }
                            className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-1.5 text-[11px] outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-stone-500 block mb-1">Nhãn thời lượng</label>
                          <input
                            type="text"
                            value={selectedElement.widgetConfig?.durationLabel ?? 'HD • 16:9'}
                            onChange={(e) =>
                              updateElement(selectedElement.id, {
                                widgetConfig: { ...selectedElement.widgetConfig, durationLabel: e.target.value },
                              })
                            }
                            onBlur={(e) =>
                              updateElement(
                                selectedElement.id,
                                { widgetConfig: { ...selectedElement.widgetConfig, durationLabel: e.target.value } },
                                true
                              )
                            }
                            className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-1.5 text-[11px] font-mono outline-none"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <label className="text-[10px] text-stone-500">Ảnh bìa Video (Poster)</label>
                          {selectedElement.widgetConfig?.posterUrl && (
                            <button
                              type="button"
                              onClick={() =>
                                updateElement(
                                  selectedElement.id,
                                  { widgetConfig: { ...selectedElement.widgetConfig, posterUrl: undefined } },
                                  true
                                )
                              }
                              className="text-[10px] text-rose-600 hover:underline cursor-pointer"
                            >
                              Dùng ảnh tự động
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-4 gap-1.5">
                          {[
                            '/assets/wedding/samples/sample_01.jpg',
                            '/assets/wedding/samples/sample_03.jpg',
                            '/assets/wedding/samples/sample_06.jpg',
                            '/assets/wedding/samples/sample_08.jpg',
                          ].map((pSrc) => (
                            <button
                              key={pSrc}
                              type="button"
                              onClick={() =>
                                updateElement(
                                  selectedElement.id,
                                  { widgetConfig: { ...selectedElement.widgetConfig, posterUrl: pSrc } },
                                  true
                                )
                              }
                              className={`aspect-square rounded-lg overflow-hidden border-2 cursor-pointer ${
                                selectedElement.widgetConfig?.posterUrl === pSrc
                                  ? 'border-rose-500'
                                  : 'border-stone-200 dark:border-stone-700'
                              }`}
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={pSrc} alt="Poster mẫu" className="w-full h-full object-cover" />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <label className="flex items-center gap-1.5 text-[11px] text-stone-700 dark:text-stone-300 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(selectedElement.widgetConfig?.autoplay)}
                            onChange={(e) =>
                              updateElement(
                                selectedElement.id,
                                { widgetConfig: { ...selectedElement.widgetConfig, autoplay: e.target.checked } },
                                true
                              )
                            }
                            className="rounded accent-rose-600"
                          />
                          <span>Tự phát nền (MP4 tắt tiếng)</span>
                        </label>
                        <label className="flex items-center gap-1.5 text-[11px] text-stone-700 dark:text-stone-300 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={selectedElement.widgetConfig?.loop !== false}
                            onChange={(e) =>
                              updateElement(
                                selectedElement.id,
                                { widgetConfig: { ...selectedElement.widgetConfig, loop: e.target.checked } },
                                true
                              )
                            }
                            className="rounded accent-rose-600"
                          />
                          <span>Lặp lại</span>
                        </label>
                      </div>
                    </div>
                  </div>
                );
              })()}
                  </div>
                )}
              </div>
            );
          })()}

          {/* Shape Background Image Mask Controls (Chèn ảnh làm nền trong Hình Dạng) */}
          {selectedElement.type === 'shape' && selectedElement.shapeType !== 'line' && (
            <div className="space-y-2.5 p-3 rounded-2xl bg-stone-50 dark:bg-stone-800/70 border border-stone-200 dark:border-stone-700">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-700 dark:text-stone-200">
                  Ảnh nền trong hình dạng
                </span>
                {selectedElement.src && (
                  <button
                    type="button"
                    onClick={() =>
                      updateElement(selectedElement.id, { src: undefined, overlayOpacity: 0 }, true)
                    }
                    className="text-[10.5px] font-semibold text-rose-600 hover:underline cursor-pointer"
                  >
                    Xóa ảnh nền
                  </button>
                )}
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {[
                  '/assets/wedding/samples/sample_01.jpg',
                  '/assets/wedding/samples/sample_02.jpg',
                  '/assets/wedding/samples/sample_03.jpg',
                  '/assets/wedding/samples/sample_04.jpg',
                ].map((sampleSrc, i) => (
                  <button
                    key={sampleSrc}
                    type="button"
                    onClick={() => updateElement(selectedElement.id, { src: sampleSrc, objectFit: 'cover' }, true)}
                    className={`aspect-square rounded-lg overflow-hidden border-2 cursor-pointer transition-all ${
                      selectedElement.src === sampleSrc ? 'border-rose-500 ring-1 ring-rose-400' : 'border-stone-200 dark:border-stone-700'
                    }`}
                    title={`Chọn ảnh cưới mẫu #${i + 1}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={sampleSrc} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <label className="px-2.5 py-1.5 rounded-lg bg-stone-900 dark:bg-rose-600 text-white text-[10.5px] font-bold cursor-pointer shrink-0 hover:opacity-90">
                  <span>Tải ảnh lên</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === 'string') {
                          updateElement(selectedElement.id, { src: reader.result, objectFit: 'cover' }, true);
                        }
                      };
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>
                <input
                  type="text"
                  value={selectedElement.src?.startsWith('data:') ? '' : selectedElement.src || ''}
                  onChange={(e) => updateElement(selectedElement.id, { src: e.target.value || undefined })}
                  onBlur={(e) =>
                    updateElement(selectedElement.id, { src: e.target.value.trim() || undefined }, true)
                  }
                  placeholder="Hoặc dán URL ảnh..."
                  className="flex-1 px-2 py-1.5 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg text-[10.5px] outline-none focus:border-rose-500"
                />
              </div>

              {selectedElement.src && (
                <div className="space-y-1 pt-1 border-t border-stone-200/70 dark:border-stone-700">
                  <div className="flex items-center justify-between text-[10px] text-stone-500">
                    <span>Độ phủ màu lên ảnh</span>
                    <span className="font-mono">{selectedElement.overlayOpacity ?? 0}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="80"
                    value={selectedElement.overlayOpacity ?? 0}
                    onChange={(e) =>
                      updateElement(
                        selectedElement.id,
                        {
                          overlayOpacity: Number(e.target.value),
                          overlayColor: selectedElement.fillColor || '#000000',
                        },
                        true
                      )
                    }
                    className="w-full accent-rose-600 h-1.5 cursor-pointer"
                  />
                </div>
              )}
            </div>
          )}

          {/* Color Palette (for text/shape/graphic inside Nội dung tab) */}
          {selectedElement.type !== 'widget' && selectedElement.type !== 'image' && (
            <div className="space-y-3 pt-2 border-t border-stone-200 dark:border-stone-800">
              <StudioColorPalette
                currentColor={
                  selectedElement.type === 'text'
                    ? selectedElement.color || '#000000'
                    : selectedElement.fillColor || '#FAF7F2'
                }
                onChange={(hex) => {
                  if (selectedElement.type === 'text') {
                    updateElement(selectedElement.id, { color: hex }, true);
                  } else {
                    updateElement(selectedElement.id, { fillColor: hex }, true);
                  }
                }}
                elements={elements}
                canvasBackground={canvas.background}
                label={selectedElement.type === 'text' ? 'Màu chữ' : 'Màu nền'}
              />
            </div>
          )}
          </div>
          )}

          {/* TAB: HIỆU ỨNG (Opacity, Shadow, Entrance & Continuous Animations) */}
          {inspectorTab === 'effects' && (
          <div className="space-y-3">
            {/* Opacity slider */}
            <div className="space-y-1.5 p-3 rounded-xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700">
              <div className="flex items-center justify-between text-xs">
                <span className="text-stone-600 dark:text-stone-400 font-medium">Độ hiển thị</span>
                <span className="font-mono font-semibold">{Math.round((selectedElement.opacity ?? 1) * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={selectedElement.opacity ?? 1}
                onChange={(e) => updateElement(selectedElement.id, { opacity: Number(e.target.value) }, true)}
                className="w-full accent-rose-500 h-1.5 bg-stone-200 dark:bg-stone-700 rounded-lg cursor-pointer"
              />
            </div>

            {/* > Đổ bóng */}
            {selectedElement.type !== 'widget' && (
            <div className="border border-stone-200 dark:border-stone-700 rounded-xl overflow-hidden">
              <button
                onClick={() => toggleSection('shadow')}
                className="w-full px-3 py-2.5 flex items-center justify-between text-left font-semibold text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800/60"
              >
                <span>Đổ bóng</span>
                {openSections.shadow ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              </button>
              {openSections.shadow && (
                <div className="p-3 bg-stone-50/60 dark:bg-stone-800/40 space-y-3 border-t border-stone-200 dark:border-stone-700">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span>Đổ bóng khối</span>
                    <input
                      type="checkbox"
                      checked={selectedElement.shadow?.enabled || false}
                      onChange={(e) =>
                        updateElement(
                          selectedElement.id,
                          {
                            shadow: {
                              ...selectedElement.shadow,
                              enabled: e.target.checked,
                              color: selectedElement.shadow?.color || 'rgba(0,0,0,0.25)',
                              blur: selectedElement.shadow?.blur || 12,
                            },
                          },
                          true
                        )
                      }
                      className="w-4 h-4 rounded text-rose-500 accent-rose-500"
                    />
                  </label>

                  {selectedElement.type === 'text' && (
                    <label className="flex items-center justify-between cursor-pointer">
                      <span>Đổ bóng chữ</span>
                      <input
                        type="checkbox"
                        checked={selectedElement.shadow?.textShadowEnabled || false}
                        onChange={(e) =>
                          updateElement(
                            selectedElement.id,
                            {
                              shadow: {
                                ...selectedElement.shadow,
                                enabled: selectedElement.shadow?.enabled || false,
                                textShadowEnabled: e.target.checked,
                                color: selectedElement.shadow?.color || 'rgba(0,0,0,0.35)',
                                blur: selectedElement.shadow?.blur || 4,
                              },
                            },
                            true
                          )
                        }
                        className="w-4 h-4 rounded text-rose-500 accent-rose-500"
                      />
                    </label>
                  )}
                </div>
              )}
            </div>
            )}

            {/* > Hiệu ứng chuyển động */}
            <div className="border border-stone-200 dark:border-stone-700 rounded-xl overflow-hidden">
              <button
                onClick={() => toggleSection('entranceAnim')}
                className="w-full px-3 py-2.5 flex items-center justify-between text-left font-semibold text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800/60"
              >
                <span>Hiệu ứng xuất hiện</span>
                {openSections.entranceAnim ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              </button>
              {openSections.entranceAnim && (
                <div className="p-3 bg-stone-50/60 dark:bg-stone-800/40 space-y-3 border-t border-stone-200 dark:border-stone-700">
                  <div className="space-y-1">
                    <label className="text-[10px] text-stone-500 font-medium">Kiểu xuất hiện</label>
                    <select
                      value={selectedElement.animation?.type || 'none'}
                      onChange={(e) => applyEntranceToElement(selectedElement, e.target.value)}
                      className="w-full bg-white dark:bg-stone-900 border rounded-lg p-2 text-xs font-medium"
                    >
                      {ENTRANCE_ANIMATION_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {(selectedElement.type === 'image' || selectedElement.type === 'widget') && (
                    <button
                      type="button"
                      onClick={() => applyEntranceToAllByType(selectedElement.type === 'widget' ? 'widget' : 'image')}
                      className="w-full py-1.5 px-2 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer"
                    >
                      {selectedElement.type === 'widget'
                        ? 'Áp dụng hiệu ứng xuất hiện cho tất cả tiện ích'
                        : 'Áp dụng hiệu ứng xuất hiện cho tất cả ảnh'}
                    </button>
                  )}

                  {selectedElement.animation?.type && selectedElement.animation.type !== 'none' && (
                    <>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <label className="text-[10px] text-stone-500 font-medium">Thời gian (giây)</label>
                          <input
                            type="number"
                            step="0.1"
                            min="0.2"
                            max="5"
                            value={selectedElement.animation?.duration ?? 1.0}
                            onChange={(e) => {
                              updateElement(
                                selectedElement.id,
                                {
                                  animation: {
                                    type: selectedElement.animation?.type || 'slide-up',
                                    duration: Number(e.target.value),
                                    delay: selectedElement.animation?.delay || 0.0,
                                  },
                                },
                                true
                              );
                              triggerPreviewAnim();
                            }}
                            className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-1.5 text-xs font-mono font-medium text-center"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] text-stone-500 font-medium">Độ trễ (giây)</label>
                          <input
                            type="number"
                            step="0.1"
                            min="0"
                            max="5"
                            value={selectedElement.animation?.delay ?? 0.0}
                            onChange={(e) => {
                              updateElement(
                                selectedElement.id,
                                {
                                  animation: {
                                    type: selectedElement.animation?.type || 'slide-up',
                                    duration: selectedElement.animation?.duration || 1.0,
                                    delay: Number(e.target.value),
                                  },
                                },
                                true
                              );
                              triggerPreviewAnim();
                            }}
                            className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-1.5 text-xs font-mono font-medium text-center"
                          />
                        </div>
                      </div>

                      <button
                        onClick={() => triggerPreviewAnim()}
                        className="w-full py-1.5 bg-stone-900 hover:bg-black text-white rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 shadow-xs transition-colors"
                      >
                        <Play className="w-3.5 h-3.5 text-rose-400 fill-rose-400" />
                        <span>Phát thử hiệu ứng xuất hiện</span>
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* v Chuyển động liên tục */}
            <div className="border border-stone-200 dark:border-stone-700 rounded-xl overflow-hidden">
              <button
                onClick={() => toggleSection('continuousAnim')}
                className="w-full px-3 py-2.5 flex items-center justify-between text-left font-semibold text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800/60"
              >
                <span>Chuyển động liên tục</span>
                {openSections.continuousAnim ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              </button>
              {openSections.continuousAnim && (
                <div className="p-3 bg-stone-50/60 dark:bg-stone-800/40 space-y-3 border-t border-stone-200 dark:border-stone-700">
                  <div className="space-y-1">
                    <label className="text-[10px] text-stone-500 font-medium">Loại chuyển động</label>
                    <select
                      value={selectedElement.continuousAnimation?.type || 'none'}
                      onChange={(e) =>
                        updateElement(
                          selectedElement.id,
                          {
                            continuousAnimation: {
                              type: e.target.value as any,
                              duration: selectedElement.continuousAnimation?.duration ?? 2.0,
                              delay: selectedElement.continuousAnimation?.delay ?? 0.0,
                            },
                          },
                          true
                        )
                      }
                      className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-2 text-xs font-medium"
                    >
                      {CONTINUOUS_ANIMATION_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[10px] text-stone-500 font-medium">Thời gian (giây)</label>
                      <input
                        type="number"
                        min={0.2}
                        max={20}
                        step="0.1"
                        value={selectedElement.continuousAnimation?.duration ?? 2.0}
                        onChange={(e) => {
                          const parsed = parseFloat(e.target.value);
                          updateElement(
                            selectedElement.id,
                            {
                              continuousAnimation: {
                                type: selectedElement.continuousAnimation?.type || 'floating',
                                duration: Number.isFinite(parsed) ? Math.max(0.2, Math.min(20, parsed)) : 2.0,
                                delay: selectedElement.continuousAnimation?.delay ?? 0.0,
                              },
                            },
                            true
                          );
                        }}
                        className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-1.5 text-xs font-mono font-medium text-center"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-stone-500 font-medium">Độ trễ (giây)</label>
                      <input
                        type="number"
                        min={0}
                        max={30}
                        step="0.1"
                        value={selectedElement.continuousAnimation?.delay ?? 0.0}
                        onChange={(e) => {
                          const parsed = parseFloat(e.target.value);
                          updateElement(
                            selectedElement.id,
                            {
                              continuousAnimation: {
                                type: selectedElement.continuousAnimation?.type || 'floating',
                                duration: selectedElement.continuousAnimation?.duration ?? 2.0,
                                delay: Number.isFinite(parsed) ? Math.max(0, Math.min(30, parsed)) : 0.0,
                              },
                            },
                            true
                          );
                        }}
                        className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-1.5 text-xs font-mono font-medium text-center"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
          )}

          {/* TAB: HÀNH ĐỘNG (Click Action) */}
          {inspectorTab === 'action' && (
          <div className="space-y-3">
            <div className="p-3 bg-stone-50/70 dark:bg-stone-800/40 border border-stone-200 dark:border-stone-700 rounded-2xl space-y-2.5">
              <span className="text-xs font-bold text-stone-800 dark:text-stone-200 block">
                Hành động khi khách bấm vào
              </span>
              <StudioSelect
                ariaLabel="Hành động khi bấm"
                value={selectedElement.clickAction?.type || 'none'}
                onChange={(val) =>
                  updateElement(
                    selectedElement.id,
                    { clickAction: { type: val as 'none' | 'phone' | 'link' | 'scroll', value: selectedElement.clickAction?.value } },
                    true
                  )
                }
                options={[
                  { value: 'none', label: 'Không có' },
                  { value: 'phone', label: 'Gọi điện thoại (tel:)' },
                  { value: 'link', label: 'Mở liên kết web' },
                  { value: 'scroll', label: 'Cuộn đến phần tử' },
                ]}
              />
              {selectedElement.clickAction?.type && selectedElement.clickAction.type !== 'none' && (
                <input
                  type="text"
                  placeholder={selectedElement.clickAction.type === 'phone' ? '0901234567' : 'https://...'}
                  value={selectedElement.clickAction?.value || ''}
                  onChange={(e) =>
                    updateElement(
                      selectedElement.id,
                      { clickAction: { ...selectedElement.clickAction!, value: e.target.value } },
                      true
                    )
                  }
                  className="w-full bg-white dark:bg-stone-900 border rounded-xl p-2 text-xs font-mono"
                />
              )}
            </div>
          </div>
          )}

          {/* TAB: NÂNG CAO (Border, Symmetry, Padding, Save Component Block) */}
          {inspectorTab === 'advanced' && (
          <div className="space-y-2.5">
            {selectedElement.type !== 'widget' && (
            <div className="border border-stone-200 dark:border-stone-700 rounded-xl overflow-hidden">
              <div className="p-3 bg-stone-50/60 dark:bg-stone-800/40 space-y-3">
                <span className="font-semibold text-stone-800 dark:text-stone-200 block">Đường viền &amp; Bo góc</span>
                <div className="flex items-center justify-between">
                  <span>Độ dày viền (px)</span>
                  <input
                    type="number"
                    min="0"
                    max="20"
                    value={selectedElement.borderWidth || 0}
                    onChange={(e) => updateElement(selectedElement.id, { borderWidth: Number(e.target.value) }, true)}
                    className="w-16 bg-white dark:bg-stone-900 border rounded px-2 py-1 font-mono text-center"
                  />
                </div>
                <div className="space-y-1.5 pt-1 border-t border-stone-200 dark:border-stone-700">
                  <StudioColorPalette
                    currentColor={selectedElement.borderColor || '#333333'}
                    onChange={(hex) => updateElement(selectedElement.id, { borderColor: hex }, true)}
                    elements={elements}
                    canvasBackground={canvas.background}
                    label="Màu viền"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span>Bo tròn góc (px)</span>
                  <input
                    type="number"
                    min="0"
                    max="9999"
                    value={selectedElement.borderRadius || 0}
                    onChange={(e) => updateElement(selectedElement.id, { borderRadius: Number(e.target.value) }, true)}
                    className="w-16 bg-white dark:bg-stone-900 border rounded px-2 py-1 font-mono text-center"
                  />
                </div>
              </div>
            </div>
            )}

            {selectedElement.type === 'text' && (
              <div className="p-3 border border-stone-200 dark:border-stone-700 rounded-xl bg-stone-50/60 dark:bg-stone-800/40 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold">Khoảng đệm lề trong (px)</span>
                  <span className="font-mono">{selectedElement.padding || 0}px</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="40"
                  value={selectedElement.padding || 0}
                  onChange={(e) => updateElement(selectedElement.id, { padding: Number(e.target.value) }, true)}
                  className="w-full accent-rose-500 h-1.5"
                />
              </div>
            )}

            <button
              type="button"
              onClick={handleOpenSaveBlockModal}
              className="w-full py-2 px-3 rounded-xl bg-purple-50 hover:bg-purple-100 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Lưu thành khối mẫu thiết kế</span>
            </button>
          </div>
          )}
          </div>

          {/* Slim Far-Right Vertical Tab Rail (Matches reference screenshot!) */}
          <div className="w-[54px] border-l border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-950/40 flex flex-col items-center py-2 gap-1 shrink-0">
            {[
              { id: 'content' as const, label: 'Nội dung', icon: SlidersHorizontal },
              { id: 'position' as const, label: 'Vị trí', icon: Maximize2 },
              { id: 'effects' as const, label: 'Hiệu ứng', icon: Sparkles },
              { id: 'action' as const, label: 'Hành động', icon: MousePointerClick },
              { id: 'advanced' as const, label: 'Nâng cao', icon: Code2 },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = inspectorTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setInspectorTab(tab.id)}
                  className={`relative w-full py-2 px-1 flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-rose-600 font-bold bg-rose-50/70 dark:bg-rose-950/30'
                      : 'text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200 hover:bg-stone-100/70'
                  }`}
                >
                  {isActive && (
                    <span className="absolute right-0 top-1.5 bottom-1.5 w-0.5 bg-rose-600 rounded-l-full" />
                  )}
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="text-[9px] leading-tight text-center">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION */}
      {gfxToast && (
        <div className="fixed bottom-5 right-5 z-50 animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div
            className={`px-4 py-2.5 rounded-2xl shadow-xl text-xs font-semibold flex items-center gap-2 border ${
              gfxToast.type === 'success'
                ? 'bg-emerald-600 text-white border-emerald-500 shadow-emerald-600/20'
                : 'bg-rose-600 text-white border-rose-500 shadow-rose-600/20'
            }`}
          >
            <span>{gfxToast.text}</span>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: ADMIN SAVE GRAPHIC TO SYSTEM WAREHOUSE */}
      {/* ======================================================== */}
      {showSaveGfxModal && selectedElement && (
        <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="relative w-full max-w-md bg-white border border-stone-200 rounded-3xl shadow-2xl p-6 z-10 space-y-4 animate-in fade-in zoom-in-95 duration-150 text-stone-900">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div>
                <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block">
                  Admin Master Assets
                </span>
                <h3 className="text-base font-serif font-bold text-stone-900 mt-0.5">
                  Lưu Đồ Họa Vào Kho Hệ Thống
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSaveGfxModal(false)}
                className="p-1.5 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Graphic Live Preview */}
            <div className="p-4 bg-stone-50 border border-stone-200 rounded-2xl flex flex-col items-center justify-center gap-2">
              <div
                className="w-28 h-28 flex items-center justify-center p-2 rounded-xl bg-white border border-stone-200 shadow-xs"
                style={{
                  backgroundImage: 'radial-gradient(circle, #e2e8f0 10%, transparent 11%)',
                  backgroundSize: '10px 10px',
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selectedElement.src}
                  alt={gfxName}
                  className="max-w-full max-h-full object-contain"
                  style={{
                    filter: selectedElement.filter
                      ? `brightness(${selectedElement.filter.brightness ?? 100}%) contrast(${selectedElement.filter.contrast ?? 100}%) saturate(${selectedElement.filter.saturate ?? 100}%)`
                      : undefined,
                  }}
                />
              </div>
              <div className="text-[10px] text-stone-500 font-mono">
                Kích thước: {selectedElement.width}px × {selectedElement.height}px
              </div>
            </div>

            <form onSubmit={handleConfirmSaveGfx} className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-stone-700 block">
                  Tên đồ họa <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={gfxName}
                  onChange={(e) => setGfxName(e.target.value)}
                  placeholder="Ví dụ: Hoa Hồng Pastel, Bản Đồ Chỉ Đường..."
                  className="w-full px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:bg-white focus:outline-none focus:border-stone-900 font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-stone-700 block">Danh mục hiển thị</label>
                <select
                  value={gfxCategory}
                  onChange={(e) => setGfxCategory(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:bg-white focus:outline-none focus:border-stone-900 font-medium cursor-pointer"
                >
                  <option value="Bản đồ">Bản đồ (Icons địa điểm, chỉ đường)</option>
                  <option value="Yếu tố đám cưới">Yếu tố đám cưới (Nhẫn cưới, nến, hoa cưới...)</option>
                  <option value="Hoa lá & Cây cỏ">Hoa lá &amp; Cây cỏ (Hoa hồng, hoa sen, cành lá...)</option>
                  <option value="Họa tiết & Khung viền">Họa tiết &amp; Khung viền (Border, khung ảnh...)</option>
                  <option value="Nhãn dán cảm xúc">Nhãn dán cảm xúc (Trái tim, chim bồ câu...)</option>
                  <option value="Biểu tượng & Icon">Biểu tượng &amp; Icon (Icon tiệc cưới, phong bì...)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-stone-700 block">Phân loại phụ (tùy chọn)</label>
                <input
                  type="text"
                  value={gfxSubCategory}
                  onChange={(e) => setGfxSubCategory(e.target.value)}
                  placeholder="Ví dụ: pastel, vintage, vector, watercolor..."
                  className="w-full px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:bg-white focus:outline-none focus:border-stone-900 font-medium"
                />
              </div>

              <div className="p-3 bg-purple-50/70 border border-purple-200 rounded-xl text-[11px] text-purple-900 space-y-1">
                <div className="font-bold flex items-center gap-1 text-purple-800">
                  <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                  <span>Đồng bộ toàn hệ thống:</span>
                </div>
                <p className="text-[10px] text-purple-800/80 leading-relaxed">
                  Đồ họa này sẽ được lưu vào kho tài nguyên hệ thống và tự động xuất hiện trong thẻ &ldquo;Đồ họa&rdquo; bên trái để mọi khách hàng có thể chọn chèn vào thiệp cưới.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setShowSaveGfxModal(false)}
                  className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={isSavingGfx}
                  className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold shadow-md shadow-rose-600/20 flex items-center gap-1.5 disabled:opacity-50"
                >
                  {isSavingGfx ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <FolderPlus className="w-3.5 h-3.5" />
                  )}
                  <span>Xác nhận lưu</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* SAVE COMPONENT BLOCK MODAL (REUSABLE BLOCK CATALOG) */}
      {/* ======================================================== */}
      {showSaveBlockModal && selectedElement && (
        <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="relative w-full max-w-md bg-white border border-stone-200 rounded-3xl shadow-2xl p-6 z-10 space-y-4 animate-in fade-in zoom-in-95 duration-150 text-stone-900">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div>
                <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block">
                  LoveStory Studio Engine
                </span>
                <h3 className="font-serif font-bold text-lg text-stone-900 flex items-center gap-2">
                  <Layers className="w-5 h-5 text-purple-600" />
                  <span>Lưu Thành Khối Mẫu Thiết Kế</span>
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSaveBlockModal(false)}
                className="p-1.5 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmSaveBlock} className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-stone-700 block">
                  Tên khối mẫu <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={blockName}
                  onChange={(e) => setBlockName(e.target.value)}
                  placeholder="Ví dụ: Cụm Tên Dâu Rể Tối Giản, Khối Lời Cảm Ơn..."
                  className="w-full px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:bg-white focus:outline-none focus:border-stone-900 font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-stone-700 block">Phân loại khối</label>
                <StudioSelect
                  ariaLabel="Phân loại khối"
                  value={blockCategory}
                  onChange={(val) => setBlockCategory(val as any)}
                  options={[
                    { value: 'header', label: 'Tiêu đề & Tên Dâu Rể (Header)' },
                    { value: 'invitation', label: 'Lời Ngỏ & Lời Mời (Invitation)' },
                    { value: 'schedule', label: 'Lịch Trình Tiệc Cưới (Schedule)' },
                    { value: 'giftbox', label: 'Hộp Mừng Cưới & VietQR (Giftbox)' },
                    { value: 'custom', label: 'Khối Mẫu Tùy Chỉnh (Custom)' },
                  ]}
                />
              </div>

              <div className="p-3 bg-rose-50/70 border border-rose-200 rounded-xl text-[11px] text-rose-900 space-y-1">
                <div className="font-bold flex items-center gap-1 text-rose-800">
                  <Sparkles className="w-3.5 h-3.5 text-rose-600" />
                  <span>Tự động đồng bộ Realtime:</span>
                </div>
                <p className="text-[10px] text-rose-800/80 leading-relaxed">
                  Khối này sẽ được lưu vào kho &ldquo;Khối mẫu&rdquo; hệ thống và tự động phát sóng realtime sang Web &amp; Desktop App để tái sử dụng với 1 cú nhấp chuột.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setShowSaveBlockModal(false)}
                  className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={isSavingBlock}
                  className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold shadow-md shadow-rose-600/20 flex items-center gap-1.5 disabled:opacity-50"
                >
                  {isSavingBlock ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <FolderPlus className="w-3.5 h-3.5" />
                  )}
                  <span>Lưu Khối Mẫu</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* STOCK WEDDING PHOTOS & DIRECT UPLOAD MODAL */}
      {/* ======================================================== */}
      {showStockPickerModal && (
        <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white border border-stone-200 rounded-3xl shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150 text-stone-900">
            {/* Modal Header */}
            <div className="p-5 border-b border-stone-100 flex items-start justify-between bg-stone-50/70">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shrink-0">
                  <ImageIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-stone-900 font-serif">
                    Kho Ảnh Cưới Đẹp &amp; Tải Ảnh Lên
                  </h3>
                  <p className="text-xs text-stone-500">
                    Chọn từ 18+ bức ảnh cưới mẫu sắc nét hoặc tải ảnh kỷ niệm của hai bạn từ máy tính / điện thoại.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowStockPickerModal(false)}
                className="p-1.5 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Upload Action & Category Filter Bar */}
            <div className="px-5 py-3 border-b border-stone-100 flex flex-wrap items-center justify-between gap-2 bg-white">
              <button
                type="button"
                onClick={() => {
                  photoFileInputRef.current?.click();
                  setShowStockPickerModal(false);
                }}
                className="py-2 px-3.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold flex items-center gap-2 shadow-xs transition-colors"
              >
                <UploadCloud className="w-4 h-4 text-rose-400" />
                <span>Tải ảnh từ máy / điện thoại</span>
              </button>

              {/* Filter Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-none text-xs">
                {[
                  { id: 'all', label: 'Tất cả (18)' },
                  { id: 'cap-doi', label: 'Cặp đôi' },
                  { id: 'co-dau', label: 'Cô dâu' },
                  { id: 'hoa-cuoi', label: 'Hoa cưới' },
                  { id: 'le-duong', label: 'Lễ đường' },
                  { id: 'ngoai-canh', label: 'Ngoại cảnh' },
                  { id: 'url', label: '🔗 Nhập link URL' },
                ].map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setStockCategoryFilter(chip.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
                      stockCategoryFilter === chip.id
                        ? 'bg-rose-600 text-white shadow-xs'
                        : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Modal Content */}
            <div className="p-5 overflow-y-auto flex-1 min-h-[300px]">
              {stockCategoryFilter === 'url' ? (
                /* Custom URL Tab */
                <form onSubmit={handleApplyCustomUrl} className="space-y-4 max-w-lg mx-auto py-6">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-stone-700">
                      Dán đường dẫn hình ảnh (URL)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="url"
                        required
                        placeholder="https://example.com/anh-cuoi.jpg"
                        value={customUrlInput}
                        onChange={(e) => setCustomUrlInput(e.target.value)}
                        className="flex-1 px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-900 focus:bg-white focus:outline-none focus:border-stone-900 font-mono"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold transition-colors"
                      >
                        Áp dụng ngay
                      </button>
                    </div>
                    <span className="text-[11px] text-stone-400 block">
                      Hỗ trợ định dạng: JPG, PNG, WEBP, GIF, SVG.
                    </span>
                  </div>
                </form>
              ) : (
                /* Stock Photos Grid */
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {WEDDING_STOCK_PHOTOS.filter(
                    (p) => stockCategoryFilter === 'all' || p.tag === stockCategoryFilter
                  ).map((photo) => (
                    <div
                      key={photo.id}
                      onClick={() => handleSelectStockPhoto(photo.src)}
                      className="group relative aspect-[3/4] rounded-2xl overflow-hidden border border-stone-200 bg-stone-100 cursor-pointer shadow-xs hover:shadow-md transition-all hover:border-rose-400"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo.src}
                        alt={photo.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-2.5">
                        <span className="text-[11px] font-semibold text-white truncate drop-shadow-sm">
                          {photo.title}
                        </span>
                        <span className="text-[10px] text-rose-300 flex items-center gap-1 font-medium mt-0.5">
                          <Check className="w-3 h-3" />
                          <span>Bấm để dùng ảnh này</span>
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-stone-100 bg-stone-50/50 flex items-center justify-between text-xs text-stone-500">
              <span>
                💡 Tải ảnh từ điện thoại sẽ tự động căn chỉnh và hiển thị mượt mà trên thiệp cưới.
              </span>
              <button
                type="button"
                onClick={() => setShowStockPickerModal(false)}
                className="px-4 py-2 rounded-xl bg-white border border-stone-200 hover:bg-stone-100 text-stone-700 font-semibold transition-colors"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* In-Browser AI Background Removal Progress Modal */}
      {bgRemovalProgress && (
        <div className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-white text-center select-none">
          <div className="w-16 h-16 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center mb-4 shadow-xl">
            <Wand2 className="w-8 h-8 text-rose-400 animate-spin" />
          </div>
          <h4 className="text-base font-bold mb-1">Xóa Phông AI (Tách Nền Chân Dung)</h4>
          <p className="text-xs text-stone-300 mb-4">{bgRemovalProgress.message || 'Đang xử lý...'}</p>
          <div className="w-64 bg-white/20 h-2.5 rounded-full overflow-hidden mb-2 shadow-inner">
            <div
              className="bg-gradient-to-r from-rose-500 to-amber-400 h-full transition-all duration-300 rounded-full"
              style={{ width: `${bgRemovalProgress.percent}%` }}
            />
          </div>
          <span className="text-xs font-mono font-bold">{bgRemovalProgress.percent}%</span>
          <span className="text-[10px] text-stone-400 mt-3">Xử lý trực tiếp trên trình duyệt WebAssembly / ONNX • 100% Miễn phí</span>
        </div>
      )}
    </aside>
  );
}
