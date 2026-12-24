import { CanvasElement, CanvasConfig, FallingEffectConfig, FallingEffectType } from '@/components/editor/studio/studioTypes';
import { WEDDING_SAMPLE_IMAGES } from '@/lib/studioUtils';
import {
  PALETTE_MOOD_LABELS,
  PaletteAnalysis,
  PaletteMood,
  ensureContrast,
  mixHex,
  sanitizePaletteAnalysis,
} from './imagePaletteAnalysis';

export type AiLayoutVariant =
  | 'editorial_arch'
  | 'full_bleed_cinema'
  | 'split_magazine'
  | 'floral_classic'
  | 'newspaper_gazette'
  | 'dual_portrait_card'
  | 'polaroid_scrapbook'
  | 'circle_medallion'
  | 'luxury_monogram'
  | 'korean_typo_poster'
  | 'triptych_mosaic'
  | 'passport_boarding';

export type AiSectionOrder =
  | 'classic_story'
  | 'calendar_first'
  | 'gallery_spotlight'
  | 'invite_rsvp_fast'
  | 'story_timeline_first'
  | 'venue_map_hero'
  | 'minimal_essential'
  | 'album_calendar_duo';

export type AiMiddleSectionKey =
  | 'invite'
  | 'schedule'
  | 'countdown_calendar'
  | 'album'
  | 'venue_rsvp';

export const MIDDLE_SECTION_OPTIONS: Array<{ key: AiMiddleSectionKey; label: string; shortLabel: string }> = [
  { key: 'invite', label: 'Lời mời & Thông tin gia đình', shortLabel: 'Lời mời' },
  { key: 'schedule', label: 'Lịch trình tiệc cưới (Timeline)', shortLabel: 'Lịch trình' },
  { key: 'countdown_calendar', label: 'Đếm ngược & Lịch ngày cưới', shortLabel: 'Lịch & Đếm ngược' },
  { key: 'album', label: 'Album ảnh kỷ niệm', shortLabel: 'Album ảnh' },
  { key: 'venue_rsvp', label: 'Bản đồ & Xác nhận RSVP', shortLabel: 'Bản đồ & RSVP' },
];

export const VALID_MIDDLE_SECTIONS: AiMiddleSectionKey[] = MIDDLE_SECTION_OPTIONS.map((item) => item.key);

export type AiOrnamentTheme =
  | 'botanical_leaves'
  | 'floral_pastel'
  | 'royal_emblem'
  | 'minimal_lines';

export interface AiArtDirectionPlan {
  templateName?: string;
  description?: string;
  layoutVariant?: AiLayoutVariant;
  sectionOrder?: AiSectionOrder;
  ornamentTheme?: AiOrnamentTheme;
  heroTitle?: string;
  subtitleTag?: string;
  s2Title?: string;
  s2GuestTag?: string;
  wording?: string;
  s3Title?: string;
  s4Title?: string;
  s5Title?: string;
  s6Title?: string;
  closingQuote?: string;
  scriptFont?: string;
  serifFont?: string;
  palette?: {
    bg?: string;
    primaryText?: string;
    secondaryText?: string;
    accent?: string;
    cardBg?: string;
    fallingType?: FallingEffectType;
  };
}

export interface AiWidgetStyleVariant {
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
  borderStyle?: 'solid' | 'dashed' | 'dotted' | 'double';
  borderRadius: number;
  fontFamily?: string;
  typoFont?: string;
  backdropBlur?: boolean;
  shadowStyle?: 'none' | 'soft' | 'elevated' | 'glow';
  ornament?: string;
  scriptHeader?: string;
  backgroundGradient?: string;
  paperTexture?: string;
  framePreset?: string;
  letterSpacing?: number;
  innerPadding?: number;
}

export interface AiScreenDesignVariant {
  id: string;
  name: string;
  styleName: string;
  desc: string;
  palette: {
    bg: string;
    accent: string;
    text: string;
  };
  elements: CanvasElement[];
}

export interface AiScreenDirectionInput {
  name?: string;
  styleName?: string;
  desc?: string;
  heroEyebrow?: string;
  headline?: string;
  subNote?: string;
  layoutStyle?: 'arch-hero' | 'full-bleed' | 'quiet-split' | 'dual-portrait';
  palette?: { bg?: string; accent?: string; text?: string; cardBg?: string };
  scriptFont?: string;
  serifFont?: string;
  ornament?: string;
  scriptHeader?: string;
  calStyle?: string;
  familyStyle?: string;
  timelineStyle?: string;
  mapStyle?: string;
  dresscodeStyle?: string;
}

export interface AiDesignRequest {
  mode:
    | 'generate_template'
    | 'restyle_palette'
    | 'rewrite_wording'
    | 'smart_align'
    | 'generate_widget_styles'
    | 'edit_element'
    | 'edit_canvas'
    | 'design_screen_block'
    | 'clone_from_reference'
    | 'widget_from_image';
  prompt: string;
  referenceUrl?: string;
  referenceImageBase64?: string;
  referenceImageMimeType?: string;
  cloneFidelity?: 'exact' | 'inspired';
  stylePreset?: string;
  layoutVariant?: AiLayoutVariant | 'auto';
  sectionOrder?: AiSectionOrder | 'auto' | 'custom';
  variationSeed?: number;
  avoidLayouts?: AiLayoutVariant[];
  avoidOrders?: AiSectionOrder[];
  customSectionSequence?: AiMiddleSectionKey[];
  tweakNote?: string;
  groomName?: string;
  brideName?: string;
  weddingDate?: string;
  venue?: string;
  targetPalette?: string;
  wordingTone?: 'formal' | 'romantic' | 'modern' | 'minimal';
  currentElements?: CanvasElement[];
  currentConfig?: Partial<CanvasConfig>;
  widgetType?: string;
  canvasBackground?: string;
  canvasWidth?: number;
  screenIndex?: number;
  startY?: number;
  screenLabel?: string;
  element?: CanvasElement;
  availableStyles?: Array<{ id: string; name: string }>;
  /**
   * Bảng màu do Studio Engine Pro trích xuất từ ảnh mẫu (client-side canvas).
   * Dùng cho chế độ widget_from_image & clone_from_reference khi không có AI Vision.
   */
  referencePalette?: PaletteAnalysis | null;
}

export interface AiDesignResult {
  success: boolean;
  message: string;
  name?: string;
  description?: string;
  config?: Partial<CanvasConfig>;
  elements?: CanvasElement[];
  generatedText?: string;
  paletteName?: string;
  layoutVariant?: AiLayoutVariant;
  sectionOrder?: AiSectionOrder;
  variants?: AiWidgetStyleVariant[];
  extractedNotes?: string;
  screenVariants?: AiScreenDesignVariant[];
  elementPatch?: Partial<CanvasElement>;
  appliedChanges?: string[];
  canvasPatch?: { background?: string; fallingEffect?: FallingEffectConfig };
  elementPatches?: Array<{ id: string; updates: Partial<CanvasElement> }>;
  aiEngineUsed: 'gemini' | 'claude' | 'openai' | 'algorithmic_studio_engine';
  modelUsed?: string;
}

export interface AiPaletteSpec {
  name: string;
  bg: string;
  primaryText: string;
  secondaryText: string;
  accent: string;
  cardBg: string;
  fallingType: FallingEffectType;
}

// 12 Curated Wedding Color Schemes inspired by Bliss & Bone, Minted, Paperless Post & Vietnamese Heritage
export const AI_COLOR_PALETTES: Record<string, AiPaletteSpec> = {
  korean_pastel: {
    name: 'Hàn Quốc Pastel & Be Kem',
    bg: '#FAF7F2',
    primaryText: '#4A3E3D',
    secondaryText: '#8C7A6B',
    accent: '#B08968',
    cardBg: '#FFFFFF',
    fallingType: 'petals',
  },
  royal_burgundy: {
    name: 'Đỏ Rượu Hoàng Gia & Vàng Gold',
    bg: '#4A0E17',
    primaryText: '#FFFFFF',
    secondaryText: '#F5D0A9',
    accent: '#D4AF37',
    cardBg: '#380B12',
    fallingType: 'gold-leaf',
  },
  sage_botanical: {
    name: 'Xanh Rêu Botanical & Mộc Mạc',
    bg: '#F4F7F4',
    primaryText: '#2D3E35',
    secondaryText: '#556B2F',
    accent: '#3E5C49',
    cardBg: '#FFFFFF',
    fallingType: 'eucalyptus',
  },
  minimal_parisian: {
    name: 'Tạp Chí Đen Trắng Parisian',
    bg: '#FFFFFF',
    primaryText: '#1A1A1A',
    secondaryText: '#666666',
    accent: '#999999',
    cardBg: '#F8F9FA',
    fallingType: 'stars',
  },
  terracotta_sunset: {
    name: 'Cam Đất Hoàng Hôn & Boho',
    bg: '#FBF5F0',
    primaryText: '#5A2A18',
    secondaryText: '#9E5B42',
    accent: '#C86D51',
    cardBg: '#FFFFFF',
    fallingType: 'petals',
  },
  midnight_navy: {
    name: 'Dạ Khúc Ngân Hà & Navy Ánh Sao',
    bg: '#0F172A',
    primaryText: '#F8FAFC',
    secondaryText: '#CBD5E1',
    accent: '#E2B13C',
    cardBg: '#1E293B',
    fallingType: 'fireflies',
  },
  newspaper_gazette: {
    name: 'Báo Cưới Retro Gazette',
    bg: '#F4EFE6',
    primaryText: '#1C1917',
    secondaryText: '#57534E',
    accent: '#8C2F27',
    cardBg: '#FAF8F3',
    fallingType: 'confetti',
  },
  emerald_old_money: {
    name: 'Old Money Ngọc Lục Bảo',
    bg: '#0B241B',
    primaryText: '#F6F3EC',
    secondaryText: '#C9D6CE',
    accent: '#DFC27D',
    cardBg: '#123327',
    fallingType: 'gold-leaf',
  },
  blush_sakura: {
    name: 'Anh Đào Phấn Hồng Lãng Mạn',
    bg: '#FFF5F7',
    primaryText: '#4C1D2F',
    secondaryText: '#9D5068',
    accent: '#E11D48',
    cardBg: '#FFFFFF',
    fallingType: 'petals',
  },
  viet_heritage: {
    name: 'Truyền Thống Việt & Song Hỷ Đỏ Son',
    bg: '#FBF6EC',
    primaryText: '#4A1219',
    secondaryText: '#7D3C42',
    accent: '#B91C1C',
    cardBg: '#FFFDF8',
    fallingType: 'rose-petals',
  },
  coastal_amalfi: {
    name: 'Biển Xanh Amalfi & Gốm Sứ Ý',
    bg: '#F7FAFC',
    primaryText: '#1E293B',
    secondaryText: '#475569',
    accent: '#1D4ED8',
    cardBg: '#FFFFFF',
    fallingType: 'bubbles',
  },
  quiet_luxury: {
    name: 'Quiet Luxury Champagne & Taupe',
    bg: '#EDE6DC',
    primaryText: '#3A2B24',
    secondaryText: '#6E5A4F',
    accent: '#9E7751',
    cardBg: '#F9F6F1',
    fallingType: 'fireflies',
  },
};

const PAGE_ORNAMENT_URLS = {
  archLeafLeft:
    'https://cdn.biihappy.com/m-invite/6704d5f8c63f3efd4a033c58/photo/9f79e4d8-d610-4119-a8ac-406da91dfbe8/large.webp',
  archLeafRight:
    'https://cdn.biihappy.com/m-invite/6704d5f8c63f3efd4a033c58/photo/91a91f22-858a-41a2-b8b5-45c9c1d94321/large.webp',
  songHyEmblem:
    'https://cdn.biihappy.com/m-invite/6704d5f8c63f3efd4a033c58/photo/399eaf69-d8e1-451d-b392-424647e71cc0/large.webp',
  floralSprayCorner: 'https://melipage.com/elements/hoacuoi/00510qza2x55rthg4nso1zco.webp',
  floralLeafCorner: 'https://melipage.com/elements/hoala/09234j2k34erndasads.png',
  floralCornerGold: 'https://melipage.com/elements/hoavan/dnsadlkjfadsmfnfasfwwew.png',
  svgArchGlow: '/assets/m-invite/stock/69651ec493c9337534d2a97f.svg',
  svgCrest: '/assets/m-invite/stock/69651ec793c9337534d2a98e.svg',
  svgDividerFlourish: '/assets/m-invite/stock/69651f0193c9337534d2aa3e.svg',
  svgHeartFlourish: '/assets/m-invite/stock/6964ecd375dc09b0bdcfa023.svg',
  waxSeal: '/assets/wedding/plugins/wax-seal.webp',
};

interface ClosingOrnamentOption {
  id: string;
  themes: AiOrnamentTheme[];
  src: string;
  width: number;
  height: number;
  rotation: number;
  animType: 'floating' | 'pulse' | 'sway' | 'none';
}

const CLOSING_ORNAMENT_CATALOG: ClosingOrnamentOption[] = [
  {
    id: 'wax-seal-olive-burgundy',
    themes: ['royal_emblem', 'botanical_leaves'],
    src: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><defs><radialGradient id='w1' cx='40%25' cy='35%25' r='65%25'><stop offset='0%25' stop-color='%23b91c1c'/><stop offset='50%25' stop-color='%23881337'/><stop offset='100%25' stop-color='%2327030d'/></radialGradient></defs><path d='M60 8 C72 6 82 12 91 19 C101 27 110 39 112 52 C114 66 108 79 101 90 C93 101 81 109 68 112 C54 114 40 110 29 102 C18 94 10 82 8 68 C6 54 11 41 20 30 C29 19 45 10 60 8 Z' fill='url(%23w1)'/><circle cx='60' cy='60' r='40' fill='none' stroke='%23fecdd3' stroke-opacity='0.35' stroke-width='2'/><g fill='none' stroke='%23fecdd3' stroke-linecap='round'><path d='M42 82 C48 70 56 50 78 38' stroke-width='3'/><ellipse cx='48' cy='64' rx='5' ry='8' transform='rotate(-30 48 64)' fill='%23fecdd3'/><ellipse cx='61' cy='53' rx='5' ry='8' transform='rotate(35 61 53)' fill='%23fecdd3'/><ellipse cx='61' cy='41' rx='5' ry='8' transform='rotate(-25 61 41)' fill='%23fecdd3'/><ellipse cx='74' cy='34' rx='5' ry='7' transform='rotate(25 74 34)' fill='%23fecdd3'/></g></svg>",
    width: 84,
    height: 84,
    rotation: -5,
    animType: 'floating',
  },
  {
    id: 'laurel-gold-wreath',
    themes: ['botanical_leaves', 'minimal_lines'],
    src: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120' fill='none' stroke='%23C8A45D' stroke-width='2.6' stroke-linecap='round'><path d='M60 98 C34 94 22 72 24 48 C25 32 36 20 50 16'/><path d='M60 98 C86 94 98 72 96 48 C95 32 84 20 70 16'/><ellipse cx='26' cy='60' rx='5' ry='9' transform='rotate(-35 26 60)' fill='%23C8A45D' fill-opacity='0.28'/><ellipse cx='94' cy='60' rx='5' ry='9' transform='rotate(35 94 60)' fill='%23C8A45D' fill-opacity='0.28'/><ellipse cx='32' cy='38' rx='4.5' ry='8' transform='rotate(-15 32 38)' fill='%23C8A45D' fill-opacity='0.28'/><ellipse cx='88' cy='38' rx='4.5' ry='8' transform='rotate(15 88 38)' fill='%23C8A45D' fill-opacity='0.28'/><path d='M60 72 C53 65 44 56 44 48 C44 43 48 39 53 39 C57 39 60 42 60 42 C60 42 63 39 67 39 C72 39 76 43 76 48 C76 56 67 65 60 72 Z' fill='%23C8A45D' fill-opacity='0.2'/></svg>",
    width: 92,
    height: 92,
    rotation: 0,
    animType: 'pulse',
  },
  {
    id: 'wax-seal-gold-rings',
    themes: ['royal_emblem'],
    src: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><defs><radialGradient id='w2' cx='38%25' cy='35%25' r='65%25'><stop offset='0%25' stop-color='%23fef08a'/><stop offset='35%25' stop-color='%23eab308'/><stop offset='85%25' stop-color='%23713f12'/><stop offset='100%25' stop-color='%23451a03'/></radialGradient></defs><path d='M58 7 C73 5 85 13 94 21 C103 30 112 43 113 57 C114 71 107 83 98 93 C89 103 76 111 62 113 C47 114 34 109 23 99 C13 90 7 77 7 62 C7 48 14 35 24 24 C34 14 46 8 58 7 Z' fill='url(%23w2)'/><circle cx='60' cy='60' r='40' fill='none' stroke='%23fef9c3' stroke-opacity='0.45' stroke-width='2'/><g stroke='%23fef9c3' fill='none' stroke-width='3'><circle cx='51' cy='61' r='13'/><circle cx='69' cy='61' r='13'/><path d='M60 48 L60 43 L64 38 L60 33 L56 38 L60 43 Z' fill='%23fef9c3' stroke-width='1'/></g></svg>",
    width: 82,
    height: 82,
    rotation: 4,
    animType: 'floating',
  },
  {
    id: 'heart-flourish-ribbon',
    themes: ['floral_pastel', 'minimal_lines'],
    src: PAGE_ORNAMENT_URLS.svgHeartFlourish,
    width: 112,
    height: 68,
    rotation: 0,
    animType: 'pulse',
  },
  {
    id: 'wax-seal-rose-love',
    themes: ['floral_pastel'],
    src: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><defs><radialGradient id='w3' cx='35%25' cy='35%25' r='65%25'><stop offset='0%25' stop-color='%23fb7185'/><stop offset='40%25' stop-color='%23e11d48'/><stop offset='100%25' stop-color='%234c0519'/></radialGradient></defs><path d='M60 6 C75 8 86 16 95 25 C103 34 113 46 114 60 C114 74 106 86 96 95 C86 104 74 112 59 113 C44 114 31 108 21 98 C12 89 6 76 7 61 C8 46 16 33 26 23 C36 13 48 6 60 6 Z' fill='url(%23w3)'/><circle cx='60' cy='60' r='40' fill='none' stroke='%23fecdd3' stroke-opacity='0.45' stroke-width='2' stroke-dasharray='4 2'/><text x='60' y='68' font-family='Georgia, serif' font-style='italic' font-size='26' font-weight='bold' fill='%23ffe4e6' text-anchor='middle'>Love</text></svg>",
    width: 82,
    height: 82,
    rotation: -4,
    animType: 'floating',
  },
  {
    id: 'floral-finial-divider',
    themes: ['botanical_leaves', 'floral_pastel', 'minimal_lines'],
    src: PAGE_ORNAMENT_URLS.svgDividerFlourish,
    width: 148,
    height: 54,
    rotation: 0,
    animType: 'none',
  },
  {
    id: 'editorial-royal-crest',
    themes: ['royal_emblem', 'minimal_lines'],
    src: PAGE_ORNAMENT_URLS.svgCrest,
    width: 112,
    height: 76,
    rotation: 0,
    animType: 'pulse',
  },
  {
    id: 'silk-bow-classic',
    themes: ['floral_pastel', 'royal_emblem'],
    src: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 120'><defs><linearGradient id='bow1' x1='0%25' y1='0%25' x2='100%25' y2='100%25'><stop offset='0%25' stop-color='%23be123c'/><stop offset='50%25' stop-color='%23881337'/><stop offset='100%25' stop-color='%234c0519'/></linearGradient></defs><path d='M75 52 C50 35 15 32 20 62 C24 82 58 66 75 56 Z' fill='url(%23bow1)'/><path d='M85 52 C110 35 145 32 140 62 C136 82 102 66 85 56 Z' fill='url(%23bow1)'/><path d='M72 58 C65 80 40 108 30 115 C45 110 70 88 78 60 Z' fill='%239f1239'/><path d='M88 58 C95 80 120 108 130 115 C115 110 90 88 82 60 Z' fill='%239f1239'/><ellipse cx='80' cy='55' rx='9' ry='11' fill='%23e11d48'/></svg>",
    width: 96,
    height: 72,
    rotation: 0,
    animType: 'sway',
  },
  {
    id: 'double-rings-lineart',
    themes: ['minimal_lines', 'botanical_leaves'],
    src: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 100' fill='none' stroke='%23B08968' stroke-width='3'><ellipse cx='48' cy='58' rx='22' ry='22'/><ellipse cx='72' cy='52' rx='20' ry='20'/><polygon points='72,18 79,26 72,34 65,26' fill='%23E2E8F0' stroke='%2394A3B8' stroke-width='1.5'/></svg>",
    width: 94,
    height: 78,
    rotation: 0,
    animType: 'pulse',
  },
  {
    id: 'wax-seal-bronze',
    themes: ['royal_emblem', 'botanical_leaves'],
    src: PAGE_ORNAMENT_URLS.waxSeal,
    width: 78,
    height: 78,
    rotation: -6,
    animType: 'floating',
  },
];

