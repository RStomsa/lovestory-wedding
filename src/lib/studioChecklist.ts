import type {
  CanvasConfig,
  CanvasElement,
  WeddingProfileData,
} from '@/components/editor/studio/studioTypes';

const GENERIC_HEADING_ALLOWLIST = new Set([
  'save the date',
  'wedding invitation',
  'wedding timeline',
  'our sweetest memories',
  'the wedding',
  'le thanh hon',
  'lễ thành hôn',
  'trân trọng kính mời',
  'lịch trình tiệc cưới',
  'album kỷ niệm',
  'địa điểm tổ chức',
  'hộp mừng cưới',
  'hân hạnh được đón tiếp',
  'chuyện tình yêu',
]);

const KNOWN_PLACEHOLDER_PATTERNS = [
  'minh quân',
  'thùy dung',
  'minh thành',
  'bảo ngọc',
  'mạn tiểu mạn',
  'mei tiểu mai',
  'thành hiếu',
  'huỳnh như',
  'nguyễn văn a',
  'trần văn a',
  'quý khách & người thương',
  'trống đồng palace',
  'tên khách mời',
];

function isGenericOrSymbolText(raw: string): boolean {
  const trimmed = raw.trim();
  if (trimmed.length < 3) return true;
  if (/^[♥♡•&+*.,:/|\-—\s]+$/.test(trimmed)) return true;
  const lower = trimmed.toLowerCase();
  if (GENERIC_HEADING_ALLOWLIST.has(lower)) return true;
  return false;
}

export function formatDisplayWeddingDate(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = String(raw).trim();
  const iso = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (iso) {
    return `${iso[3].padStart(2, '0')}/${iso[2].padStart(2, '0')}/${iso[1]}`;
  }
  const dmy = trimmed.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/);
  if (dmy) {
    return `${dmy[1].padStart(2, '0')}/${dmy[2].padStart(2, '0')}/${dmy[3]}`;
  }
  return null;
}

export interface StudioChecklistReport {
  hasDescription: boolean;
  untouchedTextElements: CanvasElement[];
  hasAvatarCover: boolean;
  coverImageUrl: string | null;
  envelopeReady: boolean;
  formattedWeddingDate: string | null;
  warningCount: number;
}

export function evaluateStudioCardChecklist(params: {
  canvas: CanvasConfig;
  elements: CanvasElement[];
  weddingProfile: WeddingProfileData;
  templateBaselineTexts: Record<string, string>;
}): StudioChecklistReport {
  const { canvas, elements, weddingProfile, templateBaselineTexts } = params;

  const hasDescription = Boolean(canvas.description && canvas.description.trim().length > 0);

  const hasBaseline = Object.keys(templateBaselineTexts || {}).length > 0;
  const untouchedTextElements = elements.filter((el) => {
    if (el.type !== 'text') return false;
    const textVal = (el.text || '').trim();
    if (!textVal || isGenericOrSymbolText(textVal)) return false;

    if (hasBaseline && templateBaselineTexts[el.id] !== undefined) {
      return textVal === templateBaselineTexts[el.id].trim();
    }

    const lower = textVal.toLowerCase();
    return KNOWN_PLACEHOLDER_PATTERNS.some((p) => lower.includes(p));
  });

  const firstImageEl = elements.find((e) => e.type === 'image' && Boolean(e.src?.trim()));
  const coverImageUrl = canvas.coverImage?.trim() || firstImageEl?.src?.trim() || null;
  const hasAvatarCover = Boolean(coverImageUrl);

  const envelopeEnabled = canvas.envelopeCover?.enabled ?? true;
  const envelopeReady = !envelopeEnabled || weddingProfile.isLinked || untouchedTextElements.length === 0;

  const mainCeremonyDate =
    weddingProfile.ceremonies?.find((c) => c.isMain && c.date)?.date ||
    weddingProfile.ceremonies?.find((c) => Boolean(c.date))?.date;
  const widgetDateEl = elements.find(
    (e) =>
      (e.widgetType === 'calendar' || e.widgetType === 'countdown') &&
      Boolean(e.widgetConfig?.date || e.widgetConfig?.targetDate)
  );
  const formattedWeddingDate =
    formatDisplayWeddingDate(mainCeremonyDate) ||
    formatDisplayWeddingDate(widgetDateEl?.widgetConfig?.date || widgetDateEl?.widgetConfig?.targetDate);

  let warningCount = 0;
  if (!hasDescription) warningCount++;
  if (untouchedTextElements.length > 0) warningCount++;
  if (!hasAvatarCover) warningCount++;
  if (!envelopeReady) warningCount++;
  if (!formattedWeddingDate) warningCount++;

  return {
    hasDescription,
    untouchedTextElements,
    hasAvatarCover,
    coverImageUrl,
    envelopeReady,
    formattedWeddingDate,
    warningCount,
  };
}
