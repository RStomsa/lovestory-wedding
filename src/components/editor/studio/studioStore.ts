import { create } from 'zustand';
import {
  CanvasElement,
  CanvasConfig,
  FallingEffectConfig,
  SidebarTab,
  WeddingProfileData,
} from './studioTypes';
import { mergeTemplateElements } from '@/lib/realtimeSync';
import { resolveCoupleNames, formatCeremonyDateParts } from '@/lib/weddingProfileHelpers';

interface StudioState {
  canvas: CanvasConfig;
  elements: CanvasElement[];
  selectedId: string | null;
  selectedIds: string[];
  isMultiSelectMode: boolean;
  toggleMultiSelectMode: (force?: boolean) => void;
  activeTab: SidebarTab;
  zoom: number;
  hasUnsavedChanges: boolean;
  
  // Undo/Redo stacks
  past: CanvasElement[][];
  future: CanvasElement[][];

  // Actions
  setActiveTab: (tab: SidebarTab) => void;
  setZoom: (zoom: number) => void;
  setCanvasHeight: (height: number) => void;
  setCanvasBackground: (bg: string) => void;
  setCanvasBackgroundImage: (
    updates: {
      backgroundImage?: string;
      backgroundImageMode?: CanvasConfig['backgroundImageMode'];
      backgroundImageOpacity?: number;
      backgroundImageSeed?: number;
      backgroundImageScale?: number;
      backgroundOverlayOpacity?: number;
      backgroundOverlayColor?: string;
    } | null
  ) => void;
  setCanvasBackgroundPattern: (
    updates: {
      backgroundPatternImage?: string;
      backgroundPatternMode?: 'scatter' | 'repeat';
      backgroundPatternOpacity?: number;
      backgroundPatternScale?: number;
      backgroundPatternSeed?: number;
    } | null
  ) => void;
  promoteImageToCardBackground: (
    elementId: string,
    options?: { removeOriginal?: boolean; mode?: CanvasConfig['backgroundImageMode'] }
  ) => void;
  setCanvasTitle: (title: string) => void;
  setCanvasDescription: (description: string) => void;
  setCanvasCoverImage: (coverImage: string) => void;
  templateBaselineTexts: Record<string, string>;
  setFallingEffect: (effect: FallingEffectConfig) => void;
  setEnvelopeCover: (cover: { enabled: boolean; effectType?: 'envelope' | 'curtain' | 'paper_fold' | 'doors' | 'fade' | 'book'; curtainColor?: 'red' | 'blue' | 'pink'; coverId: string; rememberOpened?: boolean; autoOpen?: boolean }) => void;
  
  // Push-Down & Spacing Engine
  autoPushDown: boolean;
  setAutoPushDown: (enabled: boolean) => void;
  pushElementsBelow: (referenceY: number, amount: number, recordHistory?: boolean) => void;
  addElementWithPush: (el: Omit<CanvasElement, 'id' | 'zIndex'>, options?: { push?: boolean; gap?: number }) => void;