function buildClosingDecorElement(opts: {
  ornamentTheme: AiOrnamentTheme;
  layoutVariant: AiLayoutVariant;
  variationSeed: number;
  cursorY: number;
  ts: number;
}): CanvasElement {
  const { ornamentTheme, layoutVariant, variationSeed, cursorY, ts } = opts;
  const themed = CLOSING_ORNAMENT_CATALOG.filter((o) => o.themes.includes(ornamentTheme));
  const pool = themed.length > 0 ? themed : CLOSING_ORNAMENT_CATALOG;
  const layoutHash = layoutVariant.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const chosen = pool[(variationSeed + layoutHash) % pool.length];

  const baseEl: CanvasElement = {
    id: `ai-decor-closing-${chosen.id}-${ts}`,
    type: 'graphic',
    x: Math.round((500 - chosen.width) / 2),
    y: cursorY + Math.round((90 - chosen.height) / 2) + 845,
    width: chosen.width,
    height: chosen.height,
    rotation: chosen.rotation,
    zIndex: 14,
    opacity: 0.94,
    src: chosen.src,
    objectFit: 'contain',
  };

  if (chosen.animType !== 'none') {
    baseEl.continuousAnimation = {
      type: chosen.animType,
      duration: 2.9,
      delay: 0.2,
    };
  }

  return baseEl;
}

export const VALID_LAYOUT_VARIANTS: AiLayoutVariant[] = [
  'editorial_arch',
  'full_bleed_cinema',
  'split_magazine',
  'floral_classic',
  'newspaper_gazette',
  'dual_portrait_card',
  'polaroid_scrapbook',
  'circle_medallion',
  'luxury_monogram',
  'korean_typo_poster',
  'triptych_mosaic',
  'passport_boarding',
];

export const VALID_SECTION_ORDERS: AiSectionOrder[] = [
  'classic_story',
  'calendar_first',
  'gallery_spotlight',
  'invite_rsvp_fast',
  'story_timeline_first',
  'venue_map_hero',
  'minimal_essential',
  'album_calendar_duo',
];

export const LAYOUT_LABELS: Record<AiLayoutVariant, string> = {
  editorial_arch: 'Vòm Nghệ Thuật',
  full_bleed_cinema: 'Điện Ảnh Tràn Viền',
  split_magazine: 'Tạp Chí Bất Đối Xứng',
  floral_classic: 'Khung Viền Cổ Điển',
  newspaper_gazette: 'Báo Cưới Retro Gazette',
  dual_portrait_card: 'Đôi Chân Dung Song Hỷ',
  polaroid_scrapbook: 'Bưu Ảnh Polaroid Dán Băng Keo',
  circle_medallion: 'Huy Hiệu Tròn & Chữ Uốn Cong',
  luxury_monogram: 'Hoàng Gia Chữ Lồng Monogram',
  korean_typo_poster: 'Áp Phích Chữ Lớn Hàn Quốc',
  triptych_mosaic: 'Bộ Ba Khung Ảnh (Triptych)',
  passport_boarding: 'Vé Cưới Boarding Pass & Dấu Mộc',
};

export const SECTION_ORDER_LABELS: Record<AiSectionOrder, string> = {
  classic_story: 'Truyền thống (Bìa → Gia đình → Lịch trình → Lịch → Album)',
  calendar_first: 'Ưu tiên Lịch & Đếm ngược ngay đầu',
  gallery_spotlight: 'Ưu tiên Album ảnh cưới nổi bật',
  invite_rsvp_fast: 'RSVP & Địa điểm nhanh (kiểu WithJoy)',
  story_timeline_first: 'Kể chuyện tình yêu (Timeline ngay đầu)',
  venue_map_hero: 'Dẫn đường & Tiệc cưới ngay đầu',
  minimal_essential: 'Tinh gọn 1 chạm (Bỏ phần rườm rà)',
  album_calendar_duo: 'Album kỷ niệm + Đếm ngược nổi bật',
};

const SECTION_SEQUENCE_MAP: Record<AiSectionOrder, Array<'invite' | 'schedule' | 'countdown_calendar' | 'album' | 'venue_rsvp'>> = {
  classic_story: ['invite', 'schedule', 'countdown_calendar', 'album', 'venue_rsvp'],
  calendar_first: ['countdown_calendar', 'invite', 'album', 'schedule', 'venue_rsvp'],
  gallery_spotlight: ['album', 'invite', 'countdown_calendar', 'schedule', 'venue_rsvp'],
  invite_rsvp_fast: ['invite', 'venue_rsvp', 'countdown_calendar', 'album', 'schedule'],
  story_timeline_first: ['schedule', 'invite', 'countdown_calendar', 'album', 'venue_rsvp'],
  venue_map_hero: ['venue_rsvp', 'invite', 'countdown_calendar', 'schedule', 'album'],
  minimal_essential: ['invite', 'countdown_calendar', 'venue_rsvp'],
  album_calendar_duo: ['album', 'countdown_calendar', 'invite', 'venue_rsvp'],
};

const DEFAULT_LAYOUT_FOR_PALETTE: Record<string, AiLayoutVariant> = {
  korean_pastel: 'editorial_arch',
  royal_burgundy: 'floral_classic',
  sage_botanical: 'editorial_arch',
  minimal_parisian: 'split_magazine',
  terracotta_sunset: 'split_magazine',
  midnight_navy: 'full_bleed_cinema',
  newspaper_gazette: 'newspaper_gazette',
  emerald_old_money: 'full_bleed_cinema',
  blush_sakura: 'editorial_arch',
  viet_heritage: 'dual_portrait_card',
  coastal_amalfi: 'split_magazine',
  quiet_luxury: 'floral_classic',
};

const DEFAULT_ORDER_FOR_PALETTE: Record<string, AiSectionOrder> = {
  korean_pastel: 'calendar_first',
  royal_burgundy: 'classic_story',
  sage_botanical: 'gallery_spotlight',
  minimal_parisian: 'gallery_spotlight',
  terracotta_sunset: 'classic_story',
  midnight_navy: 'invite_rsvp_fast',
  newspaper_gazette: 'classic_story',
  emerald_old_money: 'invite_rsvp_fast',
  blush_sakura: 'calendar_first',
  viet_heritage: 'classic_story',
  coastal_amalfi: 'gallery_spotlight',
  quiet_luxury: 'invite_rsvp_fast',
};

const DEFAULT_ORNAMENT_FOR_PALETTE: Record<string, AiOrnamentTheme> = {
  korean_pastel: 'floral_pastel',
  royal_burgundy: 'royal_emblem',
  sage_botanical: 'botanical_leaves',
  minimal_parisian: 'minimal_lines',
  terracotta_sunset: 'botanical_leaves',
  midnight_navy: 'minimal_lines',
  newspaper_gazette: 'minimal_lines',
  emerald_old_money: 'royal_emblem',
  blush_sakura: 'floral_pastel',
  viet_heritage: 'royal_emblem',
  coastal_amalfi: 'botanical_leaves',
  quiet_luxury: 'floral_pastel',
};

const PALETTE_LAYOUT_AFFINITY: Record<string, AiLayoutVariant[]> = {
  emerald_old_money: [
    'luxury_monogram',
    'editorial_arch',
    'full_bleed_cinema',
    'floral_classic',
    'split_magazine',
    'triptych_mosaic',
    'circle_medallion',
    'korean_typo_poster',
    'dual_portrait_card',
    'polaroid_scrapbook',
    'passport_boarding',
    'newspaper_gazette',
  ],
  korean_pastel: [
    'editorial_arch',
    'korean_typo_poster',
    'triptych_mosaic',
    'circle_medallion',
    'polaroid_scrapbook',
    'floral_classic',
    'split_magazine',
    'full_bleed_cinema',
    'luxury_monogram',
    'dual_portrait_card',
    'passport_boarding',
    'newspaper_gazette',
  ],
  royal_burgundy: [
    'floral_classic',
    'luxury_monogram',
    'full_bleed_cinema',
    'editorial_arch',
    'dual_portrait_card',
    'triptych_mosaic',
    'circle_medallion',
    'split_magazine',
    'korean_typo_poster',
    'polaroid_scrapbook',
    'newspaper_gazette',
    'passport_boarding',
  ],
  sage_botanical: [
    'editorial_arch',
    'polaroid_scrapbook',
    'triptych_mosaic',
    'floral_classic',
    'circle_medallion',
    'split_magazine',
    'korean_typo_poster',
    'full_bleed_cinema',
    'luxury_monogram',
    'dual_portrait_card',
    'passport_boarding',
    'newspaper_gazette',
  ],
  minimal_parisian: [
    'split_magazine',
    'korean_typo_poster',
    'luxury_monogram',
    'triptych_mosaic',
    'newspaper_gazette',
    'full_bleed_cinema',
    'editorial_arch',
    'circle_medallion',
    'floral_classic',
    'polaroid_scrapbook',
    'dual_portrait_card',
    'passport_boarding',
  ],
  newspaper_gazette: [
    'newspaper_gazette',
    'split_magazine',
    'polaroid_scrapbook',
    'triptych_mosaic',
    'korean_typo_poster',
    'floral_classic',
    'dual_portrait_card',
    'editorial_arch',
    'luxury_monogram',
    'circle_medallion',
    'full_bleed_cinema',
    'passport_boarding',
  ],
  viet_heritage: [
    'dual_portrait_card',
    'floral_classic',
    'luxury_monogram',
    'editorial_arch',
    'triptych_mosaic',
    'circle_medallion',
    'full_bleed_cinema',
    'split_magazine',
    'korean_typo_poster',
    'polaroid_scrapbook',
    'newspaper_gazette',
    'passport_boarding',
  ],
  blush_sakura: [
    'editorial_arch',
    'circle_medallion',
    'floral_classic',
    'korean_typo_poster',
    'triptych_mosaic',
    'polaroid_scrapbook',
    'split_magazine',
    'full_bleed_cinema',
    'luxury_monogram',
    'dual_portrait_card',
    'passport_boarding',
    'newspaper_gazette',
  ],
  terracotta_sunset: [
    'split_magazine',
    'editorial_arch',
    'polaroid_scrapbook',
    'triptych_mosaic',
    'full_bleed_cinema',
    'circle_medallion',
    'passport_boarding',
    'floral_classic',
    'korean_typo_poster',
    'luxury_monogram',
    'dual_portrait_card',
    'newspaper_gazette',
  ],
  midnight_navy: [
    'full_bleed_cinema',
    'luxury_monogram',
    'circle_medallion',
    'triptych_mosaic',
    'split_magazine',
    'editorial_arch',
    'korean_typo_poster',
    'floral_classic',
    'passport_boarding',
    'dual_portrait_card',
    'polaroid_scrapbook',
    'newspaper_gazette',
  ],
  coastal_amalfi: [
    'split_magazine',
    'passport_boarding',
    'editorial_arch',
    'triptych_mosaic',
    'circle_medallion',
    'polaroid_scrapbook',
    'korean_typo_poster',
    'floral_classic',
    'full_bleed_cinema',
    'luxury_monogram',
    'dual_portrait_card',
    'newspaper_gazette',
  ],
  quiet_luxury: [
    'floral_classic',
    'luxury_monogram',
    'editorial_arch',
    'korean_typo_poster',
    'split_magazine',
    'triptych_mosaic',
    'full_bleed_cinema',
    'circle_medallion',
    'dual_portrait_card',
    'polaroid_scrapbook',
    'passport_boarding',
    'newspaper_gazette',
  ],
};

const AI_PALETTE_VARIATIONS: Record<string, Array<AiPaletteSpec & { tonalHint: string }>> = {
  emerald_old_money: [
    {
      name: 'Ngọc Lục Bảo Dạ Tiệc & Vàng Champagne',
      bg: '#0B241B',
      primaryText: '#F6F3EC',
      secondaryText: '#C9D6CE',
      accent: '#DFC27D',
      cardBg: '#123327',
      fallingType: 'gold-leaf',
      tonalHint: 'Nền xanh rừng ngọc lục bảo đậm quyền lực, chữ kem ivory và ánh kim vàng champagne',
    },
    {
      name: 'Giấy Ivory & Ngọc Lục Bảo Cổ Điển',
      bg: '#F5F2EB',
      primaryText: '#102A20',
      secondaryText: '#3B5C4E',
      accent: '#0E5A40',
      cardBg: '#FFFFFF',
      fallingType: 'eucalyptus',
      tonalHint: 'Nền giấy kem ngà sang trọng kết hợp typography xanh ngọc lục bảo đậm và khung viền tinh tế',
    },
    {
      name: 'Rừng Thông Old Money & Thẻ Parchment',
      bg: '#102A22',
      primaryText: '#F7F3EA',
      secondaryText: '#D2DBD4',
      accent: '#D4AF37',
      cardBg: '#183C30',
      fallingType: 'fireflies',
      tonalHint: 'Xanh thông sẫm ấm áp phối vàng đồng antique gold & lá vàng rơi nhẹ nhàng',
    },
    {
      name: 'Lục Bảo Pha Lê & Sương Sáng Hiện Đại',
      bg: '#EAEFE9',
      primaryText: '#132E24',
      secondaryText: '#49665B',
      accent: '#0C4F3A',
      cardBg: '#F9FCF9',
      fallingType: 'gold-leaf',
      tonalHint: 'Nền xanh ngọc sương sáng nhẹ nhàng, điểm nhấn xanh ngọc lục bảo sâu và vàng nhạt',
    },
  ],
  korean_pastel: [
    { ...AI_COLOR_PALETTES.korean_pastel, tonalHint: 'Be kem ấm dịu mắt chuẩn thiệp cưới Seoul' },
    {
      name: 'Sứ Trắng Ngà & Cà Phê Sữa Nhạt',
      bg: '#FFFDF9',
      primaryText: '#3B2F2F',
      secondaryText: '#7D6E68',
      accent: '#C49A6C',
      cardBg: '#FAF5EE',
      fallingType: 'petals',
      tonalHint: 'Nền trắng sứ thanh khiết phối nâu latte & vàng đồng nhẹ',
    },
    {
      name: 'Kem Hạnh Nhân & Phấn Hồng Mơ',
      bg: '#FDF6F0',
      primaryText: '#483434',
      secondaryText: '#8C6D6B',
      accent: '#D08C7E',
      cardBg: '#FFFFFF',
      fallingType: 'rose-petals',
      tonalHint: 'Kem hạnh nhân ấm cùng nhấn sắc hồng đào đất nhẹ nhàng',
    },
  ],
  royal_burgundy: [
    { ...AI_COLOR_PALETTES.royal_burgundy, tonalHint: 'Đỏ rượu vang nhung đậm & vàng hoàng gia' },
    {
      name: 'Giấy Kem & Đỏ Rượu Vang Quý Tộc',
      bg: '#FAF4EF',
      primaryText: '#4A0E17',
      secondaryText: '#7A3B42',
      accent: '#8B1E2E',
      cardBg: '#FFFFFF',
      fallingType: 'rose-petals',
      tonalHint: 'Nền kem sáng tương phản chữ đỏ rượu burgundy sang trọng',
    },
    {
      name: 'Đỏ Đô Ruby & Vàng Champagne',
      bg: '#3B0A14',
      primaryText: '#FFF8F3',
      secondaryText: '#E8C5B8',
      accent: '#E6C27A',
      cardBg: '#52121F',
      fallingType: 'gold-leaf',
      tonalHint: 'Đỏ ruby sâu lắng cùng ánh vàng champagne rực rỡ',
    },
  ],
  blush_sakura: [
    { ...AI_COLOR_PALETTES.blush_sakura, tonalHint: 'Phấn hồng anh đào ngọt ngào' },
    {
      name: 'Hồng Phấn Sữa & Cánh Hoa Bay',
      bg: '#FFF9FA',
      primaryText: '#572235',
      secondaryText: '#9E6176',
      accent: '#BE185D',
      cardBg: '#FFF0F5',
      fallingType: 'rose-petals',
      tonalHint: 'Trắng hồng phấn nhẹ phối hồng mận dịu dàng',
    },
    {
      name: 'Hồng Cánh Sen & Vàng Hồng Rosegold',
      bg: '#FCEFF2',
      primaryText: '#4A1E2B',
      secondaryText: '#875362',
      accent: '#C97B84',
      cardBg: '#FFFFFF',
      fallingType: 'petals',
      tonalHint: 'Hồng phấn ấm phối sắc rosegold nữ tính',
    },
  ],
};

const VI_FONT_PAIRINGS: Array<{ script: string; serif: string }> = [
  { script: 'Corinthia', serif: 'Playfair Display' },
  { script: 'Pinyon Script', serif: 'Cormorant Garamond' },
  { script: 'Great Vibes', serif: 'Playfair Display SC' },
  { script: 'Alex Brush', serif: 'Cormorant SC' },
  { script: 'Beau Rivage', serif: 'Cormorant Garamond' },
];

const CLOSING_QUOTE_POOL = [
  'Trân quý từng bước chân bạn đến chung vui',
  'Cảm ơn bạn đã tô điểm ngày hạnh phúc',
  'Niềm vui trọn vẹn khi có bạn bên cạnh',
  'Mãi nâng niu khoảnh khắc sum vầy hôm nay',
  'Hẹn nâng ly chúc phúc trong ngày chung đôi',
  'Gửi trọn lòng biết ơn đến Quý khách thân thương',
  'Cùng chúng mình viết tiếp chương mới rực rỡ',
  'Chân thành cảm ơn tình cảm ấm áp của bạn',
  'Hạnh phúc nhân đôi khi có Quý vị đồng hành',
  'Lưu giữ mãi nụ cười ngày ta về chung nhà',
  'Vô cùng trân trọng sự góp mặt của Quý vị',
  'Cảm ơn vì đã là một phần ký ức đẹp',
  'Ngàn lời tri ân gửi đến người thương yêu',
  'Hẹn gặp lại trong khúc ca chúc mừng rộn rã',
  'Trân trọng đón tiếp bằng tất cả yêu thương',
  'Khoảnh khắc thiêng liêng sáng bừng nhờ có bạn',
];

const CLOSING_QUOTE_CLICHE_PATTERNS = [
  /món quà vô giá/i,
  /hân hạnh được đón tiếp/i,
  /niềm vinh hạnh lớn lao/i,
  /niềm hạnh phúc lớn lao/i,
  /cảm ơn bạn đã dành tình cảm/i,
];

function resolveUniqueClosingQuote(opts: {
  rawQuote?: string;
  variationSeed: number;
  paletteName?: string;
  fallbackQuote?: string;
}): string {
  const cleaned = (opts.rawQuote || '').trim();
  const isCliche =
    !cleaned ||
    CLOSING_QUOTE_CLICHE_PATTERNS.some((pattern) => pattern.test(cleaned));

  if (!isCliche) {
    return cleaned;
  }

  const nameHash = (opts.paletteName || '')
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const poolIndex = (Math.max(0, opts.variationSeed) * 5 + nameHash) % CLOSING_QUOTE_POOL.length;
  return CLOSING_QUOTE_POOL[poolIndex] || opts.fallbackQuote || CLOSING_QUOTE_POOL[0];
}

const TEMPLATE_EPITHETS = [
  'Sớm Mai Tinh Khôi',
  'Ánh Trăng Hoàng Hôn',
  'Thanh Âm Ngọc Ngà',
  'Dạ Khúc Mùa Yêu',
  'Vườn Hoa Ban Mai',
  'Bản Giao Hưởng Trăm Năm',
  'Nắng Thu Dịu Dàng',
  'Thư Tình Cổ Điển',
  'Sắc Ngọc Thượng Lưu',
  'Khoảnh Khắc Vĩnh Cửu',
];

function escapeRegexLiteral(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function looksLikeCoupleOnlyTitle(text: string): boolean {
  const normalized = text.trim();
  if (!normalized) return true;
  if (/^(đám cưới|thiệp cưới|lễ thành hôn|lễ vu quy|hôn lễ)\s+[^—–-]{1,30}\s*(&|và|x)\s*[^—–-]{1,30}$/i.test(normalized)) {
    return true;
  }
  if (/^[\p{L}\s]{2,24}\s*(&|và)\s*[\p{L}\s]{2,24}$/iu.test(normalized)) {
    return true;
  }
  return false;
}

function inferStyleNameFromBackground(background?: string): string {
  const hex = (background || '').trim().replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(hex)) {
    return 'Thiệp Cưới Nghệ Thuật LoveStory';
  }
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

  if (lum < 0.24) {
    if (r > g + 20 && r > b + 10) return 'Nhung Đỏ Hoàng Gia LoveStory';
    if (g >= r && g >= b) return 'Ngọc Lục Bảo Old Money';
    return 'Dạ Khúc Đêm Tiệc Sang Trọng';
  }
  if (r > b + 28 && r > 220 && g > 200) {
    return 'Kem Ngà Cổ Điển Hàn Quốc';
  }
  if (r > g + 18 && r > 215) {
    return 'Phấn Hồng Anh Đào Lãng Mạn';
  }
  if (g > r && g > b) {
    return 'Xanh Rêu Botanical Thanh Nhã';
  }
  if (b > r + 15) {
    return 'Xanh Biển Amalfi Tươi Mát';
  }
  return 'Tinh Hoa Tối Giản LoveStory';
}

