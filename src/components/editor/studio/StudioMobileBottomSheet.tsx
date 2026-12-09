'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Check,
  Type,
  Image as ImageIcon,
  Palette,
  Calendar,
  Square,
  Sparkles,
  UploadCloud,
  Layers,
  ArrowUp,
  ArrowDown,
  Copy,
  Trash2,
  Sliders,
  Play,
  Crop,
  RotateCcw,
  Lock,
  Unlock,
  Group,
  Ungroup,
  Plus,
  Phone,
  MapPin,
  Music,
  Heart,
  Users,
  Clock,
  CreditCard,
  Camera,
  CheckCircle2,
  RefreshCw,
  Wand2,
  Search,
  LayoutTemplate,
  Eye,
  Flame,
  FolderOpen,
} from 'lucide-react';
import { useStudioStore } from './studioStore';
import type { CanvasElement } from './studioTypes';
import { STUDIO_FONTS, resolveFontFamily, loadCustomFontFile } from '@/lib/studioFonts';
import { ENTRANCE_ANIMATION_OPTIONS, CONTINUOUS_ANIMATION_OPTIONS } from '@/lib/studioElementRenderHelpers';
import { GRAPHICS_CATALOG } from '@/data/graphicsCatalog';
import { STUDIO_TEMPLATE_PRESETS } from '@/data/studioTemplatePresets';
import { resolveStudioAssetUrl } from '@/lib/studioUtils';
import StudioColorPalette from './StudioColorPalette';
import StudioBackgroundPicker from './StudioBackgroundPicker';
import OpeningEffectLivePreview from './OpeningEffectLivePreview';
import { ALBUM_LAYOUT_OPTIONS, ALBUM_PHOTO_EFFECT_OPTIONS } from './StudioAlbumGallery';
import { WEDDING_SAMPLE_IMAGES } from '@/lib/studioUtils';
import { VIDEO_STYLE_OPTIONS } from './StudioVideoPlayer';
import { WEDDING_TEXT_TEMPLATES } from '@/data/weddingTextTemplates';
import StudioPreviewModal from './StudioPreviewModal';
import StudioWidgetRenderer from './StudioWidgetRenderer';
import { removeImageBackgroundClient, type BgRemovalProgress } from '@/lib/clientAiBackgroundRemoval';
import { deriveShortName } from '@/lib/weddingProfileHelpers';
import { WeddingProfileData } from './studioTypes';
import {
  CalendarWidgetIcon,
  CountdownWidgetIcon,
  MapWidgetIcon,
  ReminderWidgetIcon,
  CallWidgetIcon,
  RsvpWidgetIcon,
  GiftboxWidgetIcon,
  WishesWidgetIcon,
  MusicPlayerWidgetIcon,
  StoryTimelineWidgetIcon,
  DressCodeWidgetIcon,
  FamilyInfoWidgetIcon,
  VideoWidgetIcon,
} from './StudioWidgetIcons';

const POPULAR_BANKS = [
  'MBBank (Quân Đội)',
  'Vietcombank',
  'Techcombank',
  'VPBank',
  'ACB',
  'BIDV',
  'Agribank',
  'TPBank',
  'Sacombank',
  'HDBank',
  'VIB',
  'MSB',
  'OCB',
  'SHB',
  'SeABank',
];

const CALENDAR_STYLES = [
  { id: 'heart-handdrawn', name: 'Khoanh Trái Tim', desc: 'Tim vẽ tay khoanh ngày' },
  { id: 'swiss-minimal', name: 'Tối Giản Thụy Sĩ', desc: 'Số ngày lớn ấn tượng' },
  { id: 'ticket-pass', name: 'Vé Cưới VIP', desc: 'Vé mời Boarding Pass' },
  { id: 'polaroid-torn', name: 'Bưu Ảnh Washi', desc: 'Băng washi & khoanh mực' },
  { id: 'arch-mirror', name: 'Gương Vòm Hoàng Gia', desc: 'Khung vòm Old Money' },
  { id: 'floating-pill', name: 'Kính Lỏng Digital', desc: 'Digital UI kèm nút lưu lịch' },
  { id: 'editorial-poster', name: 'Tạp Chí Vogue', desc: 'Poster Vogue nghệ thuật' },
  { id: 'botanical-arch', name: 'Vòm Hoa Lá', desc: 'Cành hoa botanical' },
  { id: 'classic-grid', name: 'Lưới Tháng Cổ Điển', desc: 'Lưới 31 ngày truyền thống' },
  { id: 'mini-strip', name: 'Thanh Ngang Mini', desc: 'Tuần lễ đám cưới mini' },
  { id: 'card-pin', name: 'Bưu Thiếp Vintage', desc: 'Bưu thiếp cổ điển' },
  { id: 'frosted-glass', name: 'Pha Lê Kính Mờ', desc: 'Kính mờ Glassmorphism' },
];

const COUNTDOWN_STYLES = [
  { id: 'boxes', name: 'Hộp Số Hiện Đại' },
  { id: 'editorial-split', name: 'Tạp Chí Vogue' },
  { id: 'minimal', name: 'Tối Giản Tinh Tế' },
  { id: 'circles', name: 'Vòng Tròn Đồng Hồ' },
  { id: 'flip-card', name: 'Thẻ Lật Vintage' },
  { id: 'glass', name: 'Pha Lê Kính Mờ' },
  { id: 'romantic', name: 'Trái Tim Lãng Mạn' },
];

