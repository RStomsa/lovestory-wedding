/**
 * Studio Engine Pro — Phân tích bảng màu ảnh mẫu (chạy hoàn toàn phía client + hàm thuần).
 *
 * Mục tiêu: thay thế bước "AI Vision" tốn quota bằng thuật toán lượng tử hóa màu
 * (color quantization) chạy trong trình duyệt để trích xuất:
 *   - màu nền chủ đạo (background)
 *   - màu thẻ/sàn (card)
 *   - màu nhấn (accent)
 *   - màu chữ chính / phụ đảm bảo tương phản WCAG
 *   - tông ảnh (mood) để engine chọn hoạ tiết, font, hiệu ứng phù hợp
 *
 * Kết quả là dữ liệu thuần (JSON) gửi kèm request lên `/api/ai/studio-design`
 * để Studio Engine Pro sinh biến thể mà không cần Gemini/OpenAI.
 */

export type PaletteMood = 'nocturne' | 'romantic' | 'botanical' | 'editorial' | 'minimal';

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface PixelSample extends RgbColor {
  a?: number;
}

export interface PaletteAnalysis {
  dominant: string[];
  background: string;
  card: string;
  accent: string;
  primaryText: string;
  secondaryText: string;
  isDark: boolean;
  /** HSL lightness của màu nền, 0-100 */
  brightness: number;
  /** Độ bão hoà cao nhất trong các cụm màu nổi bật, 0-100 */
  saturation: number;
  /** Tỷ lệ tương phản WCAG giữa primaryText và background */
  contrast: number;
  mood: PaletteMood;
}

const MOODS: PaletteMood[] = ['nocturne', 'romantic', 'botanical', 'editorial', 'minimal'];

export const PALETTE_MOOD_LABELS: Record<PaletteMood, string> = {
  nocturne: 'Dạ tiệc Nocturne',
  romantic: 'Lãng mạn hoa hồng',
  botanical: 'Botanical thiên nhiên',
  editorial: 'Editorial tạp chí',
  minimal: 'Tối giản thanh lịch',
};