/**
 * Strips bride/groom couple names from a template title so public template catalog entries
 * are named after their artistic style/collection rather than specific customer names.
 */
export function sanitizeTemplateNameForWarehouse(
  rawTitle?: string | null,
  options?: {
    groomNames?: Array<string | undefined>;
    brideNames?: Array<string | undefined>;
    background?: string;
    fallbackName?: string;
  }
): { cleanName: string; strippedCoupleNames: boolean } {
  const original = (rawTitle || '').trim();
  const fallback = (options?.fallbackName || '').trim() || inferStyleNameFromBackground(options?.background);
  if (!original) {
    return { cleanName: fallback, strippedCoupleNames: false };
  }

  let candidate = original;
  const candidateNames = Array.from(
    new Set(
      [...(options?.groomNames || []), ...(options?.brideNames || [])]
        .map((n) => (n || '').trim())
        .filter((n) => n.length >= 2)
    )
  ).sort((a, b) => b.length - a.length);

  // Strip patterns like "Style — Groom & Bride" or "Style - Groom & Bride" or "(Groom & Bride)"
  candidate = candidate
    .replace(/\s*[—–\-|•]\s*[^—–\-|•()]{1,35}\s*(&|và)\s*[^—–\-|•()]{1,35}$/i, '')
    .replace(/\s*\([^()]{1,35}\s*(&|và)\s*[^()]{1,35}\)\s*$/i, '')
    .trim();

  if (candidateNames.length > 0) {
    for (const groom of options?.groomNames || []) {
      const g = (groom || '').trim();
      if (!g) continue;
      for (const bride of options?.brideNames || []) {
        const b = (bride || '').trim();
        if (!b) continue;
        const pairRx = new RegExp(
          `(?:đám cưới|thiệp cưới|lễ cưới)?\\s*(?:${escapeRegexLiteral(g)}\\s*(?:&|và)\\s*${escapeRegexLiteral(b)}|${escapeRegexLiteral(b)}\\s*(?:&|và)\\s*${escapeRegexLiteral(g)})`,
          'ig'
        );
        candidate = candidate.replace(pairRx, '').trim();
      }
    }
    for (const single of candidateNames) {
      const rx = new RegExp(`(?:^|[\\s—–\\-|&])${escapeRegexLiteral(single)}(?:$|[\\s—–\\-|&])`, 'ig');
      if (rx.test(candidate)) {
        candidate = candidate.replace(new RegExp(escapeRegexLiteral(single), 'ig'), '').trim();
      }
    }
  }

  candidate = candidate
    .replace(/^(đám cưới|hôn lễ)\s*[—–\-:|&]*\s*/i, '')
    .replace(/^[\s—–\-:|&,]+|[\s—–\-:|&,]+$/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  if (!candidate || candidate.length < 4 || looksLikeCoupleOnlyTitle(original) || looksLikeCoupleOnlyTitle(candidate)) {
    const didStrip = original.toLowerCase() !== fallback.toLowerCase();
    return { cleanName: fallback, strippedCoupleNames: didStrip };
  }

  const strippedCoupleNames = candidate.toLowerCase() !== original.toLowerCase();
  return { cleanName: candidate, strippedCoupleNames };
}

export function generateStylisticTemplateName(opts: {
  paletteName: string;
  layoutVariant: AiLayoutVariant;
  seed: number;
  customTitle?: string;
  groom?: string;
  bride?: string;
}): string {
  const epithet = TEMPLATE_EPITHETS[(Math.max(0, opts.seed) + opts.layoutVariant.length) % TEMPLATE_EPITHETS.length];
  const shortPalette = opts.paletteName.split('&')[0].trim();
  const fallback =
    opts.seed % 2 === 0
      ? `${shortPalette} — ${LAYOUT_LABELS[opts.layoutVariant]}`
      : `${shortPalette} • ${epithet}`;

  if (!opts.customTitle?.trim()) {
    return fallback;
  }

  return sanitizeTemplateNameForWarehouse(opts.customTitle, {
    groomNames: [opts.groom],
    brideNames: [opts.bride],
    fallbackName: fallback,
  }).cleanName;
}

const COPY_ANGLE_VARIANTS = [
  {
    heroTitle: 'Save The Date',
    subtitleTag: 'LỄ THÀNH HÔN',
    s2Title: 'TRÂN TRỌNG KÍNH MỜI',
    s2GuestTag: 'Quý Khách & Người Thương',
    wording:
      'Tình yêu không phải là tìm một ai đó hoàn hảo, mà là cùng nhau vun đắp những khoảnh khắc trọn vẹn nhất. Sự hiện diện của Quý vị là niềm hạnh phúc lớn lao nhất của chúng mình!',
    s3Title: 'LỊCH TRÌNH TIỆC CƯỚI',
    s4Title: 'ALBUM KỶ NIỆM',
    s5Title: 'ĐỊA ĐIỂM TỔ CHỨC',
    s6Title: 'HỘP MỪNG CƯỚI',
    closingQuote: 'Trân quý từng bước chân bạn đến chung vui',
  },
  {
    heroTitle: 'Our Wedding Day',
    subtitleTag: 'NGÀY CHUNG ĐÔI',
    s2Title: 'THƯ MỜI TIỆC CƯỚI',
    s2GuestTag: 'Gia Đình & Bạn Bè Thân Hữu',
    wording:
      'Từ những rung động đầu tiên đến hành trình trăm năm phía trước, chúng mình thật hạnh phúc khi được sẻ chia khoảnh khắc thiêng liêng này cùng những người thương yêu nhất.',
    s3Title: 'NHỊP BƯỚC NGÀY VUI',
    s4Title: 'KHOẢNH KHẮC NGỌT NGÀO',
    s5Title: 'KHÔNG GIAN ĐÓN KHÁCH',
    s6Title: 'GỬI TRAO CHÚC PHÚC',
    closingQuote: 'Hẹn nâng ly chúc phúc trong ngày chung đôi',
  },
  {
    heroTitle: 'Together Forever',
    subtitleTag: 'TRĂM NĂM HẠNH PHÚC',
    s2Title: 'NGỎ LỜI MỜI YÊU THƯƠNG',
    s2GuestTag: 'Trân Quý Mời Quý Khách',
    wording:
      'Mỗi chặng đường đi qua đều in dấu nụ cười và sự tin yêu. Hôm nay chúng mình chính thức về chung một nhà, rất mong được nâng ly chúc mừng cùng Quý khách trong ngày trọng đại.',
    s3Title: 'CHƯƠNG TRÌNH BUỔI LỄ',
    s4Title: 'NHỮNG BỨC HỌA TÌNH YÊU',
    s5Title: 'BẢN ĐỒ & CHỈ DẪN',
    s6Title: 'CHÚC PHÚC TRỰC TUYẾN',
    closingQuote: 'Niềm vui trọn vẹn khi có bạn bên cạnh',
  },
  {
    heroTitle: 'The Wedding Of',
    subtitleTag: 'THIỆP BÁO HỶ',
    s2Title: 'CHUNG MỘT NHỊP ĐẬP',
    s2GuestTag: 'Kính Mời Quý Quan Khách',
    wording:
      'Dưới ánh đèn ấm áp và những lời chúc phúc chân thành, chúng mình trân trọng kính mời Quý vị đến dự bữa tiệc thân mật đánh dấu khởi đầu mới của lứa đôi.',
    s3Title: 'TIMELINE NGÀY CƯỚI',
    s4Title: 'HÀNH TRÌNH YÊU THƯƠNG',
    s5Title: 'ĐỊA CHỈ TIỆC CƯỚI',
    s6Title: 'QUÀ MỪNG YÊU THƯƠNG',
    closingQuote: 'Lưu giữ mãi nụ cười ngày ta về chung nhà',
  },
  {
    heroTitle: 'Written In Love',
    subtitleTag: 'HÔN LỄ TRỌNG ĐẠI',
    s2Title: 'LỜI MỜI CHÂN THÀNH',
    s2GuestTag: 'Thân Mời Người Thương',
    wording:
      'Bốn mùa luân chuyển, tình yêu vẫn ở lại vẹn nguyên như thuở ban đầu. Sự có mặt của bạn sẽ khiến ngày cưới của chúng mình trở nên lấp lánh và đáng nhớ hơn bao giờ hết.',
    s3Title: 'DIỄN BIẾN BUỔI TIỆC',
    s4Title: 'LƯU BÚT HÌNH ẢNH',
    s5Title: 'NƠI HỘI NGỘ YÊU THƯƠNG',
    s6Title: 'TRAO GỬI TẤM LÒNG',
    closingQuote: 'Cảm ơn vì đã tô điểm ngày hạnh phúc',
  },
  {
    heroTitle: 'Ever After',
    subtitleTag: 'DUYÊN TÌNH TRỌN VẸN',
    s2Title: 'GỬI TRAO THƯ MỜI',
    s2GuestTag: 'Kính Mời Bạn Hiền',
    wording:
      'Giữa muôn vàn ngã rẽ, chúng mình chọn nắm tay nhau đi qua những tháng năm rực rỡ nhất. Mong được đón tiếp bạn trong không gian ngập tràn hoa và tiếng cười.',
    s3Title: 'KHÚC CA HÔN LỄ',
    s4Title: 'THƯỚC PHIM KỶ NIỆM',
    s5Title: 'CHỈ ĐƯỜNG ĐẾN TIỆC',
    s6Title: 'CHÚC PHÚC ĐÔI UYÊN ƯƠNG',
    closingQuote: 'Vô cùng trân trọng sự góp mặt của Quý vị',
  },
];

export function pickCreativePlanSuggestion(req: AiDesignRequest): {
  paletteKey: string;
  palette: AiPaletteSpec;
  tonalHint: string;
  layoutVariant: AiLayoutVariant;
  sectionOrder: AiSectionOrder;
  ornamentTheme: AiOrnamentTheme;
  scriptFont: string;
  serifFont: string;
} {
  const paletteKey = detectPaletteKey(req);
  const seed = Math.max(0, Number(req.variationSeed || 0));
  const avoid = new Set(req.avoidLayouts || []);

  const palVariations = AI_PALETTE_VARIATIONS[paletteKey];
  const basePal = AI_COLOR_PALETTES[paletteKey] || AI_COLOR_PALETTES.korean_pastel;
  const chosenPal = palVariations ? palVariations[seed % palVariations.length] : { ...basePal, tonalHint: basePal.name };

  const layoutPool = PALETTE_LAYOUT_AFFINITY[paletteKey] || VALID_LAYOUT_VARIANTS;
  let layoutVariant: AiLayoutVariant;
  if (req.layoutVariant && req.layoutVariant !== 'auto' && VALID_LAYOUT_VARIANTS.includes(req.layoutVariant)) {
    layoutVariant = req.layoutVariant;
  } else {
    let chosen = layoutPool[seed % layoutPool.length];
    if (avoid.has(chosen)) {
      for (let offset = 1; offset < layoutPool.length; offset++) {
        const candidate = layoutPool[(seed + offset) % layoutPool.length];
        if (!avoid.has(candidate)) {
          chosen = candidate;
          break;
        }
      }
    }
    layoutVariant = chosen;
  }

  const defaultOrder = DEFAULT_ORDER_FOR_PALETTE[paletteKey] || 'classic_story';
  const defaultOrderIdx = Math.max(0, VALID_SECTION_ORDERS.indexOf(defaultOrder));
  const avoidOrderSet = new Set(req.avoidOrders || []);
  let sectionOrder: AiSectionOrder;
  if (req.sectionOrder && req.sectionOrder !== 'auto' && req.sectionOrder !== 'custom' && VALID_SECTION_ORDERS.includes(req.sectionOrder)) {
    sectionOrder = req.sectionOrder;
  } else {
    let chosenOrder = VALID_SECTION_ORDERS[(defaultOrderIdx + seed) % VALID_SECTION_ORDERS.length];
    if (avoidOrderSet.has(chosenOrder)) {
      for (let offset = 1; offset < VALID_SECTION_ORDERS.length; offset++) {
        const candidate = VALID_SECTION_ORDERS[(defaultOrderIdx + seed + offset) % VALID_SECTION_ORDERS.length];
        if (!avoidOrderSet.has(candidate)) {
          chosenOrder = candidate;
          break;
        }
      }
    }
    sectionOrder = chosenOrder;
  }

  const ornamentChoices: AiOrnamentTheme[] = ['royal_emblem', 'botanical_leaves', 'floral_pastel', 'minimal_lines'];
  const defaultOrnament = DEFAULT_ORNAMENT_FOR_PALETTE[paletteKey] || 'botanical_leaves';
  const ornamentBaseIdx = Math.max(0, ornamentChoices.indexOf(defaultOrnament));
  const ornamentTheme = ornamentChoices[(ornamentBaseIdx + seed) % ornamentChoices.length];

  const fontPair = VI_FONT_PAIRINGS[seed % VI_FONT_PAIRINGS.length];

  return {
    paletteKey,
    palette: chosenPal,
    tonalHint: chosenPal.tonalHint,
    layoutVariant,
    sectionOrder,
    ornamentTheme,
    scriptFont: fontPair.script,
    serifFont: fontPair.serif,
  };
}

function detectPaletteKey(req: AiDesignRequest): string {
  if (req.stylePreset && AI_COLOR_PALETTES[req.stylePreset]) {
    return req.stylePreset;
  }
  const prompt = (req.prompt || '').toLowerCase();
  if (prompt.includes('báo') || prompt.includes('gazette') || prompt.includes('retro')) return 'newspaper_gazette';
  if (prompt.includes('ngọc lục bảo') || prompt.includes('emerald') || prompt.includes('old money')) return 'emerald_old_money';
  if (prompt.includes('anh đào') || prompt.includes('sakura') || prompt.includes('phấn hồng')) return 'blush_sakura';
  if (prompt.includes('truyền thống') || prompt.includes('sơn mài') || prompt.includes('song hỷ') || prompt.includes('áo dài')) return 'viet_heritage';
  if (prompt.includes('biển') || prompt.includes('amalfi') || prompt.includes('xanh dương')) return 'coastal_amalfi';
  if (prompt.includes('champagne') || prompt.includes('taupe') || prompt.includes('quiet luxury')) return 'quiet_luxury';
  if (prompt.includes('đỏ') || prompt.includes('burgundy') || prompt.includes('hoàng gia')) return 'royal_burgundy';
  if (prompt.includes('rêu') || prompt.includes('botanical') || prompt.includes('sân vườn')) return 'sage_botanical';
  if (prompt.includes('tối giản') || prompt.includes('paris') || prompt.includes('minimal')) return 'minimal_parisian';
  if (prompt.includes('cam') || prompt.includes('sunset') || prompt.includes('boho')) return 'terracotta_sunset';
  if (prompt.includes('navy') || prompt.includes('đêm') || prompt.includes('ngân hà')) return 'midnight_navy';
  return 'korean_pastel';
}

interface ComposeOptions {
  groom: string;
  bride: string;
  isoDate: string;
  pDay: number;
  pMonth: number;
  pYear: number;
  weddingDateStr: string;
  venue: string;
  palette: AiPaletteSpec;
  layoutVariant: AiLayoutVariant;
  sectionOrder: AiSectionOrder;
  customSectionSequence?: AiMiddleSectionKey[];
  ornamentTheme: AiOrnamentTheme;
  scriptFont: string;
  serifFont: string;
  variationSeed?: number;
  copy: {
    templateName: string;
    description: string;
    heroTitle: string;
    subtitleTag: string;
    s2Title: string;
    s2GuestTag: string;
    wording: string;
    s3Title: string;
    s4Title: string;
    s5Title: string;
    s6Title: string;
    closingQuote: string;
  };
}

function buildHeroOrnamentDecorations(
  layoutVariant: AiLayoutVariant,
  ornamentTheme: AiOrnamentTheme,
  accent: string,
  cardBg: string,
  ts: number
): CanvasElement[] {
  const decors: CanvasElement[] = [];

  if (ornamentTheme === 'royal_emblem') {
    decors.push(
      {
        id: `ai-decor-emblem-top-${ts}`,
        type: 'graphic',
        x: 232,
        y: layoutVariant === 'newspaper_gazette' ? 20 : 136,
        width: 36,
        height: 36,
        rotation: 0,
        zIndex: 13,
        opacity: 0.95,
        src: PAGE_ORNAMENT_URLS.songHyEmblem,
        objectFit: 'contain',
      },
      {
        id: `ai-decor-corner-tl-${ts}`,
        type: 'graphic',
        x: -10,
        y: 8,
        width: 112,
        height: 112,
        rotation: 0,
        zIndex: 6,
        opacity: 0.72,
        src: PAGE_ORNAMENT_URLS.floralCornerGold,
        objectFit: 'contain',
      },
      {
        id: `ai-decor-corner-br-${ts}`,
        type: 'graphic',
        x: 396,
        y: 590,
        width: 112,
        height: 112,
        rotation: 180,
        zIndex: 6,
        opacity: 0.72,
        src: PAGE_ORNAMENT_URLS.floralCornerGold,
        objectFit: 'contain',
      }
    );
  } else if (ornamentTheme === 'floral_pastel') {
    decors.push(
      {
        id: `ai-decor-floral-tl-${ts}`,
        type: 'graphic',
        x: -24,
        y: -14,
        width: 158,
        height: 158,
        rotation: 12,
        zIndex: 7,
        opacity: 0.9,
        src: PAGE_ORNAMENT_URLS.floralSprayCorner,
        objectFit: 'contain',
      },
      {
        id: `ai-decor-floral-br-${ts}`,
        type: 'graphic',
        x: 374,
        y: 515,
        width: 140,
        height: 150,
        rotation: -14,
        zIndex: 9,
        opacity: 0.9,
        src: PAGE_ORNAMENT_URLS.floralLeafCorner,
        objectFit: 'contain',
      }
    );
  } else if (ornamentTheme === 'botanical_leaves') {
    decors.push(
      {
        id: `ai-decor-leaf-left-${ts}`,
        type: 'graphic',
        x: 20,
        y: 196,
        width: 78,
        height: 168,
        rotation: -6,
        zIndex: 9,
        opacity: 0.95,
        src: PAGE_ORNAMENT_URLS.archLeafLeft,
        objectFit: 'contain',
      },
      {
        id: `ai-decor-leaf-right-${ts}`,
        type: 'graphic',
        x: 398,
        y: 440,
        width: 76,
        height: 165,
        rotation: 4,
        zIndex: 9,
        opacity: 0.95,
        src: PAGE_ORNAMENT_URLS.archLeafRight,
        objectFit: 'contain',
      }
    );
  } else {
    decors.push(
      {
        id: `ai-decor-svg-corner-tl-${ts}`,
        type: 'shape',
        shapeType: 'custom_svg',
        x: 22,
        y: 22,
        width: 42,
        height: 42,
        rotation: 0,
        zIndex: 7,
        opacity: 0.72,
        fillColor: 'none',
        borderColor: accent,
        borderWidth: 2,
        svgPath: 'M10 90 L10 10 L90 10',
        viewBox: '0 0 100 100',
      } as CanvasElement,
      {
        id: `ai-decor-svg-corner-br-${ts}`,
        type: 'shape',
        shapeType: 'custom_svg',
        x: 436,
        y: 782,
        width: 42,
        height: 42,
        rotation: 0,
        zIndex: 7,
        opacity: 0.72,
        fillColor: 'none',
        borderColor: accent,
        borderWidth: 2,
        svgPath: 'M90 10 L90 90 L10 90',
        viewBox: '0 0 100 100',
      } as CanvasElement
    );
  }

  // Architectural borders & plates per hero layoutVariant
  if (layoutVariant === 'editorial_arch') {
    decors.push({
      id: `ai-shape-arch-frame-${ts}`,
      type: 'shape',
      shapeType: 'rectangle',
      x: 47,
      y: 154,
      width: 406,
      height: 501,
      rotation: 0,
      zIndex: 2,
      opacity: 0.78,
      fillColor: 'transparent',
      borderColor: accent,
      borderWidth: 1,
      borderRadius: 203,
    });
  } else if (layoutVariant === 'full_bleed_cinema') {
    decors.push(
      {
        id: `ai-shape-hero-scrim-${ts}`,
        type: 'shape',
        shapeType: 'rectangle',
        x: 0,
        y: 0,
        width: 500,
        height: 158,
        rotation: 0,
        zIndex: 5,
        opacity: 0.45,
        fillColor: '#140E0D',
        borderWidth: 0,
      },
      {
        id: `ai-shape-hero-plate-${ts}`,
        type: 'shape',
        shapeType: 'rectangle',
        x: 24,
        y: 598,
        width: 452,
        height: 205,
        rotation: 0,
        zIndex: 6,
        opacity: 0.94,
        fillColor: cardBg,
        borderColor: accent,
        borderWidth: 1,
        borderRadius: 20,
        shadow: { enabled: true, color: 'rgba(0,0,0,0.16)', blur: 20, x: 0, y: 8 },
      }
    );
  } else if (layoutVariant === 'split_magazine') {
    decors.push(
      {
        id: `ai-shape-mag-outline-${ts}`,
        type: 'shape',
        shapeType: 'rectangle',
        x: 78,
        y: 168,
        width: 376,
        height: 458,
        rotation: 0,
        zIndex: 2,
        opacity: 0.85,
        fillColor: 'transparent',
        borderColor: accent,
        borderWidth: 2,
        borderRadius: 6,
      },
      {
        id: `ai-img-mag-inset-${ts}`,
        type: 'image',
        x: 22,
        y: 475,
        width: 145,
        height: 185,
        rotation: -4,
        zIndex: 10,
        opacity: 1,
        src: WEDDING_SAMPLE_IMAGES[4] || '/assets/wedding/samples/sample_05.jpg',
        borderRadius: 8,
        objectFit: 'cover',
        shadow: { enabled: true, color: 'rgba(0,0,0,0.22)', blur: 18, x: 0, y: 8 },
      }
    );
  } else if (layoutVariant === 'floral_classic') {
    decors.push(
      {
        id: `ai-shape-outer-frame-${ts}`,
        type: 'shape',
        shapeType: 'rectangle',
        x: 16,
        y: 16,
        width: 468,
        height: 814,
        rotation: 0,
        zIndex: 1,
        opacity: 0.72,
        fillColor: 'transparent',
        borderColor: accent,
        borderWidth: 2,
        borderRadius: 20,
      },
      {
        id: `ai-shape-inner-frame-${ts}`,
        type: 'shape',
        shapeType: 'rectangle',
        x: 24,
        y: 24,
        width: 452,
        height: 798,
        rotation: 0,
        zIndex: 1,
        opacity: 0.42,
        fillColor: 'transparent',
        borderColor: accent,
        borderWidth: 1,
        borderRadius: 16,
      }
    );
  } else if (layoutVariant === 'newspaper_gazette') {
    decors.push(
      {
        id: `ai-shape-gazette-top-rule-${ts}`,
        type: 'shape',
        shapeType: 'line',
        x: 28,
        y: 28,
        width: 444,
        height: 3,
        rotation: 0,
        zIndex: 8,
        opacity: 0.9,
        fillColor: accent,
        borderWidth: 2,
      },
      {
        id: `ai-shape-gazette-sub-rule-${ts}`,
        type: 'shape',
        shapeType: 'line',
        x: 28,
        y: 150,
        width: 444,
        height: 2,
        rotation: 0,
        zIndex: 8,
        opacity: 0.85,
        fillColor: accent,
        borderWidth: 1,
      },
      {
        id: `ai-shape-gazette-sidebox-${ts}`,
        type: 'shape',
        shapeType: 'rectangle',
        x: 326,
        y: 174,
        width: 146,
        height: 455,
        rotation: 0,
        zIndex: 3,
        opacity: 0.92,
        fillColor: cardBg,
        borderColor: accent,
        borderWidth: 1,
        borderRadius: 4,
      },
      {
        id: `ai-text-gazette-meta-${ts}`,
        type: 'text',
        x: 336,
        y: 205,
        width: 126,
        height: 180,
        rotation: 0,
        zIndex: 11,
        opacity: 1,
        text: 'EDITION NO. 01\nSPECIAL ISSUE\n\nSAVE THE DATE\nLOVE STORY\nCHRONICLE',
        fontFamily: 'Playfair Display',
        fontSize: 11,
        fontWeight: '700',
        lineHeight: 1.75,
        color: accent,
        textAlign: 'center',
        letterSpacing: 2,
      },
      {
        id: `ai-shape-gazette-bottom-rule-${ts}`,
        type: 'shape',
        shapeType: 'line',
        x: 28,
        y: 650,
        width: 444,
        height: 2,
        rotation: 0,
        zIndex: 8,
        opacity: 0.8,
        fillColor: accent,
        borderWidth: 1,
      }
    );
  } else if (layoutVariant === 'dual_portrait_card') {
    decors.push(
      {
        id: `ai-shape-dual-frame-${ts}`,
        type: 'shape',
        shapeType: 'rectangle',
        x: 22,
        y: 158,
        width: 456,
        height: 486,
        rotation: 0,
        zIndex: 2,
        opacity: 0.65,
        fillColor: cardBg,
        borderColor: accent,
        borderWidth: 1,
        borderRadius: 18,
      },
      {
        id: `ai-img-dual-bride-${ts}`,
        type: 'image',
        x: 260,
        y: 180,
        width: 198,
        height: 425,
        rotation: 0,
        zIndex: 5,
        opacity: 1,
        src: WEDDING_SAMPLE_IMAGES[1] || '/assets/wedding/samples/sample_02.jpg',
        borderRadius: 14,
        objectFit: 'cover',
        shadow: { enabled: true, color: 'rgba(0,0,0,0.14)', blur: 16, x: 0, y: 8 },
      },
      {
        id: `ai-shape-dual-center-line-${ts}`,
        type: 'shape',
        shapeType: 'line',
        x: 40,
        y: 625,
        width: 420,
        height: 1,
        rotation: 0,
        zIndex: 8,
        opacity: 0.55,
        fillColor: accent,
        borderWidth: 1,
      }
    );
  } else if (layoutVariant === 'polaroid_scrapbook') {
    decors.push(
      {
        id: `ai-shape-polaroid-card-${ts}`,
        type: 'shape',
        shapeType: 'rectangle',
        x: 56,
        y: 154,
        width: 388,
        height: 482,
        rotation: -2,
        zIndex: 3,
        opacity: 1,
        fillColor: '#FFFFFF',
        borderColor: accent,
        borderWidth: 1,
        borderRadius: 6,
        shadow: { enabled: true, color: 'rgba(0,0,0,0.16)', blur: 24, x: 0, y: 12 },
      },
      {
        id: `ai-shape-washi-tl-${ts}`,
        type: 'shape',
        shapeType: 'rectangle',
        x: 84,
        y: 138,
        width: 92,
        height: 24,
        rotation: -18,
        zIndex: 11,
        opacity: 0.72,
        fillColor: accent,
        borderWidth: 0,
        borderRadius: 2,
      },
      {
        id: `ai-shape-washi-br-${ts}`,
        type: 'shape',
        shapeType: 'rectangle',
        x: 334,
        y: 616,
        width: 88,
        height: 24,
        rotation: -14,
        zIndex: 11,
        opacity: 0.72,
        fillColor: accent,
        borderWidth: 0,
        borderRadius: 2,
      }
    );
  } else if (layoutVariant === 'circle_medallion') {
    decors.push(
      {
        id: `ai-shape-medallion-outer-${ts}`,
        type: 'shape',
        shapeType: 'circle',
        x: 68,
        y: 186,
        width: 364,
        height: 364,
        rotation: 0,
        zIndex: 2,
        opacity: 0.78,
        fillColor: 'transparent',
        borderColor: accent,
        borderWidth: 2,
      },
      {
        id: `ai-shape-medallion-inner-${ts}`,
        type: 'shape',
        shapeType: 'circle',
        x: 78,
        y: 196,
        width: 344,
        height: 344,
        rotation: 0,
        zIndex: 2,
        opacity: 0.4,
        fillColor: 'transparent',
        borderColor: accent,
        borderWidth: 1,
      }
    );
  } else if (layoutVariant === 'luxury_monogram') {
    decors.push(
      {
        id: `ai-shape-mono-border-${ts}`,
        type: 'shape',
        shapeType: 'rectangle',
        x: 24,
        y: 20,
        width: 452,
        height: 804,
        rotation: 0,
        zIndex: 1,
        opacity: 0.85,
        fillColor: cardBg,
        borderColor: accent,
        borderWidth: 2,
        borderRadius: 12,
      },
      {
        id: `ai-shape-mono-crest-${ts}`,
        type: 'shape',
        shapeType: 'circle',
        x: 214,
        y: 42,
        width: 72,
        height: 72,
        rotation: 0,
        zIndex: 7,
        opacity: 0.9,
        fillColor: 'transparent',
        borderColor: accent,
        borderWidth: 1,
      }
    );
  } else if (layoutVariant === 'korean_typo_poster') {
    decors.push(
      {
        id: `ai-shape-kr-pillar-${ts}`,
        type: 'shape',
        shapeType: 'rectangle',
        x: 22,
        y: 158,
        width: 122,
        height: 468,
        rotation: 0,
        zIndex: 3,
        opacity: 0.72,
        fillColor: cardBg,
        borderColor: accent,
        borderWidth: 1,
        borderRadius: 14,
      },
      {
        id: `ai-text-kr-side-${ts}`,
        type: 'text',
        x: 28,
        y: 280,
        width: 110,
        height: 220,
        rotation: 0,
        zIndex: 10,
        opacity: 0.9,
        text: 'WEDDING\nDAY\n•\nFOREVER\nBEGINS',
        fontFamily: 'Playfair Display',
        fontSize: 12,
        fontWeight: '700',
        lineHeight: 1.9,
        letterSpacing: 3,
        color: accent,
        textAlign: 'center',
      }
    );
  } else if (layoutVariant === 'triptych_mosaic') {
    decors.push(
      {
        id: `ai-img-trip-left-${ts}`,
        type: 'image',
        x: 26,
        y: 196,
        width: 116,
        height: 204,
        rotation: 0,
        zIndex: 4,
        opacity: 1,
        src: WEDDING_SAMPLE_IMAGES[3] || '/assets/wedding/samples/sample_04.jpg',
        borderRadius: 14,
        objectFit: 'cover',
        shadow: { enabled: true, color: 'rgba(0,0,0,0.14)', blur: 12, x: 0, y: 6 },
      },
      {
        id: `ai-img-trip-right-${ts}`,
        type: 'image',
        x: 358,
        y: 368,
        width: 116,
        height: 204,
        rotation: 0,
        zIndex: 4,
        opacity: 1,
        src: WEDDING_SAMPLE_IMAGES[5] || '/assets/wedding/samples/sample_06.jpg',
        borderRadius: 14,
        objectFit: 'cover',
        shadow: { enabled: true, color: 'rgba(0,0,0,0.14)', blur: 12, x: 0, y: 6 },
      }
    );
  } else if (layoutVariant === 'passport_boarding') {
    decors.push(
      {
        id: `ai-shape-pass-card-${ts}`,
        type: 'shape',
        shapeType: 'rectangle',
        x: 24,
        y: 26,
        width: 452,
        height: 786,
        rotation: 0,
        zIndex: 1,
        opacity: 0.95,
        fillColor: cardBg,
        borderColor: accent,
        borderWidth: 2,
        borderRadius: 20,
        shadow: { enabled: true, color: 'rgba(0,0,0,0.1)', blur: 20, x: 0, y: 8 },
      },
      {
        id: `ai-shape-pass-perforation-${ts}`,
        type: 'shape',
        shapeType: 'line',
        x: 42,
        y: 622,
        width: 416,
        height: 2,
        rotation: 0,
        zIndex: 8,
        opacity: 0.7,
        fillColor: accent,
        borderWidth: 1,
      },
      {
        id: `ai-text-pass-code-${ts}`,
        type: 'text',
        x: 42,
        y: 590,
        width: 416,
        height: 24,
        rotation: 0,
        zIndex: 11,
        opacity: 0.9,
        text: 'BOARDING PASS  •  SEAT: VIP  •  LOVE → FOREVER',
        fontFamily: 'Playfair Display',
        fontSize: 10,
        fontWeight: '700',
        letterSpacing: 3,
        color: accent,
        textAlign: 'center',
      }
    );
  }

  return decors;
}

/**
 * Dynamic layout engine guaranteeing zero vertical overlap regardless of layoutVariant or sectionOrder.
 */
function composeTemplateElements(opts: ComposeOptions): { elements: CanvasElement[]; canvasHeight: number } {
  const {
    groom,
    bride,
    isoDate,
    pDay,
    pMonth,
    pYear,
    weddingDateStr,
    venue,
    palette,
    layoutVariant,
    sectionOrder,
    customSectionSequence,
    ornamentTheme,
    scriptFont,
    serifFont,
    variationSeed = 0,
    copy,
  } = opts;

  const ts = Date.now();
  const elements: CanvasElement[] = [];
  const sampleCount = Math.max(1, WEDDING_SAMPLE_IMAGES.length);
  const pickSample = (idx: number, fallback: string) =>
    WEDDING_SAMPLE_IMAGES[(idx + variationSeed * 2) % sampleCount] || fallback;
  const foilChoices: Array<CanvasElement['foilEffect']> = ['gold', 'champagne', 'rosegold', 'silver', 'none'];
  const defaultHeroFoil: CanvasElement['foilEffect'] =
    layoutVariant === 'newspaper_gazette' || layoutVariant === 'korean_typo_poster'
      ? 'none'
      : foilChoices[variationSeed % 3];

  // ==========================================================
  // 1. HERO SCREEN (Fixed 0..840px, layout-variant tailored)
  // ==========================================================
  elements.push(...buildHeroOrnamentDecorations(layoutVariant, ornamentTheme, palette.accent, palette.cardBg, ts));

  const coupleText = `${groom}  &  ${bride}`;
  const coupleFontSize = coupleText.length > 26 ? 32 : 38;
  const heroTitleSize = copy.heroTitle.length > 16 ? 42 : 52;

  let heroTitleEl: CanvasElement = {
    id: `ai-text-hero-title-${ts}`,
    type: 'text',
    x: 20,
    y: 34,
    width: 460,
    height: 68,
    rotation: 0,
    zIndex: 12,
    opacity: 1,
    text: copy.heroTitle,
    fontFamily: scriptFont,
    fontSize: heroTitleSize,
    lineHeight: 1.15,
    color: palette.accent,
    textAlign: 'center',
    foilEffect: defaultHeroFoil,
    continuousAnimation: { type: 'floating', duration: 2.4, delay: 0 },
  };

  let heroSubEl: CanvasElement = {
    id: `ai-text-hero-sub-${ts}`,
    type: 'text',
    x: 105,
    y: 112,
    width: 290,
    height: 30,
    rotation: 0,
    zIndex: 12,
    opacity: 1,
    text: copy.subtitleTag.toUpperCase(),
    fontFamily: serifFont,
    fontSize: 13,
    fontWeight: '700',
    color: palette.secondaryText,
    textAlign: 'center',
    letterSpacing: 5,
  };

  let coverImgEl: CanvasElement = {
    id: `ai-img-cover-${ts}-3`,
    type: 'image',
    x: 55,
    y: 162,
    width: 390,
    height: 485,
    rotation: 0,
    zIndex: 4,
    opacity: 1,
    src: pickSample(0, '/assets/wedding/samples/sample_01.jpg'),
    borderRadius: 195,
    objectFit: 'cover',
    shadow: { enabled: true, color: 'rgba(60,40,30,0.16)', blur: 20, x: 0, y: 10 },
  };

  let coupleHeroEl: CanvasElement = {
    id: `ai-text-couple-hero-${ts}-4`,
    type: 'text',
    x: 20,
    y: 668,
    width: 460,
    height: 86,
    rotation: 0,
    zIndex: 12,
    opacity: 1,
    text: coupleText,
    fontFamily: scriptFont,
    fontSize: coupleFontSize,
    lineHeight: 1.2,
    fontWeight: '600',
    color: palette.primaryText,
    textAlign: 'center',
    foilEffect: variationSeed % 2 === 1 ? 'none' : defaultHeroFoil,
  };

  let dateHeroEl: CanvasElement = {
    id: `ai-text-date-hero-${ts}-5`,
    type: 'text',
    x: 40,
    y: 772,
    width: 420,
    height: 30,
    rotation: 0,
    zIndex: 12,
    opacity: 1,
    text: `♥  ${weddingDateStr}  ♥`,
    fontFamily: serifFont,
    fontSize: 14,
    fontWeight: '600',
    color: palette.accent,
    textAlign: 'center',
    letterSpacing: 3,
  };

  if (layoutVariant === 'full_bleed_cinema') {
    heroTitleEl = { ...heroTitleEl, y: 28, color: '#FFFFFF' };
    heroSubEl = { ...heroSubEl, y: 104, color: '#FDE68A' };
    coverImgEl = { ...coverImgEl, x: 0, y: 0, width: 500, height: 590, borderRadius: 0, zIndex: 2 };
    coupleHeroEl = { ...coupleHeroEl, y: 618 };
    dateHeroEl = { ...dateHeroEl, y: 734 };
  } else if (layoutVariant === 'split_magazine') {
    heroTitleEl = { ...heroTitleEl, x: 28, y: 30, width: 444, textAlign: 'left', fontSize: Math.min(heroTitleSize, 46) };
    heroSubEl = { ...heroSubEl, x: 30, y: 102, width: 320, textAlign: 'left' };
    coverImgEl = { ...coverImgEl, x: 94, y: 152, width: 376, height: 458, borderRadius: 6 };
    coupleHeroEl = { ...coupleHeroEl, x: 30, y: 668, width: 440, textAlign: 'right', fontSize: Math.min(coupleFontSize, 36) };
    dateHeroEl = { ...dateHeroEl, x: 30, y: 768, width: 440, textAlign: 'right' };
  } else if (layoutVariant === 'floral_classic') {
    coverImgEl = { ...coverImgEl, x: 58, y: 184, width: 384, height: 456, borderRadius: 28 };
  } else if (layoutVariant === 'newspaper_gazette') {
    heroTitleEl = { ...heroTitleEl, x: 28, y: 44, width: 444, fontFamily: serifFont, fontSize: 34, fontWeight: '700', letterSpacing: 3, foilEffect: 'none' };
    heroSubEl = { ...heroSubEl, x: 28, y: 112, width: 444, fontSize: 11, letterSpacing: 6 };
    coverImgEl = { ...coverImgEl, x: 28, y: 174, width: 284, height: 455, borderRadius: 4 };
    coupleHeroEl = { ...coupleHeroEl, x: 28, y: 664, width: 444, fontFamily: serifFont, fontSize: 30, foilEffect: 'none' };
    dateHeroEl = { ...dateHeroEl, x: 28, y: 762, width: 444 };
  } else if (layoutVariant === 'dual_portrait_card') {
    coverImgEl = { ...coverImgEl, x: 42, y: 180, width: 198, height: 425, borderRadius: 14, zIndex: 5 };
    heroSubEl = { ...heroSubEl, x: 90, y: 108, width: 320 };
  } else if (layoutVariant === 'polaroid_scrapbook') {
    heroTitleEl = { ...heroTitleEl, y: 26, fontSize: 44 };
    heroSubEl = { ...heroSubEl, y: 94 };
    coverImgEl = { ...coverImgEl, x: 74, y: 172, width: 352, height: 374, rotation: -2, borderRadius: 4, zIndex: 5 };
    coupleHeroEl = { ...coupleHeroEl, y: 562, fontSize: 30, zIndex: 12 };
    dateHeroEl = { ...dateHeroEl, y: 696 };
  } else if (layoutVariant === 'circle_medallion') {
    heroTitleEl = { ...heroTitleEl, y: 38, height: 110, isCurved: true, curvature: 42, fontSize: 36 };
    heroSubEl = { ...heroSubEl, y: 142 };
    coverImgEl = { ...coverImgEl, x: 90, y: 208, width: 320, height: 320, borderRadius: 160, zIndex: 5 };
    coupleHeroEl = { ...coupleHeroEl, y: 590 };
    dateHeroEl = { ...dateHeroEl, y: 692 };
  } else if (layoutVariant === 'luxury_monogram') {
    const monogram = `${(groom[0] || 'G').toUpperCase()} & ${(bride[0] || 'B').toUpperCase()}`;
    heroTitleEl = { ...heroTitleEl, x: 185, y: 56, width: 130, height: 46, text: monogram, fontFamily: serifFont, fontSize: 22, fontWeight: '700', letterSpacing: 2 };
    heroSubEl = { ...heroSubEl, y: 124 };
    coverImgEl = { ...coverImgEl, x: 64, y: 172, width: 372, height: 454, borderRadius: 12, zIndex: 5 };
    coupleHeroEl = { ...coupleHeroEl, y: 648 };
    dateHeroEl = { ...dateHeroEl, y: 748 };
  } else if (layoutVariant === 'korean_typo_poster') {
    heroTitleEl = { ...heroTitleEl, x: 24, y: 32, width: 452, textAlign: 'left', fontFamily: serifFont, fontSize: 40, fontWeight: '700', foilEffect: 'none' };
    heroSubEl = { ...heroSubEl, x: 26, y: 106, width: 320, textAlign: 'left' };
    coverImgEl = { ...coverImgEl, x: 158, y: 158, width: 318, height: 468, borderRadius: 14, zIndex: 5 };
    coupleHeroEl = { ...coupleHeroEl, x: 24, y: 656, width: 452, textAlign: 'left', foilEffect: 'none' };
    dateHeroEl = { ...dateHeroEl, x: 24, y: 752, width: 452, textAlign: 'left' };
  } else if (layoutVariant === 'triptych_mosaic') {
    heroTitleEl = { ...heroTitleEl, y: 28, fontSize: 44 };
    heroSubEl = { ...heroSubEl, y: 98 };
    coverImgEl = { ...coverImgEl, x: 154, y: 156, width: 192, height: 446, borderRadius: 20, zIndex: 5 };
    coupleHeroEl = { ...coupleHeroEl, y: 632 };
    dateHeroEl = { ...dateHeroEl, y: 734 };
  } else if (layoutVariant === 'passport_boarding') {
    heroTitleEl = { ...heroTitleEl, y: 42, fontFamily: serifFont, fontSize: 30, fontWeight: '700', letterSpacing: 4, foilEffect: 'none' };
    heroSubEl = { ...heroSubEl, y: 102 };
    coverImgEl = { ...coverImgEl, x: 56, y: 154, width: 388, height: 416, borderRadius: 16, zIndex: 5 };
    coupleHeroEl = { ...coupleHeroEl, y: 644, fontSize: 32 };
    dateHeroEl = { ...dateHeroEl, y: 742 };
  }

  // Symmetric subtitle bars (skip for left-aligned / gazette / monogram / boarding variants)
  if (
    layoutVariant !== 'split_magazine' &&
    layoutVariant !== 'newspaper_gazette' &&
    layoutVariant !== 'korean_typo_poster' &&
    layoutVariant !== 'luxury_monogram'
  ) {
    elements.push(
      {
        id: `ai-decor-sub-line-l-${ts}`,
        type: 'shape',
        shapeType: 'line',
        x: 36,
        y: (heroSubEl.y || 112) + 14,
        width: 56,
        height: 2,
        rotation: 0,
        zIndex: 8,
        opacity: 0.72,
        fillColor: palette.accent,
        borderWidth: 1,
      },
      {
        id: `ai-decor-sub-line-r-${ts}`,
        type: 'shape',
        shapeType: 'line',
        x: 408,
        y: (heroSubEl.y || 112) + 14,
        width: 56,
        height: 2,
        rotation: 0,
        zIndex: 8,
        opacity: 0.72,
        fillColor: palette.accent,
        borderWidth: 1,
      }
    );
  }

  elements.push(heroTitleEl, heroSubEl, coverImgEl, coupleHeroEl, dateHeroEl);

  // ==========================================================
  // 2. DYNAMIC ORDERED MIDDLE SECTIONS (Guaranteed zero overlap)
  // ==========================================================
  let cursorY = 828;

  const dividerUrls = [
    PAGE_ORNAMENT_URLS.svgDividerFlourish,
    PAGE_ORNAMENT_URLS.svgHeartFlourish,
    PAGE_ORNAMENT_URLS.svgCrest,
  ];
  let dividerIdx = 0;

  const pushDivider = (idx: number) => {
    if (idx % 2 === 0) {
      const src = dividerUrls[dividerIdx % dividerUrls.length];
      dividerIdx++;
      elements.push({
        id: `ai-decor-divider-${idx}-${ts}`,
        type: 'graphic',
        x: 210,
        y: cursorY,
        width: 80,
        height: 44,
        rotation: 0,
        zIndex: 8,
        opacity: 0.78,
        src,
        objectFit: 'contain',
      });
      cursorY += 56;
    } else {
      elements.push({
        id: `ai-decor-line-${idx}-${ts}`,
        type: 'shape',
        shapeType: 'line',
        x: 170,
        y: cursorY + 12,
        width: 160,
        height: 2,
        rotation: 0,
        zIndex: 8,
        opacity: 0.6,
        fillColor: palette.accent,
        borderWidth: 1,
      });
      cursorY += 36;
    }
  };

  const calendarStyleMap: Record<AiLayoutVariant, string> = {
    editorial_arch: 'glassmorphism',
    full_bleed_cinema: 'minimal-strip',
    split_magazine: 'classic-grid',
    floral_classic: 'vintage-postcard',
    newspaper_gazette: 'minimal-strip',
    dual_portrait_card: 'classic-grid',
    polaroid_scrapbook: 'polaroid-torn',
    circle_medallion: 'heart-handdrawn',
    luxury_monogram: 'arch-mirror',
    korean_typo_poster: 'swiss-minimal',
    triptych_mosaic: 'frosted-glass',
    passport_boarding: 'ticket-pass',
  };
  const calendarAltPool = [
    'glassmorphism',
    'arch-mirror',
    'editorial-poster',
    'classic-grid',
    'swiss-minimal',
    'vintage-postcard',
    'frosted-glass',
    'heart-handdrawn',
  ];
  const countdownStylePool = ['boxes', 'editorial-split', 'minimal', 'circles', 'glass'];
  const effectiveCalendarStyle =
    variationSeed === 0
      ? calendarStyleMap[layoutVariant]
      : calendarAltPool[(calendarAltPool.indexOf(calendarStyleMap[layoutVariant]) + variationSeed + 7) % calendarAltPool.length] ||
        calendarStyleMap[layoutVariant];
  const effectiveCountdownStyle = countdownStylePool[variationSeed % countdownStylePool.length];
  const albumLayoutMap: Record<AiLayoutVariant, string> = {
    editorial_arch: 'arch-gallery',
    full_bleed_cinema: 'filmstrip-cinema',
    split_magazine: 'bento-spotlight',
    floral_classic: 'masonry',
    newspaper_gazette: 'filmstrip-cinema',
    dual_portrait_card: 'bento-spotlight',
    polaroid_scrapbook: 'polaroid-scatter',
    circle_medallion: 'coverflow-stack',
    luxury_monogram: 'coverflow-stack',
    korean_typo_poster: 'arch-gallery',
    triptych_mosaic: 'bento-spotlight',
    passport_boarding: 'polaroid-scatter',
  };
  const albumAltPool = [
    'bento-spotlight',
    'polaroid-scatter',
    'coverflow-stack',
    'arch-gallery',
    'filmstrip-cinema',
    'masonry',
    'slideshow',
    'grid-3',
  ];
  const effectiveAlbumLayout =
    variationSeed === 0
      ? albumLayoutMap[layoutVariant]
      : albumAltPool[(albumAltPool.indexOf(albumLayoutMap[layoutVariant]) + variationSeed + 3) % albumAltPool.length] ||
        albumLayoutMap[layoutVariant];
  const effectiveAlbumEffect = (['ken-burns', 'stagger-float', 'shimmer-sweep', 'tilt-sway'] as const)[
    variationSeed % 4
  ];

  const validCustomSequence = Array.isArray(customSectionSequence)
    ? customSectionSequence.filter((key) => VALID_MIDDLE_SECTIONS.includes(key))
    : [];
  const sequence =
    validCustomSequence.length > 0
      ? validCustomSequence
      : SECTION_SEQUENCE_MAP[sectionOrder] || SECTION_SEQUENCE_MAP.classic_story;

  sequence.forEach((secKey, idx) => {
    pushDivider(idx);

    if (secKey === 'invite') {
      const blockStart = cursorY;
      if (layoutVariant === 'editorial_arch' || layoutVariant === 'floral_classic') {
        elements.push({
          id: `ai-shape-s2-card-${ts}`,
          type: 'shape',
          shapeType: 'rectangle',
          x: 24,
          y: blockStart - 8,
          width: 452,
          height: 472,
          rotation: 0,
          zIndex: 1,
          opacity: layoutVariant === 'floral_classic' ? 0.92 : 0.58,
          fillColor: palette.cardBg,
          borderColor: palette.accent,
          borderWidth: 1,
          borderRadius: 24,
        });
      }

      elements.push(
        {
          id: `ai-text-s2-title-${ts}-6`,
          type: 'text',
          x: 20,
          y: cursorY,
          width: 460,
          height: 36,
          rotation: 0,
          zIndex: 10,
          opacity: 1,
          text: copy.s2Title.toUpperCase(),
          fontFamily: serifFont,
          fontSize: 21,
          fontWeight: '700',
          color: palette.primaryText,
          textAlign: 'center',
          letterSpacing: 4,
        },
        {
          id: `ai-text-s2-guest-${ts}-7`,
          type: 'text',
          x: 20,
          y: cursorY + 42,
          width: 460,
          height: 42,
          rotation: 0,
          zIndex: 10,
          opacity: 1,
          text: copy.s2GuestTag,
          fontFamily: scriptFont,
          fontSize: 32,
          color: palette.accent,
          textAlign: 'center',
        },
        {
          id: `ai-text-invitation-body-${ts}`,
          type: 'text',
          x: 45,
          y: cursorY + 94,
          width: 410,
          height: 112,
          rotation: 0,
          zIndex: 10,
          opacity: 1,
          text: copy.wording,
          fontFamily: 'Be Vietnam Pro',
          fontSize: 13,
          lineHeight: 1.6,
          color: palette.secondaryText,
          textAlign: 'center',
        },
        {
          id: `ai-widget-parents-${ts}`,
          type: 'widget',
          widgetType: 'family_info',
          x: 35,
          y: cursorY + 218,
          width: 430,
          height: 225,
          rotation: 0,
          zIndex: 5,
          opacity: 1,
          widgetConfig: {
            backgroundColor: 'transparent',
            borderWidth: 0,
            accentColor: palette.accent,
          },
        }
      );

      // Vary second-screen couple photo arrangement by layoutVariant!
      const photoTop = cursorY + 468;
      if (layoutVariant === 'split_magazine' || layoutVariant === 'newspaper_gazette') {
        // Two side-by-side Groom & Bride portraits (like premium catalog templates)
        elements.push(
          {
            id: `ai-img-s2-photo-${ts}-10`,
            type: 'image',
            x: 38,
            y: photoTop,
            width: 202,
            height: 265,
            rotation: -2,
            zIndex: 4,
            opacity: 1,
            src: pickSample(1, '/assets/wedding/samples/sample_02.jpg'),
            borderRadius: 12,
            objectFit: 'cover',
            shadow: { enabled: true, color: 'rgba(0,0,0,0.14)', blur: 14, x: 0, y: 6 },
          },
          {
            id: `ai-img-s2-photo-b-${ts}-10b`,
            type: 'image',
            x: 260,
            y: photoTop + 14,
            width: 202,
            height: 265,
            rotation: 2,
            zIndex: 4,
            opacity: 1,
            src: pickSample(2, '/assets/wedding/samples/sample_03.jpg'),
            borderRadius: 12,
            objectFit: 'cover',
            shadow: { enabled: true, color: 'rgba(0,0,0,0.14)', blur: 14, x: 0, y: 6 },
          }
        );
        cursorY = photoTop + 300;
      } else {
        const isArch = layoutVariant === 'editorial_arch';
        const isFull = layoutVariant === 'full_bleed_cinema';
        elements.push({
          id: `ai-img-s2-photo-${ts}-10`,
          type: 'image',
          x: isArch ? 75 : isFull ? 0 : 45,
          y: photoTop,
          width: isArch ? 350 : isFull ? 500 : 410,
          height: 255,
          rotation: 0,
          zIndex: 4,
          opacity: 1,
          src: pickSample(1, '/assets/wedding/samples/sample_02.jpg'),
          borderRadius: isArch ? 175 : isFull ? 0 : 18,
          objectFit: 'cover',
        });
        cursorY = photoTop + 280;
      }
    } else if (secKey === 'schedule') {
      elements.push(
        {
          id: `ai-text-s3-title-${ts}-11`,
          type: 'text',
          x: 20,
          y: cursorY,
          width: 460,
          height: 36,
          rotation: 0,
          zIndex: 10,
          opacity: 1,
          text: copy.s3Title.toUpperCase(),
          fontFamily: serifFont,
          fontSize: 21,
          fontWeight: '700',
          color: palette.primaryText,
          textAlign: 'center',
          letterSpacing: 3,
        },
        {
          id: `ai-text-s3-sub-${ts}-12`,
          type: 'text',
          x: 20,
          y: cursorY + 40,
          width: 460,
          height: 24,
          rotation: 0,
          zIndex: 10,
          opacity: 1,
          text: 'WEDDING TIMELINE',
          fontFamily: serifFont,
          fontSize: 11,
          fontWeight: '600',
          color: palette.accent,
          textAlign: 'center',
          letterSpacing: 4,
        },
        {
          id: `ai-widget-timeline-${ts}-13`,
          type: 'widget',
          widgetType: 'story_timeline',
          x: 35,
          y: cursorY + 78,
          width: 430,
          height: 330,
          rotation: 0,
          zIndex: 5,
          opacity: 1,
        }
      );
      cursorY += 432;
    } else if (secKey === 'countdown_calendar') {
      elements.push(
        {
          id: `ai-widget-countdown-${ts}`,
          type: 'widget',
          widgetType: 'countdown',
          x: 35,
          y: cursorY,
          width: 430,
          height: 155,
          rotation: 0,
          zIndex: 5,
          opacity: 1,
          widgetConfig: {
            backgroundColor: 'transparent',
            borderWidth: 0,
            style: effectiveCountdownStyle,
            accentColor: palette.accent,
            syncWithProfile: true,
            targetDate: `${isoDate}T11:00:00`,
          },
        },
        {
          id: `ai-widget-calendar-${ts}`,
          type: 'widget',
          widgetType: 'calendar',
          x: 35,
          y: cursorY + 178,
          width: 430,
          height: 380,
          rotation: 0,
          zIndex: 5,
          opacity: 1,
          widgetConfig: {
            backgroundColor: 'transparent',
            borderWidth: 0,
            style: effectiveCalendarStyle,
            accentColor: palette.accent,
            markerColor: palette.accent,
            syncWithProfile: true,
            date: isoDate,
            selectedDay: pDay,
            selectedMonth: pMonth,
            selectedYear: pYear,
            monthYear: `Tháng ${pMonth} / ${pYear}`,
          },
        }
      );
      cursorY += 582;
    } else if (secKey === 'album') {
      elements.push(
        {
          id: `ai-text-s4-title-${ts}-16`,
          type: 'text',
          x: 20,
          y: cursorY,
          width: 460,
          height: 36,
          rotation: 0,
          zIndex: 10,
          opacity: 1,
          text: copy.s4Title.toUpperCase(),
          fontFamily: serifFont,
          fontSize: 21,
          fontWeight: '700',
          color: palette.primaryText,
          textAlign: 'center',
          letterSpacing: 4,
        },
        {
          id: `ai-text-s4-sub-${ts}-17`,
          type: 'text',
          x: 20,
          y: cursorY + 40,
          width: 460,
          height: 24,
          rotation: 0,
          zIndex: 10,
          opacity: 1,
          text: 'OUR SWEETEST MEMORIES',
          fontFamily: serifFont,
          fontSize: 11,
          fontWeight: '600',
          color: palette.accent,
          textAlign: 'center',
          letterSpacing: 4,
        },
        {
          id: `ai-widget-album-${ts}-18`,
          type: 'widget',
          widgetType: 'album',
          x: 35,
          y: cursorY + 78,
          width: 430,
          height: 590,
          rotation: 0,
          zIndex: 5,
          opacity: 1,
          widgetConfig: {
            title: 'Bộ Sưu Tập Tình Yêu',
            layout: effectiveAlbumLayout,
            photoEffect: effectiveAlbumEffect,
            gap: 10,
            borderRadius: layoutVariant === 'split_magazine' || layoutVariant === 'newspaper_gazette' ? 6 : 16,
            photos: [
              pickSample(2, '/assets/wedding/samples/sample_03.jpg'),
              pickSample(3, '/assets/wedding/samples/sample_04.jpg'),
              pickSample(4, '/assets/wedding/samples/sample_05.jpg'),
              pickSample(5, '/assets/wedding/samples/sample_06.jpg'),
              pickSample(6, '/assets/wedding/samples/sample_07.jpg'),
              pickSample(7, '/assets/wedding/samples/sample_08.jpg'),
            ],
          },
        }
      );
      cursorY += 692;
    } else if (secKey === 'venue_rsvp') {
      elements.push(
        {
          id: `ai-text-s5-title-${ts}-19`,
          type: 'text',
          x: 20,
          y: cursorY,
          width: 460,
          height: 36,
          rotation: 0,
          zIndex: 10,
          opacity: 1,
          text: copy.s5Title.toUpperCase(),
          fontFamily: serifFont,
          fontSize: 21,
          fontWeight: '700',
          color: palette.primaryText,
          textAlign: 'center',
          letterSpacing: 3,
        },
        {
          id: `ai-widget-map-${ts}-20`,
          type: 'widget',
          widgetType: 'map',
          x: 35,
          y: cursorY + 50,
          width: 430,
          height: 290,
          rotation: 0,
          zIndex: 5,
          opacity: 1,
          widgetConfig: {
            venueName: venue,
            address: 'Sảnh tiệc Hoàng Gia — Tầng 3',
          },
        },
        {
          id: `ai-widget-rsvp-${ts}-21`,
          type: 'widget',
          widgetType: 'rsvp',
          x: 35,
          y: cursorY + 365,
          width: 430,
          height: 385,
          rotation: 0,
          zIndex: 5,
          opacity: 1,
        }
      );
      cursorY += 775;
    }
  });

  // ==========================================================
  // 3. CLOSING SCREEN: GIFTBOX, WISHES, WAX SEAL & CLOSING QUOTE
  // ==========================================================
  cursorY += 20;
  elements.push(
    {
      id: `ai-text-s6-title-${ts}-22`,
      type: 'text',
      x: 20,
      y: cursorY,
      width: 460,
      height: 36,
      rotation: 0,
      zIndex: 10,
      opacity: 1,
      text: copy.s6Title.toUpperCase(),
      fontFamily: serifFont,
      fontSize: 21,
      fontWeight: '700',
      color: palette.primaryText,
      textAlign: 'center',
      letterSpacing: 4,
    },
    {
      id: `ai-widget-giftbox-${ts}-23`,
      type: 'widget',
      widgetType: 'giftbox',
      x: 35,
      y: cursorY + 52,
      width: 430,
      height: 310,
      rotation: 0,
      zIndex: 5,
      opacity: 1,
    },
    {
      id: `ai-widget-wishes-${ts}-24`,
      type: 'widget',
      widgetType: 'wishes',
      x: 35,
      y: cursorY + 390,
      width: 430,
      height: 440,
      rotation: 0,
      zIndex: 5,
      opacity: 1,
    },
    buildClosingDecorElement({
      ornamentTheme,
      layoutVariant,
      variationSeed,
      cursorY,
      ts,
    }),
    {
      id: `ai-text-closing-quote-${ts}`,
      type: 'text',
      x: 20,
      y: cursorY + 952,
      width: 460,
      height: 118,
      rotation: 0,
      zIndex: 10,
      opacity: 1,
      text: `${copy.closingQuote}\n${groom} & ${bride}`,
      fontFamily: scriptFont,
      fontSize: copy.closingQuote.length > 32 ? 24 : 28,
      lineHeight: 1.4,
      color: palette.accent,
      textAlign: 'center',
    }
  );

  const canvasHeight = cursorY + 1140;
  return { elements, canvasHeight };
}

function parseWeddingMeta(req: AiDesignRequest) {
  const groom = req.groomName?.trim() || 'Minh Quân';
  const bride = req.brideName?.trim() || 'Thùy Dung';
  const weddingDateRaw = req.weddingDate?.trim() || '2026-11-28';
  const isoMatch = weddingDateRaw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  const isoDate = isoMatch ? weddingDateRaw : '2026-11-28';
  const pYear = isoMatch ? parseInt(isoMatch[1], 10) : 2026;
  const pMonth = isoMatch ? parseInt(isoMatch[2], 10) : 11;
  const pDay = isoMatch ? parseInt(isoMatch[3], 10) : 28;
  const weddingDateStr = isoMatch
    ? `${String(pDay).padStart(2, '0')}/${String(pMonth).padStart(2, '0')}/${pYear}`
    : weddingDateRaw;
  const venue = req.venue?.trim() || 'Trung Tâm Hội Nghị & Tiệc Cưới LoveStory';

  return { groom, bride, isoDate, pDay, pMonth, pYear, weddingDateStr, venue };
}

function formatSectionSequenceSummary(
  sectionOrder: AiSectionOrder,
  customSequence?: AiMiddleSectionKey[]
): string {
  const validCustom = Array.isArray(customSequence)
    ? customSequence.filter((key) => VALID_MIDDLE_SECTIONS.includes(key))
    : [];
  if (validCustom.length > 0) {
    const labels = validCustom.map(
      (key) => MIDDLE_SECTION_OPTIONS.find((item) => item.key === key)?.shortLabel || key
    );
    return `Tuỳ chỉnh: Bìa → ${labels.join(' → ')}`;
  }
  return SECTION_ORDER_LABELS[sectionOrder].split('(')[0].trim();
}

const REFERENCE_FALLING_BY_MOOD: Record<PaletteMood, FallingEffectType> = {
  nocturne: 'gold-leaf',
  romantic: 'rose-petals',
  botanical: 'eucalyptus',
  editorial: 'petals',
  minimal: 'stars',
};

const REFERENCE_LAYOUTS_BY_MOOD: Record<PaletteMood, AiLayoutVariant[]> = {
  nocturne: ['full_bleed_cinema', 'luxury_monogram', 'circle_medallion', 'dual_portrait_card', 'editorial_arch'],
  romantic: ['floral_classic', 'editorial_arch', 'polaroid_scrapbook', 'split_magazine', 'dual_portrait_card'],
  botanical: ['editorial_arch', 'floral_classic', 'triptych_mosaic', 'split_magazine', 'circle_medallion'],
  editorial: ['split_magazine', 'korean_typo_poster', 'newspaper_gazette', 'editorial_arch', 'triptych_mosaic'],
  minimal: ['luxury_monogram', 'korean_typo_poster', 'circle_medallion', 'editorial_arch', 'passport_boarding'],
};

const REFERENCE_ORNAMENT_BY_MOOD: Record<PaletteMood, AiOrnamentTheme> = {
  nocturne: 'royal_emblem',
  romantic: 'floral_pastel',
  botanical: 'botanical_leaves',
  editorial: 'minimal_lines',
  minimal: 'minimal_lines',
};

function resolveReferencePalette(req: AiDesignRequest): { analysis: PaletteAnalysis; palette: AiPaletteSpec } | null {
  const analysis = sanitizePaletteAnalysis(req.referencePalette);
  if (!analysis) return null;
  return {
    analysis,
    palette: {
      name: `Ảnh mẫu ${PALETTE_MOOD_LABELS[analysis.mood]}`,
      bg: analysis.background,
      primaryText: analysis.primaryText,
      secondaryText: analysis.secondaryText,
      accent: analysis.accent,
      cardBg: analysis.card,
      fallingType: REFERENCE_FALLING_BY_MOOD[analysis.mood] || 'petals',
    },
  };
}

export function generateAlgorithmicTemplate(req: AiDesignRequest): AiDesignResult {
  const suggestion = pickCreativePlanSuggestion(req);
  const reference = resolveReferencePalette(req);
  const palette = reference ? reference.palette : suggestion.palette;
  const { sectionOrder, scriptFont, serifFont } = suggestion;
  const seed = Math.max(0, Number(req.variationSeed || 0));

  let layoutVariant = suggestion.layoutVariant;
  let ornamentTheme = suggestion.ornamentTheme;
  if (reference) {
    const avoidSet = new Set(req.avoidLayouts || []);
    if (req.layoutVariant && req.layoutVariant !== 'auto' && VALID_LAYOUT_VARIANTS.includes(req.layoutVariant)) {
      layoutVariant = req.layoutVariant;
    } else {
      const pool = REFERENCE_LAYOUTS_BY_MOOD[reference.analysis.mood] || VALID_LAYOUT_VARIANTS;
      const ordered = pool.map((_, idx) => pool[(seed + idx) % pool.length]);
      const picked = ordered.find((cand) => !avoidSet.has(cand));
      if (picked) layoutVariant = picked;
    }
    ornamentTheme = REFERENCE_ORNAMENT_BY_MOOD[reference.analysis.mood] || ornamentTheme;
  }

  const meta = parseWeddingMeta(req);
  const copyAngle = COPY_ANGLE_VARIANTS[seed % COPY_ANGLE_VARIANTS.length];
  const customSeq = req.sectionOrder === 'custom' ? req.customSectionSequence : undefined;
  const orderSummary = formatSectionSequenceSummary(sectionOrder, customSeq);

  const templateName = generateStylisticTemplateName({
    paletteName: palette.name,
    layoutVariant,
    seed,
  });
  const templateDescription = reference
    ? `Mẫu thiệp cưới tái tạo bảng màu từ ảnh mẫu (${PALETTE_MOOD_LABELS[reference.analysis.mood]}), kiến trúc ${LAYOUT_LABELS[layoutVariant]}, biến thể #${seed + 1} bởi Studio Engine Pro.`
    : `Mẫu thiệp cưới phong cách ${palette.name} (${LAYOUT_LABELS[layoutVariant]}), phối màu & bố cục biến thể #${seed + 1} bởi LoveStory AI.`;

  const { elements, canvasHeight } = composeTemplateElements({
    ...meta,
    palette,
    layoutVariant,
    sectionOrder,
    customSectionSequence: customSeq,
    ornamentTheme,
    variationSeed: seed,
    scriptFont,
    serifFont,
    copy: {
      templateName,
      description: templateDescription,
      heroTitle: layoutVariant === 'newspaper_gazette' ? 'THE WEDDING GAZETTE' : copyAngle.heroTitle,
      subtitleTag: copyAngle.subtitleTag,
      s2Title: copyAngle.s2Title,
      s2GuestTag: copyAngle.s2GuestTag,
      wording: copyAngle.wording,
      s3Title: copyAngle.s3Title,
      s4Title: copyAngle.s4Title,
      s5Title: copyAngle.s5Title,
      s6Title: copyAngle.s6Title,
      closingQuote: resolveUniqueClosingQuote({
        rawQuote: copyAngle.closingQuote,
        variationSeed: seed,
        paletteName: palette.name,
        fallbackQuote: copyAngle.closingQuote,
      }),
    },
  });

  return {
    success: true,
    message: reference
      ? `Studio Engine Pro đã đọc bảng màu từ ảnh mẫu và tạo mẫu "${templateName}"!`
      : `Đã thiết kế thành công mẫu thiệp cưới "${templateName}"!`,
    name: templateName,
    description: templateDescription,
    ...(reference ? { extractedNotes: `${PALETTE_MOOD_LABELS[reference.analysis.mood]} • ${reference.analysis.background} / ${reference.analysis.accent}` } : {}),
    config: {
      width: 500,
      height: canvasHeight,
      background: palette.bg,
      title: templateName,
      audioTitle: 'Until You',
      audioUrl: '/assets/wedding/mp3/ee11a985-5e0e-4eb0-b6da-28fa39c9946f.mp3',
      fallingEffect: {
        enabled: true,
        type: palette.fallingType,
      },
    },
    elements,
    paletteName: `${LAYOUT_LABELS[layoutVariant]} • ${orderSummary}`,
    layoutVariant,
    sectionOrder,
    aiEngineUsed: 'algorithmic_studio_engine',
    modelUsed: 'Studio Engine Pro',
  };
}

/**
 * Rebuilds template with Gemini AI Art Direction (chosen layout architecture, section order,
 * ornament theme, Vietnamese font pairing, palette, and original wording).
 */
export function applyAiArtDirection(
  req: AiDesignRequest,
  plan: AiArtDirectionPlan,
  customPalette?: AiPaletteSpec,
  chosenFonts?: { scriptFont?: string; serifFont?: string }
): AiDesignResult {
  const suggestion = pickCreativePlanSuggestion(req);
  const selectedPaletteKey = suggestion.paletteKey;
  const baseDefaultBg = AI_COLOR_PALETTES[selectedPaletteKey]?.bg?.toLowerCase();
  const isCustomSameAsStaticBase =
    customPalette && baseDefaultBg && customPalette.bg.toLowerCase() === baseDefaultBg;
  const seed = Math.max(0, Number(req.variationSeed || 0));

  // If user generates again / switches variation and Gemini echoed the static base hex,
  // rotate to the fresh tonal variation while staying faithful to the selected theme!
  const palette =
    customPalette && !(seed > 0 && isCustomSameAsStaticBase && AI_PALETTE_VARIATIONS[selectedPaletteKey]?.length)
      ? customPalette
      : suggestion.palette;
  const meta = parseWeddingMeta(req);
  const avoidSet = new Set(req.avoidLayouts || []);

  // Respect user's explicit layout/order choice if set; otherwise ensure variation & never repeat avoidLayouts
  let layoutVariant: AiLayoutVariant;
  if (req.layoutVariant && req.layoutVariant !== 'auto' && VALID_LAYOUT_VARIANTS.includes(req.layoutVariant)) {
    layoutVariant = req.layoutVariant;
  } else if (
    plan.layoutVariant &&
    VALID_LAYOUT_VARIANTS.includes(plan.layoutVariant) &&
    !avoidSet.has(plan.layoutVariant) &&
    seed % 2 === 0
  ) {
    layoutVariant = plan.layoutVariant;
  } else {
    layoutVariant = suggestion.layoutVariant;
  }

  let sectionOrder: AiSectionOrder;
  const customSeq = req.sectionOrder === 'custom' ? req.customSectionSequence : undefined;
  const avoidOrderSet = new Set(req.avoidOrders || []);
  if (req.sectionOrder && req.sectionOrder !== 'auto' && req.sectionOrder !== 'custom' && VALID_SECTION_ORDERS.includes(req.sectionOrder)) {
    sectionOrder = req.sectionOrder;
  } else if (
    plan.sectionOrder &&
    VALID_SECTION_ORDERS.includes(plan.sectionOrder) &&
    !avoidOrderSet.has(plan.sectionOrder) &&
    seed === 0
  ) {
    sectionOrder = plan.sectionOrder;
  } else {
    sectionOrder = suggestion.sectionOrder;
  }

  const orderSummary = formatSectionSequenceSummary(sectionOrder, customSeq);

  const ornamentTheme: AiOrnamentTheme =
    seed === 0 &&
    plan.ornamentTheme &&
    ['botanical_leaves', 'floral_pastel', 'royal_emblem', 'minimal_lines'].includes(plan.ornamentTheme)
      ? plan.ornamentTheme
      : suggestion.ornamentTheme;

  const templateName = generateStylisticTemplateName({
    paletteName: palette.name,
    layoutVariant,
    seed,
    customTitle: plan.templateName,
    groom: meta.groom,
    bride: meta.bride,
  });
  const description = plan.description?.trim() || `Mẫu thiệp cưới thiết kế riêng theo phong cách ${LAYOUT_LABELS[layoutVariant]}.`;
  const effectiveScriptFont =
    seed > 0 && chosenFonts?.scriptFont === 'Corinthia'
      ? suggestion.scriptFont
      : chosenFonts?.scriptFont || suggestion.scriptFont;
  const effectiveSerifFont =
    seed > 0 && chosenFonts?.serifFont === 'Playfair Display'
      ? suggestion.serifFont
      : chosenFonts?.serifFont || suggestion.serifFont;
  const copyAngle = COPY_ANGLE_VARIANTS[seed % COPY_ANGLE_VARIANTS.length];
  const resolvedClosingQuote = resolveUniqueClosingQuote({
    rawQuote: plan.closingQuote,
    variationSeed: seed,
    paletteName: palette.name,
    fallbackQuote: copyAngle.closingQuote,
  });

  const { elements, canvasHeight } = composeTemplateElements({
    ...meta,
    palette,
    layoutVariant,
    sectionOrder,
    customSectionSequence: customSeq,
    ornamentTheme,
    variationSeed: seed,
    scriptFont: effectiveScriptFont,
    serifFont: effectiveSerifFont,
    copy: {
      templateName,
      description,
      heroTitle: plan.heroTitle?.trim() || (layoutVariant === 'newspaper_gazette' ? 'THE WEDDING GAZETTE' : copyAngle.heroTitle),
      subtitleTag: plan.subtitleTag?.trim() || copyAngle.subtitleTag,
      s2Title: plan.s2Title?.trim() || copyAngle.s2Title,
      s2GuestTag: plan.s2GuestTag?.trim() || copyAngle.s2GuestTag,
      wording:
        plan.wording?.trim() || copyAngle.wording,
      s3Title: plan.s3Title?.trim() || copyAngle.s3Title,
      s4Title: plan.s4Title?.trim() || copyAngle.s4Title,
      s5Title: plan.s5Title?.trim() || copyAngle.s5Title,
      s6Title: plan.s6Title?.trim() || copyAngle.s6Title,
      closingQuote: resolvedClosingQuote,
    },
  });

  return {
    success: true,
    message: `AI đã kiến tạo mẫu "${templateName}" (${LAYOUT_LABELS[layoutVariant]})!`,
    name: templateName,
    description,
    config: {
      width: 500,
      height: canvasHeight,
      background: palette.bg,
      title: templateName,
      audioTitle: 'Until You',
      audioUrl: '/assets/wedding/mp3/ee11a985-5e0e-4eb0-b6da-28fa39c9946f.mp3',
      fallingEffect: {
        enabled: true,
        type: palette.fallingType,
      },
    },
    elements,
    paletteName: `${LAYOUT_LABELS[layoutVariant]} • ${orderSummary}`,
    layoutVariant,
    sectionOrder,
    aiEngineUsed: 'gemini',
  };
}

/**
 * AI Palette Restyler: Changes the entire color tone of the currently active canvas
 */
export function restyleCanvasPalette(
  elements: CanvasElement[],
  paletteKey: string
): { elements: CanvasElement[]; background: string; paletteName: string } {
  const palette = AI_COLOR_PALETTES[paletteKey] || AI_COLOR_PALETTES.korean_pastel;

  const restyled = elements.map((el) => {
    if (el.type === 'text') {
      const isAccent =
        (el.fontSize && el.fontSize > 28) ||
        el.fontFamily?.includes('Script') ||
        el.fontFamily?.includes('Vibes') ||
        el.fontFamily?.includes('Corinthia');
      return {
        ...el,
        color: isAccent ? palette.accent : palette.primaryText,
      };
    }
    if (el.type === 'widget') {
      return {
        ...el,
        widgetConfig: {
          ...(el.widgetConfig || {}),
          accentColor: palette.accent,
          markerColor: palette.accent,
        },
      };
    }
    if (el.type === 'shape') {
      if (el.shapeType === 'line') {
        return { ...el, fillColor: palette.accent };
      }
      if (el.id.includes('scrim')) return el;
      return {
        ...el,
        borderColor: el.borderWidth ? palette.accent : el.borderColor,
        fillColor: el.fillColor && el.fillColor !== 'transparent' && el.fillColor !== 'none' ? palette.cardBg : el.fillColor,
      };
    }
    return el;
  });

  return {
    elements: restyled,
    background: palette.bg,
    paletteName: palette.name,
  };
}

/**
 * AI Wording Rewriter: Generates touching wedding invitations
 */
export function generateWeddingWording(
  tone: 'formal' | 'romantic' | 'modern' | 'minimal',
  groom?: string,
  bride?: string
): string {
  const g = groom || 'chú rể';
  const b = bride || 'cô dâu';

  switch (tone) {
    case 'romantic':
      return `Hành trình tình yêu của ${g} và ${b} bắt đầu từ những điều giản đơn nhất, và hôm nay sẽ đơm hoa kết trái thành một mái ấm trọn đời. Chúng mình rất mong được đón tiếp bạn trong ngày vui ngọt ngào này!`;
    case 'formal':
      return `Trân trọng kính mời Quý khách đến tham dự và chứng kiến khoảnh khắc kết duyên thiêng liêng của hai gia đình chúng tôi. Sự hiện diện quý báu của Quý vị là lời chúc phúc đong đầy ý nghĩa nhất cho hai con.`;
    case 'minimal':
      return `Một ngày đặc biệt. Hai trái tim chung nhịp đập. Trân trọng kính mời bạn đến chung vui cùng ${g} & ${b}.`;
    case 'modern':
    default:
      return `Tình yêu là hành trình cùng nhau chia sẻ mọi khoảnh khắc thanh xuân. Rất hân hạnh được mời Bạn cùng nâng ly, sẻ chia niềm vui và lưu giữ kỷ niệm đẹp trong ngày chung đôi của chúng mình!`;
  }
}

export function generateFallbackWidgetStyleVariants(
  availableStyles: Array<{ id: string; name: string }> = [],
  canvasBackground = '#FAF7F2'
): AiWidgetStyleVariant[] {
  const s = (idx: number) => availableStyles[idx % Math.max(1, availableStyles.length)]?.id;
  const isDarkCanvas = /^#(0|1|2|3|4)/.test(canvasBackground.trim());

  return [
    {
      id: 'ai-var-1',
      name: 'Tạp Chí Vogue Poster',
      desc: 'Số ngày khổng lồ bên trái, chữ viết tay Save the Date & lịch mini',
      style: s(0),
      backgroundColor: isDarkCanvas ? '#18181B' : '#FFFFFF',
      accentColor: isDarkCanvas ? '#F43F5E' : '#9F1239',
      markerColor: isDarkCanvas ? '#F43F5E' : '#9F1239',
      textColor: isDarkCanvas ? '#F8FAFC' : '#111827',
      borderColor: isDarkCanvas ? '#3F3F46' : '#E5E7EB',
      borderWidth: 1,
      borderStyle: 'solid',
      borderRadius: 8,
      fontFamily: 'Cormorant Garamond',
      backdropBlur: false,
      shadowStyle: 'soft',
      ornament: 'editorial_crest',
      scriptHeader: 'Save the Date',
    },
    {
      id: 'ai-var-2',
      name: 'Vòm Hoa Botanical',
      desc: 'Cành hoa góc thiệp tinh tế kết hợp thư pháp Ngày Chung Đôi',
      style: s(1),
      backgroundColor: isDarkCanvas ? '#1E293B' : '#F9F7F3',
      accentColor: isDarkCanvas ? '#6EE7B7' : '#14532D',
      markerColor: isDarkCanvas ? '#6EE7B7' : '#14532D',
      textColor: isDarkCanvas ? '#F1F5F9' : '#1C1917',
      borderColor: isDarkCanvas ? '#334155' : '#E7E2D8',
      borderWidth: 1,
      borderStyle: 'solid',
      borderRadius: 24,
      fontFamily: 'Playfair Display',
      backdropBlur: false,
      shadowStyle: 'soft',
      ornament: 'floral_corners',
      scriptHeader: 'Ngày Chung Đôi',
    },
    {
      id: 'ai-var-3',
      name: 'Kính Mờ Sương Mai',
      desc: 'Glassmorphism có chiều sâu, cánh hoa rơi góc thiệp hiện đại',
      style: s(2),
      backgroundColor: isDarkCanvas ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.68)',
      accentColor: isDarkCanvas ? '#F9A8D4' : '#BE185D',
      markerColor: isDarkCanvas ? '#F9A8D4' : '#BE185D',
      textColor: isDarkCanvas ? '#FFFFFF' : '#1F2937',
      borderColor: isDarkCanvas ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.85)',
      borderWidth: 1,
      borderStyle: 'solid',
      borderRadius: 22,
      fontFamily: 'Be Vietnam Pro',
      backdropBlur: true,
      shadowStyle: 'elevated',
      ornament: 'sakura_drift',
      scriptHeader: 'Our Wedding Day',
    },
    {
      id: 'ai-var-4',
      name: 'Dạ Tiệc Nocturne',
      desc: 'Nền đêm huyền bí kết hợp cành lá & ánh kim champagne phát sáng nhẹ',
      style: s(3),
      backgroundColor: '#0F172A',
      accentColor: '#EAB308',
      markerColor: '#EAB308',
      textColor: '#F8FAFC',
      borderColor: '#334155',
      borderWidth: 1,
      borderStyle: 'solid',
      borderRadius: 20,
      fontFamily: 'Montserrat',
      backdropBlur: false,
      shadowStyle: 'glow',
      ornament: 'arch_gold',
      scriptHeader: 'Forever Begins',
    },
  ];
}