  selectElement: (id: string | null, isolateSingle?: boolean) => void;
  toggleSelectElement: (id: string) => void;
  selectMultipleElements: (ids: string[]) => void;
  groupSelectedElements: (groupName?: string) => void;
  ungroupSelectedElements: () => void;
  setElementsLocked: (ids: string[], locked: boolean) => void;
  removeSelectedElements: () => void;
  duplicateSelectedElements: () => void;
  updateElementsBatch: (updates: { id: string; updates: Partial<CanvasElement> }[], recordHistory?: boolean) => void;
  alignSelectedElements: (alignment: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom') => void;
  pushSelectedElements: (dy: number) => void;
  compactEmptySpaces: (maxAllowedGap?: number) => void;
  addElement: (el: Omit<CanvasElement, 'id' | 'zIndex'>) => void;
  updateElement: (id: string, updates: Partial<CanvasElement>, recordHistory?: boolean) => void;
  removeElement: (id: string) => void;
  duplicateElement: (id: string) => void;
  bringToFront: (id: string) => void;
  sendToBack: (id: string) => void;

  undo: () => void;
  redo: () => void;
  markSaved: () => void;
  originalTemplateSnapshot: { canvas: CanvasConfig; elements: CanvasElement[] } | null;
  resetToOriginalTemplate: () => void;
  loadTemplateData: (
    elements: CanvasElement[],
    config?: Partial<CanvasConfig>,
    templateName?: string,
    templateSlug?: string
  ) => void;
  createBlankCanvas: (options?: {
    height?: number;
    background?: string;
    title?: string;
  }) => void;

  // Mobile Bottom Sheet Action & Drawer
  activeMobileSheet: string | null;
  setActiveMobileSheet: (sheet: string | null) => void;

  // Inspector Panel Collapse / Expand (Desktop)
  isInspectorOpen: boolean;
  toggleInspector: () => void;
  setIsInspectorOpen: (open: boolean) => void;

  // Wedding Profile Wizard
  isProfileModalOpen: boolean;
  setProfileModalOpen: (open: boolean) => void;
  weddingProfile: WeddingProfileData;
  setWeddingProfile: (profile: Partial<WeddingProfileData>) => void;
  applyWeddingProfileToCanvas: (profile: WeddingProfileData) => void;

  // AI Studio Designer Modal
  isAiDesignerModalOpen: boolean;
  setAiDesignerModalOpen: (open: boolean) => void;

  // Screen Block Replacer
  activeScreenPickerIndex: number | null;
  setActiveScreenPickerIndex: (index: number | null) => void;
  replaceScreenElements: (screenIndex: number, newElements: CanvasElement[]) => void;

  // Animation Replay Trigger
  previewAnimKey: number;
  triggerPreviewAnim: () => void;

  // In-frame Image Cropping / Panning Mode
  croppingElementId: string | null;
  setCroppingElementId: (id: string | null) => void;

  // Mobile Touch Mode
  isMobileView: boolean;
  setIsMobileView: (isMobile: boolean) => void;
  desktopModeOnMobile: boolean;
  setDesktopModeOnMobile: (force: boolean) => void;
  mobileDrawerOpen: boolean;
  setMobileDrawerOpen: (open: boolean) => void;
  textEditModalElementId: string | null;
  setTextEditModalElementId: (id: string | null) => void;
  photoPickerModalElementId: string | null;
  setPhotoPickerModalElementId: (id: string | null) => void;
  photoQuality: '1920' | '1200' | '900';
  setPhotoQuality: (q: '1920' | '1200' | '900') => void;
  showOnboardingGuide: boolean;
  setShowOnboardingGuide: (show: boolean) => void;
  hiddenElementIds: string[];
  toggleElementVisibility: (id: string) => void;

  // Realtime Sync Engine (Web <-> Desktop App)
  realtimeStatus: 'connected' | 'syncing' | 'offline';
  lastSyncedFrom: 'web' | 'desktop' | null;
  lastSyncedAt: number | null;
  clientId: string;
  currentTemplateSlug: string | null;
  setCurrentTemplateSlug: (slug: string | null) => void;
  initRealtimeSync: (templateSlug?: string) => () => void;
  dispatchRealtimeUpdate: (action?: 'update' | 'create', extraData?: any) => Promise<void>;
}

export const DEFAULT_WEDDING_PROFILE: WeddingProfileData = {
  isLinked: false,
  profileName: 'Đám cưới Bảo & Vy',
  ceremonies: [
    {
      id: 'ceremony-main',
      name: 'Lễ thành hôn',
      isMain: true,
      date: '2026-11-28',
      time: '11:00',
      venue: 'Trung tâm tiệc cưới Trống Đồng Palace',
      address: '489 Hoàng Quốc Việt, Cầu Giấy, Hà Nội',
    },
  ],
  groom: {
    fullName: 'Đặng Quốc Bảo',
    shortName: 'Quốc Bảo',
    orderInFamily: 'Trưởng nam',
    fatherName: 'Đặng Văn Hùng',
    motherName: 'Nguyễn Thị Hoa',
    phone: '0901234567',
    bankName: 'MBBank (Quân Đội)',
    accountNo: '090123456789',
    accountName: 'DANG QUOC BAO',
  },
  bride: {
    fullName: 'Nguyễn Thảo Vy',
    shortName: 'Thảo Vy',
    orderInFamily: 'Ái nữ',
    fatherName: 'Nguyễn Văn Minh',
    motherName: 'Lê Thị Mai',
    phone: '0987654321',
    bankName: 'Vietcombank',
    accountNo: '1023456789',
    accountName: 'NGUYEN THAO VY',
  },
};

const DEFAULT_ELEMENTS: CanvasElement[] = [
  // 1. Cover
  {
    id: 'photo-01-cover',
    type: 'image',
    x: 40,
    y: 280,
    width: 420,
    height: 520,
    rotation: 0,
    zIndex: 2,
    opacity: 1,
    src: '/assets/wedding/templates/c165/photo_01.webp',
    borderRadius: 24,
    objectFit: 'cover',
    animation: { type: 'zoom-in', duration: 1.0, delay: 0.1 },
  },
  {
    id: 'text-save',
    type: 'text',
    x: 90,
    y: 40,
    width: 320,
    height: 90,
    rotation: 0,
    zIndex: 10,
    opacity: 1,
    text: 'Save',
    fontFamily: 'Pinyon Script',
    fontSize: 90,
    color: '#8C7355',
    textAlign: 'center',
    continuousAnimation: { type: 'floating', duration: 2.0, delay: 0 },
  },
  {
    id: 'text-the',
    type: 'text',
    x: 150,
    y: 135,
    width: 200,
    height: 30,
    rotation: 0,
    zIndex: 10,
    opacity: 1,
    text: 'THE',
    fontFamily: 'Playfair Display',
    fontSize: 22,
    color: '#63554D',
    textAlign: 'center',
    letterSpacing: 8,
  },
  {
    id: 'text-date',
    type: 'text',
    x: 90,
    y: 170,
    width: 320,
    height: 90,
    rotation: 0,
    zIndex: 10,
    opacity: 1,
    text: 'Date',
    fontFamily: 'Pinyon Script',
    fontSize: 90,
    color: '#8C7355',
    textAlign: 'center',
  },
  // Countdown widget block (Screenshot 1)
  {
    id: 'countdown-box',
    type: 'widget',
    widgetType: 'countdown',
    x: 50,
    y: 800,
    width: 400,
    height: 100,
    rotation: 0,
    zIndex: 5,
    opacity: 1,
    animation: { type: 'slide-up', duration: 0.85, delay: 0.1 },
  },
  // Couple photo 2 & 3
  {
    id: 'photo-02-groom',
    type: 'image',
    x: 40,
    y: 950,
    width: 200,
    height: 260,
    rotation: 0,
    zIndex: 5,
    opacity: 1,
    src: '/assets/wedding/templates/c165/photo_02.jpg',
    borderRadius: 16,
    objectFit: 'cover',
    animation: { type: 'slide-right', duration: 0.9, delay: 0.05 },
  },
  {
    id: 'photo-03-bride',
    type: 'image',
    x: 260,
    y: 950,
    width: 200,
    height: 260,
    rotation: 0,
    zIndex: 5,
    opacity: 1,
    src: '/assets/wedding/templates/c165/photo_03.jpg',
    borderRadius: 16,
    objectFit: 'cover',
    animation: { type: 'slide-left', duration: 0.9, delay: 0.15 },
  },
  // Contact buttons & portrait (Screenshot 4)
  {
    id: 'photo-04-portrait',
    type: 'image',
    x: 50,
    y: 1300,
    width: 400,
    height: 480,
    rotation: 0,
    zIndex: 5,
    opacity: 1,
    src: '/assets/wedding/templates/c165/photo_04.png',
    borderRadius: 20,
    objectFit: 'cover',
    animation: { type: 'zoom-in', duration: 0.95, delay: 0.1 },
  },
  {
    id: 'photo-05-gallery',
    type: 'image',
    x: 40,
    y: 1840,
    width: 420,
    height: 300,
    rotation: 0,
    zIndex: 5,
    opacity: 1,
    src: '/assets/wedding/templates/c165/photo_05.jpg',
    borderRadius: 16,
    objectFit: 'cover',
    animation: { type: 'slide-up', duration: 0.9, delay: 0.05 },
  },
  {
    id: 'photo-06-gallery',
    type: 'image',
    x: 40,
    y: 2180,
    width: 200,
    height: 260,
    rotation: 0,
    zIndex: 5,
    opacity: 1,
    src: '/assets/wedding/templates/c165/photo_06.jpg',
    borderRadius: 16,
    objectFit: 'cover',
    animation: { type: 'slide-right', duration: 0.9, delay: 0.05 },
  },
  {
    id: 'photo-07-gallery',
    type: 'image',
    x: 260,
    y: 2180,
    width: 200,
    height: 260,
    rotation: 0,
    zIndex: 5,
    opacity: 1,
    src: '/assets/wedding/templates/c165/photo_07.png',
    borderRadius: 16,
    objectFit: 'cover',
    animation: { type: 'slide-left', duration: 0.9, delay: 0.15 },
  },
  {
    id: 'photo-08-gallery',
    type: 'image',
    x: 40,
    y: 2480,
    width: 130,
    height: 130,
    rotation: 0,
    zIndex: 5,
    opacity: 1,
    src: '/assets/wedding/templates/c165/photo_08.jpg',
    borderRadius: 12,
    objectFit: 'cover',
    animation: { type: 'slide-up', duration: 0.8, delay: 0 },
  },
  {
    id: 'photo-09-gallery',
    type: 'image',
    x: 185,
    y: 2480,
    width: 130,
    height: 130,
    rotation: 0,
    zIndex: 5,
    opacity: 1,
    src: '/assets/wedding/templates/c165/photo_09.jpg',
    borderRadius: 12,
    objectFit: 'cover',
    animation: { type: 'slide-up', duration: 0.8, delay: 0.1 },
  },
  {
    id: 'photo-10-gallery',
    type: 'image',
    x: 330,
    y: 2480,
    width: 130,
    height: 130,
    rotation: 0,
    zIndex: 5,
    opacity: 1,
    src: '/assets/wedding/templates/c165/photo_10.jpg',
    borderRadius: 12,
    objectFit: 'cover',
    animation: { type: 'slide-up', duration: 0.8, delay: 0.2 },
  },
  {
    id: 'photo-11-gallery',
    type: 'image',
    x: 40,
    y: 2650,
    width: 200,
    height: 260,
    rotation: 0,
    zIndex: 5,
    opacity: 1,
    src: '/assets/wedding/templates/c165/photo_02.jpg',
    borderRadius: 16,
    objectFit: 'cover',
    animation: { type: 'fade-in', duration: 0.9, delay: 0.05 },
  },
  {
    id: 'photo-12-gallery',
    type: 'image',
    x: 260,
    y: 2650,
    width: 200,
    height: 260,
    rotation: 0,
    zIndex: 5,
    opacity: 1,
    src: '/assets/wedding/templates/c165/photo_03.jpg',
    borderRadius: 16,
    objectFit: 'cover',
    animation: { type: 'fade-in', duration: 0.9, delay: 0.15 },
  },
  {
    id: 'photo-13-gallery',
    type: 'image',
    x: 40,
    y: 2950,
    width: 200,
    height: 260,
    rotation: 0,
    zIndex: 5,
    opacity: 1,
    src: '/assets/wedding/templates/c165/photo_05.jpg',
    borderRadius: 16,
    objectFit: 'cover',
    animation: { type: 'zoom-in', duration: 0.9, delay: 0.05 },
  },
  {
    id: 'photo-14-gallery',
    type: 'image',
    x: 260,
    y: 2950,
    width: 200,
    height: 260,
    rotation: 0,
    zIndex: 5,
    opacity: 1,
    src: '/assets/wedding/templates/c165/photo_06.jpg',
    borderRadius: 16,
    objectFit: 'cover',
    animation: { type: 'zoom-in', duration: 0.9, delay: 0.15 },
  },
  // Dedicated RSVP block below photo gallery (clean spacing, no overlap)
  {
    id: 'widget-rsvp-c165',
    type: 'widget',
    widgetType: 'rsvp',
    x: 40,
    y: 3300,
    width: 420,
    height: 420,
    rotation: 0,
    zIndex: 10,
    opacity: 1,
    animation: { type: 'slide-up', duration: 0.85, delay: 0.1 },
  },
  // Gift box VietQR
  {
    id: 'widget-giftbox-c165',
    type: 'widget',
    widgetType: 'giftbox',
    x: 40,
    y: 3780,
    width: 420,
    height: 340,
    rotation: 0,
    zIndex: 10,
    opacity: 1,
    animation: { type: 'slide-up', duration: 0.85, delay: 0.1 },
  },
  // Wax seal graphic sticker
  {
    id: 'sticker-wax-seal',
    type: 'graphic',
    x: 200,
    y: 4180,
    width: 100,
    height: 100,
    rotation: 0,
    zIndex: 20,
    opacity: 1,
    src: '/assets/wedding/plugins/wax-seal.webp',
    objectFit: 'contain',
    continuousAnimation: { type: 'floating', duration: 2.5, delay: 0 },
  },
];

export const useStudioStore = create<StudioState>((set, get) => ({
  canvas: {
    width: 500,
    height: 4500,
    background: '#FAF7F2',
    title: 'Thiệp Cưới Kem Chữ Vàng Save The Date (C165)',
    status: 'draft',
    audioTitle: 'Until You',
    audioUrl: '/assets/wedding/mp3/ee11a985-5e0e-4eb0-b6da-28fa39c9946f.mp3',
    envelopeCover: {
      enabled: true,
      coverId: 'default',
      rememberOpened: false,
      autoOpen: false,
    },
  },
  elements: DEFAULT_ELEMENTS,
  selectedId: null,
  selectedIds: [],
  isMultiSelectMode: false,
  toggleMultiSelectMode: (force) =>
    set((state) => ({
      isMultiSelectMode: force !== undefined ? force : !state.isMultiSelectMode,
    })),
  activeTab: 'text',
  zoom: 1,
  hasUnsavedChanges: false,
  past: [],
  future: [],
  activeMobileSheet: null,
  setActiveMobileSheet: (sheet) => set({ activeMobileSheet: sheet }),

  isInspectorOpen: true,
  toggleInspector: () => set((state) => ({ isInspectorOpen: !state.isInspectorOpen })),
  setIsInspectorOpen: (open) => set({ isInspectorOpen: open }),

  isProfileModalOpen: false,
  setProfileModalOpen: (open) => set({ isProfileModalOpen: open }),
  weddingProfile: DEFAULT_WEDDING_PROFILE,
  setWeddingProfile: (profile) =>
    set((state) => ({
      weddingProfile: { ...state.weddingProfile, ...profile },
    })),
  applyWeddingProfileToCanvas: (profile) => {
    const { elements, canvas, past, weddingProfile: prevProfile } = get();
    const {
      groomShort,
      brideShort,
      groomFull,
      brideFull,
      coupleNames,
      profileTitle,
      mainCeremony,
    } = resolveCoupleNames(profile);

    // Collect any previous couple/individual names (from prior profile state or known template placeholders)
    // so repeated clicks on "Điền Vào Thiệp Ngay" always replace the old names accurately.
    const prevResolved = prevProfile ? resolveCoupleNames(prevProfile) : null;
    const knownGroomNames = Array.from(
      new Set(
        [
          'Đặng Quốc Bảo',
          'Quốc Bảo',
          'Hoàng Long',
          'Vĩnh Tài',
          'Phạm Công Vinh',
          'Văn Minh',
          'Minh Thành',
          'Minh Quân',
          'Minh',
          'Bảo',
          prevResolved?.groomFull,
          prevResolved?.groomShort,
        ].filter((v): v is string => !!v && v.trim().length > 1)
      )
    );
    const knownBrideNames = Array.from(
      new Set(
        [
          'Nguyễn Thảo Vy',
          'Thảo Vy',
          'Mai Chi',
          'Hiếu Ngân',
          'Nguyễn Hải Yến',
          'Minh An',
          'Bảo Ngọc',
          'Thùy Dung',
          'Ngọc',
          'Vy',
          prevResolved?.brideFull,
          prevResolved?.brideShort,
        ].filter((v): v is string => !!v && v.trim().length > 1)
      )
    );

    const normalizedProfile: WeddingProfileData = {
      ...profile,
      isLinked: true,
      profileName: profileTitle,
      groom: {
        ...profile.groom,
        fullName: groomFull,
        shortName: groomShort,
      },
      bride: {
        ...profile.bride,
        fullName: brideFull,
        shortName: brideShort,
      },
    };

    const {
      d,
      m,
      y,
      dayNum,
      monthNum,
      yearNum,
      isoDate,
      slashDate,
      dotDate,
      spacedDotDate,
      dashDate,
      formalViDate,
    } = formatCeremonyDateParts(mainCeremony.date);

    const gInitial = groomShort.charAt(0).toUpperCase() || 'B';
    const bInitial = brideShort.charAt(0).toUpperCase() || 'V';
    const ceremonyTime = mainCeremony.time || '11:00';
    const ceremonyVenue = mainCeremony.venue || 'Trung tâm tiệc cưới Trống Đồng Palace';
    const ceremonyAddress = mainCeremony.address || '489 Hoàng Quốc Việt, Cầu Giấy, Hà Nội';

    const isNonCoupleText = (t: string): boolean => {
      if (!t || t.length >= 65) return true;
      if (/\d/.test(t)) return true; // Dates, times, editions/volumes are never couple names
      return (
        t.includes('Ông') ||
        t.includes('Bà') ||
        t.includes('Lễ') ||
        t.includes('lễ') ||
        t.includes('Kính') ||
        t.includes('Designed') ||
        t.includes('Quý Khách') ||
        t.includes('Người Thương') ||
        /save\s+(?:the|our)\s+date/i.test(t) ||
        /thank\s+you/i.test(t) ||
        /invitation/i.test(t) ||
        /vào\s+lúc/i.test(t)
      );
    };

    const replaceLineCouple = (line: string): string => {
      const t = line.trim();
      if (isNonCoupleText(t)) return line;

      // Single-letter initials: "B & V"
      if (/^[A-ZÀ-Ỹ]\s*[&♥❤♡•]\s*[A-ZÀ-Ỹ]$/.test(t)) {
        const sep = t.match(/[&♥❤♡•]/)?.[0] || '&';
        return line.replace(t, `${gInitial} ${sep} ${bInitial}`);
      }

      // Wide spaced couple names: "M I N H  ♥  N G Ọ C"
      if (/^(?:[A-ZÀ-Ỹ]\s+){1,12}[A-ZÀ-Ỹ]\s*[♥❤♡&•]\s*(?:[A-ZÀ-Ỹ]\s+){1,12}[A-ZÀ-Ỹ]$/.test(t)) {
        const sep = t.match(/[♥❤♡&•]/)?.[0] || '♥';
        const gSpaced = groomShort.toUpperCase().split('').join(' ');
        const bSpaced = brideShort.toUpperCase().split('').join(' ');
        return line.replace(t, `${gSpaced}  ${sep}  ${bSpaced}`);
      }

      // Standard or uppercase couple names (must have non-empty text on BOTH sides of separator): "Quốc Bảo & Thảo Vy", "MINH THÀNH  •  BẢO NGỌC"
      const sepMatch = t.match(/\S\s*([&♥❤♡•])\s*\S/);
      if (sepMatch) {
        const sep = sepMatch[1] || '&';
        const replacement =
          t === t.toUpperCase()
            ? `${groomShort.toUpperCase()} ${sep} ${brideShort.toUpperCase()}`
            : `${groomShort} ${sep} ${brideShort}`;
        return line.replace(t, replacement);
      }

      return line;
    };

    const nextElements = elements.map((el) => {
      // 1. Text elements
      if (el.type === 'text' && el.text) {
        let text = el.text;
        const trimmed = text.trim();
        const idLower = el.id.toLowerCase();

        // 1. COUPLE NAMES (single-line, multi-line, ID match, or inline couple string in quote)
        const isMetaSkipped = isNonCoupleText(trimmed);

        const isCoupleId =
          (idLower.includes('name') || idLower.includes('couple')) &&
          !idLower.includes('venue') &&
          !idLower.includes('groom') &&
          !idLower.includes('bride');

        const hasCoupleSeparator = /\S\s*[&♥❤♡•]\s*\S/.test(trimmed);

        if ((isCoupleId || (hasCoupleSeparator && trimmed.length < 65)) && !isMetaSkipped) {
          if (text.includes('\n')) {
            text = text
              .split('\n')
              .map((line) => replaceLineCouple(line))
              .join('\n');
          } else {
            const replaced = replaceLineCouple(text);
            if (replaced !== text) {
              text = replaced;
            } else if (isCoupleId && !trimmed.toUpperCase().includes('INVITATION')) {
              text = trimmed === trimmed.toUpperCase() ? coupleNames.toUpperCase() : coupleNames;
            }
          }
        } else if (prevResolved && prevResolved.coupleNames !== coupleNames && text.includes(prevResolved.coupleNames)) {
          text = text.split(prevResolved.coupleNames).join(coupleNames);
        } else {
          // Inline couple replacement in longer story/greeting paragraphs (e.g. "cùng Minh Thành & Bảo Ngọc...")
          const inlinePairPattern = new RegExp(
            `(?:${knownGroomNames.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\s*[&♥❤♡•]\\s*(?:${knownBrideNames.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`,
            'gi'
          );
          if (inlinePairPattern.test(text)) {
            text = text.replace(inlinePairPattern, coupleNames);
          }
        }

        // 2. GROOM NAME ONLY
        const trimmedAfterCouple = text.trim();
        if (
          (idLower.includes('groom') && !idLower.includes('photo')) ||
          knownGroomNames.some((n) => trimmedAfterCouple === n || trimmedAfterCouple === n.toUpperCase()) ||
          trimmedAfterCouple === 'Chú rể' ||
          trimmedAfterCouple === 'CHÚ RỂ'
        ) {
          if (trimmedAfterCouple === 'Chú rể' || trimmedAfterCouple === 'CHÚ RỂ') {
            text = trimmedAfterCouple;
          } else if (trimmedAfterCouple === trimmedAfterCouple.toUpperCase()) {
            text = groomShort.toUpperCase();
          } else {
            text = groomShort;
          }
        }
        // 3. BRIDE NAME ONLY
        else if (
          (idLower.includes('bride') && !idLower.includes('photo')) ||
          knownBrideNames.some((n) => trimmedAfterCouple === n || trimmedAfterCouple === n.toUpperCase()) ||
          trimmedAfterCouple === 'Cô dâu' ||
          trimmedAfterCouple === 'CÔ DÂU'
        ) {
          if (trimmedAfterCouple === 'Cô dâu' || trimmedAfterCouple === 'CÔ DÂU') {
            text = trimmedAfterCouple;
          } else if (trimmedAfterCouple === trimmedAfterCouple.toUpperCase()) {
            text = brideShort.toUpperCase();
          } else {
            text = brideShort;
          }
        }
        // 4. Order In Family Patterns: e.g. "Trưởng nam : Nguyễn Văn A", "Út nữ : Trần Thị B"
        else if (/^(Trưởng nam|Thứ nam|Quý nam|Út nam|Chú rể)\s*[:：]/i.test(trimmedAfterCouple)) {
          const prefix = trimmedAfterCouple.match(/^(Trưởng nam|Thứ nam|Quý nam|Út nam|Chú rể)\s*[:：]/i)![0];
          const orderLabel = profile.groom.orderInFamily || prefix.replace(/[:：]\s*$/, '');
          text = `${orderLabel}: ${groomFull}`;
        } else if (/^(Trưởng nữ|Thứ nữ|Ái nữ|Út nữ|Cô dâu)\s*[:：]/i.test(trimmedAfterCouple)) {
          const prefix = trimmedAfterCouple.match(/^(Trưởng nữ|Thứ nữ|Ái nữ|Út nữ|Cô dâu)\s*[:：]/i)![0];
          const orderLabel = profile.bride.orderInFamily || prefix.replace(/[:：]\s*$/, '');
          text = `${orderLabel}: ${brideFull}`;
        }
        // 5. Parents Patterns:
        else if (
          trimmedAfterCouple.includes('Nhà Trai') ||
          trimmedAfterCouple.includes('Họ Nhà Trai') ||
          trimmedAfterCouple.includes('NHÀ TRAI')
        ) {
          if (profile.groom.fatherName && profile.groom.motherName) {
            text = `Nhà Trai\nÔng: ${profile.groom.fatherName}\nBà: ${profile.groom.motherName}`;
          }
        } else if (
          trimmedAfterCouple.includes('Nhà Gái') ||
          trimmedAfterCouple.includes('Họ Nhà Gái') ||
          trimmedAfterCouple.includes('NHÀ GÁI')
        ) {
          if (profile.bride.fatherName && profile.bride.motherName) {
            text = `Nhà Gái\nÔng: ${profile.bride.fatherName}\nBà: ${profile.bride.motherName}`;
          }
        } else if (/^Ông\s*[:：].*Bà\s*[:：]/i.test(trimmedAfterCouple.replace(/\s+/g, ' '))) {
          if (profile.bride.fatherName && profile.bride.motherName) {
            text = `Ông: ${profile.bride.fatherName} - Bà: ${profile.bride.motherName}`;
          } else if (profile.groom.fatherName && profile.groom.motherName) {
            text = `Ông: ${profile.groom.fatherName} - Bà: ${profile.groom.motherName}`;
          }
        } else if (/^Bà\s*[:：]/i.test(trimmedAfterCouple)) {
          if (profile.groom.motherName) {
            text = `Bà: ${profile.groom.motherName}`;
          }
        } else if (/^Ông\s*[:：]/i.test(trimmedAfterCouple)) {
          if (profile.groom.fatherName) {
            text = `Ông: ${profile.groom.fatherName}`;
          }
        }

        // 6. DATE & TIME PATTERNS
        // ISO date: "2026-11-28" (e.g. "♥ 2026-11-28 ♥")
        if (/\b\d{4}-\d{1,2}-\d{1,2}\b/.test(text)) {
          text = text.replace(/\b\d{4}-\d{1,2}-\d{1,2}\b/, isoDate);
        }
        // Formal Vietnamese date: "Thứ Bảy, ngày 28 tháng 11 năm 2026"
        else if (/(?:Thứ\s+\S+|Chủ\s+Nhật),?\s*ngày\s+\d{1,2}\s+tháng\s+\d{1,2}\s+năm\s+\d{4}/i.test(text)) {
          text = text.replace(
            /(?:Thứ\s+\S+|Chủ\s+Nhật),?\s*ngày\s+\d{1,2}\s+tháng\s+\d{1,2}\s+năm\s+\d{4}/i,
            formalViDate
          );
        }
        // "ngày 28 tháng 11 năm 2026"
        else if (/ngày\s+\d{1,2}\s+tháng\s+\d{1,2}\s+năm\s+\d{4}/i.test(text)) {
          text = text.replace(
            /ngày\s+\d{1,2}\s+tháng\s+\d{1,2}\s+năm\s+\d{4}/i,
            `ngày ${d} tháng ${m} năm ${y}`
          );
        }
        // Dash date: "28-11-2026"
        else if (/\b\d{1,2}-\d{1,2}-\d{4}\b/.test(text)) {
          text = text.replace(/\b\d{1,2}-\d{1,2}-\d{4}\b/, dashDate);
        }
        // Spaced dot date: "28 . 11 . 2026"
        else if (/\b\d{1,2}\s*\.\s*\d{1,2}\s*\.\s*\d{4}\b/.test(text)) {
          text = text.replace(/\b\d{1,2}\s*\.\s*\d{1,2}\s*\.\s*\d{4}\b/, spacedDotDate);
        }
        // Dot date: "28.11.2026"
        else if (/\b\d{1,2}\.\d{1,2}\.\d{4}\b/.test(text)) {
          text = text.replace(/\b\d{1,2}\.\d{1,2}\.\d{4}\b/, dotDate);
        }
        // Slash date: "28/11/2026"
        else if (/\b\d{1,2}\/\d{1,2}\/\d{4}\b/.test(text)) {
          text = text.replace(/\b\d{1,2}\/\d{1,2}\/\d{4}\b/, slashDate);
        }

        // Month & Year: "THÁNG 11 / 2026" or "THÁNG 11"
        if (/THÁNG\s+\d{1,2}\s*\/\s*\d{4}/.test(text)) {
          text = text.replace(/THÁNG\s+\d{1,2}\s*\/\s*\d{4}/, `THÁNG ${m} / ${y}`);
        } else if (/Tháng\s+\d{1,2}\s*\/\s*\d{4}/i.test(text)) {
          text = text.replace(/Tháng\s+\d{1,2}\s*\/\s*\d{4}/i, `Tháng ${m} / ${y}`);
        } else if (/THÁNG\s+\d{1,2}/.test(text)) {
          text = text.replace(/THÁNG\s+\d{1,2}/, `THÁNG ${m}`);
        } else if (/Tháng\s+\d{1,2}/i.test(text)) {
          text = text.replace(/Tháng\s+\d{1,2}/i, `Tháng ${m}`);
        }

        // Time: "VÀO LÚC 07:39" or standalone "11:00"
        if (/VÀO LÚC\s+\d{1,2}[:h]\d{2}/i.test(text)) {
          text = text.replace(/VÀO LÚC\s+\d{1,2}[:h]\d{2}/i, `VÀO LÚC ${ceremonyTime}`);
        } else if (/^\d{1,2}:\d{2}$/.test(text.trim())) {
          text = ceremonyTime;
        }

        // 7. VENUE & ADDRESS PATTERNS
        const curTrimmed = text.trim();
        const prevMainCeremony = prevProfile?.ceremonies?.find((c) => c.isMain) || prevProfile?.ceremonies?.[0];
        if (idLower.includes('address') || /^Địa chỉ\s*[:：]/i.test(curTrimmed)) {
          text = `Địa chỉ: ${ceremonyAddress}`;
        } else if (
          idLower.includes('venue') ||
          idLower.includes('location') ||
          (prevMainCeremony?.venue && curTrimmed.toLowerCase() === prevMainCeremony.venue.trim().toLowerCase()) ||
          curTrimmed.includes('Trống Đồng') ||
          curTrimmed.includes('TRỐNG ĐỒNG') ||
          curTrimmed.includes('Palace') ||
          curTrimmed.includes('PALACE') ||
          curTrimmed.includes('Tiệc cưới') ||
          curTrimmed.includes('Tiệc Cưới') ||
          curTrimmed.includes('tiệc cưới') ||
          curTrimmed.includes('Trung tâm tiệc cưới') ||
          curTrimmed.includes('TRUNG TÂM TIỆC CƯỚI') ||
          curTrimmed.includes('LoveStory')
        ) {
          text = curTrimmed === curTrimmed.toUpperCase() ? ceremonyVenue.toUpperCase() : ceremonyVenue;
        } else if (
          curTrimmed === 'Hoàng Mai - Hà Nội' ||
          curTrimmed === '171 Nguyễn Trãi, Hà Nội' ||
          (prevMainCeremony?.address && curTrimmed === prevMainCeremony.address.trim())
        ) {
          text = ceremonyAddress;
        }

        return { ...el, text };
      }

      // 2. Widget elements
      if (el.type === 'widget' && el.widgetType) {
        const nextCfg = { ...(el.widgetConfig || {}) };

        if (el.widgetType === 'countdown') {
          nextCfg.syncWithProfile = true;
          nextCfg.targetDate = `${isoDate}T${ceremonyTime}:00`;
          nextCfg.title = `Đếm ngược ${mainCeremony.name || 'Ngày Cưới'}`;
        } else if (el.widgetType === 'calendar') {
          nextCfg.syncWithProfile = true;
          nextCfg.date = isoDate;
          nextCfg.selectedDay = dayNum;
          nextCfg.selectedMonth = monthNum;
          nextCfg.selectedYear = yearNum;
          nextCfg.monthYear = `Tháng ${monthNum} / ${yearNum}`;
          nextCfg.monthTitle = `THÁNG ${monthNum} / ${yearNum}`;
          if (!nextCfg.weddingTitle || nextCfg.weddingTitle === 'Ngày Trọng Đại') {
            nextCfg.weddingTitle = mainCeremony.name || 'Ngày Trọng Đại';
          }
        } else if (el.widgetType === 'family_info') {
          if (profile.groom.fatherName) nextCfg.groomFather = `Ông: ${profile.groom.fatherName}`;
          if (profile.groom.motherName) nextCfg.groomMother = `Bà: ${profile.groom.motherName}`;
          nextCfg.groomTitle = profile.groom.orderInFamily || nextCfg.groomTitle || 'Trưởng Nam';
          nextCfg.groomName = groomShort;
          if (profile.bride.fatherName) nextCfg.brideFather = `Ông: ${profile.bride.fatherName}`;
          if (profile.bride.motherName) nextCfg.brideMother = `Bà: ${profile.bride.motherName}`;
          nextCfg.brideTitle = profile.bride.orderInFamily || nextCfg.brideTitle || 'Ái Nữ';
          nextCfg.brideName = brideShort;
        } else if (el.widgetType === 'map') {
          nextCfg.venueName = ceremonyVenue;
          nextCfg.title = ceremonyVenue;
          nextCfg.locationName = ceremonyVenue;
          nextCfg.address = ceremonyAddress;
        } else if (el.widgetType === 'call') {
          nextCfg.groomPhone = profile.groom.phone;
          nextCfg.bridePhone = profile.bride.phone;
          nextCfg.groomName = groomShort;
          nextCfg.brideName = brideShort;
        } else if (el.widgetType === 'giftbox') {
          nextCfg.groomBank = {
            bankName: profile.groom.bankName,
            accountNo: profile.groom.accountNo,
            accountName: profile.groom.accountName || groomFull,
          };
          nextCfg.brideBank = {
            bankName: profile.bride.bankName,
            accountNo: profile.bride.accountNo,
            accountName: profile.bride.accountName || brideFull,
          };
        }
        return { ...el, widgetConfig: nextCfg };
      }
      return el;
    });

    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('lovestory_active_wedding_profile', JSON.stringify(normalizedProfile));
      } catch {
        // Ignore storage quota errors
      }
    }

    const currentTitle = (canvas.title || '').trim();
    const isGenericOrCoupleTitle =
      !currentTitle ||
      currentTitle === 'Mẫu Thiệp Mới LoveStory' ||
      currentTitle === 'Thiệp Cưới LoveStory' ||
      currentTitle === 'Thiết kế chưa đặt tên' ||
      /^đám cưới\s+/i.test(currentTitle);
    const shouldApplyProfileTitle = !get().currentTemplateSlug && isGenericOrCoupleTitle;
    const nextCanvasTitle = shouldApplyProfileTitle ? profileTitle : currentTitle || profileTitle;

    set({
      past: [...past, elements],
      future: [],
      elements: nextElements,
      weddingProfile: normalizedProfile,
      canvas: {
        ...canvas,
        title: nextCanvasTitle,
        weddingProfile: normalizedProfile,
      },
      hasUnsavedChanges: true,
    });
  },

  previewAnimKey: 0,
  triggerPreviewAnim: () => set((state) => ({ previewAnimKey: state.previewAnimKey + 1 })),

  croppingElementId: null,
  setCroppingElementId: (id) => set({ croppingElementId: id }),

  isAiDesignerModalOpen: false,
  setAiDesignerModalOpen: (open) => set({ isAiDesignerModalOpen: open }),

  activeScreenPickerIndex: null,
  setActiveScreenPickerIndex: (index) => set({ activeScreenPickerIndex: index }),

  replaceScreenElements: (screenIndex, newElements) => {
    const { elements, past } = get();
    const startY = screenIndex * 850;
    const endY = (screenIndex + 1) * 850;

    // Filter out elements that belong to this screen fold
    const remainingElements = elements.filter(
      (el) => el.y < startY || el.y >= endY
    );

    const nextElements = [...remainingElements, ...newElements].sort(
      (a, b) => a.zIndex - b.zIndex
    );

    set({
      past: [...past, elements],
      future: [],
      elements: nextElements,
      selectedId: null,
      selectedIds: [],
      hasUnsavedChanges: true,
    });
  },

  setActiveTab: (tab) => set({ activeTab: tab }),
  setZoom: (zoom) => set({ zoom: Math.min(Math.max(zoom, 0.4), 2.0) }),

  setCanvasHeight: (height) =>
    set((state) => ({
      canvas: { ...state.canvas, height: Math.max(850, Math.round(height)) },
      hasUnsavedChanges: true,
    })),

  setCanvasBackground: (bg) =>
    set((state) => ({
      canvas: {
        ...state.canvas,
        background: bg,
        backgroundImage: undefined,
      },
      hasUnsavedChanges: true,
    })),

  setCanvasBackgroundImage: (updates) =>
    set((state) => {
      if (updates === null || updates.backgroundImage === '') {
        return {
          canvas: {
            ...state.canvas,
            backgroundImage: undefined,
            backgroundImageMode: undefined,
            backgroundImageOpacity: undefined,
            backgroundImageSeed: undefined,
            backgroundImageScale: undefined,
            backgroundOverlayOpacity: undefined,
            backgroundOverlayColor: undefined,
          },
          hasUnsavedChanges: true,
        };
      }
      return {
        canvas: {
          ...state.canvas,
          ...updates,
        },
        hasUnsavedChanges: true,
      };
    }),

  setCanvasBackgroundPattern: (updates) =>
    set((state) => {
      if (updates === null || updates.backgroundPatternImage === '') {
        return {
          canvas: {
            ...state.canvas,
            backgroundPatternImage: undefined,
            backgroundPatternMode: undefined,
            backgroundPatternOpacity: undefined,
            backgroundPatternScale: undefined,
            backgroundPatternSeed: undefined,
          },
          hasUnsavedChanges: true,
        };
      }
      return {
        canvas: {
          ...state.canvas,
          ...updates,
        },
        hasUnsavedChanges: true,
      };
    }),

  promoteImageToCardBackground: (elementId, options) => {
    const { elements, past } = get();
    const target = elements.find((item) => item.id === elementId);
    if (!target || !target.src) return;
    const removeOriginal = options?.removeOriginal ?? true;
    const nextElements = removeOriginal ? elements.filter((item) => item.id !== elementId) : elements;

    set((state) => ({
      past: removeOriginal ? [...past, elements] : past,
      future: removeOriginal ? [] : state.future,
      elements: nextElements,
      selectedId: removeOriginal ? null : state.selectedId,
      selectedIds: removeOriginal ? [] : state.selectedIds,
      croppingElementId: removeOriginal ? null : state.croppingElementId,
      canvas: {
        ...state.canvas,
        backgroundImage: target.src,
        backgroundImageMode: options?.mode || state.canvas.backgroundImageMode || 'cover',
        backgroundImageOpacity: state.canvas.backgroundImageOpacity ?? 100,
        backgroundOverlayOpacity: state.canvas.backgroundOverlayOpacity ?? 0,
      },
      hasUnsavedChanges: true,
    }));
  },

  setCanvasTitle: (title) =>
    set((state) => ({
      canvas: { ...state.canvas, title },
      hasUnsavedChanges: true,
    })),

  setCanvasDescription: (description) =>
    set((state) => ({
      canvas: { ...state.canvas, description },
      hasUnsavedChanges: true,
    })),

  setCanvasCoverImage: (coverImage) =>
    set((state) => ({
      canvas: { ...state.canvas, coverImage },
      hasUnsavedChanges: true,
    })),

  templateBaselineTexts: {},

  setFallingEffect: (effect) =>
    set((state) => ({
      canvas: { ...state.canvas, fallingEffect: effect },
      hasUnsavedChanges: true,
    })),

  setEnvelopeCover: (cover) =>
    set((state) => ({
      canvas: { ...state.canvas, envelopeCover: cover },
      hasUnsavedChanges: true,
    })),

  selectElement: (id, isolateSingle = false) =>
    set((state) => {
      if (!id) {
        return {
          selectedId: null,
          selectedIds: [],
          croppingElementId: null,
          activeMobileSheet: null,
          isInspectorOpen: state.isInspectorOpen,
        };
      }
      const clicked = state.elements.find((e) => e.id === id);
      const groupMembers =
        !isolateSingle && clicked?.groupId
          ? state.elements
              .filter((e) => e.groupId === clicked.groupId && !state.hiddenElementIds.includes(e.id))
              .map((e) => e.id)
          : [id];
      const nextSelectedIds = groupMembers.length > 0 ? groupMembers : [id];
      return {
        selectedId: id,
        selectedIds: nextSelectedIds,
        croppingElementId: state.croppingElementId === id ? state.croppingElementId : null,
        activeMobileSheet: state.activeMobileSheet,
        isInspectorOpen: true,
      };
    }),

  toggleSelectElement: (id) =>
    set((state) => {
      const exists = state.selectedIds.includes(id);
      const nextIds = exists
        ? state.selectedIds.filter((item) => item !== id)
        : [...state.selectedIds, id];
      return {
        selectedIds: nextIds,
        selectedId: nextIds.length > 0 ? nextIds[nextIds.length - 1] : null,
        activeMobileSheet: nextIds.length > 0 ? state.activeMobileSheet : null,
        isInspectorOpen: nextIds.length > 0 ? true : state.isInspectorOpen,
      };
    }),

  selectMultipleElements: (ids) =>
    set((state) => {
      const uniqueIds = Array.from(new Set(ids));
      return {
        selectedIds: uniqueIds,
        selectedId: uniqueIds.length > 0 ? uniqueIds[0] : null,
        activeMobileSheet: uniqueIds.length > 0 ? state.activeMobileSheet : null,
        isInspectorOpen: uniqueIds.length > 0 ? true : state.isInspectorOpen,
      };
    }),

  groupSelectedElements: (groupName) => {
    const { elements, selectedIds, past } = get();
    if (selectedIds.length < 2) return;
    const idsSet = new Set(selectedIds);
    const newGroupId = `grp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const resolvedName = groupName?.trim() || `Nhóm ${selectedIds.length} khối`;
    const nextElements = elements.map((e) =>
      idsSet.has(e.id) ? { ...e, groupId: newGroupId, groupName: resolvedName } : e
    );
    set({
      past: [...past, elements],
      future: [],
      elements: nextElements,
      hasUnsavedChanges: true,
    });
  },

  ungroupSelectedElements: () => {
    const { elements, selectedIds, past } = get();
    if (!selectedIds.length) return;
    const idsSet = new Set(selectedIds);
    const groupIdsToClear = new Set(
      elements.filter((e) => idsSet.has(e.id) && e.groupId).map((e) => e.groupId as string)
    );
    const nextElements = elements.map((e) => {
      if (idsSet.has(e.id) || (e.groupId && groupIdsToClear.has(e.groupId))) {
        const rest = { ...e };
        delete rest.groupId;
        delete rest.groupName;
        return rest;
      }
      return e;
    });
    set({
      past: [...past, elements],
      future: [],
      elements: nextElements,
      hasUnsavedChanges: true,
    });
  },

  setElementsLocked: (ids, locked) => {
    const { elements, past } = get();
    if (!ids.length) return;
    const idsSet = new Set(ids);
    const nextElements = elements.map((e) => (idsSet.has(e.id) ? { ...e, isLocked: locked } : e));
    set({
      past: [...past, elements],
      future: [],
      elements: nextElements,
      hasUnsavedChanges: true,
    });
  },

  removeSelectedElements: () => {
    const { elements, past, selectedIds } = get();
    if (!selectedIds.length) return;
    const idsSet = new Set(selectedIds);
    set({
      past: [...past, elements],
      future: [],
      elements: elements.filter((e) => !idsSet.has(e.id)),
      selectedId: null,
      selectedIds: [],
      hasUnsavedChanges: true,
    });
  },

  duplicateSelectedElements: () => {
    const { elements, past, selectedIds } = get();
    if (!selectedIds.length) return;
    const targets = elements.filter((e) => selectedIds.includes(e.id));
    if (!targets.length) return;

    const existingGroupIds = new Set(targets.map((t) => t.groupId).filter(Boolean));
    const clonedGroupId =
      existingGroupIds.size === 1 ? `grp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` : undefined;

    let maxZ = elements.reduce((max, e) => Math.max(max, Number(e.zIndex) || 0), 0);
    const newElements: CanvasElement[] = [];
    const newIds: string[] = [];

    targets.forEach((target) => {
      maxZ += 1;
      const newId = `el-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
      newIds.push(newId);
      const clone: CanvasElement = {
        ...JSON.parse(JSON.stringify(target)),
        id: newId,
        x: target.x + 20,
        y: target.y + 20,
        zIndex: maxZ,
        isLocked: false,
      };
      if (clonedGroupId) {
        clone.groupId = clonedGroupId;
      } else {
        delete clone.groupId;
        delete clone.groupName;
      }
      newElements.push(clone);
    });