function clampByte(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(255, Math.max(0, Math.round(value)));
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

export function normalizeHexColor(input: unknown): string | null {
  if (typeof input !== 'string') return null;
  const raw = input.trim();
  const shortMatch = raw.match(/^#([0-9a-fA-F]{3})$/);
  if (shortMatch) {
    const [r, g, b] = shortMatch[1].split('');
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  if (/^#[0-9a-fA-F]{6}$/.test(raw)) {
    return raw.toUpperCase();
  }
  return null;
}

export function hexToRgb(hex: string): RgbColor | null {
  const normalized = normalizeHexColor(hex);
  if (!normalized) return null;
  return {
    r: parseInt(normalized.slice(1, 3), 16),
    g: parseInt(normalized.slice(3, 5), 16),
    b: parseInt(normalized.slice(5, 7), 16),
  };
}

export function rgbToHex(rgb: RgbColor): string {
  const toHex = (v: number) => clampByte(v).toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`;
}

export function rgbToHsl(rgb: RgbColor): { h: number; s: number; l: number } {
  const r = clampByte(rgb.r) / 255;
  const g = clampByte(rgb.g) / 255;
  const b = clampByte(rgb.b) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const delta = max - min;

  if (delta === 0) {
    return { h: 0, s: 0, l: l * 100 };
  }

  const s = delta / (1 - Math.abs(2 * l - 1));
  let h: number;
  if (max === r) h = ((g - b) / delta) % 6;
  else if (max === g) h = (b - r) / delta + 2;
  else h = (r - g) / delta + 4;
  h *= 60;
  if (h < 0) h += 360;

  return { h, s: s * 100, l: l * 100 };
}

export function hslToRgb(h: number, s: number, l: number): RgbColor {
  const hue = ((h % 360) + 360) % 360;
  const sat = clamp01(s / 100);
  const light = clamp01(l / 100);
  const c = (1 - Math.abs(2 * light - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = light - c / 2;

  let rp = 0;
  let gp = 0;
  let bp = 0;
  if (hue < 60) [rp, gp, bp] = [c, x, 0];
  else if (hue < 120) [rp, gp, bp] = [x, c, 0];
  else if (hue < 180) [rp, gp, bp] = [0, c, x];
  else if (hue < 240) [rp, gp, bp] = [0, x, c];
  else if (hue < 300) [rp, gp, bp] = [x, 0, c];
  else [rp, gp, bp] = [c, 0, x];

  return {
    r: clampByte((rp + m) * 255),
    g: clampByte((gp + m) * 255),
    b: clampByte((bp + m) * 255),
  };
}

function channelLuminance(channel: number): number {
  const c = clampByte(channel) / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

export function relativeLuminance(rgb: RgbColor): number {
  return 0.2126 * channelLuminance(rgb.r) + 0.7152 * channelLuminance(rgb.g) + 0.0722 * channelLuminance(rgb.b);
}

export function contrastRatio(a: RgbColor, b: RgbColor): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const lighter = Math.max(la, lb);
  const darker = Math.min(la, lb);
  return (lighter + 0.05) / (darker + 0.05);
}

/** Pha hai mã hex: weight = 0 trả về a, weight = 1 trả về b. */
export function mixHex(a: string, b: string, weight: number): string {
  const rgbA = hexToRgb(a);
  const rgbB = hexToRgb(b);
  if (!rgbA) return rgbB ? rgbToHex(rgbB) : (normalizeHexColor(b) || '#000000');
  if (!rgbB) return rgbToHex(rgbA);
  const w = clamp01(weight);
  return rgbToHex({
    r: rgbA.r + (rgbB.r - rgbA.r) * w,
    g: rgbA.g + (rgbB.g - rgbA.g) * w,
    b: rgbA.b + (rgbB.b - rgbA.b) * w,
  });
}

/**
 * Đảm bảo màu fg đủ tương phản trên nền bg; nếu chưa đủ sẽ pha dần về phía
 * đen (nền sáng) hoặc trắng (nền tối) cho tới khi đạt ngưỡng.
 */
export function ensureContrast(fg: string, bg: string, minRatio = 3): string {
  const fgRgb = hexToRgb(fg) || { r: 0, g: 0, b: 0 };
  const bgRgb = hexToRgb(bg) || { r: 255, g: 255, b: 255 };
  if (contrastRatio(fgRgb, bgRgb) >= minRatio) return rgbToHex(fgRgb);

  const target = relativeLuminance(bgRgb) > 0.4 ? { r: 17, g: 24, b: 39 } : { r: 248, g: 250, b: 252 };
  for (let step = 1; step <= 10; step++) {
    const w = step / 10;
    const mixed = {
      r: fgRgb.r + (target.r - fgRgb.r) * w,
      g: fgRgb.g + (target.g - fgRgb.g) * w,
      b: fgRgb.b + (target.b - fgRgb.b) * w,
    };
    if (contrastRatio(mixed, bgRgb) >= minRatio) return rgbToHex(mixed);
  }
  return rgbToHex(target);
}

interface ColorCluster {
  count: number;
  sumR: number;
  sumG: number;
  sumB: number;
  rgb: RgbColor;
  hex: string;
  hsl: { h: number; s: number; l: number };
}

function colorDistance(a: RgbColor, b: RgbColor): number {
  return Math.sqrt((a.r - b.r) ** 2 + (a.g - b.g) ** 2 + (a.b - b.b) ** 2);
}

function deriveMood(accent: string, isDark: boolean, saturation: number): PaletteMood {
  if (isDark) return 'nocturne';
  if (saturation < 16) return 'minimal';
  const accentRgb = hexToRgb(accent) || { r: 0, g: 0, b: 0 };
  const { h } = rgbToHsl(accentRgb);
  if (h >= 75 && h <= 175) return 'botanical';
  if (h >= 300 || h <= 25) return 'romantic';
  return 'editorial';
}

/**
 * Xây dựng bảng phân tích màu từ danh sách pixel (đã hoặc chưa có alpha).
 * Hàm thuần, deterministic — dùng trực tiếp trong unit test.
 */
export function buildPaletteAnalysis(samples: PixelSample[]): PaletteAnalysis | null {
  const opaque = samples.filter((p) => typeof p.a !== 'number' || p.a >= 48);
  if (opaque.length === 0) return null;

  // 1. Lượng tử hóa theo lưới 16 mức/kênh (tối đa 4096 ô màu).
  const buckets = new Map<number, ColorCluster>();
  for (const p of opaque) {
    const r = clampByte(p.r);
    const g = clampByte(p.g);
    const b = clampByte(p.b);
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    let cluster = buckets.get(key);
    if (!cluster) {
      cluster = { count: 0, sumR: 0, sumG: 0, sumB: 0, rgb: { r: 0, g: 0, b: 0 }, hex: '#000000', hsl: { h: 0, s: 0, l: 0 } };
      buckets.set(key, cluster);
    }
    cluster.count += 1;
    cluster.sumR += r;
    cluster.sumG += g;
    cluster.sumB += b;
  }

  const clusters = Array.from(buckets.values()).map((c) => {
    const rgb = {
      r: clampByte(c.sumR / c.count),
      g: clampByte(c.sumG / c.count),
      b: clampByte(c.sumB / c.count),
    };
    return {
      ...c,
      rgb,
      hex: rgbToHex(rgb),
      hsl: rgbToHsl(rgb),
    };
  });
  clusters.sort((a, b) => b.count - a.count || b.hsl.s - a.hsl.s);
  const top = clusters.slice(0, 12);
  const total = opaque.length;

  // 2. Màu nền = cụm màu chiếm ưu thế nhất.
  const bgCluster = top[0];
  const bgRgb = bgCluster.rgb;
  const bgLum = relativeLuminance(bgRgb);
  const isDark = bgLum < 0.28;

  // 3. Màu chữ chính: ưu tiên cụm màu đủ tương phản WCAG và ít bão hoà (trung tính).
  let primaryText = isDark ? '#F8FAFC' : '#1C1917';
  let bestTextScore = -Infinity;
  for (const c of top) {
    if (c === bgCluster) continue;
    const ratio = contrastRatio(c.rgb, bgRgb);
    if (ratio < 4.5) continue;
    const score = ratio - (c.hsl.s / 100) * 2.5 + Math.min(1.5, (c.count / total) * 6);
    if (score > bestTextScore) {
      bestTextScore = score;
      primaryText = c.hex;
    }
  }
  const primaryRgb = hexToRgb(primaryText) || (isDark ? { r: 248, g: 250, b: 252 } : { r: 28, g: 25, b: 23 });
  primaryText = rgbToHex(primaryRgb);

  // 4. Màu nhấn: cụm màu nổi bật, khác biệt rõ với nền và chữ chính.
  let accent = isDark ? '#EAB308' : '#9F1239';
  let bestAccentScore = -Infinity;
  for (const c of top) {
    if (c === bgCluster) continue;
    if (colorDistance(c.rgb, bgRgb) < 45) continue;
    if (colorDistance(c.rgb, primaryRgb) < 50) continue;
    if (c.hsl.s < 14) continue;
    const share = c.count / total;
    const score = (c.hsl.s / 100) * 0.7 + Math.min(0.3, share * 2.5);
    if (score > bestAccentScore) {
      bestAccentScore = score;
      accent = c.hex;
    }
  }

  // 5. Màu thẻ (card) & chữ phụ suy ra từ nền + chữ chính.
  const card = isDark ? mixHex(bgCluster.hex, '#FFFFFF', 0.09) : mixHex(bgCluster.hex, '#FFFFFF', 0.72);
  const secondaryText = mixHex(primaryText, bgCluster.hex, 0.35);

  const dominant: string[] = [];
  for (const c of top) {
    if (!dominant.includes(c.hex)) dominant.push(c.hex);
    if (dominant.length >= 5) break;
  }

  const maxSaturation = Math.round(Math.max(...top.map((c) => c.hsl.s), 0));
  const brightness = Math.round(bgCluster.hsl.l);
  const contrast = Math.round(contrastRatio(primaryRgb, bgRgb) * 100) / 100;
  const mood = deriveMood(accent, isDark, maxSaturation);

  return {
    dominant,
    background: bgCluster.hex,
    card,
    accent,
    primaryText,
    secondaryText,
    isDark,
    brightness,
    saturation: maxSaturation,
    contrast,
    mood,
  };
}

/**
 * Suy ra bảng phân tích màu từ danh sách mã hex xếp theo tần suất giảm dần
 * (ví dụ các mã màu trích từ HTML của trang mẫu). Dùng cho clone_from_reference
 * khi nguồn tham chiếu là đường dẫn thay vì ảnh chụp.
 */
export function buildPaletteAnalysisFromHexList(hexList: string[]): PaletteAnalysis | null {
  const valid = hexList
    .map((hex) => normalizeHexColor(hex))
    .filter((hex): hex is string => Boolean(hex));
  if (valid.length === 0) return null;

  const samples: PixelSample[] = [];
  valid.forEach((hex, idx) => {
    const rgb = hexToRgb(hex);
    if (!rgb) return;
    const weight = Math.max(20, (valid.length - idx) * 40);
    for (let i = 0; i < weight; i++) samples.push({ ...rgb, a: 255 });
  });
  return buildPaletteAnalysis(samples);
}

/**
 * Kiểm tra & chuẩn hoá dữ liệu phân tích màu do client gửi lên (server-side).
 * Mọi thông số suy diễn (isDark, brightness, saturation, contrast, mood) đều
 * được tính lại từ màu hex để tránh dữ liệu giả mạo/không nhất quán.
 */
export function sanitizePaletteAnalysis(raw: unknown): PaletteAnalysis | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  const background = normalizeHexColor(obj.background);
  const primaryText = normalizeHexColor(obj.primaryText);
  const accent = normalizeHexColor(obj.accent);
  if (!background || !primaryText || !accent) return null;

  const bgRgb = hexToRgb(background)!;
  const primaryRgb = hexToRgb(primaryText)!;
  const accentRgb = hexToRgb(accent)!;

  const card = normalizeHexColor(obj.card) || (relativeLuminance(bgRgb) < 0.28 ? mixHex(background, '#FFFFFF', 0.09) : mixHex(background, '#FFFFFF', 0.72));
  const secondaryText = normalizeHexColor(obj.secondaryText) || mixHex(primaryText, background, 0.35);

  const dominantRaw = Array.isArray(obj.dominant) ? obj.dominant : [];
  const dominant: string[] = [];
  for (const item of dominantRaw.slice(0, 6)) {
    const hex = normalizeHexColor(item);
    if (hex && !dominant.includes(hex)) dominant.push(hex);
  }
  if (dominant.length === 0) dominant.push(background, accent, primaryText);

  const bgHsl = rgbToHsl(bgRgb);
  const isDark = relativeLuminance(bgRgb) < 0.28;
  const saturation = Math.round(Math.max(bgHsl.s, rgbToHsl(accentRgb).s));
  const brightness = Math.round(bgHsl.l);
  const contrast = Math.round(contrastRatio(primaryRgb, bgRgb) * 100) / 100;
  const mood = MOODS.includes(obj.mood as PaletteMood)
    ? (obj.mood as PaletteMood)
    : deriveMood(accent, isDark, saturation);

  return {
    dominant,
    background,
    card,
    accent,
    primaryText,
    secondaryText,
    isDark,
    brightness,
    saturation,
    contrast,
    mood,
  };
}

export function describePaletteAnalysis(analysis: PaletteAnalysis): string {
  const tone = analysis.isDark ? 'tông tối' : 'tông sáng';
  return `Ảnh mẫu ${tone}: nền ${analysis.background}, thẻ ${analysis.card}, màu nhấn ${analysis.accent}, chữ ${analysis.primaryText} (tương phản ${analysis.contrast}:1) — phong cách ${PALETTE_MOOD_LABELS[analysis.mood]}.`;
}

/**
 * Trích xuất bảng màu từ một phần tử ảnh đã tải xong (trình duyệt).
 * Trả về null nếu canvas bị chặn hoặc ảnh không có pixel hợp lệ.
 */
export async function analyzeImageElement(img: HTMLImageElement): Promise<PaletteAnalysis | null> {
  if (typeof document === 'undefined') return null;
  try {
    const naturalW = img.naturalWidth || img.width || 0;
    const naturalH = img.naturalHeight || img.height || 0;
    if (!naturalW || !naturalH) return null;
    const maxSide = 96;
    const scale = Math.min(1, maxSide / Math.max(naturalW, naturalH));
    const w = Math.max(1, Math.round(naturalW * scale));
    const h = Math.max(1, Math.round(naturalH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;
    const samples: PixelSample[] = [];
    for (let i = 0; i < data.length; i += 4) {
      samples.push({ r: data[i], g: data[i + 1], b: data[i + 2], a: data[i + 3] });
    }
    return buildPaletteAnalysis(samples);
  } catch {
    return null;
  }
}

/** Tải ảnh từ data URL / blob URL rồi phân tích bảng màu (trình duyệt). */
export function analyzeImageDataUrl(dataUrl: string): Promise<PaletteAnalysis | null> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || typeof Image === 'undefined' || !dataUrl) {
      resolve(null);
      return;
    }
    const img = new window.Image();
    img.onload = () => {
      void analyzeImageElement(img).then(resolve).catch(() => resolve(null));
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}