const WIDGET_IMAGE_MOOD_STYLES: Record<
  PaletteMood,
  {
    font: string;
    typo: string;
    ornament: string;
    frame: string;
    paper: string;
    radius: number;
    shadow: 'none' | 'soft' | 'elevated' | 'glow';
    scriptHeader: string;
    editorialBg: string;
  }
> = {
  nocturne: {
    font: 'Playfair Display',
    typo: 'Great Vibes',
    ornament: 'arch_gold',
    frame: 'corner-brackets',
    paper: 'none',
    radius: 14,
    shadow: 'glow',
    scriptHeader: 'Forever Begins',
    editorialBg: '#FFFFFF',
  },
  romantic: {
    font: 'Cormorant Garamond',
    typo: 'Corinthia',
    ornament: 'floral_corners',
    frame: 'double-gold',
    paper: 'cotton',
    radius: 20,
    shadow: 'soft',
    scriptHeader: 'Ngày Chung Đôi',
    editorialBg: '#FCFBF8',
  },
  botanical: {
    font: 'Cormorant Garamond',
    typo: 'Corinthia',
    ornament: 'botanical_branch',
    frame: 'arch-top',
    paper: 'linen',
    radius: 24,
    shadow: 'soft',
    scriptHeader: 'Save the Date',
    editorialBg: '#FCFBF8',
  },
  editorial: {
    font: 'Cormorant Garamond',
    typo: 'Corinthia',
    ornament: 'editorial_crest',
    frame: 'editorial-bar',
    paper: 'do-paper',
    radius: 8,
    shadow: 'soft',
    scriptHeader: 'Save the Date',
    editorialBg: '#FFFFFF',
  },
  minimal: {
    font: 'Be Vietnam Pro',
    typo: 'Corinthia',
    ornament: 'none',
    frame: 'none',
    paper: 'none',
    radius: 10,
    shadow: 'soft',
    scriptHeader: 'Save the Date',
    editorialBg: '#FFFFFF',
  },
};