    set({
      past: [...past, elements],
      future: [],
      elements: [...elements, ...newElements],
      selectedIds: newIds,
      selectedId: newIds[0] || null,
      hasUnsavedChanges: true,
    });
  },

  updateElementsBatch: (updates, recordHistory = false) => {
    const { elements, past } = get();
    const updateMap = new Map(updates.map((u) => [u.id, u.updates]));
    const nextElements = elements.map((e) => {
      const u = updateMap.get(e.id);
      return u ? { ...e, ...u } : e;
    });
    set({
      past: recordHistory ? [...past, elements] : past,
      future: recordHistory ? [] : get().future,
      elements: nextElements,
      hasUnsavedChanges: true,
    });
  },

  alignSelectedElements: (alignment) => {
    const { elements, selectedIds, canvas } = get();
    if (!selectedIds.length) return;

    const targets = elements.filter((e) => selectedIds.includes(e.id));
    if (!targets.length) return;

    let minX = Math.min(...targets.map((e) => e.x));
    let maxX = Math.max(...targets.map((e) => e.x + e.width));
    const minY = Math.min(...targets.map((e) => e.y));
    const maxY = Math.max(...targets.map((e) => e.y + e.height));
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;

    // If only 1 element selected, align relative to canvas
    if (targets.length === 1) {
      minX = 0;
      maxX = canvas.width;
    }

    const updates = targets.map((e) => {
      let nextX = e.x;
      let nextY = e.y;
      if (alignment === 'left') nextX = minX;
      else if (alignment === 'center') {
        nextX = targets.length === 1 ? Math.round((canvas.width - e.width) / 2) : Math.round(centerX - e.width / 2);
      } else if (alignment === 'right') nextX = maxX - e.width;
      else if (alignment === 'top') nextY = minY;
      else if (alignment === 'middle') nextY = Math.round(centerY - e.height / 2);
      else if (alignment === 'bottom') nextY = maxY - e.height;

      return { id: e.id, updates: { x: nextX, y: nextY } };
    });

    const updateMap = new Map(updates.map((u) => [u.id, u.updates]));
    const nextElements = elements.map((e) => {
      const u = updateMap.get(e.id);
      return u ? { ...e, ...u } : e;
    });

    set({
      past: [...get().past, elements],
      future: [],
      elements: nextElements,
      hasUnsavedChanges: true,
    });
  },

  pushSelectedElements: (dy) => {
    const { elements, selectedIds, canvas, past } = get();
    if (!selectedIds.length) return;
    const idsSet = new Set(selectedIds);
    let maxBottom = 0;
    const nextElements = elements.map((e) => {
      if (idsSet.has(e.id)) {
        const nextY = Math.max(0, Math.round(e.y + dy));
        const bottom = nextY + (e.height || 0);
        if (bottom > maxBottom) maxBottom = bottom;
        return { ...e, y: nextY };
      }
      const bottom = e.y + (e.height || 0);
      if (bottom > maxBottom) maxBottom = bottom;
      return e;
    });
    const requiredHeight = Math.max(canvas.height, maxBottom + 200);
    set({
      past: [...past, elements],
      future: [],
      elements: nextElements,
      canvas: { ...canvas, height: requiredHeight },
      hasUnsavedChanges: true,
    });
  },

  // Push-Down & Spacing Engine state
  autoPushDown: true,
  setAutoPushDown: (enabled) => set({ autoPushDown: enabled }),

  pushElementsBelow: (referenceY, amount, recordHistory = true) => {
    const { elements, canvas, past } = get();
    if (amount === 0) return;

    let maxBottom = 0;
    let shiftedCount = 0;
    const nextElements = elements.map((e) => {
      if (e.y >= referenceY) {
        shiftedCount++;
        const nextY = Math.max(0, Math.round(e.y + amount));
        const bottom = nextY + (e.height || 0);
        if (bottom > maxBottom) maxBottom = bottom;
        return { ...e, y: nextY };
      }
      const bottom = e.y + (e.height || 0);
      if (bottom > maxBottom) maxBottom = bottom;
      return e;
    });

    if (shiftedCount === 0) return;

    const requiredHeight = Math.max(canvas.height, maxBottom + 200);

    set({
      past: recordHistory ? [...past, elements] : past,
      future: recordHistory ? [] : get().future,
      elements: nextElements,
      canvas: { ...canvas, height: requiredHeight },
      hasUnsavedChanges: true,
    });
  },

  addElementWithPush: (el, options) => {
    const { elements, canvas, past, autoPushDown } = get();
    const shouldPush = options?.push !== undefined ? options.push : autoPushDown;
    const gap = options?.gap ?? 24;
    const maxZ = elements.reduce((max, e) => Math.max(max, e.zIndex), 0);
    const newId = `el-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;

    const newElement: CanvasElement = {
      ...el,
      id: newId,
      zIndex: maxZ + 1,
    };

    let nextElements = [...elements];
    const nextCanvas = { ...canvas };

    if (shouldPush) {
      const pushAmount = el.height + gap;
      // Push elements whose top is at or below this insertion point
      const thresholdY = el.y - 10;
      let maxBottom = el.y + el.height;

      nextElements = nextElements.map((e) => {
        if (e.y >= thresholdY) {
          const nextY = Math.max(0, Math.round(e.y + pushAmount));
          const bottom = nextY + (e.height || 0);
          if (bottom > maxBottom) maxBottom = bottom;
          return { ...e, y: nextY };
        }
        const bottom = e.y + (e.height || 0);
        if (bottom > maxBottom) maxBottom = bottom;
        return e;
      });

      nextElements.push(newElement);

      const requiredHeight = Math.max(canvas.height, maxBottom + 200);
      nextCanvas.height = requiredHeight;
    } else {
      nextElements.push(newElement);
      const bottom = el.y + el.height;
      if (bottom + 200 > nextCanvas.height) {
        nextCanvas.height = bottom + 200;
      }
    }

    set({
      past: [...past, elements],
      future: [],
      elements: nextElements,
      canvas: nextCanvas,
      selectedId: newId,
      selectedIds: [newId],
      hasUnsavedChanges: true,
    });
  },

  compactEmptySpaces: (maxAllowedGap = 100) => {
    const { elements, past, canvas } = get();
    if (elements.length === 0) return;
    const sorted = [...elements].sort((a, b) => a.y - b.y);
    let maxBottom = 0;
    let totalShift = 0;
    const shiftById = new Map<string, number>();

    for (const el of sorted) {
      const currentY = el.y - totalShift;
      if (maxBottom > 0 && currentY - maxBottom > maxAllowedGap) {
        const extraGap = currentY - maxBottom - 40;
        totalShift += extraGap;
      }
      const nextY = Math.max(0, el.y - totalShift);
      shiftById.set(el.id, nextY);
      maxBottom = Math.max(maxBottom, nextY + (el.height || 0));
    }

    const nextElements = elements.map((el) => ({
      ...el,
      y: shiftById.get(el.id) ?? el.y,
    }));
    const nextHeight = Math.max(850, Math.round(maxBottom + 80));

    set({
      past: [...past, elements],
      future: [],
      elements: nextElements,
      canvas: { ...canvas, height: nextHeight },
      hasUnsavedChanges: true,
    });
  },

  addElement: (el) => {
    const { elements, past, canvas } = get();
    const maxZ = elements.reduce((max, e) => Math.max(max, e.zIndex), 0);
    const defaultAnimation =
      el.animation ||
      (el.type === 'image'
        ? { type: 'fade-in' as const, duration: 0.9, delay: 0.1 }
        : el.type === 'widget'
        ? { type: 'slide-up' as const, duration: 0.85, delay: 0.1 }
        : undefined);
    const newElement: CanvasElement = {
      ...el,
      animation: defaultAnimation,
      id: `el-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      zIndex: maxZ + 1,
    };
    const pushDelta = Math.max(40, Math.round((newElement.height || 100) + 24));
    const shiftedElements = elements.map((e) =>
      e.y >= newElement.y ? { ...e, y: e.y + pushDelta } : e
    );
    const nextHeight = Math.max(
      canvas.height,
      Math.round(newElement.y + newElement.height + 80),
      ...shiftedElements.map((e) => Math.round(e.y + e.height + 80))
    );
    set({
      past: [...past, elements],
      future: [],
      elements: [...shiftedElements, newElement],
      canvas: nextHeight > canvas.height ? { ...canvas, height: nextHeight } : canvas,
      selectedId: newElement.id,
      selectedIds: [newElement.id],
      hasUnsavedChanges: true,
    });
  },

  updateElement: (id, updates, recordHistory = false) => {
    const { elements, past } = get();
    const nextElements = elements.map((e) => (e.id === id ? { ...e, ...updates } : e));
    set({
      past: recordHistory ? [...past, elements] : past,
      future: recordHistory ? [] : get().future,
      elements: nextElements,
      hasUnsavedChanges: true,
    });
  },

  removeElement: (id) => {
    const { elements, past, selectedId, selectedIds } = get();
    const nextIds = (selectedIds || []).filter((item) => item !== id);
    set({
      past: [...past, elements],
      future: [],
      elements: elements.filter((e) => e.id !== id),
      selectedId: selectedId === id ? (nextIds[0] || null) : selectedId,
      selectedIds: nextIds,
      hasUnsavedChanges: true,
    });
  },

  duplicateElement: (id) => {
    const { elements, past } = get();
    const target = elements.find((e) => e.id === id);
    if (!target) return;

    const maxZ = elements.reduce((max, e) => Math.max(max, e.zIndex), 0);
    const cloned: CanvasElement = {
      ...JSON.parse(JSON.stringify(target)),
      id: `el-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      x: target.x + 20,
      y: target.y + 20,
      zIndex: maxZ + 1,
    };

    set({
      past: [...past, elements],
      future: [],
      elements: [...elements, cloned],
      selectedId: cloned.id,
      selectedIds: [cloned.id],
      hasUnsavedChanges: true,
    });
  },

  bringToFront: (id) => {
    const { elements, past } = get();
    const target = elements.find((e) => e.id === id);
    if (!target) return;
    const others = elements
      .filter((e) => e.id !== id)
      .sort((a, b) => (Number(a.zIndex) || 0) - (Number(b.zIndex) || 0))
      .map((e, idx) => ({
        ...e,
        zIndex: Number.isFinite(Number(e.zIndex)) && Number(e.zIndex) > 0 ? Number(e.zIndex) : idx + 1,
      }));
    const maxOther = others.reduce((max, e) => Math.max(max, e.zIndex), 0);
    const nextElements = [...others, { ...target, zIndex: maxOther + 1 }];
    set({
      past: [...past.slice(-29), elements],
      future: [],
      elements: nextElements,
      hasUnsavedChanges: true,
    });
  },

  sendToBack: (id) => {
    const { elements, past } = get();
    const target = elements.find((e) => e.id === id);
    if (!target) return;
    const others = elements
      .filter((e) => e.id !== id)
      .sort((a, b) => (Number(a.zIndex) || 0) - (Number(b.zIndex) || 0))
      .map((e, idx) => ({
        ...e,
        zIndex: Math.max(idx + 2, Number.isFinite(Number(e.zIndex)) ? Number(e.zIndex) + 1 : idx + 2),
      }));
    const nextElements = [{ ...target, zIndex: 1 }, ...others];
    set({
      past: [...past.slice(-29), elements],
      future: [],
      elements: nextElements,
      hasUnsavedChanges: true,
    });
  },

  undo: () => {
    const { past, future, elements } = get();
    if (past.length === 0) return;
    const previous = past[past.length - 1];
    const newPast = past.slice(0, past.length - 1);
    set({
      past: newPast,
      future: [elements, ...future],
      elements: previous,
      selectedId: null,
      selectedIds: [],
      hasUnsavedChanges: true,
    });
  },

  redo: () => {
    const { past, future, elements } = get();
    if (future.length === 0) return;
    const next = future[0];
    const newFuture = future.slice(1);
    set({
      past: [...past, elements],
      future: newFuture,
      elements: next,
      selectedId: null,
      selectedIds: [],
      hasUnsavedChanges: true,
    });
  },

  markSaved: () => set({ hasUnsavedChanges: false }),

  loadTemplateData: (elements, config, templateName, templateSlug) => {
    const fallbackImageAnims = ['zoom-in', 'slide-right', 'slide-left', 'slide-up', 'fade-in'] as const;
    let imgIdx = 0;
    const baseline: Record<string, string> = {};
    const hydratedElements = elements.map((el) => {
      if (el.type === 'text' && typeof el.text === 'string' && el.text.trim()) {
        baseline[el.id] = el.text.trim();
      }
      if (el.type === 'image' && !el.animation) {
        const animType =
          (el.y || 0) < 850
            ? 'zoom-in'
            : fallbackImageAnims[imgIdx % fallbackImageAnims.length];
        imgIdx += 1;
        return {
          ...el,
          animation: {
            type: animType,
            duration: 0.9,
            delay: (imgIdx % 3) * 0.08,
          },
        };
      }
      if (el.type === 'widget' && !el.animation) {
        return {
          ...el,
          animation: {
            type: 'slide-up' as const,
            duration: 0.85,
            delay: 0.1,
          },
        };
      }
      return el;
    });
    set((state) => {
      const nextCanvas = {
        ...state.canvas,
        ...config,
        title: templateName || config?.title || state.canvas.title,
      };
      return {
        past: [],
        future: [],
        elements: hydratedElements,
        templateBaselineTexts: baseline,
        canvas: nextCanvas,
        originalTemplateSnapshot: JSON.parse(
          JSON.stringify({ canvas: nextCanvas, elements: hydratedElements })
        ),
        currentTemplateSlug: templateSlug || state.currentTemplateSlug,
        selectedId: null,
        selectedIds: [],
        hasUnsavedChanges: false,
      };
    });
  },

  originalTemplateSnapshot: null,

  resetToOriginalTemplate: () => {
    const { originalTemplateSnapshot, elements, past } = get();
    if (!originalTemplateSnapshot) return;
    const restored = JSON.parse(JSON.stringify(originalTemplateSnapshot));
    set({
      past: [...past, elements],
      future: [],
      elements: restored.elements,
      canvas: restored.canvas,
      selectedId: null,
      selectedIds: [],
      hasUnsavedChanges: true,
    });
  },

  createBlankCanvas: (options) => {
    const { elements, past } = get();
    const targetHeight = Math.max(850, Math.round(options?.height ?? 2550));
    const targetBg = options?.background || '#FAF7F2';
    const targetTitle = options?.title?.trim() || 'Mẫu Thiệp Mới LoveStory';

    set((state) => ({
      past: elements.length > 0 ? [...past, elements] : past,
      future: [],
      elements: [],
      templateBaselineTexts: {},
      canvas: {
        ...state.canvas,
        width: 500,
        height: targetHeight,
        background: targetBg,
        backgroundImage: undefined,
        backgroundImageMode: undefined,
        backgroundImageOpacity: undefined,
        backgroundOverlayOpacity: undefined,
        backgroundOverlayColor: undefined,
        title: targetTitle,
        description: '',
        coverImage: '',
        status: 'draft',
        fallingEffect: { enabled: false, type: 'petals' },
      },
      currentTemplateSlug: null,
      selectedId: null,
      selectedIds: [],
      croppingElementId: null,
      hasUnsavedChanges: false,
    }));
  },

  // Mobile Touch Mode implementation
  isMobileView: false,
  setIsMobileView: (isMobile) => set({ isMobileView: isMobile }),
  desktopModeOnMobile: false,
  setDesktopModeOnMobile: (force) => set({ desktopModeOnMobile: force }),
  mobileDrawerOpen: false,
  setMobileDrawerOpen: (open) => set({ mobileDrawerOpen: open }),
  textEditModalElementId: null,
  setTextEditModalElementId: (id) => set({ textEditModalElementId: id }),
  photoPickerModalElementId: null,
  setPhotoPickerModalElementId: (id) => set({ photoPickerModalElementId: id }),
  photoQuality: '1200',
  setPhotoQuality: (q) => set({ photoQuality: q }),
  showOnboardingGuide: false,
  setShowOnboardingGuide: (show) => set({ showOnboardingGuide: show }),
  hiddenElementIds: [],
  toggleElementVisibility: (id) =>
    set((state) => ({
      hiddenElementIds: state.hiddenElementIds.includes(id)
        ? state.hiddenElementIds.filter((item) => item !== id)
        : [...state.hiddenElementIds, id],
    })),

  // Realtime Sync Engine (Web <-> Desktop App)
  realtimeStatus: 'offline',
  lastSyncedFrom: null,
  lastSyncedAt: null,
  clientId: typeof window !== 'undefined'
    ? (window as any).__TAURI__ ? `client_desktop_${Math.random().toString(36).slice(2, 8)}` : `client_web_${Math.random().toString(36).slice(2, 8)}`
    : 'client_init',
  currentTemplateSlug: null,
  setCurrentTemplateSlug: (slug) => set({ currentTemplateSlug: slug }),

  initRealtimeSync: (templateSlug) => {
    if (typeof window === 'undefined') return () => {};

    if (templateSlug) {
      set({ currentTemplateSlug: templateSlug });
    }

    const { clientId } = get();
    const isDesktop = typeof window !== 'undefined' && Boolean((window as any).__TAURI__);
    const source = isDesktop ? 'desktop' : 'web';

    const sseUrl = `/api/realtime/events?clientId=${encodeURIComponent(clientId)}&source=${source}`;
    let eventSource: EventSource | null = null;

    try {
      eventSource = new EventSource(sseUrl);

      eventSource.onopen = () => {
        set({ realtimeStatus: 'connected' });
      };

      eventSource.onerror = () => {
        set({ realtimeStatus: 'offline' });
      };

      eventSource.addEventListener('connected', () => {
        set({ realtimeStatus: 'connected' });
      });

      eventSource.addEventListener('sync', (e: MessageEvent) => {
        try {
          const payload = JSON.parse(e.data);
          // If update came from another client and relates to templates
          if (payload && payload.clientId !== clientId && payload.entityType === 'template') {
            const currentSlug = get().currentTemplateSlug;
            if (!currentSlug || payload.id === currentSlug || payload.id === currentSlug.toLowerCase()) {
              if (payload.data && Array.isArray(payload.data.elements)) {
                const currentElements = get().elements;
                const mergedElements = mergeTemplateElements(currentElements, payload.data.elements);

                set((state) => ({
                  elements: mergedElements,
                  canvas: payload.data.canvasConfig ? { ...state.canvas, ...payload.data.canvasConfig } : state.canvas,
                  lastSyncedFrom: payload.source || 'desktop',
                  lastSyncedAt: Date.now(),
                  realtimeStatus: 'connected',
                  hasUnsavedChanges: false,
                }));
              }
            }
          }
        } catch (err) {
          console.error('Failed to parse realtime sync event:', err);
        }
      });
    } catch (err) {
      console.error('Failed to initialize EventSource:', err);
      set({ realtimeStatus: 'offline' });
    }

    return () => {
      if (eventSource) {
        eventSource.close();
      }
    };
  },

  dispatchRealtimeUpdate: async (action = 'update', extraData = {}) => {
    const { clientId, currentTemplateSlug, elements, canvas } = get();
    const slug = currentTemplateSlug || 'custom-template';
    const isDesktop = typeof window !== 'undefined' && Boolean((window as any).__TAURI__);
    const source = isDesktop ? 'desktop' : 'web';

    set({ realtimeStatus: 'syncing' });

    try {
      const res = await fetch('/api/realtime/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source,
          clientId,
          entityType: 'template',
          action,
          id: slug,
          data: {
            id: slug,
            slug,
            name: canvas.title || `Mẫu thiệp ${slug}`,
            elements,
            canvasConfig: canvas,
            ...extraData,
          },
          timestamp: Date.now(),
        }),
      });

      if (!res.ok) {
        set({ realtimeStatus: 'offline' });
        return;
      }

      set({
        realtimeStatus: 'connected',
        lastSyncedAt: Date.now(),
        hasUnsavedChanges: false,
      });
    } catch (err) {
      console.error('Failed to dispatch realtime sync update:', err);
      set({ realtimeStatus: 'offline' });
    }
  },
}));
