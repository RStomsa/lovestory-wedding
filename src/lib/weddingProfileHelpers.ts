import { WeddingCeremony, WeddingProfileData } from '@/components/editor/studio/studioTypes';

const STALE_GROOM_SHORTS = new Set(['Quốc Bảo', 'Bảo']);
const STALE_BRIDE_SHORTS = new Set(['Thảo Vy', 'Vy']);
const STALE_PROFILE_NAMES = new Set(['Đám cưới Bảo & Vy', 'Đám cưới Quốc Bảo & Thảo Vy']);

const WEEKDAYS_VI = [
  'Chủ Nhật',
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
] as const;

export function deriveShortName(fullName?: string): string {
  const cleaned = (fullName || '').trim().replace(/\s+/g, ' ');
  if (!cleaned) return '';
  const parts = cleaned.split(' ');
  if (parts.length <= 2) return cleaned;
  return parts.slice(-2).join(' ');
}

export function getMainCeremony(profile?: WeddingProfileData): WeddingCeremony {
  const ceremonies = profile?.ceremonies || [];
  return (
    ceremonies.find((c) => c.isMain) ||
    ceremonies[0] || {
      id: 'c-main',
      name: 'Lễ thành hôn',
      isMain: true,
      date: '2026-11-28',
      time: '11:00',
      venue: 'Trung tâm tiệc cưới Trống Đồng Palace',
      address: '489 Hoàng Quốc Việt, Cầu Giấy, Hà Nội',
    }
  );
}

/**
 * Resolves consistent display names from a WeddingProfileData object.
 * Protects against stale default shortNames ("Quốc Bảo" / "Thảo Vy") when the user
 * edited fullName in the profile modal without clearing the pre-filled shortName.
 */
export function resolveCoupleNames(profile?: WeddingProfileData) {
  const groomFull = (profile?.groom?.fullName || '').trim();
  const groomRawShort = (profile?.groom?.shortName || '').trim();
  const brideFull = (profile?.bride?.fullName || '').trim();
  const brideRawShort = (profile?.bride?.shortName || '').trim();

  const groomShortIsStale =
    !!groomRawShort &&
    STALE_GROOM_SHORTS.has(groomRawShort) &&
    !!groomFull &&
    !groomFull.toLowerCase().includes(groomRawShort.toLowerCase());

  const brideShortIsStale =
    !!brideRawShort &&
    STALE_BRIDE_SHORTS.has(brideRawShort) &&
    !!brideFull &&
    !brideFull.toLowerCase().includes(brideRawShort.toLowerCase());

  const groomShort =
    (groomShortIsStale ? deriveShortName(groomFull) : groomRawShort) ||
    deriveShortName(groomFull) ||
    groomFull ||
    'Quốc Bảo';

  const brideShort =
    (brideShortIsStale ? deriveShortName(brideFull) : brideRawShort) ||
    deriveShortName(brideFull) ||
    brideFull ||
    'Thảo Vy';

  const coupleNames = `${groomShort} & ${brideShort}`;
  const rawProfileName = (profile?.profileName || '').trim();
  const profileNameIsStale =
    !rawProfileName ||
    (STALE_PROFILE_NAMES.has(rawProfileName) &&
      (groomShort !== 'Quốc Bảo' || brideShort !== 'Thảo Vy'));

  const profileTitle = profileNameIsStale ? `Đám cưới ${coupleNames}` : rawProfileName;

  return {
    groomShort,
    brideShort,
    groomFull: groomFull || groomShort,
    brideFull: brideFull || brideShort,
    coupleNames,
    profileTitle,
    mainCeremony: getMainCeremony(profile),
  };
}

export function formatCeremonyDateParts(isoDate?: string) {
  let d = '28';
  let m = '11';
  let y = '2026';

  if (isoDate) {
    const match = isoDate.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (match) {
      y = match[1];
      m = match[2].padStart(2, '0');
      d = match[3].padStart(2, '0');
    }
  }

  const dayNum = parseInt(d, 10) || 28;
  const monthNum = parseInt(m, 10) || 11;
  const yearNum = parseInt(y, 10) || 2026;
  const weekdayIndex = new Date(yearNum, monthNum - 1, dayNum).getDay();
  const weekdayVi = WEEKDAYS_VI[weekdayIndex] || 'Thứ Bảy';

  return {
    d,
    m,
    y,
    dayNum,
    monthNum,
    yearNum,
    weekdayVi,
    isoDate: `${y}-${m}-${d}`,
    slashDate: `${d}/${m}/${y}`,
    dotDate: `${d}.${m}.${y}`,
    spacedDotDate: `${d} . ${m} . ${y}`,
    dashDate: `${d}-${m}-${y}`,
    formalViDate: `${weekdayVi}, ngày ${d} tháng ${m} năm ${y}`,
  };
}