/**
 * Studio Engine Pro — Đọc bảng màu ảnh mẫu và sinh 3 biến thể widget (thay AI Vision).
 * Variant 1: bám sát ảnh mẫu; Variant 2: nâng cấp Editorial; Variant 3: biến tấu kính mờ/gradient.
 */
export function buildWidgetVariantsFromAnalysis(params: {
  analysis: PaletteAnalysis;
  availableStyles?: Array<{ id: string; name: string }>;
  canvasBackground?: string;
  refineNote?: string;
}): AiWidgetStyleVariant[] {
  const analysis = sanitizePaletteAnalysis(params.analysis);
  if (!analysis) return [];

  const styles = params.availableStyles && params.availableStyles.length > 0 ? params.availableStyles : [];
  const styleAt = (idx: number): string | undefined => {
    if (styles.length === 0) return undefined;
    return styles[idx % styles.length]?.id;
  };
  const moodStyle = WIDGET_IMAGE_MOOD_STYLES[analysis.mood] || WIDGET_IMAGE_MOOD_STYLES.editorial;
  const moodLabel = PALETTE_MOOD_LABELS[analysis.mood];

  // Variant 1 — Sát Ảnh Mẫu (bảng màu & chất liệu bám sát ảnh tham chiếu).
  const accentOnCard = ensureContrast(analysis.accent, analysis.card, 2.5);
  const exactVariant: AiWidgetStyleVariant = {
    id: 'engine-img-var-1',
    name: 'Sát Ảnh Mẫu',
    desc: `Bám sát ${moodLabel.toLowerCase()} của ảnh: nền ${analysis.card}, nhấn ${accentOnCard}.`,
    ...(styleAt(0) ? { style: styleAt(0) } : {}),
    backgroundColor: analysis.card,
    accentColor: accentOnCard,
    markerColor: accentOnCard,
    textColor: analysis.primaryText,
    borderColor: mixHex(analysis.primaryText, analysis.card, 0.72),
    borderWidth: 1,
    borderStyle: 'solid',
    borderRadius: moodStyle.radius,
    fontFamily: moodStyle.font,
    typoFont: moodStyle.typo,
    letterSpacing: analysis.mood === 'minimal' ? 0.8 : 0.3,
    innerPadding: 6,
    backdropBlur: false,
    shadowStyle: moodStyle.shadow,
    ornament: moodStyle.ornament,
    scriptHeader: moodStyle.scriptHeader,
    framePreset: moodStyle.frame,
    paperTexture: moodStyle.paper,
  };

  // Variant 2 — Nâng Cấp Editorial (nền trắng sứ/ivory tạp chí, kế thừa màu nhấn ảnh mẫu).
  const editorialBg = moodStyle.editorialBg;
  const editorialAccent = ensureContrast(analysis.accent, editorialBg, 3);
  const editorialVariant: AiWidgetStyleVariant = {
    id: 'engine-img-var-2',
    name: 'Nâng Cấp Editorial',
    desc: `Nền ${editorialBg} tạp chí sắc nét, kế thừa màu nhấn ${editorialAccent} từ ảnh mẫu.`,
    ...(styleAt(1) ? { style: styleAt(1) } : {}),
    backgroundColor: editorialBg,
    accentColor: editorialAccent,
    markerColor: editorialAccent,
    textColor: '#111827',
    borderColor: '#E5E7EB',
    borderWidth: 1,
    borderStyle: 'solid',
    borderRadius: 8,
    fontFamily: 'Cormorant Garamond',
    typoFont: 'Corinthia',
    letterSpacing: 1.2,
    innerPadding: 4,
    backdropBlur: false,
    shadowStyle: 'soft',
    ornament: 'editorial_crest',
    scriptHeader: 'Save the Date',
    framePreset: 'editorial-bar',
    paperTexture: 'none',
  };

  // Variant 3 — Biến Tấu Kính Mờ / Gradient (giữ sắc thái ảnh nhưng phối kính mờ mềm mại).
  const glassBase = analysis.isDark ? 'rgba(15,23,42,0.66)' : 'rgba(255,255,255,0.66)';
  const glassAccent = ensureContrast(analysis.accent, analysis.isDark ? '#0F172A' : '#FFFFFF', 3);
  const gradient = `linear-gradient(135deg, ${mixHex(analysis.background, '#FFFFFF', analysis.isDark ? 0.16 : 0.5)} 0%, ${mixHex(analysis.card, '#FFFFFF', 0.22)} 55%, ${mixHex(glassAccent, '#FFFFFF', analysis.isDark ? 0.25 : 0.68)} 100%)`;
  const glassVariant: AiWidgetStyleVariant = {
    id: 'engine-img-var-3',
    name: 'Biến Tấu Kính Mờ',
    desc: `Kính mờ có chiều sâu trên nền gradient ${analysis.background} → ${glassAccent}, nhấn ${glassAccent}.`,
    ...(styleAt(2) ? { style: styleAt(2) } : {}),
    backgroundColor: glassBase,
    backgroundGradient: gradient,
    accentColor: glassAccent,
    markerColor: glassAccent,
    textColor: analysis.isDark ? '#FFFFFF' : '#1F2937',
    borderColor: analysis.isDark ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.85)',
    borderWidth: 1,
    borderStyle: 'solid',
    borderRadius: 22,
    fontFamily: 'Be Vietnam Pro',
    typoFont: 'Dancing Script',
    letterSpacing: 0.4,
    innerPadding: 8,
    backdropBlur: true,
    shadowStyle: analysis.isDark ? 'glow' : 'elevated',
    ornament: analysis.mood === 'botanical' ? 'botanical_branch' : analysis.mood === 'nocturne' ? 'sakura_drift' : 'floral_corners',
    scriptHeader: 'Our Wedding Day',
    framePreset: 'frosted-glow',
    paperTexture: analysis.mood === 'botanical' ? 'linen' : 'none',
  };

  return [exactVariant, editorialVariant, glassVariant];
}

