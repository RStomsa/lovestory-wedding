export interface WidgetBackgroundHarmonyTheme {
  id: string;
  label: string;
  backgroundColor: string;
  textColor: string;
  accentColor: string;
  borderColor: string;
  borderWidth: number;
  backdropBlur?: boolean;
}

export interface BackgroundHarmonySuggestions {
  baseHex: string;
  isDarkBackground: boolean;
  themes: WidgetBackgroundHarmonyTheme[];
  recommendedAccentColors: string[];
  recommendedTextColors: string[];
  recommendedPaletteSwatches: string[];
}

function parseHexColor(raw?: string | null): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  const hexMatch = trimmed.match(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/);
  if (hexMatch) {
    const h = hexMatch[1];
    if (h.length === 3) {
      return `#${h[0]}${h[0]}${h[1]}${h[1]}${h[2]}${h[2]}`.toUpperCase();
    }
    return `#${h.toUpperCase()}`;
  }

  const rgbMatch = trimmed.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (rgbMatch) {
    const toHex = (n: number) =>
      Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0').toUpperCase();
    return `#${toHex(Number(rgbMatch[1]))}${toHex(Number(rgbMatch[2]))}${toHex(Number(rgbMatch[3]))}`;
  }
  return null;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function mixHex(hexA: string, hexB: string, ratioB: number): string {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const t = Math.max(0, Math.min(1, ratioB));
  const mix = (x: number, y: number) =>
    Math.round(x * (1 - t) + y * t)
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();
  return `#${mix(a.r, b.r)}${mix(a.g, b.g)}${mix(a.b, b.b)}`;
}

function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const srgb = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
}

function dedupeHex(list: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of list) {
    const up = item.toUpperCase();
    if (!seen.has(up)) {
      seen.add(up);
      out.push(up);
    }
  }
  return out;
}

/**
 * Generates harmonized widget style presets and color swatches adapted to the active canvas background.
 */
export function computeBackgroundHarmonySuggestions(
  canvasBackground?: string | null
): BackgroundHarmonySuggestions {
  const baseHex = parseHexColor(canvasBackground) || '#FAF7F2';
  const lum = getRelativeLuminance(baseHex);
  const isDarkBackground = lum < 0.42;

  const softTint = mixHex(baseHex, '#FFFFFF', isDarkBackground ? 0.88 : 0.45);
  const midTint = mixHex(baseHex, '#FFFFFF', 0.65);
  const deepShade = mixHex(baseHex, '#120C0E', isDarkBackground ? 0.42 : 0.78);
  const darkInk = mixHex(baseHex, '#1C1917', 0.82);

  const themes: WidgetBackgroundHarmonyTheme[] = isDarkBackground
    ? [
        {
          id: 'harmony-transparent-light',
          label: 'Trong suốt • Chữ sáng',
          backgroundColor: 'transparent',
          textColor: '#FFF7F5',
          accentColor: '#F3D27A',
          borderColor: 'rgba(255, 247, 245, 0.35)',
          borderWidth: 1,
        },
        {
          id: 'harmony-frosted-glow',
          label: 'Kính mờ ánh kim',
          backgroundColor: 'rgba(255, 255, 255, 0.14)',
          textColor: '#FFFFFF',
          accentColor: '#E8D29B',
          borderColor: 'rgba(255, 255, 255, 0.28)',
          borderWidth: 1,
          backdropBlur: true,
        },
        {
          id: 'harmony-cream-card',
          label: 'Thẻ kem nổi bật',
          backgroundColor: '#FAF7F2',
          textColor: darkInk,
          accentColor: baseHex,
          borderColor: midTint,
          borderWidth: 1,
        },
        {
          id: 'harmony-deep-sync',
          label: 'Cùng tông trầm sang',
          backgroundColor: deepShade,
          textColor: '#FFFDF9',
          accentColor: '#E8D29B',
          borderColor: '#E8D29B',
          borderWidth: 1,
        },
      ]
    : [
        {
          id: 'harmony-soft-tone',
          label: 'Cùng tông nhã nhặn',
          backgroundColor: softTint,
          textColor: darkInk,
          accentColor: deepShade,
          borderColor: mixHex(baseHex, '#8C7355', 0.25),
          borderWidth: 1,
        },
        {
          id: 'harmony-transparent-ink',
          label: 'Trong suốt tối giản',
          backgroundColor: 'transparent',
          textColor: '#1C1917',
          accentColor: '#9F1239',
          borderColor: 'transparent',
          borderWidth: 0,
        },
        {
          id: 'harmony-frosted-cream',
          label: 'Kính mờ thanh lịch',
          backgroundColor: 'rgba(255, 255, 255, 0.78)',
          textColor: '#1C1917',
          accentColor: '#B45309',
          borderColor: '#E7DDD2',
          borderWidth: 1,
          backdropBlur: true,
        },
        {
          id: 'harmony-rich-contrast',
          label: 'Nhấn trầm tương phản',
          backgroundColor: deepShade,
          textColor: '#FAF7F2',
          accentColor: '#E8D29B',
          borderColor: '#D4AF37',
          borderWidth: 1,
        },
      ];

  const recommendedAccentColors = isDarkBackground
    ? dedupeHex(['#F3D27A', '#E8D29B', '#FFE4E6', softTint, '#FFFFFF', '#D4AF37'])
    : dedupeHex([deepShade, '#9F1239', '#B45309', '#8C7355', '#047857', '#1C1917']);

  const recommendedTextColors = isDarkBackground
    ? dedupeHex(['#FFFFFF', '#FFF7F5', '#F3D27A', '#E8D29B', darkInk])
    : dedupeHex([darkInk, '#1C1917', '#7F1D1D', '#854D0E', '#FFFFFF']);

  const recommendedPaletteSwatches = isDarkBackground
    ? dedupeHex([softTint, midTint, '#FFF7F5', '#F3D27A', '#E8D29B', deepShade])
    : dedupeHex([softTint, deepShade, '#8C7355', '#9F1239', '#B45309', darkInk]);

  return {
    baseHex,
    isDarkBackground,
    themes,
    recommendedAccentColors,
    recommendedTextColors,
    recommendedPaletteSwatches,
  };
}