const MOBILE_WIDGET_STYLES_MAP: Record<string, { id: string; name: string; desc: string }[]> = {
  map: [
    { id: 'interactive-card', name: 'Thẻ Tương Tác Kèm Nút', desc: 'Bản đồ kèm Google Maps & Hotline' },
    { id: 'editorial-concierge', name: 'Thẻ Concierge Tạp Chí', desc: 'Bố cục tối giản chuẩn Paperless Post' },
    { id: 'dark-luxury-map', name: 'Thẻ Sảnh Tiệc Sang Trọng', desc: 'Huy hiệu sảnh tiệc kèm nút GPS' },
    { id: 'split-venue', name: 'Chia Đôi Giờ & Địa Điểm', desc: 'Cột trái giờ đón khách, cột phải địa chỉ' },
    { id: 'minimal-pin', name: 'Ghim Vị Trí Tối Giản', desc: 'Tên địa điểm và nút mở bản đồ' },
    { id: 'directions-card', name: 'Chỉ Đường Chi Tiết', desc: 'Thẻ thông tin lộ trình GPS' },
  ],
  story_timeline: [
    { id: 'vertical-dots', name: 'Trục Dọc Điểm Chấm', desc: 'Đường line dọc thanh thoát' },
    { id: 'milestone-cards', name: 'Thẻ Cột Mốc Xen Kẽ', desc: 'Thẻ zigzag trái phải quanh tim' },
    { id: 'editorial-chronicle', name: 'Biên Niên Sử Tạp Chí', desc: 'Bố cục tạp chí Vogue năm lớn' },
    { id: 'floral-ribbon', name: 'Nhánh Hoa Kỷ Niệm', desc: 'Thẻ bo tròn hiện đại kèm badge' },
    { id: 'polaroid-story', name: 'Thẻ Cột Mốc 3 Cột', desc: 'Chia 3 thẻ kỷ niệm nằm ngang' },
    { id: 'minimal-chapters', name: 'Chương Tình Yêu (01.02.03)', desc: 'Đánh số chương tối giản nghệ thuật' },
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
  dresscode: [
    { id: 'color-swatches', name: 'Bảng Mẫu Tròn Màu', desc: 'Chấm tròn màu gợi ý' },
    { id: 'palette-cards', name: 'Thẻ Pantone Thời Trang', desc: 'Thẻ bảng màu kèm tên' },
    { id: 'editorial-strip', name: 'Dải Màu Tạp Chí', desc: 'Dải thanh màu Lookbook 2026' },
    { id: 'lookbook-arch', name: 'Vòm Lookbook Thời Trang', desc: '4 khung vòm màu sắc tinh tế' },
    { id: 'fabric-tags', name: 'Thẻ Nhãn Vải (Color Tags)', desc: 'Nhãn màu bo tròn kèm tên' },
    { id: 'minimal-dots', name: 'Chấm Màu Tối Giản', desc: 'Chấm màu trang phục siêu gọn' },
  ],
  call: [
    { id: 'hotline-bar', name: 'Thanh Pill Đôi', desc: 'Hai nút tròn đồng bộ màu nhấn' },
    { id: 'editorial-concierge', name: 'Thẻ Concierge Tạp Chí', desc: 'Nhãn HOTLINE kèm nút Nhà Trai / Gái' },
    { id: 'glass-buttons', name: 'Nút Kính Mờ Hiện Đại', desc: 'Hai nút kính mờ bo góc' },
    { id: 'minimal-line', name: 'Gạch Chân Tối Giản', desc: 'Đường gạch dưới thanh mảnh' },
  ],
  wishes: [
    { id: 'bubble-wall', name: 'Tường Bong Bóng', desc: 'Bong bóng tin nhắn mềm mại' },
    { id: 'glass-card', name: 'Pha Lê Kính Mờ', desc: 'Kính mờ ánh kim sang trọng' },
    { id: 'vintage-scroll', name: 'Thiệp Giấy Thư Tay', desc: 'Giấy Kraft hoài niệm' },
    { id: 'minimal-list', name: 'Danh Sách Tinh Gọn', desc: 'Giao diện phẳng tối giản' },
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
};

const CALENDAR_MARKER_SHAPES = [
  { id: 'heart-sketch', label: 'Tim vẽ tay' },
  { id: 'circle-ink', label: 'Khoanh mực' },
  { id: 'ring', label: 'Vòng tròn' },
  { id: 'heart-fill', label: 'Trái tim đặc' },
  { id: 'badge', label: 'Khối nổi' },
  { id: 'sparkle', label: 'Ngôi sao' },
];

const CALENDAR_MARKER_COLORS = [
  '#f43f5e',
  '#dc2626',
  '#d97706',
  '#8b5cf6',
  '#059669',
  '#1e293b',
];

export default function StudioMobileBottomSheet() {
  const {
    elements,
    selectedId,
    selectedIds,
    selectElement,
    ungroupSelectedElements,
    setElementsLocked,
    activeMobileSheet,
    setActiveMobileSheet,
    updateElement,
    removeElement,
    duplicateElement,
    bringToFront,
    sendToBack,
    addElement,
    canvas,
    weddingProfile,
    applyWeddingProfileToCanvas,
    setCanvasBackground,
    setFallingEffect,
    setEnvelopeCover,
    triggerPreviewAnim,
    setCroppingElementId,
    loadTemplateData,
    currentTemplateSlug,
    setCurrentTemplateSlug,
  } = useStudioStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const albumPhotoFileInputRef = useRef<HTMLInputElement>(null);
  const [replacingAlbumPhotoIdx, setReplacingAlbumPhotoIdx] = useState<number | null>(null);
  const selectedEl = elements.find((e) => e.id === selectedId);

  // Quick Setup States
  const [quickSetupTab, setQuickSetupTab] = useState<'info' | 'photos' | 'ai-cutout' | 'templates'>('info');
  const [groomShort, setGroomShort] = useState('Bảo');
  const [groomFull, setGroomFull] = useState('Đặng Quốc Bảo');
  const [brideShort, setBrideShort] = useState('Vy');
  const [brideFull, setBrideFull] = useState('Nguyễn Thảo Vy');
  const [weddingDate, setWeddingDate] = useState('2026-11-28');
  const [ceremonyTime, setCeremonyTime] = useState('11:00');
  const [venueName, setVenueName] = useState('Trung tâm tiệc cưới Trống Đồng Palace');
  const [venueAddress, setVenueAddress] = useState('489 Hoàng Quốc Việt, Cầu Giấy, Hà Nội');
  const [groomBank, setGroomBank] = useState('MBBank (Quân Đội)');
  const [groomAccount, setGroomAccount] = useState('');
  const [brideBank, setBrideBank] = useState('Vietcombank');
  const [brideAccount, setBrideAccount] = useState('');
  const [isSuccessApplied, setIsSuccessApplied] = useState(false);

  // Applied Change Summary State
  interface AppliedChangeSummary {
    groomShort: string;
    groomFull: string;
    brideShort: string;
    brideFull: string;
    weddingDate: string;
    ceremonyTime: string;
    venueName: string;
    venueAddress: string;
    groomBank: string;
    groomAccount: string;
    brideBank: string;
    brideAccount: string;
    textUpdatedCount: number;
    syncedWidgets: string[];
  }
  const [appliedChangeSummary, setAppliedChangeSummary] = useState<AppliedChangeSummary | null>(null);

  // Market Templates State (Mobile Template Selector)
  const [marketTemplates, setMarketTemplates] = useState<any[]>([]);
  const [loadingTemplateSlug, setLoadingTemplateSlug] = useState<string | null>(null);
  const [templateSearch, setTemplateSearch] = useState('');
  const [templateCategory, setTemplateCategory] = useState<'all' | 'free' | 'vip' | 'modern' | 'minimal' | 'royal'>('all');
  const [templateSuccessToast, setTemplateSuccessToast] = useState<string | null>(null);

  // Widget & Graphic Search & Filter
  const [widgetSearch, setWidgetSearch] = useState('');
  const [widgetCategory, setWidgetCategory] = useState<'all' | 'popular' | 'interaction' | 'info'>('all');
  const [graphicSearch, setGraphicSearch] = useState('');
  const [graphicCategory, setGraphicCategory] = useState<'all' | 'wedding' | 'viet' | 'floral' | 'frames'>('all');

  // In-Browser AI Cutout State
  const [bgRemovalProgress, setBgRemovalProgress] = useState<BgRemovalProgress | null>(null);
  const [cutoutSourceImg, setCutoutSourceImg] = useState<string | null>(null);
  const [cutoutResultImg, setCutoutResultImg] = useState<string | null>(null);
  const cutoutFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (activeMobileSheet === 'quick-setup' && weddingProfile) {
      const mainCeremony = weddingProfile.ceremonies?.find((c) => c.isMain) || weddingProfile.ceremonies?.[0];
      setGroomShort(weddingProfile.groom?.shortName || deriveShortName(weddingProfile.groom?.fullName || '') || 'Bảo');
      setGroomFull(weddingProfile.groom?.fullName || 'Đặng Quốc Bảo');
      setBrideShort(weddingProfile.bride?.shortName || deriveShortName(weddingProfile.bride?.fullName || '') || 'Vy');
      setBrideFull(weddingProfile.bride?.fullName || 'Nguyễn Thảo Vy');
      setWeddingDate(mainCeremony?.date || '2026-11-28');
      setCeremonyTime(mainCeremony?.time || '11:00');
      setVenueName(mainCeremony?.venue || 'Trung tâm tiệc cưới Trống Đồng Palace');
      setVenueAddress(mainCeremony?.address || '489 Hoàng Quốc Việt, Cầu Giấy, Hà Nội');
      setGroomBank(weddingProfile.groom?.bankName || 'MBBank (Quân Đội)');
      setGroomAccount(weddingProfile.groom?.accountNo || '');
      setBrideBank(weddingProfile.bride?.bankName || 'Vietcombank');
      setBrideAccount(weddingProfile.bride?.accountNo || '');
      setIsSuccessApplied(false);
    }
  }, [activeMobileSheet, weddingProfile]);

  const handleApplyQuickSetup = () => {
    const mainCeremony = weddingProfile.ceremonies?.find((c) => c.isMain) || weddingProfile.ceremonies?.[0] || {
      id: 'ceremony-main',
      name: 'Tiệc cưới',
    };

    const updatedCeremonies = (weddingProfile.ceremonies && weddingProfile.ceremonies.length > 0)
      ? weddingProfile.ceremonies.map((c) =>
          (c.id === mainCeremony.id || c.isMain)
            ? {
                ...c,
                date: weddingDate,
                time: ceremonyTime,
                venue: venueName,
                address: venueAddress,
              }
            : c
        )
      : [
          {
            id: 'ceremony-main',
            name: 'Tiệc cưới',
            isMain: true,
            date: weddingDate,
            time: ceremonyTime,
            venue: venueName,
            address: venueAddress,
          },
        ];

    const updatedProfile: WeddingProfileData = {
      ...weddingProfile,
      isLinked: true,
      profileName: `Đám cưới ${groomShort || 'Chú rể'} & ${brideShort || 'Cô dâu'}`,
      groom: {
        ...weddingProfile.groom,
        fullName: groomFull,
        shortName: groomShort || deriveShortName(groomFull) || 'Chú rể',
        bankName: groomBank,
        accountNo: groomAccount,
      },
      bride: {
        ...weddingProfile.bride,
        fullName: brideFull,
        shortName: brideShort || deriveShortName(brideFull) || 'Cô dâu',
        bankName: brideBank,
        accountNo: brideAccount,
      },
      ceremonies: updatedCeremonies,
    };

    // Calculate updated counts and synced widgets
    const textElements = elements.filter((e) => e.type === 'text');
    const widgetElements = elements.filter((e) => e.type === 'widget' && e.widgetType);
    const syncedWidgetNames = widgetElements.map((w) => {
      switch (w.widgetType) {
        case 'calendar': return 'Lịch cưới';
        case 'countdown': return 'Đếm ngược';
        case 'map': return 'Bản đồ tiệc cưới';
        case 'giftbox': return 'Mừng cưới VietQR';
        case 'rsvp': return 'Form RSVP';
        case 'wishes': return 'Sổ lưu bút';
        case 'music_player': return 'Đĩa than phát nhạc';
        case 'family_info': return 'Gia đình 2 bên';
        default: return w.widgetType || 'Tiện ích';
      }
    });
    const uniqueWidgetNames = Array.from(new Set(syncedWidgetNames));

    applyWeddingProfileToCanvas(updatedProfile);
    setIsSuccessApplied(true);
    setTimeout(() => setIsSuccessApplied(false), 3000);

    // Set the comprehensive change summary for the report dialog
    setAppliedChangeSummary({
      groomShort: groomShort || 'Chú rể',
      groomFull,
      brideShort: brideShort || 'Cô dâu',
      brideFull,
      weddingDate,
      ceremonyTime,
      venueName,
      venueAddress,
      groomBank,
      groomAccount,
      brideBank,
      brideAccount,
      textUpdatedCount: Math.max(1, textElements.length),
      syncedWidgets: uniqueWidgetNames,
    });
  };

  useEffect(() => {
    if (activeMobileSheet === 'templates' || quickSetupTab === 'templates') {
      const fetchTemplates = async () => {
        try {
          const res = await fetch(`/api/templates/studio?t=${Date.now()}`, { cache: 'no-store' });
          const data = await res.json();
          if (data.success) {
            const combined = [
              ...(Array.isArray(data.curated) ? data.curated : []),
              ...(Array.isArray(data.catalog) ? data.catalog : []),
            ];
            const unique = combined.filter(
              (item, idx, self) =>
                idx === self.findIndex((t) => (t.slug || t.id) === (item.slug || item.id))
            );
            if (unique.length > 0) {
              setMarketTemplates(unique);
            }
          }
        } catch (e) {
          console.warn('Failed to fetch mobile market templates:', e);
        }
      };
      void fetchTemplates();
    }
  }, [activeMobileSheet, quickSetupTab]);

  const isMatchTemplateSlug = (currentSlug: string | null | undefined, targetSlug: string | null | undefined) => {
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
    ];
    return pairs.some(([p1, p2]) => (c === p1 && t === p2) || (c === p2 && t === p1));
  };

  const handleApplyTemplateMobile = async (slug: string, title?: string, fallbackPreset?: any) => {
    const tName = title || fallbackPreset?.name || slug;
    setLoadingTemplateSlug(slug);
    try {
      const res = await fetch(`/api/templates/studio?slug=${encodeURIComponent(slug)}`);
      const data = await res.json();
      const loadedElements =
        data.success && data.preset && Array.isArray(data.preset.elements) && data.preset.elements.length > 0
          ? data.preset.elements
          : fallbackPreset?.elements;
      const loadedConfig =
        data.success && data.preset?.config ? data.preset.config : fallbackPreset?.config;
      const loadedName = data.success && data.preset?.name ? data.preset.name : tName;

      if (loadedElements && loadedElements.length > 0) {
        loadTemplateData(loadedElements, loadedConfig, loadedName, slug);
        setCurrentTemplateSlug(slug);

        if (typeof window !== 'undefined') {
          const newUrl = `${window.location.pathname}?template=${encodeURIComponent(slug)}`;
          window.history.replaceState({ ...window.history.state, as: newUrl, url: newUrl }, '', newUrl);
        }

        if (weddingProfile) {
          setTimeout(() => {
            applyWeddingProfileToCanvas(weddingProfile);
          }, 120);
        }

        setTemplateSuccessToast(`Đã áp dụng mẫu "${loadedName}" thành công!`);
        setTimeout(() => setTemplateSuccessToast(null), 3000);
        close();
      } else {
        alert('Không thể nạp dữ liệu chi tiết của mẫu này.');
      }
    } catch (err) {
      console.error('Lỗi khi nạp mẫu studio:', err);
      if (fallbackPreset && fallbackPreset.elements) {
        loadTemplateData(fallbackPreset.elements, fallbackPreset.config, tName, slug);
        setCurrentTemplateSlug(slug);
        if (weddingProfile) {
          setTimeout(() => {
            applyWeddingProfileToCanvas(weddingProfile);
          }, 120);
        }
        setTemplateSuccessToast(`Đã áp dụng mẫu "${tName}" thành công!`);
        setTimeout(() => setTemplateSuccessToast(null), 3000);
        close();
      } else {
        alert('Lỗi kết nối khi nạp mẫu.');
      }
    } finally {
      setLoadingTemplateSlug(null);
    }
  };

  const handleBgRemoveImageElement = async (imgId: string, currentSrc: string) => {
    try {
      const cutOutDataUrl = await removeImageBackgroundClient(currentSrc, (p) => {
        setBgRemovalProgress(p);
      });
      updateElement(imgId, { src: cutOutDataUrl, isCutout: true, borderRadius: 0 }, true);
    } catch {
      alert('Không thể tách nền ảnh này. Vui lòng thử lại với ảnh rõ nét hơn!');
    } finally {
      setBgRemovalProgress(null);
    }
  };

  const handleRunCutoutStudio = async () => {
    if (!cutoutSourceImg) return;
    try {
      const cutOutDataUrl = await removeImageBackgroundClient(cutoutSourceImg, (p) => {
        setBgRemovalProgress(p);
      });
      setCutoutResultImg(cutOutDataUrl);
    } catch {
      alert('Không thể tách nền ảnh này. Vui lòng thử lại với ảnh rõ nét hơn!');
    } finally {
      setBgRemovalProgress(null);
    }
  };

  const handleInsertCutoutToCanvas = () => {
    if (!cutoutResultImg) return;
    const canvasNode = document.getElementById('studio-main-canvas');
    const scrollContainer = canvasNode?.parentElement?.parentElement;
    const currentY = scrollContainer?.scrollTop ? Math.round(scrollContainer.scrollTop + 180) : 300;
    addElement({
      type: 'image',
      x: 60,
      y: currentY,
      width: 380,
      height: 480,
      rotation: 0,
      opacity: 1,
      src: cutoutResultImg,
      borderRadius: 0,
      isCutout: true,
      objectFit: 'contain',
    });
    close();
  };

  const getWidgetTitle = (wType?: string): string => {
    switch (wType) {
      case 'album':
        return 'Album ảnh cưới';
      case 'slideshow':
        return 'Trình chiếu ảnh';
      case 'family_info':
        return 'Thông tin hai bên gia đình';
      case 'countdown':
        return 'Đếm ngược ngày cưới';
      case 'calendar':
        return 'Lịch ngày cưới';
      case 'rsvp':
      case 'custom_form':
        return 'Xác nhận tham dự (RSVP)';
      case 'giftbox':
        return 'Hộp mừng cưới VietQR';
      case 'map':
        return 'Bản đồ & Chỉ đường';
      case 'call':
        return 'Hotline liên hệ 2 bên';
      case 'wishes':
        return 'Sổ lưu bút & Lời chúc';
      case 'music_player':
        return 'Đĩa than & Nhạc nền';
      case 'guest_name':
        return 'Tên khách mời';
      case 'story_timeline':
        return 'Dòng thời gian tình yêu';
      case 'dresscode':
        return 'Trang phục (Dress Code)';
      case 'video':
        return 'Video cưới';
      default:
        return wType ? `Tiện ích ${wType}` : 'Cài đặt tiện ích';
    }
  };

  // Sub tab for the 'add' drawer: 'text' | 'image' | 'graphic' | 'widget' | 'shape'
  const [addCategory, setAddCategory] = useState<'text' | 'image' | 'graphic' | 'widget' | 'shape'>('text');
  const [mobileTextCat, setMobileTextCat] = useState<string>('all');

  // Map sheet aliases to categories
  React.useEffect(() => {
    if (activeMobileSheet === 'add-text') setAddCategory('text');
    if (activeMobileSheet === 'add-graphic') setAddCategory('graphic');
    if (activeMobileSheet === 'add-widget') setAddCategory('widget');
  }, [activeMobileSheet]);

  const isAddSheet =
    activeMobileSheet === 'add' ||
    activeMobileSheet === 'add-text' ||
    activeMobileSheet === 'add-graphic' ||
    activeMobileSheet === 'add-widget';

  if (!activeMobileSheet) return null;

  const renderMobileStyleAndAccentPicker = (el: CanvasElement) => {
    const wType = el.widgetType || '';
    const styles = MOBILE_WIDGET_STYLES_MAP[wType];
    if (!styles || styles.length === 0) return null;

    const curStyle = el.widgetConfig?.style || styles[0].id;
    const curAccent = el.widgetConfig?.accentColor || '#e11d48';

    return (
      <div className="space-y-3">
        <div>
          <label className="text-[11px] font-semibold text-stone-500 block mb-1.5">
            Kiểu hiển thị ({styles.length} mẫu)
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {styles.map((st) => {
              const active = curStyle === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    const nextPatch: Partial<CanvasElement> = {
                      widgetConfig: { ...el.widgetConfig, style: st.id },
                    };
                    if (wType === 'map') {
                      nextPatch.height =
                        st.id === 'minimal-pin'
                          ? Math.max(el.height || 105, 105)
                          : Math.max(el.height || 190, 190);
                    }
                    updateElement(el.id, nextPatch, true);
                  }}
                  className={`p-2 rounded-xl text-left border transition-all ${
                    active
                      ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-700 dark:text-rose-300 ring-1 ring-rose-500'
                      : 'bg-stone-50 dark:bg-stone-800/80 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300'
                  }`}
                >
                  <span className="text-[11px] font-bold block truncate">{st.name}</span>
                  <span className="text-[9.5px] text-stone-500 block truncate">{st.desc}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-stone-50 dark:bg-stone-800/70 border border-stone-200 dark:border-stone-700">
          <span className="text-[11px] font-semibold text-stone-600 dark:text-stone-300">
            Màu nhấn (Accent)
          </span>
          <div className="flex items-center gap-1.5">
            {['#e11d48', '#8b1e2f', '#c9a96e', '#6f826a', '#1e293b'].map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() =>
                  updateElement(
                    el.id,
                    { widgetConfig: { ...el.widgetConfig, accentColor: hex } },
                    true
                  )
                }
                className={`w-5 h-5 rounded-full border-2 transition-transform ${
                  curAccent.toLowerCase() === hex
                    ? 'border-stone-900 dark:border-white scale-110'
                    : 'border-white/80'
                }`}
                style={{ backgroundColor: hex }}
                aria-label={`Chọn màu ${hex}`}
              />
            ))}
            <input
              type="color"
              value={curAccent}
              onChange={(e) =>
                updateElement(el.id, {
                  widgetConfig: { ...el.widgetConfig, accentColor: e.target.value },
                })
              }
              className="w-6 h-6 rounded-lg border border-stone-200 cursor-pointer bg-transparent p-0"
              aria-label="Màu nhấn tùy chỉnh"
            />
          </div>
        </div>
      </div>
    );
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

    // 3. Fallback to upper section of canvas
    return 300;
  };

  const close = () => setActiveMobileSheet(null);

  const WEDDING_COLORS = [
    '#8C7355', '#63554D', '#B26B27', '#E4D1B9', '#FAF7F2', '#FFFFFF',
    '#BE185D', '#E11D48', '#FB7185', '#9F1239', '#881337', '#F43F5E',
    '#1E293B', '#334155', '#64748B', '#0F172A', '#000000', '#F59E0B',
    '#D97706', '#059669', '#10B981', '#047857', '#0284C7', '#4F46E5',
  ];

  const FALLING_EFFECT_OPTIONS: { id: any; name: string; icon: string }[] = [
    { id: 'petals', name: 'Hoa đào', icon: '🌸' },
    { id: 'rose-petals', name: 'Hoa hồng', icon: '🌹' },
    { id: 'gold-leaf', name: 'Vàng lá', icon: '✨' },
    { id: 'fireflies', name: 'Bokeh sáng', icon: '🌟' },
    { id: 'eucalyptus', name: 'Lá xanh', icon: '🌿' },
    { id: 'snow', name: 'Tuyết pha lê', icon: '❄️' },
    { id: 'hearts', name: 'Trái tim', icon: '❤️' },
    { id: 'stars', name: 'Bụi sao', icon: '⭐' },
    { id: 'bubbles', name: 'Bong bóng', icon: '🫧' },
    { id: 'confetti', name: 'Ruy băng', icon: '🎊' },
    { id: 'butterfly', name: 'Bướm lụa', icon: '🦋' },
    { id: 'heart-snow', name: 'Tim & Tuyết', icon: '💖❄️' },
  ];

  // All template image elements on the canvas
  const imageElements = elements.filter((el) => el.type === 'image' && el.src);

  const WIDGETS_LIST = [
    {
      type: 'calendar',
      title: 'Lịch cưới',
      category: 'popular',
      tag: 'Cần thiết',
      tagColor: 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
      desc: 'Đánh dấu ngày đặc biệt theo tháng với hình trái tim khoanh tay',
      iconNode: <CalendarWidgetIcon />,
      height: 330,
    },
    {
      type: 'countdown',
      title: 'Đếm ngược',
      category: 'popular',
      tag: 'Hot 🔥',
      tagColor: 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
      desc: 'Đồng hồ đếm ngược từng ngày, giờ, phút đến hôn lễ thiêng liêng',
      iconNode: <CountdownWidgetIcon />,
      height: 120,
    },
    {
      type: 'giftbox',
      title: 'QR Mừng cưới',
      category: 'popular',
      tag: 'Hot 🔥',
      tagColor: 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
      desc: 'Hộp mừng cưới kèm mã quét VietQR & số tài khoản ngân hàng',
      iconNode: <GiftboxWidgetIcon />,
      height: 280,
    },
    {
      type: 'map',
      title: 'Bản đồ tiệc cưới',
      category: 'popular',
      tag: 'Cần thiết',
      tagColor: 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300',
      desc: 'Bản đồ chỉ đường Google Maps & Hotline liên hệ nhà tiệc',
      iconNode: <MapWidgetIcon />,
      height: 250,
    },
    {
      type: 'music_player',
      title: 'Đĩa than phát nhạc',
      category: 'interaction',
      tag: 'Lãng mạn',
      tagColor: 'bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300',
      desc: 'Đĩa than vinyl xoay 360 độ phát nhạc nền đám cưới du dương',
      iconNode: <MusicPlayerWidgetIcon />,
      height: 240,
    },
    {
      type: 'rsvp',
      title: 'Form RSVP',
      category: 'interaction',
      tag: 'Hữu ích',
      tagColor: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
      desc: 'Khách mời gửi xác nhận tham dự và số lượng người đi cùng',
      iconNode: <RsvpWidgetIcon />,
      height: 340,
    },
    {
      type: 'wishes',
      title: 'Sổ lưu bút & Lời chúc',
      category: 'interaction',
      tag: 'Ý nghĩa',
      tagColor: 'bg-pink-100 text-pink-700 dark:bg-pink-950/60 dark:text-pink-300',
      desc: 'Sổ lưu bút online cho bạn bè, người thân gửi lời chúc hạnh phúc',
      iconNode: <WishesWidgetIcon />,
      height: 340,
    },
    {
      type: 'call',
      title: 'Nút gọi điện',
      category: 'interaction',
      tag: 'Tiện lợi',
      tagColor: 'bg-teal-100 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300',
      desc: 'Nút bấm gọi nhanh cho cô dâu hoặc chú rể khi khách đến nơi',
      iconNode: <CallWidgetIcon />,
      height: 70,
    },
    {
      type: 'family_info',
      title: 'Gia đình hai bên',
      category: 'info',
      tag: 'Truyền thống',
      tagColor: 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300',
      desc: 'Thông tin thân phụ, thân mẫu đại diện hai bên nhà trai & nhà gái',
      iconNode: <FamilyInfoWidgetIcon />,
      height: 220,
    },
    {
      type: 'story_timeline',
      title: 'Dòng thời gian tình yêu',
      category: 'info',
      tag: 'Kỷ niệm',
      tagColor: 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
      desc: 'Cột mốc chuyện tình yêu từ ngày đầu gặp gỡ đến ngày chung đôi',
      iconNode: <StoryTimelineWidgetIcon />,
      height: 340,
    },
    {
      type: 'dresscode',
      title: 'Bảng màu trang phục',
      category: 'info',
      tag: 'Thanh lịch',
      tagColor: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
      desc: 'Gợi ý tông màu trang phục dresscode cho khách mời dự tiệc',
      iconNode: <DressCodeWidgetIcon />,
      height: 180,
    },
    {
      type: 'video',
      title: 'Video cưới',
      category: 'info',
      tag: 'Đa phương tiện',
      tagColor: 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300',
      desc: 'Trình phát clip cưới pre-wedding hoặc phóng sự cưới YouTube/Vimeo',
      iconNode: <VideoWidgetIcon />,
      height: 280,
    },
    {
      type: 'reminder',
      title: 'Lời nhắc lịch',
      category: 'info',
      tag: 'Tiện lợi',
      tagColor: 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
      desc: 'Nút bấm giúp khách mời lưu lịch cưới vào Google/Apple Calendar',
      iconNode: <ReminderWidgetIcon />,
      height: 70,
    },
  ];

  const allTemplates = marketTemplates.length > 0 ? marketTemplates : STUDIO_TEMPLATE_PRESETS;
  const filteredTemplates = allTemplates.filter((t: any) => {
    const matchesSearch =
      !templateSearch.trim() ||
      (t.name && t.name.toLowerCase().includes(templateSearch.toLowerCase())) ||
      (t.description && t.description.toLowerCase().includes(templateSearch.toLowerCase())) ||
      (t.category && t.category.toLowerCase().includes(templateSearch.toLowerCase()));

    if (!matchesSearch) return false;

    if (templateCategory === 'free') {
      return t.tier === 'FREE' || t.tier === 'Miễn phí';
    }
    if (templateCategory === 'vip') {
      return t.tier === 'VIP' || t.tier === 'PREMIUM';
    }
    if (templateCategory === 'modern') {
      return (t.category || '').toLowerCase().includes('hiện đại') || (t.category || '').toLowerCase().includes('modern');
    }
    if (templateCategory === 'minimal') {
      return (t.category || '').toLowerCase().includes('tối giản') || (t.category || '').toLowerCase().includes('minimal');
    }
    if (templateCategory === 'royal') {
      return (t.category || '').toLowerCase().includes('hoàng gia') || (t.category || '').toLowerCase().includes('royal');
    }
    return true;
  });

  const renderTemplateWarehouseGrid = () => (
    <div className="space-y-3.5">
      {/* Notice Banner */}
      <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/80 rounded-2xl flex items-start gap-2.5">
        <LayoutTemplate className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
        <div className="text-[11px] leading-relaxed text-stone-700 dark:text-stone-300">
          <span className="font-bold text-rose-600 dark:text-rose-400 block mb-0.5">
            Đổi sang mẫu thiệp cưới khác
          </span>
          Chọn bất kỳ mẫu nào dưới đây để nạp toàn bộ bố cục và hình ảnh mới. Tên cô dâu chú rể và thông tin bạn vừa nhập sẽ được tự động giữ nguyên!
        </div>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={templateSearch}
          onChange={(e) => setTemplateSearch(e.target.value)}
          placeholder="Tìm mẫu thiệp (Tên, phong cách, hoàng gia, tối giản...)"
          className="w-full pl-9 pr-8 py-2 rounded-xl bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs focus:outline-none focus:border-rose-500"
        />
        {templateSearch && (
          <button
            type="button"
            onClick={() => setTemplateSearch('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {[
          { id: 'all', label: `Tất cả (${allTemplates.length})` },
          { id: 'free', label: 'Miễn phí (Free)' },
          { id: 'vip', label: 'VIP / Nổi bật' },
          { id: 'modern', label: 'Hiện đại' },
          { id: 'minimal', label: 'Tối giản' },
          { id: 'royal', label: 'Hoàng gia' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setTemplateCategory(tab.id as any)}
            className={`px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap transition-all ${
              templateCategory === tab.id
                ? 'bg-rose-600 text-white shadow-xs'
                : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Templates List */}
      <div className="grid grid-cols-2 gap-3 max-h-[500px] overflow-y-auto p-0.5">
        {filteredTemplates.map((tpl: any, idx: number) => {
          const isCurrent = isMatchTemplateSlug(currentTemplateSlug, tpl.slug || tpl.id);
          const thumbUrl = resolveStudioAssetUrl(tpl.thumbnail || tpl.longThumbnail) || '/assets/wedding/samples/sample_01.jpg';
          const isVip = tpl.tier === 'VIP' || tpl.tier === 'PREMIUM';

          return (
            <div
              key={tpl.id || idx}
              className={`group relative rounded-2xl overflow-hidden border bg-white dark:bg-stone-800 transition-all shadow-xs flex flex-col ${
                isCurrent
                  ? 'border-emerald-500 ring-2 ring-emerald-500/20 shadow-md'
                  : 'border-stone-200 dark:border-stone-700 hover:border-rose-400'
              }`}
            >
              {/* Thumbnail Container */}
              <div className="relative aspect-[3/4] bg-stone-100 dark:bg-stone-900 overflow-hidden">
                <img
                  src={thumbUrl}
                  alt={tpl.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (target.src.includes('/stock/')) {
                      const fn = target.src.split('/stock/').pop()?.split('?')[0];
                      if (fn) target.src = `/assets/m-invite/stock/${fn}`;
                    }
                  }}
                />

                {/* Badges */}
                <div className="absolute top-2 left-2 flex flex-col gap-1">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[9px] font-bold shadow-xs ${
                      isVip ? 'bg-amber-500 text-white' : 'bg-emerald-600 text-white'
                    }`}
                  >
                    {isVip ? 'VIP' : 'MIỄN PHÍ'}
                  </span>
                  {tpl.badge && (
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold bg-rose-600 text-white shadow-xs">
                      {tpl.badge}
                    </span>
                  )}
                </div>

                {isCurrent && (
                  <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[9px] font-bold flex items-center gap-1 shadow-sm">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Đang dùng</span>
                  </div>
                )}
              </div>

              {/* Template Info & Action */}
              <div className="p-2.5 flex-1 flex flex-col justify-between space-y-2">
                <div>
                  <h4 className="font-bold text-xs text-stone-900 dark:text-white line-clamp-1">
                    {tpl.name}
                  </h4>
                  <p className="text-[10px] text-stone-400 line-clamp-1 mt-0.5">
                    {tpl.description || (tpl.imagesCount ? `${tpl.imagesCount} ảnh cưới` : 'Mẫu thiệp LoveStory')}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={loadingTemplateSlug === (tpl.slug || tpl.id)}
                  onClick={() => handleApplyTemplateMobile(tpl.slug || tpl.id, tpl.name, tpl)}
                  className={`w-full py-1.5 px-2 rounded-xl text-xs font-bold transition-all active:scale-95 flex items-center justify-center gap-1 ${
                    isCurrent
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                      : 'bg-rose-600 hover:bg-rose-700 text-white shadow-xs'
                  }`}
                >
                  {loadingTemplateSlug === (tpl.slug || tpl.id) ? (
                    <>
                      <RefreshCw className="w-3 h-3 animate-spin" />
                      <span>Đang nạp...</span>
                    </>
                  ) : isCurrent ? (
                    <>
                      <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                      <span>Đang dùng (Nạp lại)</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3 h-3" />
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
  );

  if (activeMobileSheet === 'preview') {
    return <StudioPreviewModal isOpen={true} onClose={() => setActiveMobileSheet(null)} />;
  }

  return (
    <AnimatePresence>
      <div className="md:hidden fixed inset-0 z-50 pointer-events-none flex flex-col justify-end">
        {/* Floating Live Widget Preview at top of screen when editing widget */}
        {activeMobileSheet === 'widgetConfig' && selectedEl && selectedEl.type === 'widget' && (
          <div className="fixed top-14 inset-x-3 z-[60] pointer-events-auto rounded-2xl border border-stone-200 dark:border-stone-700 bg-white/95 dark:bg-stone-900/95 backdrop-blur-md p-2.5 shadow-2xl">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-rose-500">
                Xem trước tiện ích trực tiếp
              </span>
              <span className="text-[10px] text-stone-400">Tự cập nhật khi chỉnh bên dưới</span>
            </div>
            <div className="max-h-56 overflow-y-auto overflow-x-hidden rounded-xl bg-stone-50 dark:bg-stone-950 p-2">
              <div
                className={`pointer-events-none ${
                  (selectedEl.borderWidth ?? 0) === 0
                    ? '[&>div]:!border-0 [&>div]:!ring-0 [&>div]:!shadow-none [&>div>div]:!border-0 [&>div>div]:!ring-0'
                    : ''
                }`}
                style={{
                  borderRadius: `${selectedEl.borderRadius ?? 0}px`,
                  borderWidth: `${selectedEl.borderWidth ?? 0}px`,
                  borderStyle: (selectedEl.borderWidth ?? 0) > 0 ? 'solid' : 'none',
                  borderColor: selectedEl.borderColor || 'transparent',
                  backgroundColor: selectedEl.widgetConfig?.bgColor || undefined,
                  overflow: 'hidden',
                }}
              >
                <StudioWidgetRenderer element={selectedEl} />
              </div>
            </div>
          </div>
        )}

        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
          className="fixed inset-0 bg-black/40 backdrop-blur-2xs pointer-events-auto"
        />

        {/* Sheet Content Container */}
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 28, stiffness: 300 }}
          className={`relative pointer-events-auto w-full bg-white dark:bg-stone-900 rounded-t-3xl shadow-2xl border-t border-stone-200 dark:border-stone-800 flex flex-col ${
            activeMobileSheet === 'quick-setup' || activeMobileSheet === 'templates' || isAddSheet
              ? 'max-h-[85vh]'
              : activeMobileSheet === 'background'
              ? 'max-h-[60vh]'
              : 'max-h-[54vh]'
          } overflow-hidden safe-area-bottom select-none`}
        >
          {/* Grab Bar */}
          <div className="w-10 h-1 bg-stone-300 dark:bg-stone-700 rounded-full mx-auto my-2 shrink-0" />

          {/* Sheet Header */}
          {activeMobileSheet === 'background' ? (
            <div className="grid grid-cols-[36px_1fr_36px] items-center px-3 pb-2 shrink-0">
              <span />
              <h3 className="font-bold text-[15px] text-center text-stone-900 dark:text-white">
                Nền
              </h3>
              <button
                type="button"
                onClick={close}
                aria-label="Hoàn tất chọn nền"
                className="w-9 h-9 rounded-full flex items-center justify-center text-stone-800 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 active:scale-90 transition-all cursor-pointer"
              >
                <Check className="w-5 h-5 stroke-[2.2]" />
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between px-4 pb-2.5 border-b border-stone-100 dark:border-stone-800 shrink-0">
              <h3 className="font-bold text-sm text-stone-900 dark:text-white capitalize">
                {activeMobileSheet === 'quick-setup' && '⚡ Thay Nhanh Thiệp Cưới (1-Chạm)'}
                {activeMobileSheet === 'templates' && '🎨 Kho Mẫu Thiệp Cưới LoveStory'}
                {activeMobileSheet === 'crop' && 'Căn chỉnh ảnh trong khung'}
                {activeMobileSheet === 'edit-text' && 'Chỉnh sửa nội dung chữ'}
                {activeMobileSheet === 'font' && 'Chọn phông chữ đám cưới'}
                {activeMobileSheet === 'fontSize' && 'Cỡ chữ & Kiểu dáng'}
                {activeMobileSheet === 'color' && 'Bảng màu sắc'}
                {activeMobileSheet === 'photos' && 'Thay ảnh thiệp cưới'}
                {activeMobileSheet === 'widgetConfig' && `Cài đặt: ${getWidgetTitle(selectedEl?.widgetType)}`}
                {activeMobileSheet === 'filter' && 'Bộ lọc màu & Ánh sáng'}
                {activeMobileSheet === 'effects' && 'Hiệu ứng rơi trên thiệp'}
                {activeMobileSheet === 'layers' && 'Sắp xếp thứ tự lớp'}
                {activeMobileSheet === 'anim' && 'Hiệu ứng chuyển động'}
                {isAddSheet && 'Thêm phần tử vào thiệp'}
              </h3>
              <button
                onClick={close}
                className="p-1 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Sheet Body with Scroll */}
          <div
            className={`p-4 pb-24 overflow-y-auto ${
              activeMobileSheet === 'quick-setup' || activeMobileSheet === 'templates' || isAddSheet
                ? 'max-h-[75dvh]'
                : 'max-h-[58dvh]'
            } space-y-4 text-xs text-stone-800 dark:text-stone-200`}
          >
            {/* =========================================================================
                EXPRESS WEDDING SETUP (THAY NHANH THÔNG TIN & ẢNH 1-CHẠM TRÊN MOBILE)
            ========================================================================= */}
            {activeMobileSheet === 'quick-setup' && (
              <div className="space-y-4">
                {/* 4 Navigation Tabs */}
                <div className="grid grid-cols-4 gap-1 p-1 bg-stone-100 dark:bg-stone-800 rounded-2xl border border-stone-200 dark:border-stone-700">
                  <button
                    type="button"
                    onClick={() => setQuickSetupTab('info')}
                    className={`py-2 px-1 rounded-xl font-bold text-[11px] flex items-center justify-center gap-1 transition-all ${
                      quickSetupTab === 'info'
                        ? 'bg-white dark:bg-stone-900 text-rose-600 shadow-xs'
                        : 'text-stone-600 dark:text-stone-400'
                    }`}
                  >
                    <Sparkles className="w-3 h-3 text-rose-500" />
                    <span>Thông tin</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickSetupTab('photos')}
                    className={`py-2 px-1 rounded-xl font-bold text-[11px] flex items-center justify-center gap-1 transition-all ${
                      quickSetupTab === 'photos'
                        ? 'bg-white dark:bg-stone-900 text-rose-600 shadow-xs'
                        : 'text-stone-600 dark:text-stone-400'
                    }`}
                  >
                    <ImageIcon className="w-3 h-3 text-blue-500" />
                    <span>Đổi ảnh</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickSetupTab('ai-cutout')}
                    className={`py-2 px-1 rounded-xl font-bold text-[11px] flex items-center justify-center gap-1 transition-all ${
                      quickSetupTab === 'ai-cutout'
                        ? 'bg-white dark:bg-stone-900 text-rose-600 shadow-xs'
                        : 'text-stone-600 dark:text-stone-400'
                    }`}
                  >
                    <Wand2 className="w-3 h-3 text-purple-500" />
                    <span>Tách nền</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickSetupTab('templates')}
                    className={`py-2 px-1 rounded-xl font-bold text-[11px] flex items-center justify-center gap-1 transition-all ${
                      quickSetupTab === 'templates'
                        ? 'bg-white dark:bg-stone-900 text-rose-600 shadow-xs'
                        : 'text-stone-600 dark:text-stone-400'
                    }`}
                  >
                    <LayoutTemplate className="w-3 h-3 text-amber-500" />
                    <span>Kho mẫu</span>
                  </button>
                </div>

                {/* TAB 1: THAY NHANH THÔNG TIN CƯỚI */}
                {quickSetupTab === 'info' && (
                  <div className="space-y-3.5">
                    {/* Notice Banner */}
                    <div className="p-3 bg-gradient-to-r from-rose-50 to-amber-50 dark:from-rose-950/40 dark:to-amber-950/30 border border-rose-200 dark:border-rose-800/80 rounded-2xl flex items-start gap-2.5">
                      <Sparkles className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                      <div className="text-[11px] leading-relaxed text-stone-700 dark:text-stone-300">
                        <span className="font-bold text-rose-600 dark:text-rose-400 block mb-0.5">
                          Tự động đồng bộ toàn bộ thiệp cưới
                        </span>
                        Chỉ cần điền 1 lần, hệ thống sẽ tự động cập nhật tên cô dâu chú rể, ngày cưới, lịch cưới, đếm ngược, địa chỉ và mã QR trên toàn bộ mẫu thiệp!
                      </div>
                    </div>

                    {/* Section: Cô Dâu & Chú Rể */}
                    <div className="p-3 bg-stone-50 dark:bg-stone-800/70 border border-stone-200 dark:border-stone-700 rounded-2xl space-y-2.5">
                      <span className="text-xs font-bold text-stone-800 dark:text-stone-200 block">
                        1. Tên Cô Dâu &amp; Chú Rể
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10.5px] font-semibold text-stone-500 block mb-1">
                            Tên gọi Chú rể
                          </label>
                          <input
                            type="text"
                            value={groomShort}
                            onChange={(e) => setGroomShort(e.target.value)}
                            placeholder="VD: Bảo"
                            className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl p-2 text-xs font-bold text-rose-600 outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[10.5px] font-semibold text-stone-500 block mb-1">
                            Tên gọi Cô dâu
                          </label>
                          <input
                            type="text"
                            value={brideShort}
                            onChange={(e) => setBrideShort(e.target.value)}
                            placeholder="VD: Vy"
                            className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl p-2 text-xs font-bold text-rose-600 outline-none"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10.5px] font-semibold text-stone-500 block mb-1">
                            Họ &amp; Tên đầy đủ Chú rể
                          </label>
                          <input
                            type="text"
                            value={groomFull}
                            onChange={(e) => setGroomFull(e.target.value)}
                            placeholder="VD: Đặng Quốc Bảo"
                            className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl p-2 text-xs outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[10.5px] font-semibold text-stone-500 block mb-1">
                            Họ &amp; Tên đầy đủ Cô dâu
                          </label>
                          <input
                            type="text"
                            value={brideFull}
                            onChange={(e) => setBrideFull(e.target.value)}
                            placeholder="VD: Nguyễn Thảo Vy"
                            className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl p-2 text-xs outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Section: Thời gian & Địa điểm */}
                    <div className="p-3 bg-stone-50 dark:bg-stone-800/70 border border-stone-200 dark:border-stone-700 rounded-2xl space-y-2.5">
                      <span className="text-xs font-bold text-stone-800 dark:text-stone-200 block">
                        2. Ngày Giờ &amp; Địa Điểm Tổ Chức
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10.5px] font-semibold text-stone-500 block mb-1">
                            Ngày cưới (Dương lịch)
                          </label>
                          <input
                            type="date"
                            value={weddingDate}
                            onChange={(e) => setWeddingDate(e.target.value)}
                            className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl p-2 text-xs font-mono font-bold text-rose-600 outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[10.5px] font-semibold text-stone-500 block mb-1">
                            Giờ cử hành hôn lễ
                          </label>
                          <input
                            type="time"
                            value={ceremonyTime}
                            onChange={(e) => setCeremonyTime(e.target.value)}
                            className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl p-2 text-xs font-mono font-bold text-stone-800 dark:text-stone-200 outline-none"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-[10.5px] font-semibold text-stone-500 block mb-1">
                          Tên địa điểm / Trung tâm tiệc cưới / Tư gia
                        </label>
                        <input
                          type="text"
                          value={venueName}
                          onChange={(e) => setVenueName(e.target.value)}
                          placeholder="VD: Trung tâm tiệc cưới Trống Đồng Palace"
                          className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl p-2 text-xs outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10.5px] font-semibold text-stone-500 block mb-1">
                          Địa chỉ sảnh tiệc / nhà riêng
                        </label>
                        <input
                          type="text"
                          value={venueAddress}
                          onChange={(e) => setVenueAddress(e.target.value)}
                          placeholder="VD: 489 Hoàng Quốc Việt, Cầu Giấy, Hà Nội"
                          className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl p-2 text-xs outline-none"
                        />
                      </div>
                    </div>

                    {/* Section: Mừng cưới VietQR */}
                    <div className="p-3 bg-stone-50 dark:bg-stone-800/70 border border-stone-200 dark:border-stone-700 rounded-2xl space-y-2.5">
                      <span className="text-xs font-bold text-stone-800 dark:text-stone-200 block">
                        3. Tài Khoản Mừng Cưới &amp; Mã QR VietQR
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] font-semibold text-stone-500 block mb-0.5">
                            Ngân hàng Chú rể
                          </label>
                          <select
                            value={groomBank}
                            onChange={(e) => setGroomBank(e.target.value)}
                            className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl p-1.5 text-xs outline-none"
                          >
                            {POPULAR_BANKS.map((b) => (
                              <option key={b} value={b}>
                                {b}
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            value={groomAccount}
                            onChange={(e) => setGroomAccount(e.target.value)}
                            placeholder="Số tài khoản Chú rể"
                            className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl p-1.5 text-xs font-mono mt-1 outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-semibold text-stone-500 block mb-0.5">
                            Ngân hàng Cô dâu
                          </label>
                          <select
                            value={brideBank}
                            onChange={(e) => setBrideBank(e.target.value)}
                            className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl p-1.5 text-xs outline-none"
                          >
                            {POPULAR_BANKS.map((b) => (
                              <option key={b} value={b}>
                                {b}
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            value={brideAccount}
                            onChange={(e) => setBrideAccount(e.target.value)}
                            placeholder="Số tài khoản Cô dâu"
                            className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl p-1.5 text-xs font-mono mt-1 outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    {/* BIG APPLY BUTTON */}
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={handleApplyQuickSetup}
                        className={`w-full py-3.5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-all active:scale-98 ${
                          isSuccessApplied
                            ? 'bg-emerald-600 text-white shadow-emerald-600/30'
                            : 'bg-gradient-to-r from-rose-600 via-pink-600 to-amber-500 text-white shadow-rose-600/30'
                        }`}
                      >
                        {isSuccessApplied ? (
                          <>
                            <CheckCircle2 className="w-5 h-5 text-emerald-200 animate-bounce" />
                            <span>✓ Đã Cập Nhật Toàn Bộ Thiệp Cưới Thành Công!</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-5 h-5 text-amber-200" />
                            <span>⚡ ÁP DỤNG ĐỒNG LOẠT VÀO THIỆP CƯỚI (1-CHẠM)</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* TAB 2: THAY TOÀN BỘ ẢNH TRÊN THIỆP */}
                {quickSetupTab === 'photos' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-stone-800 dark:text-stone-200">
                        Danh sách {imageElements.length} ảnh trên mẫu thiệp
                      </span>
                      <span className="text-[10px] text-stone-500">Chạm để thay ảnh ngay</span>
                    </div>

                    {imageElements.length === 0 ? (
                      <div className="p-6 text-center text-stone-400 bg-stone-50 dark:bg-stone-800 rounded-2xl">
                        Mẫu thiệp này chưa có ảnh nào. Bạn có thể bấm Thêm để tải ảnh lên!
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {imageElements.map((imgEl, idx) => (
                          <div
                            key={imgEl.id}
                            className="p-2.5 bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 rounded-2xl flex items-center gap-3 shadow-2xs"
                          >
                            {/* Thumbnail */}
                            <div className="w-16 h-16 rounded-xl overflow-hidden bg-stone-200 shrink-0 border border-stone-300 dark:border-stone-600 relative">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={imgEl.src} alt={`photo-${idx}`} className="w-full h-full object-cover" />
                              <span className="absolute bottom-1 left-1 text-[9px] font-mono font-bold bg-black/70 text-white px-1.5 py-0.5 rounded">
                                #{idx + 1}
                              </span>
                            </div>

                            {/* Info & Actions */}
                            <div className="flex-1 min-w-0">
                              <span className="text-xs font-bold text-stone-800 dark:text-stone-200 block truncate mb-0.5">
                                {idx === 0 && imgEl.y < 350 ? 'Ảnh bìa thiệp chính' : `Ảnh thiệp #${idx + 1}`}
                              </span>
                              <span className="text-[10px] text-stone-500 font-mono block mb-2">
                                {imgEl.width} × {imgEl.height} px {imgEl.isCutout ? '• Đã xóa phông' : ''}
                              </span>

                              <div className="flex items-center gap-1.5 flex-wrap">
                                {/* Replace Photo Input */}
                                <label className="py-1 px-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-bold text-[11px] border border-blue-200 dark:border-blue-800 flex items-center gap-1 cursor-pointer active:scale-95 transition-all">
                                  <Camera className="w-3 h-3" />
                                  <span>Đổi ảnh</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (!file) return;
                                      const reader = new FileReader();
                                      reader.onload = () => {
                                        updateElement(imgEl.id, { src: reader.result as string }, true);
                                      };
                                      reader.readAsDataURL(file);
                                      e.target.value = '';
                                    }}
                                  />
                                </label>

                                {/* AI Background Removal Button */}
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (imgEl.src) handleBgRemoveImageElement(imgEl.id, imgEl.src);
                                  }}
                                  className="py-1 px-2.5 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 font-bold text-[11px] border border-purple-200 dark:border-purple-800 flex items-center gap-1 active:scale-95 transition-all"
                                >
                                  <Wand2 className="w-3 h-3 text-purple-500" />
                                  <span>Xóa phông AI</span>
                                </button>

                                {/* Crop / Pan */}
                                <button
                                  type="button"
                                  onClick={() => {
                                    selectElement(imgEl.id);
                                    setCroppingElementId(imgEl.id);
                                    close();
                                  }}
                                  className="py-1 px-2 rounded-xl bg-stone-200 dark:bg-stone-700 text-stone-700 dark:text-stone-300 text-[11px] font-medium active:scale-95"
                                >
                                  Căn khung
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 3: XÓA PHÔNG AI SIÊU TỐC (AI CUTOUT STUDIO) */}
                {quickSetupTab === 'ai-cutout' && (
                  <div className="space-y-3.5">
                    <div className="p-3 bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 rounded-2xl flex items-start gap-2.5">
                      <Wand2 className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
                      <div className="text-[11px] text-stone-700 dark:text-stone-300 leading-relaxed">
                        <span className="font-bold text-purple-700 dark:text-purple-300 block mb-0.5">
                          Tách nền ảnh cưới bằng AI trực tiếp trên máy
                        </span>
                        Xóa sạch phông nền xung quanh cô dâu chú rể, tạo ảnh trong suốt (PNG) để ghép vào thiệp cưới chuẩn phong cách tạp chí cao cấp.
                      </div>
                    </div>

                    {/* Source Photo Input */}
                    {!cutoutSourceImg ? (
                      <label className="border-2 border-dashed border-stone-300 dark:border-stone-700 rounded-3xl p-8 flex flex-col items-center justify-center gap-2 cursor-pointer bg-stone-50 dark:bg-stone-800/50 hover:bg-stone-100 transition-colors">
                        <div className="w-12 h-12 rounded-2xl bg-purple-100 dark:bg-purple-950 flex items-center justify-center text-purple-600 mb-1 shadow-xs">
                          <Camera className="w-6 h-6" />
                        </div>
                        <span className="font-bold text-xs text-stone-800 dark:text-stone-200">
                          Chọn ảnh từ thư viện điện thoại
                        </span>
                        <span className="text-[10px] text-stone-400">Hỗ trợ JPG, PNG, WEBP</span>
                        <input
                          type="file"
                          accept="image/*"
                          ref={cutoutFileInputRef}
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const reader = new FileReader();
                            reader.onload = () => {
                              setCutoutSourceImg(reader.result as string);
                              setCutoutResultImg(null);
                            };
                            reader.readAsDataURL(file);
                            e.target.value = '';
                          }}
                        />
                      </label>
                    ) : (
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-2">
                          {/* Original Photo */}
                          <div className="space-y-1">
                            <span className="text-[10px] font-bold text-stone-500 block">Ảnh gốc</span>
                            <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-stone-200 border border-stone-300 relative">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={cutoutSourceImg} alt="original" className="w-full h-full object-cover" />
                            </div>
                          </div>

                          {/* Result Photo */}
                          <div className="space-y-1">
                            <span className="text-[10px] font-bold text-purple-600 block">
                              {cutoutResultImg ? '✓ Đã bóc nền' : 'Kết quả sau khi tách'}
                            </span>
                            <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:12px_12px] bg-stone-100 dark:bg-stone-800 border-2 border-dashed border-purple-300 dark:border-purple-800 flex items-center justify-center relative">
                              {cutoutResultImg ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img src={cutoutResultImg} alt="cutout" className="w-full h-full object-contain p-2" />
                              ) : (
                                <span className="text-[10px] text-stone-400 text-center px-2">
                                  Bấm nút dưới để bắt đầu tách nền
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        {!cutoutResultImg ? (
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => setCutoutSourceImg(null)}
                              className="py-2.5 px-3 rounded-xl bg-stone-200 dark:bg-stone-700 text-stone-700 dark:text-stone-300 font-bold text-xs active:scale-95"
                            >
                              Chọn ảnh khác
                            </button>
                            <button
                              type="button"
                              onClick={handleRunCutoutStudio}
                              className="flex-1 py-2.5 px-4 rounded-xl bg-purple-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-purple-600/30 active:scale-95"
                            >
                              <Wand2 className="w-4 h-4 text-purple-200" />
                              <span>Bắt Đầu Xóa Phông AI (Miễn Phí)</span>
                            </button>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <button
                              type="button"
                              onClick={handleInsertCutoutToCanvas}
                              className="w-full py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-purple-600/30 active:scale-95"
                            >
                              <Plus className="w-4 h-4" />
                              <span>Đưa Ảnh Chân Dung Này Vào Thiệp Cưới</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setCutoutSourceImg(null);
                                setCutoutResultImg(null);
                              }}
                              className="w-full py-2 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 font-medium text-xs text-center"
                            >
                              Tách ảnh khác
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 4: ĐỔI MẪU THIỆP CƯỚI KHÁC TRONG KHO */}
                {quickSetupTab === 'templates' && renderTemplateWarehouseGrid()}
              </div>
            )}

            {/* =========================================================================
                TEMPLATES WAREHOUSE SHEET (KHO MẪU THIỆP CƯỚI - CHỌN MẪU KHÁC TRỰC TIẾP)
            ========================================================================= */}
            {activeMobileSheet === 'templates' && renderTemplateWarehouseGrid()}
            {/* =========================================================================
                0. IN-FRAME IMAGE CROP / PAN SHEET (MOBILE FIRST)
            ========================================================================= */}
            {activeMobileSheet === 'crop' && selectedEl && selectedEl.type === 'image' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCroppingElementId(selectedEl.id);
                      close();
                    }}
                    className="py-2.5 px-3 rounded-xl bg-rose-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs active:scale-95"
                  >
                    <Crop className="w-3.5 h-3.5" />
                    <span>Kéo trực tiếp trên ảnh</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateElement(
                        selectedEl.id,
                        { imageZoom: 100, imagePosX: 50, imagePosY: 50 },
                        true
                      )
                    }
                    className="py-2.5 px-3 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-200 font-semibold text-xs flex items-center justify-center gap-1.5 active:scale-95"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Về mặc định</span>
                  </button>
                </div>

                {/* Zoom slider */}
                <div className="p-3 rounded-2xl bg-stone-50 dark:bg-stone-800/70 border border-stone-200 dark:border-stone-700 space-y-2.5">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold">Thu phóng ảnh</span>
                      <span className="font-mono font-bold text-rose-600">{selectedEl.imageZoom ?? 100}%</span>
                    </div>
                    <input
                      type="range"
                      min={100}
                      max={250}
                      step={5}
                      value={selectedEl.imageZoom ?? 100}
                      onChange={(e) => updateElement(selectedEl.id, { imageZoom: Number(e.target.value) }, true)}
                      className="w-full accent-rose-500 h-1.5"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[10px] text-stone-500">
                        <span>Vị trí ngang</span>
                        <span className="font-mono">{selectedEl.imagePosX ?? 50}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={selectedEl.imagePosX ?? 50}
                        onChange={(e) => updateElement(selectedEl.id, { imagePosX: Number(e.target.value) }, true)}
                        className="w-full accent-rose-500 h-1"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[10px] text-stone-500">
                        <span>Vị trí dọc</span>
                        <span className="font-mono">{selectedEl.imagePosY ?? 50}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={selectedEl.imagePosY ?? 50}
                        onChange={(e) => updateElement(selectedEl.id, { imagePosY: Number(e.target.value) }, true)}
                        className="w-full accent-rose-500 h-1"
                      />
                    </div>
                  </div>
                </div>

                {/* Fit mode & Flip & Blur */}
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'cover' as const, label: 'Lấp khung' },
                    { id: 'contain' as const, label: 'Nguyên ảnh' },
                    { id: 'fill' as const, label: 'Kéo dãn' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => updateElement(selectedEl.id, { objectFit: m.id }, true)}
                      className={`py-2 rounded-xl border text-[11px] font-semibold ${
                        (selectedEl.objectFit || 'cover') === m.id
                          ? 'bg-rose-600 text-white border-rose-600'
                          : 'bg-white dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => updateElement(selectedEl.id, { flipX: !selectedEl.flipX }, true)}
                    className={`py-2 rounded-xl border text-[11px] font-semibold ${
                      selectedEl.flipX ? 'bg-stone-900 text-white border-stone-900' : 'bg-stone-50 border-stone-200 text-stone-700'
                    }`}
                  >
                    Lật ngang
                  </button>
                  <button
                    type="button"
                    onClick={() => updateElement(selectedEl.id, { flipY: !selectedEl.flipY }, true)}
                    className={`py-2 rounded-xl border text-[11px] font-semibold ${
                      selectedEl.flipY ? 'bg-stone-900 text-white border-stone-900' : 'bg-stone-50 border-stone-200 text-stone-700'
                    }`}
                  >
                    Lật dọc
                  </button>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold">Làm mờ (px)</span>
                    <span className="font-mono">{selectedEl.filter?.blur ?? 0}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={20}
                    value={selectedEl.filter?.blur ?? 0}
                    onChange={(e) =>
                      updateElement(selectedEl.id, { filter: { ...selectedEl.filter, blur: Number(e.target.value) } }, true)
                    }
                    className="w-full accent-rose-500 h-1.5"
                  />
                </div>
              </div>
            )}

            {/* =========================================================================
                1. EDIT TEXT SHEET
            ========================================================================= */}
            {activeMobileSheet === 'edit-text' && selectedEl && selectedEl.type === 'text' && (
              <div className="space-y-3">
                <textarea
                  autoFocus
                  rows={4}
                  value={selectedEl.text || ''}
                  onChange={(e) => updateElement(selectedEl.id, { text: e.target.value })}
                  className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-2xl p-3 text-sm outline-none focus:ring-2 focus:ring-rose-500 font-sans"
                  placeholder="Nhập nội dung chữ..."
                />

                {/* Quick Wedding Text Snippets */}
                <div>
                  <span className="text-[10px] text-stone-400 block mb-1.5 uppercase font-medium">Gợi ý câu chữ</span>
                  <div className="flex flex-wrap gap-1.5">
                    {['Save The Date', 'Trân Trọng Kính Mời', 'Lễ Thành Hôn', 'Vu Quy', 'Happy Wedding', 'Together Forever'].map(
                      (snippet) => (
                        <button
                          key={snippet}
                          onClick={() => updateElement(selectedEl.id, { text: snippet }, true)}
                          className="px-2.5 py-1 rounded-full bg-stone-100 dark:bg-stone-800 hover:bg-rose-50 text-[11px] font-medium"
                        >
                          {snippet}
                        </button>
                      )
                    )}
                  </div>
                </div>

                {/* 13. Lời nhắc lịch (Reminder) */}
                {selectedEl.widgetType === 'reminder' && (
                  <div className="space-y-3">
                    {renderMobileStyleAndAccentPicker(selectedEl)}
                  </div>
                )}

                <button
                  onClick={close}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 text-white font-bold text-xs shadow-md shadow-rose-500/20 active:scale-95 transition-transform"
                >
                  Xong &amp; Lưu thay đổi
                </button>
              </div>
            )}

            {/* =========================================================================
                2. FONT PICKER SHEET
            ========================================================================= */}
            {activeMobileSheet === 'font' && selectedEl && selectedEl.type === 'text' && (
              <div className="space-y-1.5">
                {STUDIO_FONTS.map((font) => {
                  const fontVal = font.name === 'Mặc định (Sans)' ? 'sans-serif' : font.name;
                  const isSelected =
                    (selectedEl.fontFamily || 'sans-serif') === fontVal ||
                    resolveFontFamily(selectedEl.fontFamily) === resolveFontFamily(fontVal);
                  return (
                    <button
                      key={font.id}
                      type="button"
                      onClick={() => {
                        if (font.fileUrl) {
                          loadCustomFontFile(font.name, font.fileUrl).catch(() => {});
                        } else if (font.googleFont && typeof document !== 'undefined') {
                          const linkId = `google-font-${font.id}`;
                          if (!document.getElementById(linkId)) {
                            const link = document.createElement('link');
                            link.id = linkId;
                            link.rel = 'stylesheet';
                            const familyParam = font.googleFont.includes(':') ? font.googleFont : `${font.googleFont}:wght@400;600;700`;
                            link.href = `https://fonts.googleapis.com/css2?family=${familyParam}&display=swap`;
                            document.head.appendChild(link);
                          }
                        }
                        updateElement(selectedEl.id, { fontFamily: fontVal }, true);
                      }}
                      className={`w-full p-3 rounded-2xl border text-left flex items-center justify-between transition-all ${
                        isSelected
                          ? 'border-rose-500 bg-rose-50/70 dark:bg-rose-950/40 text-rose-600 font-bold shadow-xs'
                          : 'border-stone-200 dark:border-stone-800 hover:border-stone-300'
                      }`}
                    >
                      <div className="flex-1 min-w-0 pr-2">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-xs font-sans font-medium text-stone-500">{font.name}</span>
                          <span className="text-[9px] uppercase tracking-wider px-1 rounded bg-stone-100 dark:bg-stone-800 text-stone-400">
                            {font.category}
                          </span>
                        </div>
                        <span className="block text-xl leading-snug truncate" style={{ fontFamily: font.family }}>
                          Save the Date • Thư Mời
                        </span>
                        <span className="text-[10px] text-stone-400 font-sans block">{font.desc}</span>
                      </div>
                      {isSelected && <Check className="w-5 h-5 text-rose-600 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}

            {/* =========================================================================
                3. FONT SIZE & CURVED TEXT SHEET
            ========================================================================= */}
            {activeMobileSheet === 'fontSize' && selectedEl && selectedEl.type === 'text' && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-stone-600 dark:text-stone-300">Cỡ chữ</span>
                    <span className="font-mono font-bold text-sm text-rose-600">{selectedEl.fontSize || 16}px</span>
                  </div>
                  <input
                    type="range"
                    min="12"
                    max="140"
                    value={selectedEl.fontSize || 16}
                    onChange={(e) => updateElement(selectedEl.id, { fontSize: Number(e.target.value) })}
                    onBlur={(e) => updateElement(selectedEl.id, { fontSize: Number(e.target.value) }, true)}
                    className="w-full accent-rose-500 h-2 bg-stone-200 dark:bg-stone-700 rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between gap-1 pt-1">
                    {[16, 22, 32, 48, 64, 90].map((sz) => (
                      <button
                        key={sz}
                        onClick={() => updateElement(selectedEl.id, { fontSize: sz }, true)}
                        className={`flex-1 py-1 rounded-lg text-[10px] font-mono border ${
                          selectedEl.fontSize === sz ? 'bg-rose-500 text-white border-rose-500' : 'bg-stone-50 border-stone-200'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Curved Text Toggle */}
                <div className="pt-3 border-t border-stone-200 dark:border-stone-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-stone-700 dark:text-stone-300">Uốn cong chữ (Curved Text)</span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedEl.isCurved || false}
                        onChange={(e) => updateElement(selectedEl.id, { isCurved: e.target.checked, curvature: 40 }, true)}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-stone-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-rose-500"></div>
                    </label>
                  </div>

                  {selectedEl.isCurved && (
                    <div className="space-y-1 bg-stone-50 dark:bg-stone-800/60 p-2.5 rounded-xl">
                      <div className="flex items-center justify-between text-[11px] text-stone-500">
                        <span>Độ cong</span>
                        <span className="font-mono">{selectedEl.curvature ?? 40}</span>
                      </div>
                      <input
                        type="range"
                        min="-100"
                        max="100"
                        step="5"
                        value={selectedEl.curvature ?? 40}
                        onChange={(e) => updateElement(selectedEl.id, { curvature: Number(e.target.value) }, true)}
                        className="w-full accent-rose-500 h-1.5 bg-stone-200 rounded-lg cursor-pointer"
                      />
                    </div>
                  )}
                </div>

                {/* Ép kim & Hiệu ứng chữ nghệ thuật cho khách hàng Mobile */}
                <div className="pt-3 border-t border-stone-200 dark:border-stone-800 space-y-2">
                  <span className="text-[11px] font-semibold text-stone-700 dark:text-stone-300 block">
                    Ép kim &amp; Hiệu ứng chữ
                  </span>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[
                      { id: 'none', label: 'Tắt' },
                      { id: 'gold', label: 'Gold' },
                      { id: 'rosegold', label: 'Vàng hồng' },
                      { id: 'champagne', label: 'Champagne' },
                      { id: 'emerald', label: 'Ngọc lục bảo' },
                      { id: 'silver', label: 'Ánh bạc' },
                      { id: 'pearl', label: 'Ngọc trai' },
                      { id: 'crimson', label: 'Đỏ nhung' },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => updateElement(selectedEl.id, { foilEffect: f.id as any }, true)}
                        className={`py-1.5 px-1 rounded-lg text-[10px] font-semibold border truncate ${
                          (selectedEl.foilEffect || 'none') === f.id
                            ? 'border-rose-600 bg-rose-600 text-white'
                            : 'border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 pt-1">
                    {[
                      { id: 'none', label: 'Thường' },
                      { id: 'neon', label: 'Phát sáng Neon' },
                      { id: 'shadow-3d', label: 'Nổi khối 3D' },
                      { id: 'outline', label: 'Viền rỗng' },
                      { id: 'gradient-sunset', label: 'Chuyển sắc Đào' },
                      { id: 'letterpress', label: 'Dập chìm' },
                    ].map((fx) => (
                      <button
                        key={fx.id}
                        type="button"
                        onClick={() => updateElement(selectedEl.id, { textEffect: fx.id as any }, true)}
                        className={`py-1.5 px-1 rounded-lg text-[10px] font-semibold border truncate ${
                          (selectedEl.textEffect || 'none') === fx.id
                            ? 'border-stone-900 bg-stone-900 text-white dark:bg-rose-600 dark:border-rose-600'
                            : 'border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900'
                        }`}
                      >
                        {fx.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* =========================================================================
                4. COLOR PICKER SHEET (VỚI BẢNG MÀU ĐỒNG BỘ & ẢNH NỀN TRONG HÌNH DẠNG)
            ========================================================================= */}
            {activeMobileSheet === 'color' && selectedEl && (
              <div className="space-y-3">
                {selectedEl.type === 'shape' && selectedEl.shapeType !== 'line' && (
                  <div className="p-2.5 rounded-2xl bg-stone-50 dark:bg-stone-800/70 border border-stone-200 dark:border-stone-700 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-stone-700 dark:text-stone-200">
                        Ảnh nền trong hình dạng
                      </span>
                      {selectedEl.src && (
                        <button
                          type="button"
                          onClick={() => updateElement(selectedEl.id, { src: undefined, overlayOpacity: 0 }, true)}
                          className="text-[10.5px] font-semibold text-rose-600"
                        >
                          Xóa ảnh
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <label className="px-3 py-1.5 rounded-xl bg-stone-900 dark:bg-rose-600 text-white text-[11px] font-bold cursor-pointer">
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
                                updateElement(selectedEl.id, { src: reader.result, objectFit: 'cover' }, true);
                              }
                            };
                            reader.readAsDataURL(file);
                          }}
                        />
                      </label>
                      {[
                        '/assets/wedding/samples/sample_01.jpg',
                        '/assets/wedding/samples/sample_02.jpg',
                        '/assets/wedding/samples/sample_03.jpg',
                      ].map((sUrl) => (
                        <button
                          key={sUrl}
                          type="button"
                          onClick={() => updateElement(selectedEl.id, { src: sUrl, objectFit: 'cover' }, true)}
                          className={`w-9 h-9 rounded-lg overflow-hidden border-2 ${
                            selectedEl.src === sUrl ? 'border-rose-500' : 'border-stone-200'
                          }`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={sUrl} alt="" className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <StudioColorPalette
                  currentColor={
                    selectedEl.type === 'text'
                      ? selectedEl.color || '#000000'
                      : selectedEl.fillColor || '#FAF7F2'
                  }
                  onChange={(hex) => {
                    if (selectedEl.type === 'text') {
                      updateElement(selectedEl.id, { color: hex }, true);
                    } else {
                      updateElement(selectedEl.id, { fillColor: hex }, true);
                    }
                  }}
                  elements={elements}
                  canvasBackground={canvas.background}
                  label={selectedEl.type === 'text' ? 'Màu chữ' : 'Màu nền'}
                />
              </div>
            )}

            {/* =========================================================================
                5. QUICK PHOTO SWAP & UPLOAD SHEET
            ========================================================================= */}
            {activeMobileSheet === 'photos' && (
              <div className="space-y-4">
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      const dataUrl = reader.result as string;
                      if (selectedEl && selectedEl.type === 'image') {
                        updateElement(selectedEl.id, { src: dataUrl }, true);
                      } else if (selectedEl && (selectedEl.widgetType === 'album' || selectedEl.widgetType === 'slideshow')) {
                        const cur = Array.isArray(selectedEl.widgetConfig?.photos) && selectedEl.widgetConfig.photos.length > 0
                          ? [...selectedEl.widgetConfig.photos]
                          : WEDDING_SAMPLE_IMAGES.slice(0, 6);
                        updateElement(
                          selectedEl.id,
                          { widgetConfig: { ...selectedEl.widgetConfig, photos: [...cur, dataUrl] } },
                          true
                        );
                      } else {
                        addElement({
                          type: 'image',
                          x: 40,
                          y: getSmartInsertY(480),
                          width: 420,
                          height: 480,
                          rotation: 0,
                          opacity: 1,
                          src: dataUrl,
                          borderRadius: 20,
                          objectFit: 'cover',
                        });
                      }
                      close();
                    };
                    reader.readAsDataURL(file);
                    e.target.value = '';
                  }}
                />

                {/* If Album is selected, show banner link to album manager */}
                {selectedEl && (selectedEl.widgetType === 'album' || selectedEl.widgetType === 'slideshow') && (
                  <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-amber-800 dark:text-amber-200 font-medium">
                      Đang chọn: <strong>{getWidgetTitle(selectedEl.widgetType)}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveMobileSheet('widgetConfig')}
                      className="px-2.5 py-1 rounded-lg bg-amber-600 text-white font-bold text-[10px] shrink-0"
                    >
                      Quản lý từng ảnh
                    </button>
                  </div>
                )}

                {/* Camera / Library Upload Button */}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-blue-500/20 active:scale-95 transition-transform"
                >
                  <UploadCloud className="w-4 h-4" />
                  <span>
                    {selectedEl && (selectedEl.widgetType === 'album' || selectedEl.widgetType === 'slideshow')
                      ? 'Thêm ảnh mới vào Album từ điện thoại'
                      : 'Chụp ảnh / Tải từ điện thoại'}
                  </span>
                </button>

                {/* Existing Card Photos Grid */}
                <div className="space-y-2">
                  <span className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider block">
                    {selectedEl && selectedEl.type === 'image'
                      ? 'Chạm vào ảnh để thay thế ảnh đang chọn'
                      : selectedEl && (selectedEl.widgetType === 'album' || selectedEl.widgetType === 'slideshow')
                      ? 'Chạm vào ảnh để thêm vào Album'
                      : 'Ảnh mẫu thiệp (Bấm để thêm)'}
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {imageElements.map((imgEl, idx) => (
                      <button
                        key={imgEl.id}
                        onClick={() => {
                          if (selectedEl && selectedEl.type === 'image') {
                            updateElement(selectedEl.id, { src: imgEl.src }, true);
                          } else if (selectedEl && (selectedEl.widgetType === 'album' || selectedEl.widgetType === 'slideshow')) {
                            const cur = Array.isArray(selectedEl.widgetConfig?.photos) && selectedEl.widgetConfig.photos.length > 0
                              ? [...selectedEl.widgetConfig.photos]
                              : WEDDING_SAMPLE_IMAGES.slice(0, 6);
                            updateElement(
                              selectedEl.id,
                              { widgetConfig: { ...selectedEl.widgetConfig, photos: [...cur, imgEl.src] } },
                              true
                            );
                          } else {
                            addElement({
                              type: 'image',
                              x: 40,
                              y: getSmartInsertY(480),
                              width: 420,
                              height: 480,
                              rotation: 0,
                              opacity: 1,
                              src: imgEl.src,
                              borderRadius: 20,
                              objectFit: 'cover',
                            });
                          }
                          close();
                        }}
                        className="aspect-square rounded-2xl overflow-hidden border border-stone-200 dark:border-stone-700 relative group active:scale-95 transition-transform shadow-2xs"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={imgEl.src} alt={`img-${idx}`} className="w-full h-full object-cover" />
                        <span className="absolute bottom-1 right-1 text-[9px] font-mono font-bold text-white bg-black/60 px-1.5 py-0.5 rounded">
                          #{idx + 1}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* =========================================================================
                6. WIDGET CONFIG SHEET
            ========================================================================= */}
            {activeMobileSheet === 'widgetConfig' && selectedEl && selectedEl.type === 'widget' && (
              <div className="space-y-3">
                {/* Common Show/Hide Title Toggle for all widgets on mobile */}
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700">
                  <div>
                    <span className="text-xs font-bold text-stone-800 dark:text-stone-100 block">
                      Hiển thị tiêu đề
                    </span>
                    <span className="text-[10px] text-stone-500">
                      Tắt để bỏ phần tiêu đề của tiện ích này
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const nextShow = selectedEl.widgetConfig?.showTitle === false;
                      updateElement(
                        selectedEl.id,
                        {
                          widgetConfig: {
                            ...(selectedEl.widgetConfig || {}),
                            showTitle: nextShow,
                          },
                        },
                        true
                      );
                    }}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${
                      selectedEl.widgetConfig?.showTitle !== false
                        ? 'bg-emerald-600 text-white'
                        : 'bg-stone-200 dark:bg-stone-700 text-stone-700 dark:text-stone-200'
                    }`}
                  >
                    {selectedEl.widgetConfig?.showTitle !== false ? 'Đang hiện' : 'Đã bỏ tiêu đề'}
                  </button>
                </div>

                {/* Màu sắc & Viền tiện ích (giống trên máy tính) */}
                <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 space-y-2.5">
                  <span className="text-xs font-bold text-stone-800 dark:text-stone-100 block">
                    Màu sắc &amp; Viền
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700">
                      <span className="text-[11px] font-medium text-stone-600 dark:text-stone-300">Màu chữ / nhấn</span>
                      <input
                        type="color"
                        value={selectedEl.color || '#be123c'}
                        onChange={(e) => updateElement(selectedEl.id, { color: e.target.value }, true)}
                        className="w-6 h-6 rounded border-0 bg-transparent cursor-pointer"
                      />
                    </label>
                    <label className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700">
                      <span className="text-[11px] font-medium text-stone-600 dark:text-stone-300">Màu nền</span>
                      <input
                        type="color"
                        value={selectedEl.widgetConfig?.bgColor || '#ffffff'}
                        onChange={(e) =>
                          updateElement(
                            selectedEl.id,
                            { widgetConfig: { ...(selectedEl.widgetConfig || {}), bgColor: e.target.value } },
                            true
                          )
                        }
                        className="w-6 h-6 rounded border-0 bg-transparent cursor-pointer"
                      />
                    </label>
                    <label className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700">
                      <span className="text-[11px] font-medium text-stone-600 dark:text-stone-300">Màu viền</span>
                      <input
                        type="color"
                        value={selectedEl.borderColor || '#e7e5e4'}
                        onChange={(e) =>
                          updateElement(
                            selectedEl.id,
                            {
                              borderColor: e.target.value,
                              borderWidth: selectedEl.borderWidth ?? 1,
                            },
                            true
                          )
                        }
                        className="w-6 h-6 rounded border-0 bg-transparent cursor-pointer"
                      />
                    </label>
                    <div className="flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700">
                      <span className="text-[11px] font-medium text-stone-600 dark:text-stone-300">Viền</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            updateElement(
                              selectedEl.id,
                              { borderWidth: 0, borderColor: 'transparent' },
                              true
                            )
                          }
                          className={`px-1.5 py-0.5 rounded text-[10px] font-semibold border ${
                            (selectedEl.borderWidth ?? 0) === 0
                              ? 'bg-rose-600 text-white border-rose-600'
                              : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-700'
                          }`}
                        >
                          Bỏ viền
                        </button>
                        <select
                          value={selectedEl.borderWidth ?? 0}
                          onChange={(e) => updateElement(selectedEl.id, { borderWidth: Number(e.target.value) }, true)}
                          className="text-xs font-semibold bg-transparent outline-none"
                        >
                          <option value={0}>0px</option>
                          <option value={1}>1px</option>
                          <option value={2}>2px</option>
                          <option value={3}>3px</option>
                          <option value={4}>4px</option>
                        </select>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <span className="text-[11px] font-medium text-stone-600 dark:text-stone-300">Bo góc:</span>
                    <div className="flex items-center gap-1">
                      {[0, 8, 16, 24].map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => updateElement(selectedEl.id, { borderRadius: r }, true)}
                          className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                            (selectedEl.borderRadius ?? 0) === r
                              ? 'bg-rose-600 text-white border-rose-600'
                              : 'bg-white dark:bg-stone-900 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-700'
                          }`}
                        >
                          {r}px
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {(selectedEl.widgetType === 'album' || selectedEl.widgetType === 'slideshow') && (() => {
                  const currentPhotos = Array.isArray(selectedEl.widgetConfig?.photos) && selectedEl.widgetConfig.photos.length > 0
                    ? selectedEl.widgetConfig.photos
                    : WEDDING_SAMPLE_IMAGES.slice(0, 6);

                  return (
                    <div className="space-y-4">
                      {/* Hidden file input for album photos */}
                      <input
                        type="file"
                        ref={albumPhotoFileInputRef}
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={(e) => {
                          const files = e.target.files;
                          if (!files || files.length === 0) return;
                          const updated = [...currentPhotos];
                          Array.from(files).forEach((file, fIdx) => {
                            const reader = new FileReader();
                            reader.onload = () => {
                              const dataUrl = reader.result as string;
                              if (replacingAlbumPhotoIdx !== null && replacingAlbumPhotoIdx >= 0 && fIdx === 0) {
                                updated[replacingAlbumPhotoIdx] = dataUrl;
                                setReplacingAlbumPhotoIdx(null);
                              } else {
                                updated.push(dataUrl);
                              }
                              updateElement(
                                selectedEl.id,
                                {
                                  widgetConfig: {
                                    ...selectedEl.widgetConfig,
                                    photos: updated,
                                  },
                                },
                                true
                              );
                            };
                            reader.readAsDataURL(file);
                          });
                          if (e.target) e.target.value = '';
                        }}
                      />

                      {/* 1. PHOTO MANAGEMENT ACTIONS */}
                      <div className="space-y-2">
                        <label className="text-[11px] font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider flex items-center gap-1.5">
                          <ImageIcon className="w-3.5 h-3.5 text-rose-500" />
                          <span>Ảnh trong Album ({currentPhotos.length})</span>
                        </label>

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setReplacingAlbumPhotoIdx(null);
                              albumPhotoFileInputRef.current?.click();
                            }}
                            className="py-2.5 px-3 rounded-xl bg-stone-900 text-white hover:bg-stone-800 text-xs font-semibold shadow-xs flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
                          >
                            <UploadCloud className="w-4 h-4 text-rose-400 shrink-0" />
                            <span>Tải ảnh từ ĐT</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              const samplesToAdd = WEDDING_SAMPLE_IMAGES.slice(0, 4);
                              updateElement(
                                selectedEl.id,
                                {
                                  widgetConfig: {
                                    ...selectedEl.widgetConfig,
                                    photos: [...currentPhotos, ...samplesToAdd],
                                  },
                                },
                                true
                              );
                            }}
                            className="py-2.5 px-3 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-xs font-semibold shadow-xs flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
                          >
                            <Plus className="w-4 h-4 text-rose-500 shrink-0" />
                            <span>+ Thêm ảnh mẫu</span>
                          </button>
                        </div>

                        {/* List of Photos with Thumbnails, Replace & Delete */}
                        <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1 mt-2">
                          {currentPhotos.map((photoUrl: string, pIdx: number) => (
                            <div
                              key={pIdx}
                              className="p-2 bg-stone-50 dark:bg-stone-800/80 rounded-xl border border-stone-200 dark:border-stone-700 flex items-center justify-between gap-2 shadow-2xs"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={photoUrl}
                                  alt={`Ảnh #${pIdx + 1}`}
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

                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setReplacingAlbumPhotoIdx(pIdx);
                                    albumPhotoFileInputRef.current?.click();
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-stone-700 border border-stone-200 dark:border-stone-600 text-stone-700 dark:text-stone-200 text-[11px] font-semibold active:scale-95 shadow-2xs"
                                >
                                  Thay ảnh
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const updated = currentPhotos.filter((_: any, idx: number) => idx !== pIdx);
                                    updateElement(
                                      selectedEl.id,
                                      {
                                        widgetConfig: {
                                          ...selectedEl.widgetConfig,
                                          photos: updated,
                                        },
                                      },
                                      true
                                    );
                                  }}
                                  className="p-1.5 rounded-lg text-stone-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 active:scale-95 transition-colors"
                                  title="Xoá ảnh"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* 2. LAYOUT CHOOSER */}
                      <div className="space-y-1.5 pt-2 border-t border-stone-200 dark:border-stone-700">
                        <label className="text-[11px] font-semibold text-stone-500 block">Kiểu bố cục Album</label>
                        <div className="grid grid-cols-2 gap-1.5">
                          {ALBUM_LAYOUT_OPTIONS.map((opt) => {
                            const active = (selectedEl.widgetConfig?.layout || 'bento-spotlight') === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() =>
                                  updateElement(
                                    selectedEl.id,
                                    { widgetConfig: { ...selectedEl.widgetConfig, layout: opt.id } },
                                    true
                                  )
                                }
                                className={`p-2 rounded-xl border text-left text-xs font-medium ${
                                  active
                                    ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-700 dark:text-rose-300 font-bold'
                                    : 'bg-stone-50 dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200'
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* 3. PHOTO EFFECT */}
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-semibold text-stone-500 block">Hiệu ứng ảnh Album</label>
                        <div className="flex flex-wrap gap-1.5">
                          {ALBUM_PHOTO_EFFECT_OPTIONS.map((fx) => {
                            const active = (selectedEl.widgetConfig?.photoEffect || 'none') === fx.id;
                            return (
                              <button
                                key={fx.id}
                                type="button"
                                onClick={() =>
                                  updateElement(
                                    selectedEl.id,
                                    { widgetConfig: { ...selectedEl.widgetConfig, photoEffect: fx.id } },
                                    true
                                  )
                                }
                                className={`px-2.5 py-1.5 rounded-xl border text-xs font-medium ${
                                  active
                                    ? 'bg-rose-600 border-rose-600 text-white'
                                    : 'bg-stone-50 dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200'
                                }`}
                              >
                                {fx.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {selectedEl.widgetType === 'video' && (
                  <div className="space-y-3">
                    <div>
                      <label className="text-[11px] font-semibold text-stone-500 block mb-1">Kiểu khung Video</label>
                      <div className="grid grid-cols-2 gap-1.5">
                        {VIDEO_STYLE_OPTIONS.map((opt) => {
                          const active = (selectedEl.widgetConfig?.style || 'cinema-frame') === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                updateElement(
                                  selectedEl.id,
                                  { widgetConfig: { ...selectedEl.widgetConfig, style: opt.id } },
                                  true
                                )
                              }
                              className={`p-2 rounded-xl border text-left text-xs font-medium ${
                                active
                                  ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-700 font-bold'
                                  : 'bg-stone-50 dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200'
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-semibold text-stone-500 block mb-1">
                        Link YouTube / TikTok / Vimeo hoặc URL MP4
                      </label>
                      <input
                        type="text"
                        value={selectedEl.widgetConfig?.videoUrl ?? ''}
                        onChange={(e) =>
                          updateElement(selectedEl.id, {
                            widgetConfig: { ...selectedEl.widgetConfig, videoUrl: e.target.value },
                          })
                        }
                        onBlur={(e) =>
                          updateElement(
                            selectedEl.id,
                            { widgetConfig: { ...selectedEl.widgetConfig, videoUrl: e.target.value } },
                            true
                          )
                        }
                        placeholder="https://youtube.com/watch?v=..."
                        className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl p-2.5 text-xs outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-semibold text-stone-500 block mb-1">Tiêu đề video</label>
                      <input
                        type="text"
                        value={selectedEl.widgetConfig?.videoTitle ?? 'Our Wedding Film'}
                        onChange={(e) =>
                          updateElement(selectedEl.id, {
                            widgetConfig: { ...selectedEl.widgetConfig, videoTitle: e.target.value },
                          })
                        }
                        className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl p-2.5 text-xs outline-none"
                      />
                    </div>
                  </div>
                )}

                {selectedEl.widgetType === 'countdown' && (() => {
                  const mainCeremony =
                    weddingProfile.ceremonies.find((c) => c.isMain) || weddingProfile.ceremonies[0];
                  const isSynced = selectedEl.widgetConfig?.syncWithProfile !== false;
                  const targetDateStr =
                    isSynced && mainCeremony?.date
                      ? mainCeremony.date
                      : selectedEl.widgetConfig?.targetDate || mainCeremony?.date || '2026-11-28';
                  const targetTimeStr =
                    isSynced && mainCeremony?.time
                      ? mainCeremony.time
                      : selectedEl.widgetConfig?.targetTime || mainCeremony?.time || '11:00';
                  const curStyle = selectedEl.widgetConfig?.style || 'boxes';

                  return (
                    <div className="space-y-3.5">
                      {/* Date & Time Picker */}
                      <div className="p-3 bg-stone-50 dark:bg-stone-800/70 rounded-2xl border border-stone-200 dark:border-stone-700 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-xs font-bold text-stone-800 dark:text-stone-200 block">
                              Mốc thời gian đếm ngược
                            </span>
                            <span className="text-[10px] text-stone-500">
                              {mainCeremony ? `${mainCeremony.name} (${mainCeremony.date})` : 'Chưa chọn ngày'}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              updateElement(
                                selectedEl.id,
                                {
                                  widgetConfig: {
                                    ...selectedEl.widgetConfig,
                                    syncWithProfile: !isSynced,
                                  },
                                },
                                true
                              )
                            }
                            className={`px-2.5 py-1 rounded-xl text-[10px] font-bold border transition-colors ${
                              isSynced
                                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700'
                                : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 border-stone-300 dark:border-stone-700'
                            }`}
                          >
                            {isSynced ? '✓ Đang đồng bộ' : 'Chỉnh riêng'}
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[10px] text-stone-500 font-semibold block mb-1">Ngày cưới</label>
                            <input
                              type="date"
                              value={targetDateStr}
                              onChange={(e) => {
                                const newDate = e.target.value;
                                if (!newDate) return;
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
                                    selectedEl.id,
                                    { widgetConfig: { ...selectedEl.widgetConfig, targetDate: newDate } },
                                    true
                                  );
                                }
                              }}
                              className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl p-2 text-xs font-mono font-bold text-rose-600 outline-none"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] text-stone-500 font-semibold block mb-1">Giờ cử hành</label>
                            <input
                              type="time"
                              value={targetTimeStr}
                              onChange={(e) => {
                                const newTime = e.target.value;
                                if (!newTime) return;
                                if (isSynced && weddingProfile.ceremonies.length > 0) {
                                  const targetCeremonyId = mainCeremony?.id;
                                  const nextCeremonies = weddingProfile.ceremonies.map((c) =>
                                    c.id === targetCeremonyId ? { ...c, time: newTime } : c
                                  );
                                  applyWeddingProfileToCanvas({
                                    ...weddingProfile,
                                    ceremonies: nextCeremonies,
                                  });
                                } else {
                                  updateElement(
                                    selectedEl.id,
                                    { widgetConfig: { ...selectedEl.widgetConfig, targetTime: newTime } },
                                    true
                                  );
                                }
                              }}
                              className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl p-2 text-xs font-mono outline-none"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Styles Grid */}
                      <div>
                        <label className="text-xs font-bold text-stone-700 dark:text-stone-300 block mb-1.5">
                          Kiểu đồng hồ đếm ngược
                        </label>
                        <div className="grid grid-cols-2 gap-1.5">
                          {COUNTDOWN_STYLES.map((st) => (
                            <button
                              key={st.id}
                              type="button"
                              onClick={() =>
                                updateElement(
                                  selectedEl.id,
                                  { widgetConfig: { ...selectedEl.widgetConfig, style: st.id } },
                                  true
                                )
                              }
                              className={`p-2 rounded-xl text-left border transition-all text-xs font-semibold ${
                                curStyle === st.id
                                  ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-700 dark:text-rose-300 ring-1 ring-rose-500'
                                  : 'bg-stone-50 dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-stone-400'
                              }`}
                            >
                              {st.name}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Quote */}
                      <div>
                        <label className="text-[11px] font-semibold text-stone-500 block mb-1">Câu đề tựa</label>
                        <input
                          type="text"
                          value={selectedEl.widgetConfig?.quote ?? 'Cùng đếm ngược đến khoảnh khắc trọng đại của chúng mình'}
                          onChange={(e) =>
                            updateElement(selectedEl.id, {
                              widgetConfig: { ...selectedEl.widgetConfig, quote: e.target.value },
                            })
                          }
                          onBlur={(e) =>
                            updateElement(
                              selectedEl.id,
                              { widgetConfig: { ...selectedEl.widgetConfig, quote: e.target.value } },
                              true
                            )
                          }
                          className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl p-2.5 text-xs outline-none"
                        />
                      </div>
                    </div>
                  );
                })()}

                {selectedEl.widgetType === 'calendar' && (() => {
                  const mainCeremony =
                    weddingProfile.ceremonies.find((c) => c.isMain) || weddingProfile.ceremonies[0];
                  const isSynced = selectedEl.widgetConfig?.syncWithProfile !== false;
                  const activeDateStr =
                    isSynced && mainCeremony?.date
                      ? mainCeremony.date
                      : selectedEl.widgetConfig?.date || mainCeremony?.date || '2026-11-28';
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
                        selectedEl.id,
                        {
                          widgetConfig: {
                            ...selectedEl.widgetConfig,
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

                  const curStyle = selectedEl.widgetConfig?.style || 'heart-handdrawn';
                  const markerColor = selectedEl.widgetConfig?.markerColor || '#f43f5e';
                  const markerShape = selectedEl.widgetConfig?.markerShape || 'heart-sketch';

                  return (
                    <div className="space-y-3.5">
                      {/* 1. Chọn ngày cưới với date picker native & Đồng bộ hồ sơ */}
                      <div className="p-3 bg-stone-50 dark:bg-stone-800/70 border border-stone-200 dark:border-stone-700 rounded-2xl space-y-2.5">
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-xs font-bold text-stone-800 dark:text-stone-200 block">
                              Ngày tổ chức hôn lễ
                            </span>
                            <span className="text-[10px] text-stone-500">
                              {mainCeremony ? `${mainCeremony.name} (${mainCeremony.date})` : 'Chưa chọn ngày'}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              updateElement(
                                selectedEl.id,
                                {
                                  widgetConfig: {
                                    ...selectedEl.widgetConfig,
                                    syncWithProfile: !isSynced,
                                  },
                                },
                                true
                              )
                            }
                            className={`px-2.5 py-1 rounded-xl text-[10px] font-bold border transition-colors ${
                              isSynced
                                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700'
                                : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 border-stone-300 dark:border-stone-700'
                            }`}
                          >
                            {isSynced ? '✓ Đang đồng bộ' : 'Chỉnh riêng'}
                          </button>
                        </div>

                        <div>
                          <label className="text-[10.5px] font-semibold text-stone-500 block mb-1">
                            Chọn ngày trên điện thoại:
                          </label>
                          <input
                            type="date"
                            value={activeDateStr}
                            onChange={(e) => handleCalendarDateChange(e.target.value)}
                            className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl px-3 py-2 text-xs font-mono font-bold text-rose-600 dark:text-rose-400 outline-none"
                          />
                        </div>

                        {weddingProfile.ceremonies.length > 1 && (
                          <div className="space-y-1 pt-1 border-t border-stone-200/60 dark:border-stone-700/60">
                            <span className="text-[10px] text-stone-500 font-medium block">
                              Hoặc chọn nhanh từ các buổi lễ:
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
                                  className={`px-2.5 py-1 rounded-xl text-[10.5px] font-semibold border transition-all ${
                                    cer.id === mainCeremony?.id
                                      ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                                      : 'bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700'
                                  }`}
                                >
                                  {cer.name} ({cer.date})
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* 2. Chọn kiểu dáng lịch (12 Styles) */}
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="text-xs font-bold text-stone-700 dark:text-stone-300">
                            Kiểu giao diện Lịch ({CALENDAR_STYLES.length} mẫu)
                          </label>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5 max-h-48 overflow-y-auto pr-1">
                          {CALENDAR_STYLES.map((st) => (
                            <button
                              key={st.id}
                              type="button"
                              onClick={() =>
                                updateElement(
                                  selectedEl.id,
                                  { widgetConfig: { ...selectedEl.widgetConfig, style: st.id } },
                                  true
                                )
                              }
                              className={`p-2 rounded-xl text-left border transition-all ${
                                curStyle === st.id
                                  ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-700 dark:text-rose-300 ring-1 ring-rose-500'
                                  : 'bg-stone-50 dark:bg-stone-800/80 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-stone-400'
                              }`}
                            >
                              <span className="text-[11px] font-bold block truncate">{st.name}</span>
                              <span className="text-[9.5px] text-stone-500 block truncate">{st.desc}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* 3. Kiểu khoanh ngày & Màu nhấn */}
                      <div className="p-3 bg-stone-50 dark:bg-stone-800/70 border border-stone-200 dark:border-stone-700 rounded-2xl space-y-2.5">
                        <div>
                          <label className="text-xs font-bold text-stone-700 dark:text-stone-300 block mb-1.5">
                            Biểu tượng khoanh ngày
                          </label>
                          <div className="grid grid-cols-3 gap-1.5">
                            {CALENDAR_MARKER_SHAPES.map((sh) => (
                              <button
                                key={sh.id}
                                type="button"
                                onClick={() =>
                                  updateElement(
                                    selectedEl.id,
                                    { widgetConfig: { ...selectedEl.widgetConfig, markerShape: sh.id } },
                                    true
                                  )
                                }
                                className={`py-1.5 px-2 rounded-xl text-[10.5px] font-semibold border text-center transition-all ${
                                  markerShape === sh.id
                                    ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                                    : 'bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700'
                                }`}
                              >
                                {sh.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label className="text-xs font-bold text-stone-700 dark:text-stone-300 block mb-1.5">
                            Màu khoanh ngày cưới
                          </label>
                          <div className="flex items-center gap-2">
                            {CALENDAR_MARKER_COLORS.map((col) => (
                              <button
                                key={col}
                                type="button"
                                onClick={() =>
                                  updateElement(
                                    selectedEl.id,
                                    { widgetConfig: { ...selectedEl.widgetConfig, markerColor: col } },
                                    true
                                  )
                                }
                                className={`w-7 h-7 rounded-full border-2 transition-transform ${
                                  markerColor === col
                                    ? 'scale-110 border-stone-900 dark:border-white shadow-md'
                                    : 'border-transparent'
                                }`}
                                style={{ backgroundColor: col }}
                              />
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* 4. Tùy chọn Ẩn / Hiện các chi tiết */}
                      <div className="p-3 bg-stone-50 dark:bg-stone-800/70 border border-stone-200 dark:border-stone-700 rounded-2xl space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-stone-700 dark:text-stone-300">
                            Hiển thị chi tiết
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const onlyGrid =
                                selectedEl.widgetConfig?.showTitle === false &&
                                selectedEl.widgetConfig?.showMonthYear === false &&
                                selectedEl.widgetConfig?.showNote === false;
                              updateElement(
                                selectedEl.id,
                                {
                                  widgetConfig: {
                                    ...selectedEl.widgetConfig,
                                    showTitle: onlyGrid,
                                    showMonthYear: onlyGrid,
                                    showNote: onlyGrid,
                                  },
                                },
                                true
                              );
                            }}
                            className={`px-2.5 py-1 rounded-xl text-[10px] font-bold border ${
                              selectedEl.widgetConfig?.showTitle === false &&
                              selectedEl.widgetConfig?.showMonthYear === false &&
                              selectedEl.widgetConfig?.showNote === false
                                ? 'bg-rose-600 text-white border-rose-600'
                                : 'bg-stone-200 dark:bg-stone-700 text-stone-700 dark:text-stone-300 border-stone-300'
                            }`}
                          >
                            {selectedEl.widgetConfig?.showTitle === false &&
                            selectedEl.widgetConfig?.showMonthYear === false &&
                            selectedEl.widgetConfig?.showNote === false
                              ? 'Hiện đầy đủ'
                              : 'Chỉ lưới lịch'}
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-1.5">
                          {[
                            { key: 'showMonthYear', label: 'Tháng / Năm' },
                            { key: 'showTitle', label: 'Tiêu đề' },
                            { key: 'showNote', label: 'Lời mời cuối' },
                            { key: 'showAddCalendarBtn', label: 'Nút Lưu Lịch' },
                          ].map((item) => {
                            const isVisible =
                              item.key === 'showAddCalendarBtn'
                                ? Boolean(selectedEl.widgetConfig?.showAddCalendarBtn)
                                : selectedEl.widgetConfig?.[item.key] !== false;
                            return (
                              <button
                                key={item.key}
                                type="button"
                                onClick={() =>
                                  updateElement(
                                    selectedEl.id,
                                    {
                                      widgetConfig: {
                                        ...selectedEl.widgetConfig,
                                        [item.key]: !isVisible,
                                      },
                                    },
                                    true
                                  )
                                }
                                className={`py-1.5 px-2 rounded-xl text-[10.5px] font-semibold border flex items-center justify-center gap-1 transition-all ${
                                  isVisible
                                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700'
                                    : 'bg-white dark:bg-stone-900 text-stone-500 border-stone-200 dark:border-stone-700'
                                }`}
                              >
                                {isVisible ? <Check className="w-3 h-3 text-emerald-600" /> : <X className="w-3 h-3 text-stone-400" />}
                                <span>{item.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* 5. Tùy chỉnh chữ Tiêu đề & Lời mời (khi bật) */}
                      {selectedEl.widgetConfig?.showTitle !== false && (
                        <div>
                          <label className="text-[11px] font-semibold text-stone-500 block mb-1">
                            Tiêu đề lịch
                          </label>
                          <input
                            type="text"
                            value={selectedEl.widgetConfig?.weddingTitle ?? 'Ngày Trọng Đại'}
                            onChange={(e) =>
                              updateElement(selectedEl.id, {
                                widgetConfig: { ...selectedEl.widgetConfig, weddingTitle: e.target.value },
                              })
                            }
                            onBlur={(e) =>
                              updateElement(
                                selectedEl.id,
                                { widgetConfig: { ...selectedEl.widgetConfig, weddingTitle: e.target.value } },
                                true
                              )
                            }
                            className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl p-2.5 text-xs outline-none"
                          />
                        </div>
                      )}

                      {selectedEl.widgetConfig?.showNote !== false && (
                        <div>
                          <label className="text-[11px] font-semibold text-stone-500 block mb-1">
                            Lời mời cuối lịch
                          </label>
                          <input
                            type="text"
                            value={
                              selectedEl.widgetConfig?.invitationNote ??
                              'Trân trọng kính mời quý khách tới tham dự buổi tiệc thành hôn'
                            }
                            onChange={(e) =>
                              updateElement(selectedEl.id, {
                                widgetConfig: { ...selectedEl.widgetConfig, invitationNote: e.target.value },
                              })
                            }
                            onBlur={(e) =>
                              updateElement(
                                selectedEl.id,
                                { widgetConfig: { ...selectedEl.widgetConfig, invitationNote: e.target.value } },
                                true
                              )
                            }
                            className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl p-2.5 text-xs outline-none"
                          />
                        </div>
                      )}

                      {/* 6. Đầu tuần & Định dạng tháng */}
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10.5px] font-semibold text-stone-500 block mb-1">
                            Bắt đầu tuần
                          </label>
                          <select
                            value={selectedEl.widgetConfig?.weekStartsOn || 'sunday'}
                            onChange={(e) =>
                              updateElement(
                                selectedEl.id,
                                { widgetConfig: { ...selectedEl.widgetConfig, weekStartsOn: e.target.value } },
                                true
                              )
                            }
                            className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl p-2 text-xs outline-none"
                          >
                            <option value="sunday">Chủ Nhật (CN)</option>
                            <option value="monday">Thứ Hai (T2)</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-[10.5px] font-semibold text-stone-500 block mb-1">
                            Định dạng tháng
                          </label>
                          <select
                            value={selectedEl.widgetConfig?.headerFormat || 'vi'}
                            onChange={(e) =>
                              updateElement(
                                selectedEl.id,
                                { widgetConfig: { ...selectedEl.widgetConfig, headerFormat: e.target.value } },
                                true
                              )
                            }
                            className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl p-2 text-xs outline-none"
                          >
                            <option value="vi">Tháng 12 / 2026</option>
                            <option value="en">DECEMBER 2026</option>
                            <option value="numeric">12 . 2026</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {selectedEl.widgetType === 'rsvp' && (
                  <div className="space-y-3">
                    {renderMobileStyleAndAccentPicker(selectedEl)}
                    <div>
                      <label className="text-[11px] font-semibold text-stone-500 block mb-1">Tiêu đề xác nhận</label>
                      <input
                        type="text"
                        value={selectedEl.widgetConfig?.title || 'Xác Nhận Tham Dự Tiệc Cưới'}
                        onChange={(e) =>
                          updateElement(selectedEl.id, {
                            widgetConfig: { ...selectedEl.widgetConfig, title: e.target.value },
                          })
                        }
                        className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl p-2.5 text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-stone-500 block mb-1">Mô tả phụ</label>
                      <input
                        type="text"
                        value={selectedEl.widgetConfig?.subtitle || 'Để gia đình chuẩn bị đón tiếp quý khách chu đáo nhất'}
                        onChange={(e) =>
                          updateElement(selectedEl.id, {
                            widgetConfig: { ...selectedEl.widgetConfig, subtitle: e.target.value },
                          })
                        }
                        className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl p-2.5 text-xs outline-none"
                      />
                    </div>
                  </div>
                )}

                {selectedEl.widgetType === 'giftbox' && (
                  <div className="space-y-3">
                    {renderMobileStyleAndAccentPicker(selectedEl)}
                    <div>
                      <label className="text-[11px] font-semibold text-stone-500 block mb-1">Ngân hàng</label>
                      <input
                        type="text"
                        value={selectedEl.widgetConfig?.bankName || 'Ngân hàng Quân Đội (MB Bank)'}
                        onChange={(e) =>
                          updateElement(selectedEl.id, {
                            widgetConfig: { ...selectedEl.widgetConfig, bankName: e.target.value },
                          })
                        }
                        className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 rounded-xl p-2.5 text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-stone-500 block mb-1">Số tài khoản</label>
                      <input
                        type="text"
                        value={selectedEl.widgetConfig?.accountNumber || '1903678888'}
                        onChange={(e) =>
                          updateElement(selectedEl.id, {
                            widgetConfig: { ...selectedEl.widgetConfig, accountNumber: e.target.value },
                          })
                        }
                        className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 rounded-xl p-2.5 text-xs font-mono outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-stone-500 block mb-1">Chủ tài khoản</label>
                      <input
                        type="text"
                        value={selectedEl.widgetConfig?.accountHolder || 'NGUYEN VAN A'}
                        onChange={(e) =>
                          updateElement(selectedEl.id, {
                            widgetConfig: { ...selectedEl.widgetConfig, accountHolder: e.target.value },
                          })
                        }
                        className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 rounded-xl p-2.5 text-xs uppercase outline-none"
                      />
                    </div>
                  </div>
                )}

                {/* 5. Family Info / Thông tin hai bên gia đình */}
                {selectedEl.widgetType === 'family_info' && (
                  <div className="space-y-3">
                    {/* Bố cục / Kiểu hiển thị gia đình */}
                    <div>
                      <label className="text-[11px] font-semibold text-stone-500 block mb-1">Kiểu hiển thị</label>
                      <div className="grid grid-cols-2 gap-1.5">
                        {[
                          { id: 'two-column-card', label: 'Hai Cột Trang Trọng' },
                          { id: 'editorial-vogue', label: 'Tạp Chí Vogue & Dấu Nối' },
                          { id: 'quiet-luxury', label: 'Quiet Luxury Song Ngữ' },
                          { id: 'royal-arch', label: 'Khung Vòm Song Hỷ' },
                          { id: 'envelope-seal', label: 'Thư Mời Dấu Sáp Hỷ' },
                          { id: 'minimal-divider', label: 'Đường Kẻ Tối Giản' },
                          { id: 'stacked-flow', label: 'Xếp Tầng Đứng Hiện Đại' },
                        ].map((st) => {
                          const active = (selectedEl.widgetConfig?.style || selectedEl.widgetConfig?.layout || 'two-column-card') === st.id;
                          return (
                            <button
                              key={st.id}
                              type="button"
                              onClick={() =>
                                updateElement(
                                  selectedEl.id,
                                  { widgetConfig: { ...selectedEl.widgetConfig, style: st.id, layout: st.id } },
                                  true
                                )
                              }
                              className={`p-2 rounded-xl border text-left text-xs font-medium ${
                                active
                                  ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-700 dark:text-rose-300 font-bold'
                                  : 'bg-stone-50 dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200'
                              }`}
                            >
                              {st.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Header text */}
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[11px] font-semibold text-stone-500 block mb-1">Tựa đề trên</label>
                        <input
                          type="text"
                          value={selectedEl.widgetConfig?.headerText ?? 'HÔN PHỐI TRÂN TRỌNG KÍNH BÁO'}
                          onChange={(e) =>
                            updateElement(selectedEl.id, {
                              widgetConfig: { ...selectedEl.widgetConfig, headerText: e.target.value },
                            })
                          }
                          className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl p-2 text-xs outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-stone-500 block mb-1">Tiêu đề phụ</label>
                        <input
                          type="text"
                          value={selectedEl.widgetConfig?.subHeader ?? 'Gia Đình Hai Bên'}
                          onChange={(e) =>
                            updateElement(selectedEl.id, {
                              widgetConfig: { ...selectedEl.widgetConfig, subHeader: e.target.value },
                            })
                          }
                          className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl p-2 text-xs outline-none"
                        />
                      </div>
                    </div>

                    {/* NHÀ TRAI */}
                    <div className="p-3 rounded-2xl bg-blue-50/70 dark:bg-blue-950/20 border border-blue-200/80 dark:border-blue-800/50 space-y-2">
                      <span className="text-[10px] font-bold text-blue-700 dark:text-blue-300 uppercase tracking-wider block">
                        ♂ Thông tin Nhà Trai
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] text-stone-500 block mb-0.5">Tên Bố:</label>
                          <input
                            type="text"
                            value={selectedEl.widgetConfig?.groomFather || 'Ông: Nguyễn Văn An'}
                            onChange={(e) =>
                              updateElement(selectedEl.id, {
                                widgetConfig: { ...selectedEl.widgetConfig, groomFather: e.target.value },
                              })
                            }
                            className="w-full bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg p-1.5 text-xs outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-stone-500 block mb-0.5">Tên Mẹ:</label>
                          <input
                            type="text"
                            value={selectedEl.widgetConfig?.groomMother || 'Bà: Trần Thị Mai'}
                            onChange={(e) =>
                              updateElement(selectedEl.id, {
                                widgetConfig: { ...selectedEl.widgetConfig, groomMother: e.target.value },
                              })
                            }
                            className="w-full bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg p-1.5 text-xs outline-none"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] text-stone-500 block mb-0.5">Danh xưng:</label>
                          <input
                            type="text"
                            value={selectedEl.widgetConfig?.groomTitle || 'Trưởng Nam'}
                            onChange={(e) =>
                              updateElement(selectedEl.id, {
                                widgetConfig: { ...selectedEl.widgetConfig, groomTitle: e.target.value },
                              })
                            }
                            className="w-full bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg p-1.5 text-xs outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-stone-500 block mb-0.5">Tên Chú Rể:</label>
                          <input
                            type="text"
                            value={selectedEl.widgetConfig?.groomName || 'Minh Trí'}
                            onChange={(e) =>
                              updateElement(selectedEl.id, {
                                widgetConfig: { ...selectedEl.widgetConfig, groomName: e.target.value },
                              })
                            }
                            className="w-full bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg p-1.5 text-xs font-bold text-blue-900 dark:text-blue-200 outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    {/* NHÀ GÁI */}
                    <div className="p-3 rounded-2xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-800/50 space-y-2">
                      <span className="text-[10px] font-bold text-rose-700 dark:text-rose-300 uppercase tracking-wider block">
                        ♀ Thông tin Nhà Gái
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] text-stone-500 block mb-0.5">Tên Bố:</label>
                          <input
                            type="text"
                            value={selectedEl.widgetConfig?.brideFather || 'Ông: Lê Hoàng Long'}
                            onChange={(e) =>
                              updateElement(selectedEl.id, {
                                widgetConfig: { ...selectedEl.widgetConfig, brideFather: e.target.value },
                              })
                            }
                            className="w-full bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg p-1.5 text-xs outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-stone-500 block mb-0.5">Tên Mẹ:</label>
                          <input
                            type="text"
                            value={selectedEl.widgetConfig?.brideMother || 'Bà: Phạm Thu Cúc'}
                            onChange={(e) =>
                              updateElement(selectedEl.id, {
                                widgetConfig: { ...selectedEl.widgetConfig, brideMother: e.target.value },
                              })
                            }
                            className="w-full bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg p-1.5 text-xs outline-none"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] text-stone-500 block mb-0.5">Danh xưng:</label>
                          <input
                            type="text"
                            value={selectedEl.widgetConfig?.brideTitle || 'Út Nữ'}
                            onChange={(e) =>
                              updateElement(selectedEl.id, {
                                widgetConfig: { ...selectedEl.widgetConfig, brideTitle: e.target.value },
                              })
                            }
                            className="w-full bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg p-1.5 text-xs outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-stone-500 block mb-0.5">Tên Cô Dâu:</label>
                          <input
                            type="text"
                            value={selectedEl.widgetConfig?.brideName || 'Ngọc Anh'}
                            onChange={(e) =>
                              updateElement(selectedEl.id, {
                                widgetConfig: { ...selectedEl.widgetConfig, brideName: e.target.value },
                              })
                            }
                            className="w-full bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg p-1.5 text-xs font-bold text-rose-900 dark:text-rose-200 outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Lời mời kết */}
                    <div>
                      <label className="text-[11px] font-semibold text-stone-500 block mb-1">Lời mời kết</label>
                      <input
                        type="text"
                        value={selectedEl.widgetConfig?.invitationNote || 'Kính mời quý quan viên hai họ và bạn bè thân hữu tới dự'}
                        onChange={(e) =>
                          updateElement(selectedEl.id, {
                            widgetConfig: { ...selectedEl.widgetConfig, invitationNote: e.target.value },
                          })
                        }
                        className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl p-2.5 text-xs outline-none"
                      />
                    </div>
                  </div>
                )}

                {/* 6. Dòng thời gian tình yêu (story_timeline) */}
                {selectedEl.widgetType === 'story_timeline' && (() => {
                  const milestones = Array.isArray(selectedEl.widgetConfig?.milestones) && selectedEl.widgetConfig.milestones.length > 0
                    ? selectedEl.widgetConfig.milestones
                    : [
                        { year: '20.10.2021', title: 'Lần đầu gặp gỡ', desc: 'Buổi chiều thu nhẹ nhàng tại quán cà phê quen thuộc' },
                        { year: '14.02.2024', title: 'Lời cầu hôn ngọt ngào', desc: 'Dưới ánh hoàng hôn Đà Lạt rực rỡ, em đã nói "Yes!"' },
                        { year: '2026', title: 'Ngày chung đôi', desc: 'Cùng nhau viết tiếp những chương hạnh phúc nhất' },
                      ];

                  return (
                    <div className="space-y-3">
                      {renderMobileStyleAndAccentPicker(selectedEl)}
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[11px] font-semibold text-stone-500 block mb-1">Tiêu đề phụ</label>
                          <input
                            type="text"
                            value={selectedEl.widgetConfig?.subtitle ?? 'Câu chuyện của chúng mình'}
                            onChange={(e) =>
                              updateElement(selectedEl.id, {
                                widgetConfig: { ...selectedEl.widgetConfig, subtitle: e.target.value },
                              })
                            }
                            className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl p-2 text-xs outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-semibold text-stone-500 block mb-1">Tiêu đề chính</label>
                          <input
                            type="text"
                            value={selectedEl.widgetConfig?.title ?? 'Dòng Thời Gian Tình Yêu'}
                            onChange={(e) =>
                              updateElement(selectedEl.id, {
                                widgetConfig: { ...selectedEl.widgetConfig, title: e.target.value },
                              })
                            }
                            className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl p-2 text-xs outline-none"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[11px] font-semibold text-stone-500 block">Các mốc kỷ niệm</label>
                        {milestones.map((m: any, mIdx: number) => (
                          <div key={mIdx} className="p-2.5 bg-stone-50 dark:bg-stone-800 rounded-xl border border-stone-200 dark:border-stone-700 space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <input
                                type="text"
                                placeholder="Thời gian"
                                value={m.year || ''}
                                onChange={(e) => {
                                  const updated = [...milestones];
                                  updated[mIdx] = { ...updated[mIdx], year: e.target.value };
                                  updateElement(selectedEl.id, { widgetConfig: { ...selectedEl.widgetConfig, milestones: updated } });
                                }}
                                className="w-1/3 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-1 text-xs font-mono outline-none"
                              />
                              <input
                                type="text"
                                placeholder="Tiêu đề"
                                value={m.title || ''}
                                onChange={(e) => {
                                  const updated = [...milestones];
                                  updated[mIdx] = { ...updated[mIdx], title: e.target.value };
                                  updateElement(selectedEl.id, { widgetConfig: { ...selectedEl.widgetConfig, milestones: updated } });
                                }}
                                className="flex-1 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-1 text-xs font-bold outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = milestones.filter((_: any, idx: number) => idx !== mIdx);
                                  updateElement(selectedEl.id, { widgetConfig: { ...selectedEl.widgetConfig, milestones: updated } }, true);
                                }}
                                className="p-1 text-stone-400 hover:text-red-500"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <textarea
                              rows={2}
                              placeholder="Mô tả kỷ niệm..."
                              value={m.desc || ''}
                              onChange={(e) => {
                                const updated = [...milestones];
                                updated[mIdx] = { ...updated[mIdx], desc: e.target.value };
                                updateElement(selectedEl.id, { widgetConfig: { ...selectedEl.widgetConfig, milestones: updated } });
                              }}
                              className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-1.5 text-xs outline-none"
                            />
                          </div>
                        ))}

                        <button
                          type="button"
                          onClick={() => {
                            const updated = [...milestones, { year: '2026', title: 'Kỷ niệm mới', desc: 'Mô tả kỷ niệm ngọt ngào' }];
                            updateElement(selectedEl.id, { widgetConfig: { ...selectedEl.widgetConfig, milestones: updated } }, true);
                          }}
                          className="w-full py-2 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 text-stone-700 dark:text-stone-300 font-semibold text-xs flex items-center justify-center gap-1.5"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>+ Thêm mốc thời gian</span>
                        </button>
                      </div>
                    </div>
                  );
                })()}

                {/* 7. Trang phục (Dress Code) */}
                {selectedEl.widgetType === 'dresscode' && (
                  <div className="space-y-3">
                    {renderMobileStyleAndAccentPicker(selectedEl)}
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[11px] font-semibold text-stone-500 block mb-1">Tiêu đề phụ</label>
                        <input
                          type="text"
                          value={selectedEl.widgetConfig?.subtitle ?? 'Gợi Ý Trang Phục'}
                          onChange={(e) =>
                            updateElement(selectedEl.id, {
                              widgetConfig: { ...selectedEl.widgetConfig, subtitle: e.target.value },
                            })
                          }
                          className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl p-2 text-xs outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-stone-500 block mb-1">Tiêu đề chính</label>
                        <input
                          type="text"
                          value={selectedEl.widgetConfig?.title ?? 'Dress Code Tham Dự'}
                          onChange={(e) =>
                            updateElement(selectedEl.id, {
                              widgetConfig: { ...selectedEl.widgetConfig, title: e.target.value },
                            })
                          }
                          className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl p-2 text-xs outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-stone-500 block mb-1">Ghi chú trang phục</label>
                      <input
                        type="text"
                        value={selectedEl.widgetConfig?.note || 'Kính mời chọn trang phục theo bảng màu'}
                        onChange={(e) =>
                          updateElement(selectedEl.id, {
                            widgetConfig: { ...selectedEl.widgetConfig, note: e.target.value },
                          })
                        }
                        className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl p-2.5 text-xs outline-none"
                      />
                    </div>
                  </div>
                )}

                {/* 8. Bản đồ & Chỉ đường (Map) */}
                {selectedEl.widgetType === 'map' && (
                  <div className="space-y-3">
                    {renderMobileStyleAndAccentPicker(selectedEl)}
                    <div>
                      <label className="text-[11px] font-semibold text-stone-500 block mb-1">Tên địa điểm / Nhà hàng</label>
                      <input
                        type="text"
                        value={selectedEl.widgetConfig?.venueName ?? selectedEl.widgetConfig?.title ?? 'Trung Tâm Hội Nghị White Palace'}
                        onChange={(e) =>
                          updateElement(selectedEl.id, {
                            widgetConfig: { ...selectedEl.widgetConfig, title: e.target.value, venueName: e.target.value },
                          })
                        }
                        className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl p-2.5 text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-stone-500 block mb-1">Địa chỉ chi tiết</label>
                      <textarea
                        rows={2}
                        value={selectedEl.widgetConfig?.address ?? '194 Hoàng Văn Thụ, Phường 9, Quận Phú Nhuận, TP. Hồ Chí Minh'}
                        onChange={(e) =>
                          updateElement(selectedEl.id, {
                            widgetConfig: { ...selectedEl.widgetConfig, address: e.target.value },
                          })
                        }
                        className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl p-2 text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-stone-500 block mb-1">Link Google Maps (khi khách bấm)</label>
                      <input
                        type="text"
                        placeholder="https://maps.google.com/..."
                        value={selectedEl.widgetConfig?.mapUrl ?? ''}
                        onChange={(e) =>
                          updateElement(selectedEl.id, {
                            widgetConfig: { ...selectedEl.widgetConfig, mapUrl: e.target.value },
                          })
                        }
                        className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl p-2 text-xs outline-none font-mono"
                      />
                    </div>
                  </div>
                )}

                {/* 9. Hotline liên hệ (Call) */}
                {selectedEl.widgetType === 'call' && (
                  <div className="space-y-3">
                    {renderMobileStyleAndAccentPicker(selectedEl)}
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[11px] font-semibold text-stone-500 block mb-1">Số ĐT Nhà Trai</label>
                        <input
                          type="tel"
                          value={selectedEl.widgetConfig?.groomPhone ?? '0988888888'}
                          onChange={(e) =>
                            updateElement(selectedEl.id, {
                              widgetConfig: { ...selectedEl.widgetConfig, groomPhone: e.target.value },
                            })
                          }
                          className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl p-2 text-xs font-mono outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-stone-500 block mb-1">Số ĐT Nhà Gái</label>
                        <input
                          type="tel"
                          value={selectedEl.widgetConfig?.bridePhone ?? '0977777777'}
                          onChange={(e) =>
                            updateElement(selectedEl.id, {
                              widgetConfig: { ...selectedEl.widgetConfig, bridePhone: e.target.value },
                            })
                          }
                          className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl p-2 text-xs font-mono outline-none"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] text-stone-500 block mb-1">Nhãn nút Nhà Trai</label>
                        <input
                          type="text"
                          value={selectedEl.widgetConfig?.groomLabel ?? 'Liên hệ Nhà Trai'}
                          onChange={(e) =>
                            updateElement(selectedEl.id, {
                              widgetConfig: { ...selectedEl.widgetConfig, groomLabel: e.target.value },
                            })
                          }
                          className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg p-1.5 text-xs outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-stone-500 block mb-1">Nhãn nút Nhà Gái</label>
                        <input
                          type="text"
                          value={selectedEl.widgetConfig?.brideLabel ?? 'Liên hệ Nhà Gái'}
                          onChange={(e) =>
                            updateElement(selectedEl.id, {
                              widgetConfig: { ...selectedEl.widgetConfig, brideLabel: e.target.value },
                            })
                          }
                          className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg p-1.5 text-xs outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* 10. Sổ lưu bút & Lời chúc (Wishes) */}
                {selectedEl.widgetType === 'wishes' && (
                  <div className="space-y-3">
                    {renderMobileStyleAndAccentPicker(selectedEl)}
                    <div>
                      <label className="text-[11px] font-semibold text-stone-500 block mb-1">Tiêu đề sổ lưu bút</label>
                      <input
                        type="text"
                        value={selectedEl.widgetConfig?.title ?? 'Sổ Lưu Bút & Lời Chúc'}
                        onChange={(e) =>
                          updateElement(selectedEl.id, {
                            widgetConfig: { ...selectedEl.widgetConfig, title: e.target.value },
                          })
                        }
                        className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl p-2.5 text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-stone-500 block mb-1">Chữ gợi ý trong ô nhập</label>
                      <input
                        type="text"
                        value={selectedEl.widgetConfig?.placeholder ?? 'Gửi lời chúc mừng đến cô dâu chú rể...'}
                        onChange={(e) =>
                          updateElement(selectedEl.id, {
                            widgetConfig: { ...selectedEl.widgetConfig, placeholder: e.target.value },
                          })
                        }
                        className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl p-2.5 text-xs outline-none"
                      />
                    </div>
                  </div>
                )}

                {/* 11. Đĩa than / Nhạc nền (Music Player) */}
                {selectedEl.widgetType === 'music_player' && (
                  <div className="space-y-3">
                    {renderMobileStyleAndAccentPicker(selectedEl)}
                    <div>
                      <label className="text-[11px] font-semibold text-stone-500 block mb-1">Tên bài hát</label>
                      <input
                        type="text"
                        value={selectedEl.widgetConfig?.songTitle ?? 'A Thousand Years'}
                        onChange={(e) =>
                          updateElement(selectedEl.id, {
                            widgetConfig: { ...selectedEl.widgetConfig, songTitle: e.target.value },
                          })
                        }
                        className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl p-2.5 text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-stone-500 block mb-1">Ca sĩ / Nghệ sĩ</label>
                      <input
                        type="text"
                        value={selectedEl.widgetConfig?.artist ?? 'Christina Perri'}
                        onChange={(e) =>
                          updateElement(selectedEl.id, {
                            widgetConfig: { ...selectedEl.widgetConfig, artist: e.target.value },
                          })
                        }
                        className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl p-2.5 text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-stone-500 block mb-1">Đường dẫn tệp nhạc (MP3)</label>
                      <input
                        type="text"
                        placeholder="/audio/wedding-song.mp3"
                        value={selectedEl.widgetConfig?.audioUrl ?? ''}
                        onChange={(e) =>
                          updateElement(selectedEl.id, {
                            widgetConfig: { ...selectedEl.widgetConfig, audioUrl: e.target.value },
                          })
                        }
                        className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl p-2.5 text-xs outline-none font-mono"
                      />
                    </div>
                  </div>
                )}

                {/* 12. Tên khách mời trân trọng (Guest Name) */}
                {selectedEl.widgetType === 'guest_name' && (
                  <div className="space-y-3">
                    {renderMobileStyleAndAccentPicker(selectedEl)}
                    <div>
                      <label className="text-[11px] font-semibold text-stone-500 block mb-1">Lời chào</label>
                      <input
                        type="text"
                        value={selectedEl.widgetConfig?.greeting ?? 'Trân trọng kính mời'}
                        onChange={(e) =>
                          updateElement(selectedEl.id, {
                            widgetConfig: { ...selectedEl.widgetConfig, greeting: e.target.value },
                          })
                        }
                        className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl p-2.5 text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-stone-500 block mb-1">Tên khách mời mẫu</label>
                      <input
                        type="text"
                        value={selectedEl.widgetConfig?.guestName ?? 'Quý Khách & Người Thương'}
                        onChange={(e) =>
                          updateElement(selectedEl.id, {
                            widgetConfig: { ...selectedEl.widgetConfig, guestName: e.target.value },
                          })
                        }
                        className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl p-2.5 text-xs outline-none font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-stone-500 block mb-1">Số bàn / Vị trí</label>
                      <input
                        type="text"
                        value={selectedEl.widgetConfig?.tableNumber ?? 'Bàn số 08'}
                        onChange={(e) =>
                          updateElement(selectedEl.id, {
                            widgetConfig: { ...selectedEl.widgetConfig, tableNumber: e.target.value },
                          })
                        }
                        className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl p-2.5 text-xs outline-none"
                      />
                    </div>
                  </div>
                )}

                {/* 13. Lời nhắc lịch (Reminder) */}
                {selectedEl.widgetType === 'reminder' && (
                  <div className="space-y-3">
                    {renderMobileStyleAndAccentPicker(selectedEl)}
                  </div>
                )}

                <button
                  onClick={close}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 text-white font-bold text-xs shadow-md shadow-rose-500/20 active:scale-95 transition-transform"
                >
                  Xong
                </button>
              </div>
            )}

            {/* =========================================================================
                6B. ENVELOPE / OPENING EFFECT SHEET (MỞ THIỆP)
            ========================================================================= */}
            {activeMobileSheet === 'envelope' && (
              <div className="space-y-4">
                <div className="p-3 bg-stone-50 dark:bg-stone-800 rounded-2xl border border-stone-200 dark:border-stone-700 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-rose-500 font-bold uppercase tracking-wider block">Mở màn</span>
                      <span className="font-semibold text-sm">Hiệu ứng mở thiệp</span>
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
                          })
                        }
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-stone-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-rose-600"></div>
                    </label>
                  </div>

                  {(canvas.envelopeCover?.enabled ?? true) && (
                    <div className="space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { id: 'envelope', label: 'Phong bì 3D' },
                          { id: 'curtain', label: 'Rèm mở' },
                          { id: 'paper_fold', label: 'Thiệp giấy' },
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
                                  effectType: opt.id as 'envelope' | 'curtain' | 'paper_fold' | 'doors' | 'fade' | 'book',
                                  coverId: canvas.envelopeCover?.coverId || 'default',
                                })
                              }
                              className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                                active
                                  ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                                  : 'bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700'
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>

                      {(canvas.envelopeCover?.effectType || 'envelope') === 'envelope' && (
                        <div className="space-y-1.5 pt-1">
                          <span className="text-[11px] font-semibold text-stone-600 dark:text-stone-300 block">
                            Mẫu bìa phong bì (8 mẫu)
                          </span>
                          <div className="grid grid-cols-2 gap-1.5">
                            {[
                              { id: 'default', name: 'Đỏ Ruby Cổ Điển', dot: '#8B1E2F' },
                              { id: 'pink_clouds', name: 'Mây Hồng Lãng Mạn', dot: '#F4A2B8' },
                              { id: 'green_envelope', name: 'Xanh Rêu Botanical', dot: '#2D4A3E' },
                              { id: 'white_envelope', name: 'Trắng Ngọc Trai', dot: '#E5E7EB' },
                              { id: 'rose_garden', name: 'Vườn Hồng Cổ Tích', dot: '#BE123C' },
                              { id: 'red_garden', name: 'Đỏ Thẫm Sang Trọng', dot: '#7F1D1D' },
                              { id: 'pastel_garden', name: 'Pastel Dịu Dàng', dot: '#FBCFE8' },
                              { id: 'blue_garden', name: 'Xanh Biển Thanh Lịch', dot: '#1E3A8A' },
                            ].map((preset) => {
                              const active = (canvas.envelopeCover?.coverId || 'default') === preset.id;
                              return (
                                <button
                                  key={preset.id}
                                  type="button"
                                  onClick={() =>
                                    setEnvelopeCover({
                                      ...canvas.envelopeCover,
                                      enabled: true,
                                      effectType: 'envelope',
                                      coverId: preset.id,
                                    })
                                  }
                                  className={`flex items-center gap-2 px-2.5 py-2 rounded-xl text-[11px] font-medium border text-left ${
                                    active
                                      ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 font-bold'
                                      : 'border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300'
                                  }`}
                                >
                                  <span
                                    className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/15"
                                    style={{ backgroundColor: preset.dot }}
                                  />
                                  <span className="truncate">{preset.name}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {canvas.envelopeCover?.effectType === 'curtain' && (
                        <div className="flex items-center gap-2 pt-1">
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
                                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border ${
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

                      <OpeningEffectLivePreview
                        compact
                        effectType={canvas.envelopeCover?.effectType || 'envelope'}
                        coverId={canvas.envelopeCover?.coverId || 'default'}
                        curtainColor={canvas.envelopeCover?.curtainColor || 'red'}
                        groomName={canvas.weddingProfile?.groom?.shortName || canvas.weddingProfile?.groom?.fullName || 'Chú Rể'}
                        brideName={canvas.weddingProfile?.bride?.shortName || canvas.weddingProfile?.bride?.fullName || 'Cô Dâu'}
                        weddingDate={canvas.weddingProfile?.ceremonies?.find((c) => c.isMain)?.date || '28/11/2026'}
                        cardBackground={canvas.background}
                        cardBackgroundImage={canvas.backgroundImage}
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* =========================================================================
                7. FALLING EFFECTS SHEET
            ========================================================================= */}
            {activeMobileSheet === 'effects' && (
              <div className="space-y-4">
                {/* Hiệu ứng mở thiệp trên điện thoại */}
                <div className="p-3 bg-stone-50 dark:bg-stone-800 rounded-2xl border border-stone-200 dark:border-stone-700 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-rose-500 font-bold uppercase tracking-wider block">Mở màn</span>
                      <span className="font-semibold text-sm">Hiệu ứng mở thiệp</span>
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
                          })
                        }
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-stone-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-rose-600"></div>
                    </label>
                  </div>

                  {(canvas.envelopeCover?.enabled ?? true) && (
                    <div className="space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { id: 'envelope', label: 'Phong bì 3D' },
                          { id: 'curtain', label: 'Rèm mở' },
                          { id: 'paper_fold', label: 'Thiệp giấy' },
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
                                  effectType: opt.id as 'envelope' | 'curtain' | 'paper_fold' | 'doors' | 'fade' | 'book',
                                  coverId: canvas.envelopeCover?.coverId || 'default',
                                })
                              }
                              className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                                active
                                  ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                                  : 'bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700'
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>

                      {(canvas.envelopeCover?.effectType || 'envelope') === 'envelope' && (
                        <div className="space-y-1.5 pt-1">
                          <span className="text-[11px] font-semibold text-stone-600 dark:text-stone-300 block">
                            Mẫu bìa phong bì (8 mẫu)
                          </span>
                          <div className="grid grid-cols-2 gap-1.5">
                            {[
                              { id: 'default', name: 'Đỏ Ruby Cổ Điển', dot: '#8B1E2F' },
                              { id: 'pink_clouds', name: 'Mây Hồng Lãng Mạn', dot: '#F4A2B8' },
                              { id: 'green_envelope', name: 'Xanh Rêu Botanical', dot: '#2D4A3E' },
                              { id: 'white_envelope', name: 'Trắng Ngọc Trai', dot: '#E5E7EB' },
                              { id: 'rose_garden', name: 'Vườn Hồng Cổ Tích', dot: '#BE123C' },
                              { id: 'red_garden', name: 'Đỏ Thẫm Sang Trọng', dot: '#7F1D1D' },
                              { id: 'pastel_garden', name: 'Pastel Dịu Dàng', dot: '#FBCFE8' },
                              { id: 'blue_garden', name: 'Xanh Biển Thanh Lịch', dot: '#1E3A8A' },
                            ].map((preset) => {
                              const active = (canvas.envelopeCover?.coverId || 'default') === preset.id;
                              return (
                                <button
                                  key={preset.id}
                                  type="button"
                                  onClick={() =>
                                    setEnvelopeCover({
                                      ...canvas.envelopeCover,
                                      enabled: true,
                                      effectType: 'envelope',
                                      coverId: preset.id,
                                    })
                                  }
                                  className={`flex items-center gap-2 px-2.5 py-2 rounded-xl text-[11px] font-medium border text-left ${
                                    active
                                      ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 font-bold'
                                      : 'border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300'
                                  }`}
                                >
                                  <span
                                    className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/15"
                                    style={{ backgroundColor: preset.dot }}
                                  />
                                  <span className="truncate">{preset.name}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {canvas.envelopeCover?.effectType === 'curtain' && (
                        <div className="flex items-center gap-2 pt-1">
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
                                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border ${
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

                      <OpeningEffectLivePreview
                        compact
                        effectType={canvas.envelopeCover?.effectType || 'envelope'}
                        coverId={canvas.envelopeCover?.coverId || 'default'}
                        curtainColor={canvas.envelopeCover?.curtainColor || 'red'}
                        groomName={canvas.weddingProfile?.groom?.shortName || canvas.weddingProfile?.groom?.fullName || 'Chú Rể'}
                        brideName={canvas.weddingProfile?.bride?.shortName || canvas.weddingProfile?.bride?.fullName || 'Cô Dâu'}
                        weddingDate={canvas.weddingProfile?.ceremonies?.find((c) => c.isMain)?.date || '28/11/2026'}
                        cardBackground={canvas.background}
                        cardBackgroundImage={canvas.backgroundImage}
                      />
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between p-3 bg-stone-50 dark:bg-stone-800 rounded-2xl border border-stone-200 dark:border-stone-700">
                  <span className="font-semibold text-sm">Hiện hiệu ứng trên thiệp</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={canvas.fallingEffect?.enabled || false}
                      onChange={(e) =>
                        setFallingEffect({
                          enabled: e.target.checked,
                          type: canvas.fallingEffect?.type || 'snow',
                        })
                      }
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-stone-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {FALLING_EFFECT_OPTIONS.map((opt) => {
                    const isSelected = canvas.fallingEffect?.type === opt.id && !!canvas.fallingEffect?.enabled;
                    return (
                      <button
                        key={opt.id}
                        onClick={() => setFallingEffect({ enabled: true, type: opt.id })}
                        className={`p-3 rounded-2xl border text-center transition-all ${
                          isSelected
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/40 text-blue-600 shadow-xs'
                            : 'border-stone-200 dark:border-stone-700 hover:border-stone-300'
                        }`}
                      >
                        <span className="text-2xl block mb-1">{opt.icon}</span>
                        <span className="text-xs font-semibold">{opt.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* =========================================================================
                8. BACKGROUND SHEET (2 TABS: MÀU NỀN & HÌNH NỀN)
            ========================================================================= */}
            {activeMobileSheet === 'background' && (
              <StudioBackgroundPicker variant="mobile" />
            )}

            {/* =========================================================================
                9. LAYERS SHEET
            ========================================================================= */}
            {activeMobileSheet === 'layers' && selectedEl && (() => {
              const groupSiblings = selectedEl.groupId
                ? elements.filter((item) => item.groupId === selectedEl.groupId)
                : [];
              const allGroupLocked =
                groupSiblings.length > 0 && groupSiblings.every((item) => item.isLocked);

              return (
              <div className="space-y-2">
                <button
                  onClick={() => {
                    updateElement(selectedEl.id, { isLocked: !selectedEl.isLocked }, true);
                    close();
                  }}
                  className={`w-full p-3 rounded-2xl border flex items-center gap-3 text-left font-medium ${
                    selectedEl.isLocked
                      ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200'
                      : 'bg-stone-50 dark:bg-stone-800 hover:bg-stone-100 border-stone-200 dark:border-stone-700'
                  }`}
                >
                  {selectedEl.isLocked ? <Unlock className="w-4 h-4 text-amber-600" /> : <Lock className="w-4 h-4 text-stone-600" />}
                  <span>{selectedEl.isLocked ? 'Mở khoá phần tử này' : 'Khoá phần tử này (chống kéo nhầm)'}</span>
                </button>

                {selectedEl.groupId && groupSiblings.length > 1 && (
                  <div className="p-2.5 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 space-y-2">
                    <div className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5 px-1">
                      <Group className="w-3.5 h-3.5" />
                      <span>Đang thuộc Nhóm ({groupSiblings.length} phần tử)</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        onClick={() => {
                          setElementsLocked(
                            groupSiblings.map((item) => item.id),
                            !allGroupLocked
                          );
                          close();
                        }}
                        className="py-2 px-2.5 rounded-xl bg-white dark:bg-stone-900 border border-indigo-200 dark:border-indigo-700 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 flex items-center justify-center gap-1"
                      >
                        {allGroupLocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                        <span>{allGroupLocked ? 'Mở khoá nhóm' : 'Khoá cả nhóm'}</span>
                      </button>
                      <button
                        onClick={() => {
                          selectElement(selectedEl.id);
                          ungroupSelectedElements();
                          close();
                        }}
                        className="py-2 px-2.5 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-[11px] font-semibold text-stone-700 dark:text-stone-300 flex items-center justify-center gap-1"
                      >
                        <Ungroup className="w-3.5 h-3.5" />
                        <span>Rã nhóm</span>
                      </button>
                    </div>
                  </div>
                )}

                <button
                  onClick={() => {
                    bringToFront(selectedEl.id);
                    close();
                  }}
                  className="w-full p-3 rounded-2xl bg-stone-50 dark:bg-stone-800 hover:bg-stone-100 border border-stone-200 dark:border-stone-700 flex items-center gap-3 text-left font-medium"
                >
                  <ArrowUp className="w-4 h-4 text-stone-600" />
                  <span>Đưa lên trên cùng (Front)</span>
                </button>

                <button
                  onClick={() => {
                    sendToBack(selectedEl.id);
                    close();
                  }}
                  className="w-full p-3 rounded-2xl bg-stone-50 dark:bg-stone-800 hover:bg-stone-100 border border-stone-200 dark:border-stone-700 flex items-center gap-3 text-left font-medium"
                >
                  <ArrowDown className="w-4 h-4 text-stone-600" />
                  <span>Đưa xuống dưới cùng (Back)</span>
                </button>

                <button
                  onClick={() => {
                    duplicateElement(selectedEl.id);
                    close();
                  }}
                  className="w-full p-3 rounded-2xl bg-stone-50 dark:bg-stone-800 hover:bg-stone-100 border border-stone-200 dark:border-stone-700 flex items-center gap-3 text-left font-medium"
                >
                  <Copy className="w-4 h-4 text-stone-600" />
                  <span>Nhân bản phần tử (Duplicate)</span>
                </button>

                <button
                  onClick={() => {
                    removeElement(selectedEl.id);
                    close();
                  }}
                  className="w-full p-3 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-600 flex items-center gap-3 text-left font-bold"
                >
                  <Trash2 className="w-4 h-4 text-red-500" />
                  <span>Xóa phần tử khỏi thiệp</span>
                </button>
              </div>
              );
            })()}

            {/* =========================================================================
                9B. ELEMENT ANIMATION SHEET
            ========================================================================= */}
            {activeMobileSheet === 'anim' && selectedEl && (
              <div className="space-y-4">
                {/* 1. Entrance Animation */}
                <div className="space-y-2 p-3 bg-stone-50 dark:bg-stone-800/60 rounded-2xl border border-stone-200 dark:border-stone-700">
                  <span className="font-bold text-xs text-stone-900 dark:text-white flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-rose-500" />
                    <span>Hiệu ứng xuất hiện (Entrance)</span>
                  </span>

                  <select
                    value={selectedEl.animation?.type || 'none'}
                    onChange={(e) => {
                      updateElement(
                        selectedEl.id,
                        {
                          animation: {
                            type: e.target.value as any,
                            duration: selectedEl.animation?.duration || 1.0,
                            delay: selectedEl.animation?.delay || 0.0,
                          },
                        },
                        true
                      );
                      triggerPreviewAnim();
                    }}
                    className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl p-2.5 text-xs font-medium"
                  >
                    {ENTRANCE_ANIMATION_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>

                  {selectedEl.animation?.type && selectedEl.animation.type !== 'none' && (
                    <button
                      onClick={() => triggerPreviewAnim()}
                      className="w-full py-2 bg-stone-900 hover:bg-black text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs"
                    >
                      <Play className="w-3.5 h-3.5 text-rose-400 fill-rose-400" />
                      <span>Phát thử hiệu ứng xuất hiện</span>
                    </button>
                  )}
                </div>

                {/* 2. Continuous Animation */}
                <div className="space-y-2 p-3 bg-stone-50 dark:bg-stone-800/60 rounded-2xl border border-stone-200 dark:border-stone-700">
                  <span className="font-bold text-xs text-stone-900 dark:text-white flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-blue-500" />
                    <span>Chuyển động liên tục (Continuous)</span>
                  </span>

                  <select
                    value={selectedEl.continuousAnimation?.type || 'none'}
                    onChange={(e) =>
                      updateElement(
                        selectedEl.id,
                        {
                          continuousAnimation: {
                            type: e.target.value as any,
                            duration: selectedEl.continuousAnimation?.duration ?? 2.0,
                            delay: selectedEl.continuousAnimation?.delay ?? 0.0,
                          },
                        },
                        true
                      )
                    }
                    className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl p-2.5 text-xs font-medium"
                  >
                    {CONTINUOUS_ANIMATION_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div className="space-y-1">
                      <label className="text-[10px] text-stone-500 font-medium">Thời gian (giây)</label>
                      <input
                        type="number"
                        min={0.2}
                        max={20}
                        step="0.1"
                        value={selectedEl.continuousAnimation?.duration ?? 2.0}
                        onChange={(e) => {
                          const parsed = parseFloat(e.target.value);
                          updateElement(
                            selectedEl.id,
                            {
                              continuousAnimation: {
                                type: selectedEl.continuousAnimation?.type || 'floating',
                                duration: Number.isFinite(parsed) ? Math.max(0.2, Math.min(20, parsed)) : 2.0,
                                delay: selectedEl.continuousAnimation?.delay ?? 0.0,
                              },
                            },
                            true
                          );
                        }}
                        className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl p-2 text-xs font-mono font-medium text-center"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-stone-500 font-medium">Độ trễ (giây)</label>
                      <input
                        type="number"
                        min={0}
                        max={30}
                        step="0.1"
                        value={selectedEl.continuousAnimation?.delay ?? 0.0}
                        onChange={(e) => {
                          const parsed = parseFloat(e.target.value);
                          updateElement(
                            selectedEl.id,
                            {
                              continuousAnimation: {
                                type: selectedEl.continuousAnimation?.type || 'floating',
                                duration: selectedEl.continuousAnimation?.duration ?? 2.0,
                                delay: Number.isFinite(parsed) ? Math.max(0, Math.min(30, parsed)) : 0.0,
                              },
                            },
                            true
                          );
                        }}
                        className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl p-2 text-xs font-mono font-medium text-center"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* =========================================================================
                10. ADD ELEMENT SHEET (+)
            ========================================================================= */}
            {isAddSheet && (
              <div className="space-y-4">
                {/* Horizontal Category Nav */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                  {[
                    { id: 'text', label: 'Văn bản', icon: <Type className="w-3.5 h-3.5" /> },
                    { id: 'image', label: 'Hình ảnh', icon: <ImageIcon className="w-3.5 h-3.5" /> },
                    { id: 'graphic', label: 'Đồ họa', icon: <Palette className="w-3.5 h-3.5" /> },
                    { id: 'widget', label: 'Tiện ích', icon: <Calendar className="w-3.5 h-3.5" /> },
                    { id: 'shape', label: 'Hình dạng', icon: <Square className="w-3.5 h-3.5" /> },
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setAddCategory(cat.id as any)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                        addCategory === cat.id
                          ? 'bg-rose-500 text-white shadow-xs'
                          : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300'
                      }`}
                    >
                      {cat.icon}
                      <span>{cat.label}</span>
                    </button>
                  ))}
                </div>

                {/* Tab: Text */}
                {addCategory === 'text' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between px-1">
                      <h4 className="text-xs font-bold text-stone-800 dark:text-stone-200">Mẫu văn bản</h4>
                      <span className="text-[10px] text-stone-400">Chạm để chèn</span>
                    </div>

                    {/* Filter Pills on Mobile */}
                    <div className="flex items-center gap-1 overflow-x-auto pb-0.5 scrollbar-none text-[11px]">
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
                          onClick={() => setMobileTextCat(cat.id)}
                          className={`px-2.5 py-1 rounded-full whitespace-nowrap transition-colors font-medium text-[10px] cursor-pointer ${
                            mobileTextCat === cat.id
                              ? 'bg-stone-900 text-white dark:bg-white dark:text-stone-900 font-bold shadow-2xs'
                              : 'bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-400'
                          }`}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>

                    {/* Preset Cards List */}
                    <div className="space-y-2.5 max-h-[380px] overflow-y-auto p-1">
                      {WEDDING_TEXT_TEMPLATES.filter(
                        (t) => mobileTextCat === 'all' || t.category === mobileTextCat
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
                              addElement({
                                type: 'text',
                                x: Math.max(20, Math.round((canvas.width - (item.defaultWidth || 400)) / 2)),
                                y: getSmartInsertY(item.defaultHeight || 60),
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
                              close();
                            }}
                            className="w-full text-left p-3.5 rounded-2xl bg-[#FBF1EA] dark:bg-stone-800 border border-[#EDDCD2] dark:border-stone-700 active:scale-95 transition-all shadow-2xs flex flex-col items-center justify-center min-h-[88px]"
                          >
                            <div
                              className="w-full flex items-center justify-center text-center px-1 py-0.5 leading-tight select-none"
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
                            <span className="text-[10px] text-[#8C7A6B] dark:text-stone-400 font-sans mt-2 text-center">
                              {item.title}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Tab: Graphic */}
                {addCategory === 'graphic' && (
                  <div className="space-y-3">
                    {/* Search Graphic */}
                    <div className="relative">
                      <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={graphicSearch}
                        onChange={(e) => setGraphicSearch(e.target.value)}
                        placeholder="Tìm đồ họa (Hoa lá, Chữ Hỷ, Tim, Khung viền...)"
                        className="w-full pl-9 pr-8 py-2 rounded-xl bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs focus:outline-none focus:border-rose-500"
                      />
                      {graphicSearch && (
                        <button
                          type="button"
                          onClick={() => setGraphicSearch('')}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Category Filter Pills */}
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                      {[
                        { id: 'all', label: `Tất cả (${GRAPHICS_CATALOG.length})` },
                        { id: 'wedding', label: 'Yếu tố cưới' },
                        { id: 'viet', label: 'Văn hóa Việt & Chữ Hỷ' },
                        { id: 'floral', label: 'Hoa & Lá' },
                        { id: 'frames', label: 'Khung & Nơ' },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setGraphicCategory(tab.id as any)}
                          className={`px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap transition-all ${
                            graphicCategory === tab.id
                              ? 'bg-purple-600 text-white shadow-xs'
                              : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    {/* Graphics Grid */}
                    <div className="grid grid-cols-3 gap-2.5 max-h-[420px] overflow-y-auto p-1">
                      {GRAPHICS_CATALOG.filter((item) => {
                        const matchesSearch =
                          !graphicSearch.trim() ||
                          item.name.toLowerCase().includes(graphicSearch.toLowerCase()) ||
                          item.category.toLowerCase().includes(graphicSearch.toLowerCase());
                        if (!matchesSearch) return false;
                        if (graphicCategory === 'wedding') return item.category === 'Yếu tố đám cưới';
                        if (graphicCategory === 'viet') return item.category === 'Văn hóa Việt';
                        if (graphicCategory === 'floral') return item.category.includes('Hoa') || item.category.includes('Thực vật');
                        if (graphicCategory === 'frames') return item.name.includes('Khung') || item.name.includes('Viền') || item.category.includes('Khung');
                        return true;
                      }).map((item) => (
                        <button
                          key={item.id}
                          onClick={() => {
                            addElement({
                              type: 'graphic',
                              x: 180,
                              y: getSmartInsertY(item.defaultHeight || 100),
                              width: item.defaultWidth || 100,
                              height: item.defaultHeight || 100,
                              rotation: 0,
                              opacity: 1,
                              src: item.src,
                              objectFit: 'contain',
                            });
                            close();
                          }}
                          className="aspect-square p-2.5 rounded-2xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 flex flex-col items-center justify-center hover:border-purple-400 active:scale-95 transition-all shadow-2xs"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={item.src} alt={item.name} className="w-12 h-12 object-contain mb-1" />
                          <span className="text-[10px] text-stone-600 dark:text-stone-300 truncate w-full text-center">
                            {item.name}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tab: Widget */}
                {addCategory === 'widget' && (
                  <div className="space-y-3">
                    {/* Search Widget */}
                    <div className="relative">
                      <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={widgetSearch}
                        onChange={(e) => setWidgetSearch(e.target.value)}
                        placeholder="Tìm tiện ích (Lịch, Đếm ngược, Bản đồ, QR Bank, RSVP...)"
                        className="w-full pl-9 pr-8 py-2 rounded-xl bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs focus:outline-none focus:border-rose-500"
                      />
                      {widgetSearch && (
                        <button
                          type="button"
                          onClick={() => setWidgetSearch('')}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Category Filter Pills */}
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                      {[
                        { id: 'all', label: `Tất cả (${WIDGETS_LIST.length})` },
                        { id: 'popular', label: 'Phổ biến nhất 🔥' },
                        { id: 'interaction', label: 'Tương tác & Lời chúc 💌' },
                        { id: 'info', label: 'Thông tin gia đình 📖' },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setWidgetCategory(tab.id as any)}
                          className={`px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap transition-all ${
                            widgetCategory === tab.id
                              ? 'bg-emerald-600 text-white shadow-xs'
                              : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    {/* Widgets List */}
                    <div className="space-y-2 max-h-[440px] overflow-y-auto p-0.5">
                      {WIDGETS_LIST.filter((w) => {
                        const matchesSearch =
                          !widgetSearch.trim() ||
                          w.title.toLowerCase().includes(widgetSearch.toLowerCase()) ||
                          w.desc.toLowerCase().includes(widgetSearch.toLowerCase());
                        if (!matchesSearch) return false;
                        if (widgetCategory === 'popular') return w.category === 'popular';
                        if (widgetCategory === 'interaction') return w.category === 'interaction';
                        if (widgetCategory === 'info') return w.category === 'info';
                        return true;
                      }).map((w) => (
                        <div
                          key={w.type}
                          className="p-3 bg-stone-50 dark:bg-stone-800/80 rounded-2xl border border-stone-200 dark:border-stone-700/80 flex items-center justify-between gap-3 hover:border-emerald-400 transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-12 h-12 rounded-xl bg-white dark:bg-stone-700 flex items-center justify-center shrink-0 border border-stone-200 dark:border-stone-600 shadow-2xs">
                              {w.iconNode}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <h4 className="font-bold text-xs text-stone-900 dark:text-white truncate">
                                  {w.title}
                                </h4>
                                <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${w.tagColor}`}>
                                  {w.tag}
                                </span>
                              </div>
                              <p className="text-[11px] text-stone-500 dark:text-stone-400 line-clamp-1 mt-0.5">
                                {w.desc}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              addElement({
                                type: 'widget',
                                widgetType: w.type as any,
                                x: 40,
                                y: getSmartInsertY(w.height),
                                width: 420,
                                height: w.height,
                                rotation: 0,
                                opacity: 1,
                              });
                              close();
                            }}
                            className="shrink-0 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs active:scale-95 transition-all flex items-center gap-1"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Chèn</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tab: Shape */}
                {addCategory === 'shape' && (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => {
                        addElement({
                          type: 'shape',
                          shapeType: 'line',
                          x: 50,
                          y: getSmartInsertY(2),
                          width: 400,
                          height: 2,
                          rotation: 0,
                          opacity: 1,
                          fillColor: '#8C7355',
                        });
                        close();
                      }}
                      className="p-3 bg-stone-50 rounded-2xl border border-stone-200 text-center font-medium"
                    >
                      Đường kẻ ngang
                    </button>
                    <button
                      onClick={() => {
                        addElement({
                          type: 'shape',
                          shapeType: 'rectangle',
                          x: 50,
                          y: getSmartInsertY(160),
                          width: 400,
                          height: 160,
                          rotation: 0,
                          opacity: 1,
                          fillColor: '#FAF7F2',
                          borderRadius: 16,
                          borderColor: '#EADBCE',
                          borderWidth: 1,
                        });
                        close();
                      }}
                      className="p-3 bg-stone-50 rounded-2xl border border-stone-200 text-center font-medium"
                    >
                      Khung viền thiệp
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </motion.div>

        {/* In-Browser AI Background Removal Progress Modal */}
        {bgRemovalProgress && (
          <div className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-white text-center pointer-events-auto select-none">
            <div className="w-16 h-16 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center mb-4 shadow-xl">
              <Wand2 className="w-8 h-8 text-rose-400 animate-spin" />
            </div>
            <h4 className="text-base font-bold mb-1">Xóa Phông AI (Tách Nền)</h4>
            <p className="text-xs text-stone-300 mb-4">{bgRemovalProgress.message || 'Đang xử lý...'}</p>
            <div className="w-64 bg-white/20 h-2.5 rounded-full overflow-hidden mb-2 shadow-inner">
              <div
                className="bg-gradient-to-r from-rose-500 to-amber-400 h-full transition-all duration-300 rounded-full"
                style={{ width: `${bgRemovalProgress.percent}%` }}
              />
            </div>
            <span className="text-xs font-mono font-bold">{bgRemovalProgress.percent}%</span>
            <span className="text-[10px] text-stone-400 mt-3">Xử lý trực tiếp trên máy của bạn • 100% Miễn phí</span>
          </div>
        )}

        {/* Applied Changes Summary Report Modal */}
        {appliedChangeSummary && (
          <div className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 pointer-events-auto select-none animate-in fade-in">
            <div className="w-full max-w-sm bg-white dark:bg-stone-900 rounded-3xl p-5 shadow-2xl border border-stone-200 dark:border-stone-800 space-y-4">
              {/* Header */}
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600 shrink-0 shadow-inner">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div>
                  <h4 className="font-bold text-base text-stone-900 dark:text-white">
                    Đã Cập Nhật Thiệp Cưới!
                  </h4>
                  <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                    Đồng bộ thành công {appliedChangeSummary.textUpdatedCount} vị trí chữ &amp; tiện ích
                  </span>
                </div>
              </div>

              {/* Details Box */}
              <div className="p-3.5 bg-stone-50 dark:bg-stone-800/60 rounded-2xl border border-stone-200 dark:border-stone-700/60 space-y-2 text-xs">
                <div className="flex items-start justify-between">
                  <span className="text-stone-500 font-medium">Chú rể &amp; Cô dâu:</span>
                  <span className="font-bold text-stone-900 dark:text-white text-right">
                    {appliedChangeSummary.groomShort} &amp; {appliedChangeSummary.brideShort}
                  </span>
                </div>
                <div className="flex items-start justify-between">
                  <span className="text-stone-500 font-medium">Ngày &amp; Giờ cưới:</span>
                  <span className="font-bold text-rose-600 text-right">
                    {appliedChangeSummary.weddingDate} • {appliedChangeSummary.ceremonyTime}
                  </span>
                </div>
                <div className="flex items-start justify-between">
                  <span className="text-stone-500 font-medium">Địa điểm tiệc:</span>
                  <span className="font-semibold text-stone-800 dark:text-stone-200 text-right max-w-[200px] truncate">
                    {appliedChangeSummary.venueName}
                  </span>
                </div>
                <div className="flex items-start justify-between">
                  <span className="text-stone-500 font-medium">Mừng cưới QR:</span>
                  <span className="font-semibold text-stone-800 dark:text-stone-200 text-right">
                    {appliedChangeSummary.groomBank || 'VietQR'}
                  </span>
                </div>
                {appliedChangeSummary.syncedWidgets.length > 0 && (
                  <div className="pt-2 border-t border-stone-200 dark:border-stone-700/60">
                    <span className="text-[11px] text-stone-500 block mb-1">Tiện ích đã đồng bộ:</span>
                    <div className="flex flex-wrap gap-1">
                      {appliedChangeSummary.syncedWidgets.map((w, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-[10px] font-semibold border border-emerald-200/60"
                        >
                          ✓ {w}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setAppliedChangeSummary(null);
                    close();
                    const scrollContainer = document.getElementById('studio-canvas-scroll-container');
                    if (scrollContainer) {
                      scrollContainer.scrollTo({ top: 300, behavior: 'smooth' });
                    }
                  }}
                  className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-rose-600/25 active:scale-95 transition-all"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Xem thiệp ngay</span>
                </button>

                <button
                  type="button"
                  onClick={() => setAppliedChangeSummary(null)}
                  className="py-2.5 px-3 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 font-semibold text-xs transition-colors"
                >
                  <span>Tiếp tục sửa</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Template Switching Success Floating Toast */}
        {templateSuccessToast && (
          <div className="fixed top-16 left-1/2 -translate-x-1/2 z-[130] bg-stone-900/95 text-white px-4 py-2.5 rounded-2xl shadow-2xl border border-stone-700 flex items-center gap-2 text-xs font-semibold animate-in slide-in-from-top duration-200 pointer-events-auto">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{templateSuccessToast}</span>
          </div>
        )}
      </div>
    </AnimatePresence>
  );
}