export function buildFallbackElementEditPatch(
  element: CanvasElement,
  prompt: string,
  canvasWidth = 430
): { patch: Partial<CanvasElement>; changes: string[] } {
  const lower = prompt.toLowerCase();
  const patch: Partial<CanvasElement> = {};
  const changes: string[] = [];

  if (lower.includes('căn giữa') || lower.includes('chính giữa') || lower.includes('center')) {
    const newW = Math.min(canvasWidth - 32, element.width || canvasWidth - 48);
    patch.x = Math.round((canvasWidth - newW) / 2);
    if (element.type === 'text') patch.textAlign = 'center';
    changes.push('Căn giữa chuẩn trục dọc thiệp');
  }

  if (lower.includes('kính mờ') || lower.includes('glass')) {
    if (element.type === 'widget') {
      patch.widgetConfig = {
        ...(element.widgetConfig || {}),
        backgroundColor: 'rgba(255,255,255,0.72)',
        backdropBlur: true,
        shadowStyle: 'elevated',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.85)',
        borderRadius: 20,
      };
      changes.push('Áp dụng nền kính mờ Glassmorphism nổi khối');
    }
  } else if (lower.includes('editorial') || lower.includes('vogue') || lower.includes('tạp chí')) {
    if (element.type === 'widget') {
      patch.widgetConfig = {
        ...(element.widgetConfig || {}),
        backgroundColor: '#FFFFFF',
        textColor: '#111827',
        accentColor: '#9F1239',
        markerColor: '#9F1239',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 8,
        fontFamily: 'Cormorant Garamond',
        backdropBlur: false,
        shadowStyle: 'soft',
      };
      changes.push('Chuyển sang phong cách Editorial sắc nét');
    } else if (element.type === 'text') {
      patch.fontFamily = 'Cormorant Garamond';
      patch.color = '#111827';
      patch.letterSpacing = 1.5;
      changes.push('Đổi phông chữ Editorial Cormorant Garamond');
    }
  }

  if (lower.includes('ánh kim') || lower.includes('vàng') || lower.includes('gold')) {
    if (element.type === 'text') {
      patch.foilEffect = 'gold';
      patch.color = '#B45309';
      changes.push('Thêm hiệu ứng ánh kim vàng');
    } else if (element.type === 'widget') {
      patch.widgetConfig = {
        ...(element.widgetConfig || {}),
        ...(patch.widgetConfig || {}),
        accentColor: '#C59B27',
        markerColor: '#C59B27',
        borderColor: '#EAB308',
      };
      changes.push('Điểm nhấn ánh kim sang trọng');
    }
  }

  if (lower.includes('fade') || lower.includes('hiệu ứng') || lower.includes('bay') || lower.includes('bồng bềnh')) {
    patch.animation = { type: 'fade-in', duration: 0.9, delay: 0.1 };
    if (lower.includes('bồng bềnh') || lower.includes('nổi')) {
      patch.continuousAnimation = { type: 'floating', duration: 3, delay: 0 };
      changes.push('Thêm chuyển động bồng bềnh nhẹ');
    } else {
      changes.push('Thêm hiệu ứng xuất hiện mượt (Fade-in)');
    }
  }

  if (element.type === 'image' && (lower.includes('hàn quốc') || lower.includes('film') || lower.includes('vintage') || lower.includes('bộ lọc'))) {
    patch.filter = {
      preset: lower.includes('vintage') || lower.includes('film') ? 'film' : 'pastel',
      brightness: 104,
      contrast: 96,
      saturate: 92,
      sepia: lower.includes('vintage') ? 18 : 6,
      blur: 0,
    };
    patch.borderRadius = 20;
    changes.push('Tinh chỉnh bộ lọc ảnh Hàn Quốc & bo góc mềm');
  } else if ((element.type === 'image' || element.type === 'shape') && (lower.includes('bo góc') || lower.includes('bo tròn'))) {
    patch.borderRadius = lower.includes('tròn') ? 9999 : 20;
    changes.push(lower.includes('tròn') ? 'Bo tròn khung' : 'Bo góc mềm 20px');
  }

  if (lower.includes('bóng') || lower.includes('đổ bóng')) {
    patch.shadow = { enabled: true, x: 0, y: 8, blur: 20, color: 'rgba(15, 23, 42, 0.16)' };
    changes.push('Thêm đổ bóng nổi khối mịn');
  }

  if (lower.includes('hoa') || lower.includes('họa tiết') || lower.includes('lá') || lower.includes('typo')) {
    if (element.type === 'widget') {
      patch.widgetConfig = {
        ...(element.widgetConfig || {}),
        ...(patch.widgetConfig || {}),
        style: element.widgetType === 'calendar' ? 'botanical-arch' : element.widgetConfig?.style,
        ornament: lower.includes('lá') ? 'botanical_branch' : 'floral_corners',
        scriptHeader: lower.includes('typo') ? 'Save the Date' : 'Ngày Chung Đôi',
        fontFamily: 'Cormorant Garamond',
      };
      changes.push('Thêm họa tiết hoa lá nghệ thuật & tiêu đề thư pháp Typo');
    }
  }

  if (element.type === 'text') {
    if (lower.includes('ngọc lục bảo') || lower.includes('emerald')) {
      patch.foilEffect = 'emerald';
      changes.push('Áp dụng chữ ép kim Ngọc Lục Bảo');
    } else if (lower.includes('champagne')) {
      patch.foilEffect = 'champagne';
      changes.push('Áp dụng chữ ép kim Champagne');
    } else if (lower.includes('ngọc trai') || lower.includes('pearl')) {
      patch.foilEffect = 'pearl';
      changes.push('Áp dụng ánh Ngọc Trai pastel');
    } else if (lower.includes('đỏ') || lower.includes('crimson') || lower.includes('nhung')) {
      patch.foilEffect = 'crimson';
      changes.push('Áp dụng chữ ép kim Đỏ Nhung');
    }

    if (lower.includes('neon') || lower.includes('phát sáng')) {
      patch.textEffect = 'neon';
      patch.textGlowColor = '#F43F5E';
      changes.push('Bật hiệu ứng chữ phát sáng Neon');
    } else if (lower.includes('3d') || lower.includes('nổi khối')) {
      patch.textEffect = 'shadow-3d';
      changes.push('Bật hiệu ứng chữ nổi khối 3D');
    } else if (lower.includes('viền') || lower.includes('outline') || lower.includes('rỗng')) {
      patch.textEffect = 'outline';
      patch.strokeColor = element.color || '#1C1917';
      patch.strokeWidth = 1.5;
      changes.push('Chuyển sang chữ viền rỗng Outline tạp chí');
    } else if (lower.includes('chuyển sắc') || lower.includes('gradient')) {
      patch.textEffect = 'gradient-sunset';
      patch.foilEffect = 'none';
      changes.push('Áp dụng chuyển sắc Hoàng Hôn');
    } else if (lower.includes('dập') || lower.includes('letterpress')) {
      patch.textEffect = 'letterpress';
      changes.push('Áp dụng chữ dập chìm giấy mỹ thuật');
    }

    if (lower.includes('cong') || lower.includes('vòng cung')) {
      patch.isCurved = true;
      patch.curvature = 40;
      changes.push('Uốn cong vòng cung chữ nghệ thuật');
    }
  }

  if (changes.length === 0) {
    patch.animation = { type: 'slide-up', duration: 0.8, delay: 0 };
    changes.push('Tối ưu cân đối & thêm hiệu ứng xuất hiện mượt');
  }

  return { patch, changes };
}

const CANVAS_PALETTE_KEYWORDS: Array<{ key: string; pattern: RegExp }> = [
  { key: 'midnight_navy', pattern: /nocturne|dạ tiệc|đêm tiệc|midnight|navy/ },
  { key: 'emerald_old_money', pattern: /ngọc lục bảo|emerald|xanh lục|old money/ },
  { key: 'quiet_luxury', pattern: /quiet luxury|champagne|taupe|beige|kem|hàn quốc|korean/ },
  { key: 'blush_sakura', pattern: /pastel|hồng đào|anh đào|sakura|ngọt ngào|blush|hồng/ },
  { key: 'royal_burgundy', pattern: /burgundy|đỏ rượu|đỏ nhung|hoàng gia|rượu vang|màu đỏ|đỏ/ },
  { key: 'sage_botanical', pattern: /xanh rêu|rêu|botanical|sân vườn/ },
  { key: 'viet_heritage', pattern: /truyền thống|sơn mài|áo dài|song hỷ/ },
  { key: 'newspaper_gazette', pattern: /báo cưới|gazette|retro|vintage/ },
  { key: 'terracotta_sunset', pattern: /hoàng hôn|terracotta|sunset|boho|đất nung/ },
  { key: 'coastal_amalfi', pattern: /biển|amalfi|coastal|hải dương/ },
  { key: 'minimal_parisian', pattern: /tối giản|minimal|paris/ },
];

const CANVAS_FALLING_KEYWORDS: Array<{ type: FallingEffectType; label: string; pattern: RegExp }> = [
  { type: 'rose-petals', label: 'cánh hoa hồng', pattern: /hoa hồng|rose/ },
  { type: 'petals', label: 'cánh hoa rơi', pattern: /cánh hoa|hoa rơi|petal|hoa/ },
  { type: 'hearts', label: 'trái tim', pattern: /trái tim|tim|heart/ },
  { type: 'eucalyptus', label: 'cành bạch đàn', pattern: /bạch đàn|eucalyptus/ },
  { type: 'gold-leaf', label: 'lá vàng kim', pattern: /lá vàng|vàng kim|gold/ },
  { type: 'fireflies', label: 'đom đóm', pattern: /đom đóm|fireflies/ },
  { type: 'snow', label: 'tuyết rơi', pattern: /tuyết|snow/ },
  { type: 'stars', label: 'ngôi sao', pattern: /ngôi sao|sao|stars/ },
  { type: 'confetti', label: 'confetti', pattern: /confetti|pháo giấy|pháo hoa/ },
  { type: 'butterfly', label: 'cánh bướm', pattern: /bướm|butterfly/ },
  { type: 'bubbles', label: 'bong bóng', pattern: /bong bóng|bubbles/ },
];

/**
 * Studio Engine Pro — chỉnh sửa toàn canvas / khối đang chọn bằng thuật toán thuần
 * (không cần LLM): nhận diện bảng màu, hiệu ứng rơi, căn giữa và tinh chỉnh từng phần tử.
 */
export function buildFallbackCanvasEdit(params: {
  elements: CanvasElement[];
  prompt: string;
  canvasWidth?: number;
  selectionOnly?: boolean;
}): {
  canvasPatch: { background?: string; fallingEffect?: FallingEffectConfig };
  elementPatches: Array<{ id: string; updates: Partial<CanvasElement> }>;
  changes: string[];
} {
  const { elements, prompt, canvasWidth = 430, selectionOnly = false } = params;
  const lower = (prompt || '').toLowerCase();
  const patchMap = new Map<string, Partial<CanvasElement>>();
  const changes: string[] = [];
  const canvasPatch: { background?: string; fallingEffect?: FallingEffectConfig } = {};

  const pushChange = (change: string) => {
    if (!changes.includes(change)) changes.push(change);
  };
  const mergePatch = (id: string, updates: Partial<CanvasElement>) => {
    const prev = patchMap.get(id) || {};
    const merged: Partial<CanvasElement> = { ...prev, ...updates };
    if (prev.widgetConfig || updates.widgetConfig) {
      merged.widgetConfig = { ...(prev.widgetConfig || {}), ...(updates.widgetConfig || {}) };
    }
    if (Object.keys(merged).length > 0) patchMap.set(id, merged);
  };

  if (selectionOnly) {
    for (const el of elements) {
      const per = buildFallbackElementEditPatch(el, prompt, canvasWidth);
      if (Object.keys(per.patch).length > 0) {
        mergePatch(el.id, per.patch);
        per.changes.forEach(pushChange);
      }
    }
    return {
      canvasPatch,
      elementPatches: Array.from(patchMap, ([id, updates]) => ({ id, updates })),
      changes: changes.slice(0, 6),
    };
  }

  // 1. Bảng màu: nhận diện theo từ khóa tiếng Việt / tiếng Anh.
  const paletteEntry = CANVAS_PALETTE_KEYWORDS.find((entry) => entry.pattern.test(lower));
  const wantsGenericPalette =
    !paletteEntry && /đổi màu|bảng màu|phối màu|tông màu|màu sắc|đổi tông/.test(lower);
  const paletteKey = paletteEntry?.key || (wantsGenericPalette ? 'korean_pastel' : null);
  if (paletteKey) {
    const restyled = restyleCanvasPalette(elements, paletteKey);
    canvasPatch.background = restyled.background;
    restyled.elements.forEach((rEl, idx) => {
      const orig = elements[idx];
      if (!orig) return;
      const updates: Partial<CanvasElement> = {};
      if (rEl.color !== orig.color) updates.color = rEl.color;
      if (rEl.fillColor !== orig.fillColor) updates.fillColor = rEl.fillColor;
      if (rEl.borderColor !== orig.borderColor) updates.borderColor = rEl.borderColor;
      if (rEl.widgetConfig !== orig.widgetConfig) updates.widgetConfig = rEl.widgetConfig;
      if (Object.keys(updates).length > 0) mergePatch(orig.id, updates);
    });
    pushChange(`Áp dụng bảng màu "${restyled.paletteName}" cho toàn thiệp`);
  }

  // 2. Hiệu ứng rơi (bật / tắt theo yêu cầu).
  const wantsDisableFalling = /(tắt|xóa|bỏ).*(rơi|hiệu ứng)|không rơi/.test(lower);
  if (wantsDisableFalling) {
    canvasPatch.fallingEffect = { enabled: false, type: 'petals' };
    pushChange('Tắt hiệu ứng rơi trên thiệp');
  } else {
    const falling = CANVAS_FALLING_KEYWORDS.find((entry) => entry.pattern.test(lower));
    if (falling) {
      canvasPatch.fallingEffect = { enabled: true, type: falling.type };
      pushChange(`Bật hiệu ứng ${falling.label} rơi lãng mạn`);
    }
  }

  // 3. Căn giữa đồng bộ toàn bộ phần tử.
  const wantsCenter = /căn giữa|chính giữa|center/.test(lower);
  if (wantsCenter) {
    for (const el of elements) {
      const newX = Math.max(0, Math.round((canvasWidth - el.width) / 2));
      mergePatch(el.id, {
        x: newX,
        ...(el.type === 'text' ? { textAlign: 'center' } : {}),
      });
    }
    pushChange(`Căn giữa đồng bộ ${elements.length} phần tử`);
  }

  // 4. Không khớp từ khóa cụ thể → tinh chỉnh thông minh từng phần tử (màu, font, hiệu ứng...).
  const matchedSpecific = Boolean(paletteKey || canvasPatch.fallingEffect || wantsCenter);
  if (!matchedSpecific) {
    for (const el of elements) {
      const per = buildFallbackElementEditPatch(el, prompt, canvasWidth);
      if (Object.keys(per.patch).length > 0) mergePatch(el.id, per.patch);
      per.changes.forEach(pushChange);
    }
    if (changes.length === 0) {
      pushChange('Tối ưu cân đối, màu sắc & chuyển động cho toàn bộ phần tử');
    }
  }

  return {
    canvasPatch,
    elementPatches: Array.from(patchMap, ([id, updates]) => ({ id, updates })),
    changes: changes.slice(0, 6),
  };
}

export function buildAiScreenDesignVariants(params: {
  screenIndex: number;
  startY: number;
  canvasWidth?: number;
  groom: string;
  bride: string;
  weddingDate: string;
  venue: string;
  existingPhotos?: string[];
  prompt?: string;
  aiDirections?: AiScreenDirectionInput[];
}): AiScreenDesignVariant[] {
  const {
    screenIndex,
    startY,
    canvasWidth = 500,
    groom,
    bride,
    weddingDate,
    venue,
    existingPhotos = [],
    aiDirections = [],
  } = params;

  const w = Math.max(400, canvasWidth);
  const padX = Math.max(24, Math.round((w - 420) / 2));
  const widgetW = Math.min(420, w - 40);
  const widgetX = Math.round((w - widgetW) / 2);
  const ts = Date.now();

  const photoA = existingPhotos[0] || WEDDING_SAMPLE_IMAGES[0] || '/assets/wedding/samples/sample_01.jpg';
  const photoB = existingPhotos[1] || WEDDING_SAMPLE_IMAGES[1] || '/assets/wedding/samples/sample_02.jpg';

  const defaultPlans: Required<AiScreenDirectionInput>[] = [
    {
      name: 'Editorial Vogue Đương Đại',
      styleName: 'Tạp Chí Editorial',
      desc: 'Typography tạp chí sắc nét, tỷ lệ bất đối xứng thoáng mắt chuẩn Vogue Weddings 2026',
      heroEyebrow: 'THE WEDDING CELEBRATION',
      headline: `${groom} & ${bride}`,
      subNote: `Trân trọng kính mời quý khách tới chung vui cùng chúng mình`,
      layoutStyle: 'full-bleed',
      palette: { bg: '#FFFFFF', accent: '#9F1239', text: '#111827', cardBg: 'rgba(255,255,255,0.88)' },
      scriptFont: 'Corinthia',
      serifFont: 'Cormorant Garamond',
      ornament: 'editorial_crest',
      scriptHeader: 'Our Story Begins',
      calStyle: 'swiss-minimal',
      familyStyle: 'editorial-vogue',
      timelineStyle: 'editorial-chronicle',
      mapStyle: 'editorial-concierge',
      dresscodeStyle: 'palette-cards',
    },
    {
      name: 'Quiet Luxury Ngọc Lục Bảo',
      styleName: 'Quiet Luxury',
      desc: 'Bảng màu ivory kết hợp xanh ngọc lục bảo sang trọng, khung vòm mềm và kính mờ tinh tế',
      heroEyebrow: 'SAVE OUR DATE',
      headline: `${groom} & ${bride}`,
      subNote: `Cùng chứng kiến khoảnh khắc thiêng liêng ngày chung đôi`,
      layoutStyle: 'arch-hero',
      palette: { bg: '#F9F7F3', accent: '#14532D', text: '#1C1917', cardBg: 'rgba(255,255,255,0.74)' },
      scriptFont: 'Pinyon Script',
      serifFont: 'Playfair Display',
      ornament: 'floral_corners',
      scriptHeader: 'Ngày Chung Đôi',
      calStyle: 'heart-handdrawn',
      familyStyle: 'quiet-luxury',
      timelineStyle: 'milestone-cards',
      mapStyle: 'split-venue',
      dresscodeStyle: 'lookbook-arch',
    },
    {
      name: 'Nocturne Dạ Tiệc & Ánh Kim',
      styleName: 'Nocturne Luxury',
      desc: 'Sắc trầm quyến rũ điểm vàng champagne nổi khối kính mờ cho buổi tiệc tối đẳng cấp',
      heroEyebrow: 'EVENING CEREMONY',
      headline: `${groom} & ${bride}`,
      subNote: `Cùng nâng ly chúc phúc dưới ánh nến lung linh`,
      layoutStyle: 'dual-portrait',
      palette: { bg: '#0F172A', accent: '#EAB308', text: '#F8FAFC', cardBg: 'rgba(255,255,255,0.08)' },
      scriptFont: 'Great Vibes',
      serifFont: 'Cormorant Garamond',
      ornament: 'arch_gold',
      scriptHeader: 'Forever & Always',
      calStyle: 'floating-pill',
      familyStyle: 'royal-arch',
      timelineStyle: 'floral-ribbon',
      mapStyle: 'dark-luxury-map',
      dresscodeStyle: 'fabric-tags',
    },
  ];

  return defaultPlans.map((base, idx) => {
    const dir = aiDirections[idx] || {};
    const bg: string = dir.palette?.bg || base.palette.bg || '#FAF7F2';
    const accent: string = dir.palette?.accent || base.palette.accent || '#9F1239';
    const text: string = dir.palette?.text || base.palette.text || '#1C1917';
    const cardBg: string = dir.palette?.cardBg || base.palette.cardBg || 'rgba(255,255,255,0.75)';
    const scriptFont: string = dir.scriptFont || base.scriptFont || 'Corinthia';
    const serifFont: string = dir.serifFont || base.serifFont || 'Cormorant Garamond';
    const eyebrow: string = dir.heroEyebrow || base.heroEyebrow || 'THE WEDDING';
    const headline: string = dir.headline || base.headline || `${groom} & ${bride}`;
    const subNote: string = dir.subNote || base.subNote || '';
    const ornament: string = dir.ornament || base.ornament || 'none';
    const scriptHeader: string = dir.scriptHeader || base.scriptHeader || 'Save the Date';
    const layoutStyle = dir.layoutStyle || base.layoutStyle || 'arch-hero';

    let elements: CanvasElement[] = [];

    if (screenIndex === 0) {
      if (layoutStyle === 'full-bleed') {
        elements = [
          {
            id: `ai-s1-${ts}-${idx}-bg`,
            type: 'image',
            x: 0,
            y: startY,
            width: w,
            height: 850,
            rotation: 0,
            zIndex: 1,
            opacity: 1,
            src: photoA,
            objectFit: 'cover',
            overlayColor: '#0F172A',
            overlayOpacity: 42,
            borderRadius: 0,
          },
          {
            id: `ai-s1-${ts}-${idx}-eyebrow`,
            type: 'text',
            x: 20,
            y: startY + 75,
            width: w - 40,
            height: 28,
            rotation: 0,
            zIndex: 10,
            opacity: 0.95,
            text: eyebrow,
            fontFamily: 'Montserrat',
            fontSize: 11,
            fontWeight: '700',
            color: '#FDE68A',
            textAlign: 'center',
            letterSpacing: 5,
            animation: { type: 'fade-in', duration: 0.8, delay: 0.1 },
          },
          {
            id: `ai-s1-${ts}-${idx}-names`,
            type: 'text',
            x: 16,
            y: startY + 520,
            width: w - 32,
            height: 88,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            text: headline,
            fontFamily: scriptFont,
            fontSize: 48,
            fontWeight: 'normal',
            color: '#FFFFFF',
            textAlign: 'center',
            animation: { type: 'slide-up', duration: 0.9, delay: 0.2 },
          },
          {
            id: `ai-s1-${ts}-${idx}-date`,
            type: 'text',
            x: 32,
            y: startY + 625,
            width: w - 64,
            height: 32,
            rotation: 0,
            zIndex: 10,
            opacity: 0.95,
            text: `SAVE THE DATE  •  ${weddingDate}`,
            fontFamily: serifFont,
            fontSize: 16,
            fontWeight: '700',
            color: '#FFFFFF',
            textAlign: 'center',
            letterSpacing: 3,
          },
          {
            id: `ai-s1-${ts}-${idx}-venue`,
            type: 'text',
            x: 36,
            y: startY + 670,
            width: w - 72,
            height: 44,
            rotation: 0,
            zIndex: 10,
            opacity: 0.9,
            text: venue,
            fontFamily: 'Be Vietnam Pro',
            fontSize: 12,
            fontWeight: '500',
            color: '#F8FAFC',
            textAlign: 'center',
          },
        ];
      } else if (layoutStyle === 'dual-portrait') {
        const cardW = Math.round((w - 56) / 2);
        elements = [
          {
            id: `ai-s1-${ts}-${idx}-eyebrow`,
            type: 'text',
            x: 20,
            y: startY + 52,
            width: w - 40,
            height: 26,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            text: eyebrow,
            fontFamily: 'Montserrat',
            fontSize: 10,
            fontWeight: '700',
            color: accent,
            textAlign: 'center',
            letterSpacing: 4,
          },
          {
            id: `ai-s1-${ts}-${idx}-names`,
            type: 'text',
            x: 16,
            y: startY + 86,
            width: w - 32,
            height: 82,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            text: headline,
            fontFamily: scriptFont,
            fontSize: 48,
            fontWeight: 'normal',
            color: text,
            textAlign: 'center',
            animation: { type: 'fade-in', duration: 0.9, delay: 0.1 },
          },
          {
            id: `ai-s1-${ts}-${idx}-img1`,
            type: 'image',
            x: 20,
            y: startY + 188,
            width: cardW,
            height: 430,
            rotation: 0,
            zIndex: 4,
            opacity: 1,
            src: photoA,
            objectFit: 'cover',
            borderRadius: 18,
          },
          {
            id: `ai-s1-${ts}-${idx}-img2`,
            type: 'image',
            x: 36 + cardW,
            y: startY + 216,
            width: cardW,
            height: 430,
            rotation: 0,
            zIndex: 5,
            opacity: 1,
            src: photoB,
            objectFit: 'cover',
            borderRadius: 18,
          },
          {
            id: `ai-s1-${ts}-${idx}-date`,
            type: 'text',
            x: 30,
            y: startY + 678,
            width: w - 60,
            height: 30,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            text: weddingDate,
            fontFamily: serifFont,
            fontSize: 18,
            fontWeight: '700',
            color: accent,
            textAlign: 'center',
            letterSpacing: 3,
          },
          {
            id: `ai-s1-${ts}-${idx}-venue`,
            type: 'text',
            x: 36,
            y: startY + 716,
            width: w - 72,
            height: 46,
            rotation: 0,
            zIndex: 10,
            opacity: 0.9,
            text: venue,
            fontFamily: 'Be Vietnam Pro',
            fontSize: 12,
            fontWeight: '500',
            color: text,
            textAlign: 'center',
          },
        ];
      } else {
        // arch-hero / quiet-split
        const photoW = Math.min(360, w - 80);
        elements = [
          {
            id: `ai-s1-${ts}-${idx}-eyebrow`,
            type: 'text',
            x: 20,
            y: startY + 54,
            width: w - 40,
            height: 26,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            text: eyebrow,
            fontFamily: 'Montserrat',
            fontSize: 10.5,
            fontWeight: '700',
            color: accent,
            textAlign: 'center',
            letterSpacing: 4,
          },
          {
            id: `ai-s1-${ts}-${idx}-names`,
            type: 'text',
            x: 16,
            y: startY + 86,
            width: w - 32,
            height: 82,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            text: headline,
            fontFamily: scriptFont,
            fontSize: 48,
            fontWeight: 'normal',
            color: text,
            textAlign: 'center',
          },
          {
            id: `ai-s1-${ts}-${idx}-arch`,
            type: 'image',
            x: Math.round((w - photoW) / 2),
            y: startY + 180,
            width: photoW,
            height: 490,
            rotation: 0,
            zIndex: 4,
            opacity: 1,
            src: photoA,
            objectFit: 'cover',
            borderRadius: 180,
          },
          {
            id: `ai-s1-${ts}-${idx}-date`,
            type: 'text',
            x: 30,
            y: startY + 694,
            width: w - 60,
            height: 30,
            rotation: 0,
            zIndex: 10,
            opacity: 1,
            text: `♥ ${weddingDate} ♥`,
            fontFamily: serifFont,
            fontSize: 16,
            fontWeight: '700',
            color: accent,
            textAlign: 'center',
            letterSpacing: 3,
          },
          {
            id: `ai-s1-${ts}-${idx}-venue`,
            type: 'text',
            x: 36,
            y: startY + 732,
            width: w - 72,
            height: 44,
            rotation: 0,
            zIndex: 10,
            opacity: 0.9,
            text: venue,
            fontFamily: 'Be Vietnam Pro',
            fontSize: 12,
            fontWeight: '500',
            color: text,
            textAlign: 'center',
          },
        ];
      }
    } else if (screenIndex === 1) {
      elements = [
        {
          id: `ai-s2-${ts}-${idx}-guest`,
          type: 'widget',
          widgetType: 'guest_name',
          x: widgetX,
          y: startY + 42,
          width: widgetW,
          height: 110,
          rotation: 0,
          zIndex: 10,
          opacity: 1,
          widgetConfig: {
            style: idx === 0 ? 'editorial-name' : idx === 1 ? 'glass-name' : 'ribbon-banner',
            backgroundColor: cardBg,
            accentColor: accent,
            textColor: text,
            borderRadius: 18,
            backdropBlur: idx === 1,
            prefix: 'Trân Trọng Kính Mời',
          },
        },
        {
          id: `ai-s2-${ts}-${idx}-family`,
          type: 'widget',
          widgetType: 'family_info',
          x: widgetX,
          y: startY + 178,
          width: widgetW,
          height: 280,
          rotation: 0,
          zIndex: 10,
          opacity: 1,
          widgetConfig: {
            style: dir.familyStyle || base.familyStyle,
            backgroundColor: cardBg,
            accentColor: accent,
            textColor: text,
            borderWidth: 1,
            borderColor: `${accent}30`,
            borderRadius: 20,
            backdropBlur: idx !== 0,
            shadowStyle: idx === 2 ? 'glow' : 'soft',
            ornament,
            scriptHeader,
            typoFont: scriptFont,
            fontFamily: serifFont,
            groomName: groom,
            brideName: bride,
          },
        },
        {
          id: `ai-s2-${ts}-${idx}-note`,
          type: 'text',
          x: padX,
          y: startY + 485,
          width: widgetW,
          height: 54,
          rotation: 0,
          zIndex: 10,
          opacity: 0.9,
          text: subNote,
          fontFamily: serifFont,
          fontSize: 14,
          fontStyle: 'italic',
          color: text,
          textAlign: 'center',
        },
        {
          id: `ai-s2-${ts}-${idx}-photo`,
          type: 'image',
          x: Math.round((w - 280) / 2),
          y: startY + 555,
          width: 280,
          height: 250,
          rotation: 0,
          zIndex: 4,
          opacity: 1,
          src: photoB,
          objectFit: 'cover',
          borderRadius: idx === 1 ? 140 : 20,
        },
      ];
    } else if (screenIndex === 2) {
      elements = [
        {
          id: `ai-s3-${ts}-${idx}-cal`,
          type: 'widget',
          widgetType: 'calendar',
          x: widgetX,
          y: startY + 44,
          width: widgetW,
          height: 370,
          rotation: 0,
          zIndex: 10,
          opacity: 1,
          widgetConfig: {
            style: dir.calStyle || base.calStyle,
            backgroundColor: cardBg,
            accentColor: accent,
            markerColor: accent,
            textColor: text,
            markerShape: idx === 1 ? 'heart-sketch' : idx === 0 ? 'badge' : 'heart-fill',
            weekStartsOn: idx === 1 ? 'monday' : 'sunday',
            showAddCalendarBtn: true,
            borderWidth: 1,
            borderColor: `${accent}28`,
            borderRadius: 22,
            backdropBlur: idx === 2,
            shadowStyle: idx === 2 ? 'glow' : 'soft',
            ornament,
            scriptHeader,
            typoFont: scriptFont,
            fontFamily: serifFont,
          },
        },
        {
          id: `ai-s3-${ts}-${idx}-cd`,
          type: 'widget',
          widgetType: 'countdown',
          x: widgetX,
          y: startY + 445,
          width: widgetW,
          height: 150,
          rotation: 0,
          zIndex: 10,
          opacity: 1,
          widgetConfig: {
            style: idx === 0 ? 'editorial-split' : idx === 1 ? 'glass' : 'romantic',
            backgroundColor: cardBg,
            accentColor: accent,
            textColor: text,
            borderRadius: 20,
            backdropBlur: idx !== 0,
            shadowStyle: 'soft',
          },
        },
        {
          id: `ai-s3-${ts}-${idx}-rem`,
          type: 'widget',
          widgetType: 'reminder',
          x: widgetX,
          y: startY + 625,
          width: widgetW,
          height: 76,
          rotation: 0,
          zIndex: 10,
          opacity: 1,
          widgetConfig: {
            style: idx === 0 ? 'editorial-date-bar' : idx === 1 ? 'minimal-outline' : 'floating-glass',
            accentColor: accent,
            textColor: text,
          },
        },
      ];
    } else if (screenIndex === 3) {
      elements = [
        {
          id: `ai-s4-${ts}-${idx}-story`,
          type: 'widget',
          widgetType: 'story_timeline',
          x: widgetX,
          y: startY + 40,
          width: widgetW,
          height: 360,
          rotation: 0,
          zIndex: 10,
          opacity: 1,
          widgetConfig: {
            style: dir.timelineStyle || base.timelineStyle,
            backgroundColor: cardBg,
            accentColor: accent,
            textColor: text,
            borderRadius: 20,
            backdropBlur: idx === 2,
            shadowStyle: 'soft',
            ornament,
            scriptHeader,
            typoFont: scriptFont,
            fontFamily: serifFont,
          },
        },
        {
          id: `ai-s4-${ts}-${idx}-album`,
          type: 'widget',
          widgetType: 'album',
          x: widgetX,
          y: startY + 430,
          width: widgetW,
          height: 360,
          rotation: 0,
          zIndex: 10,
          opacity: 1,
          widgetConfig: {
            layout: idx === 0 ? 'grid-2' : idx === 1 ? 'masonry' : 'slideshow',
            backgroundColor: cardBg,
            accentColor: accent,
            textColor: text,
            borderRadius: 20,
          },
        },
      ];
    } else if (screenIndex === 4) {
      elements = [
        {
          id: `ai-s5-${ts}-${idx}-map`,
          type: 'widget',
          widgetType: 'map',
          x: widgetX,
          y: startY + 44,
          width: widgetW,
          height: 260,
          rotation: 0,
          zIndex: 10,
          opacity: 1,
          widgetConfig: {
            style: dir.mapStyle || base.mapStyle,
            backgroundColor: cardBg,
            accentColor: accent,
            textColor: text,
            venueName: venue,
            borderRadius: 20,
            backdropBlur: idx === 2,
            shadowStyle: 'soft',
            ornament,
          },
        },
        {
          id: `ai-s5-${ts}-${idx}-rsvp`,
          type: 'widget',
          widgetType: 'rsvp',
          x: widgetX,
          y: startY + 332,
          width: widgetW,
          height: 360,
          rotation: 0,
          zIndex: 10,
          opacity: 1,
          widgetConfig: {
            style: idx === 0 ? 'minimal-line' : idx === 1 ? 'glass-morphism' : 'elegant-form',
            backgroundColor: cardBg,
            accentColor: accent,
            textColor: text,
            borderRadius: 20,
            backdropBlur: idx !== 0,
            shadowStyle: 'soft',
          },
        },
        {
          id: `ai-s5-${ts}-${idx}-call`,
          type: 'widget',
          widgetType: 'call',
          x: widgetX,
          y: startY + 716,
          width: widgetW,
          height: 76,
          rotation: 0,
          zIndex: 10,
          opacity: 1,
          widgetConfig: {
            style: idx === 0 ? 'editorial-concierge' : idx === 1 ? 'glass-buttons' : 'hotline-bar',
            accentColor: accent,
          },
        },
      ];
    } else {
      // screenIndex >= 5: Dresscode + Giftbox + Wishes
      elements = [
        {
          id: `ai-s6-${ts}-${idx}-dc`,
          type: 'widget',
          widgetType: 'dresscode',
          x: widgetX,
          y: startY + 36,
          width: widgetW,
          height: 190,
          rotation: 0,
          zIndex: 10,
          opacity: 1,
          widgetConfig: {
            style: dir.dresscodeStyle || base.dresscodeStyle,
            backgroundColor: cardBg,
            accentColor: accent,
            textColor: text,
            borderRadius: 20,
            ornament,
            scriptHeader,
            typoFont: scriptFont,
          },
        },
        {
          id: `ai-s6-${ts}-${idx}-gift`,
          type: 'widget',
          widgetType: 'giftbox',
          x: widgetX,
          y: startY + 250,
          width: widgetW,
          height: 265,
          rotation: 0,
          zIndex: 10,
          opacity: 1,
          widgetConfig: {
            style: idx === 2 ? 'bank-card' : idx === 1 ? 'dual-qr' : 'qr-card',
            backgroundColor: cardBg,
            accentColor: accent,
            textColor: text,
            borderRadius: 20,
            backdropBlur: idx !== 0,
          },
        },
        {
          id: `ai-s6-${ts}-${idx}-wishes`,
          type: 'widget',
          widgetType: 'wishes',
          x: widgetX,
          y: startY + 538,
          width: widgetW,
          height: 270,
          rotation: 0,
          zIndex: 10,
          opacity: 1,
          widgetConfig: {
            style: idx === 0 ? 'minimal-list' : idx === 1 ? 'glass-card' : 'bubble-wall',
            backgroundColor: cardBg,
            accentColor: accent,
            textColor: text,
            borderRadius: 20,
            backdropBlur: idx !== 0,
          },
        },
      ];
    }

    return {
      id: `ai-screen-${screenIndex}-${ts}-${idx}`,
      name: dir.name || base.name,
      styleName: dir.styleName || base.styleName,
      desc: dir.desc || base.desc,
      palette: { bg, accent, text },
      elements,
    };
  });
}
