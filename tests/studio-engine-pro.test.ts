import { describe, expect, it } from 'bun:test';
import {
  buildPaletteAnalysis,
  buildPaletteAnalysisFromHexList,
  contrastRatio,
  ensureContrast,
  hexToRgb,
  normalizeHexColor,
  sanitizePaletteAnalysis,
  type PixelSample,
} from '@/lib/ai/imagePaletteAnalysis';
import {
  buildFallbackCanvasEdit,
  buildWidgetVariantsFromAnalysis,
  generateAlgorithmicTemplate,
} from '@/lib/ai/aiStudioService';
import type { CanvasElement } from '@/components/editor/studio/studioTypes';

function repeatPixel(pixel: PixelSample, count: number): PixelSample[] {
  return Array.from({ length: count }, () => ({ ...pixel }));
}

describe('Studio Engine Pro — image palette analysis', () => {
  it('extracts background, accent and readable text from a light invitation image', () => {
    const samples: PixelSample[] = [
      ...repeatPixel({ r: 250, g: 247, b: 242 }, 600), // ivory background
      ...repeatPixel({ r: 159, g: 18, b: 57 }, 160), // burgundy rose accent
      ...repeatPixel({ r: 28, g: 25, b: 23 }, 140), // dark ink text
      ...repeatPixel({ r: 231, g: 226, b: 216 }, 100), // paper border
    ];
    const analysis = buildPaletteAnalysis(samples);
    expect(analysis).not.toBeNull();
    expect(analysis!.isDark).toBe(false);
    expect(analysis!.background).toBe('#FAF7F2');
    expect(analysis!.accent).toBe('#9F1239');
    expect(analysis!.primaryText).toBe('#1C1917');
    expect(analysis!.contrast).toBeGreaterThanOrEqual(4.5);
    expect(analysis!.mood).toBe('romantic');
    expect(analysis!.card).not.toBe(analysis!.background);
    expect(contrastRatio(hexToRgb(analysis!.primaryText)!, hexToRgb(analysis!.background)!)).toBeGreaterThanOrEqual(4.5);
  });

  it('detects dark nocturne images with light text and gold/colored accent', () => {
    const samples: PixelSample[] = [
      ...repeatPixel({ r: 15, g: 23, b: 42 }, 700), // midnight navy
      ...repeatPixel({ r: 234, g: 179, b: 8 }, 120), // champagne gold
      ...repeatPixel({ r: 248, g: 250, b: 252 }, 120), // light text
      ...repeatPixel({ r: 255, g: 255, b: 255, a: 0 }, 400), // transparent pixels ignored
    ];
    const analysis = buildPaletteAnalysis(samples);
    expect(analysis).not.toBeNull();
    expect(analysis!.isDark).toBe(true);
    expect(analysis!.mood).toBe('nocturne');
    expect(analysis!.background).toBe('#0F172A');
    expect(analysis!.accent).toBe('#EAB308');
    expect(analysis!.primaryText).toBe('#F8FAFC');
    expect(analysis!.contrast).toBeGreaterThanOrEqual(7);
  });

  it('falls back to a tasteful accent for monochrome images and returns null for empty input', () => {
    const grayscale: PixelSample[] = [
      ...repeatPixel({ r: 245, g: 245, b: 245 }, 500),
      ...repeatPixel({ r: 60, g: 60, b: 60 }, 200),
    ];
    const analysis = buildPaletteAnalysis(grayscale);
    expect(analysis).not.toBeNull();
    expect(analysis!.saturation).toBeLessThan(16);
    expect(analysis!.mood).toBe('minimal');
    expect(analysis!.accent).toBe('#9F1239');

    expect(buildPaletteAnalysis([])).toBeNull();
    expect(buildPaletteAnalysis(repeatPixel({ r: 255, g: 255, b: 255, a: 0 }, 50))).toBeNull();
  });

  it('derives a palette from hex colors scraped from a reference page (URL clone)', () => {
    const analysis = buildPaletteAnalysisFromHexList(['#881337', '#FAF7F2', '#1C1917', '#B08968']);
    expect(analysis).not.toBeNull();
    expect(analysis!.background).toBe('#881337');
    expect(analysis!.isDark).toBe(true);
    expect(analysis!.mood).toBe('nocturne');
    expect(analysis!.primaryText).toBe('#FAF7F2');
    expect(buildPaletteAnalysisFromHexList(['not-a-color'])).toBeNull();
    expect(buildPaletteAnalysisFromHexList([])).toBeNull();
  });

  it('sanitizes client-supplied analysis and recomputes derived fields', () => {
    const sanitized = sanitizePaletteAnalysis({
      background: '#0f172a',
      primaryText: '#f8fafc',
      accent: '#eab308',
      card: 'not-a-color',
      dominant: ['#0f172a', 'bad', '#EAB308'],
      isDark: false, // spoofed — must be recomputed
      contrast: 1, // spoofed — must be recomputed
      brightness: 100, // spoofed
      mood: 'nonexistent', // invalid — must be derived
    });
    expect(sanitized).not.toBeNull();
    expect(sanitized!.background).toBe('#0F172A');
    expect(sanitized!.accent).toBe('#EAB308');
    expect(sanitized!.isDark).toBe(true);
    expect(sanitized!.contrast).toBeGreaterThanOrEqual(7);
    expect(sanitized!.card).toMatch(/^#[0-9A-F]{6}$/);
    expect(sanitized!.mood).toBe('nocturne');
    expect(sanitized!.dominant).toEqual(['#0F172A', '#EAB308']);

    expect(sanitizePaletteAnalysis(null)).toBeNull();
    expect(sanitizePaletteAnalysis({ background: '#fff' })).toBeNull();
    expect(normalizeHexColor('#abc')).toBe('#AABBCC');
  });

  it('ensures readable contrast when accent is too light on a white surface', () => {
    const lightAccent = '#FDE68A';
    const fixed = ensureContrast(lightAccent, '#FFFFFF', 3);
    expect(contrastRatio(hexToRgb(fixed)!, hexToRgb('#FFFFFF')!)).toBeGreaterThanOrEqual(3);
  });
});

describe('Studio Engine Pro — local image-based generation (no external AI)', () => {
  const lightAnalysis = buildPaletteAnalysis([
    ...repeatPixel({ r: 250, g: 247, b: 242 }, 600),
    ...repeatPixel({ r: 159, g: 18, b: 57 }, 160),
    ...repeatPixel({ r: 28, g: 25, b: 23 }, 140),
  ])!;

  const darkAnalysis = buildPaletteAnalysis([
    ...repeatPixel({ r: 15, g: 23, b: 42 }, 700),
    ...repeatPixel({ r: 234, g: 179, b: 8 }, 120),
    ...repeatPixel({ r: 248, g: 250, b: 252 }, 120),
  ])!;

  it('builds 3 widget variants from image palette without Gemini', () => {
    const styles = [
      { id: 'heart-handdrawn', name: 'Khoanh Trái Tim' },
      { id: 'swiss-minimal', name: 'Tối Giản' },
      { id: 'arch-mirror', name: 'Gương Vòm' },
      { id: 'editorial-poster', name: 'Tạp Chí' },
    ];
    const variants = buildWidgetVariantsFromAnalysis({
      analysis: lightAnalysis,
      availableStyles: styles,
    });
    expect(variants.length).toBe(3);
    expect(variants.map((v) => v.name)).toEqual(['Sát Ảnh Mẫu', 'Nâng Cấp Editorial', 'Biến Tấu Kính Mờ']);
    expect(variants.map((v) => v.style)).toEqual(['heart-handdrawn', 'swiss-minimal', 'arch-mirror']);
    expect(variants[0].backgroundColor).toBe(lightAnalysis.card);
    expect(variants[0].textColor).toBe(lightAnalysis.primaryText);
    expect(variants[1].backgroundColor).toBe('#FCFBF8');
    expect(variants[2].backdropBlur).toBe(true);
    expect(variants[2].backgroundGradient).toContain('linear-gradient');
    expect(variants[2].ornament).toBe('floral_corners');

    const darkVariants = buildWidgetVariantsFromAnalysis({
      analysis: darkAnalysis,
      availableStyles: styles,
    });
    expect(darkVariants.length).toBe(3);
    expect(darkVariants[0].textColor).toBe('#F8FAFC');
    expect(darkVariants[0].shadowStyle).toBe('glow');
    expect(darkVariants[2].textColor).toBe('#FFFFFF');
    expect(darkVariants[2].ornament).toBe('sakura_drift');
  });

  it('returns no widget variants for invalid analysis', () => {
    expect(
      buildWidgetVariantsFromAnalysis({
        // @ts-expect-error deliberately invalid input
        analysis: { background: 'red' },
      })
    ).toEqual([]);
  });

  it('generates a full algorithmic template tinted by the reference image palette', () => {
    const result = generateAlgorithmicTemplate({
      mode: 'clone_from_reference',
      prompt: '',
      groomName: 'Minh Quân',
      brideName: 'Thùy Dung',
      weddingDate: '2026-11-28',
      venue: 'LoveStory Palace',
      variationSeed: 0,
      referencePalette: darkAnalysis,
    });
    expect(result.success).toBe(true);
    expect(result.aiEngineUsed).toBe('algorithmic_studio_engine');
    expect(result.modelUsed).toBe('Studio Engine Pro');
    expect(result.config?.background).toBe('#0F172A');
    expect(result.config?.fallingEffect?.type).toBe('gold-leaf');
    expect(result.description).toContain('ảnh mẫu');
    expect(result.message).toContain('ảnh mẫu');
    expect(result.extractedNotes).toContain('Nocturne');
    expect(result.elements && result.elements.length).toBeGreaterThan(10);

    // Explicit layout request must still be honored even with reference palette.
    const withLayout = generateAlgorithmicTemplate({
      mode: 'clone_from_reference',
      prompt: '',
      layoutVariant: 'polaroid_scrapbook',
      sectionOrder: 'classic_story',
      referencePalette: lightAnalysis,
    });
    expect(withLayout.layoutVariant).toBe('polaroid_scrapbook');
    expect(withLayout.config?.background).toBe(lightAnalysis.background);
    expect(withLayout.config?.fallingEffect?.type).toBe('rose-petals');

    // Without reference palette the default engine behavior is retained.
    const plain = generateAlgorithmicTemplate({
      mode: 'generate_template',
      prompt: 'phong cách Hàn Quốc',
      variationSeed: 0,
    });
    expect(plain.message).toContain('Đã thiết kế thành công');
    expect(plain.description).not.toContain('ảnh mẫu');
  });

  it('builds local canvas edits from Vietnamese keywords without an LLM', () => {
    const elements: CanvasElement[] = [
      {
        id: 'title-1',
        type: 'text',
        x: 20,
        y: 40,
        width: 200,
        height: 40,
        content: 'Minh Quân & Thùy Dung',
        color: '#1C1917',
        fontSize: 28,
        fontFamily: 'Playfair Display',
      },
      {
        id: 'widget-1',
        type: 'widget',
        x: 30,
        y: 140,
        width: 300,
        height: 120,
        widgetConfig: {
          type: 'countdown',
          backgroundColor: '#FFFFFF',
          textColor: '#1C1917',
          accentColor: '#9F1239',
        },
      },
    ];

    const dark = buildFallbackCanvasEdit({
      elements,
      prompt: 'Chuyển sang tone Nocturne sang trọng, thêm cánh hoa hồng rơi và căn giữa',
      canvasWidth: 430,
    });
    expect(dark.canvasPatch.background).toBe('#0F172A');
    expect(dark.canvasPatch.fallingEffect).toEqual({ enabled: true, type: 'rose-petals' });
    expect(dark.changes.some((c) => c.includes('bảng màu'))).toBe(true);
    expect(dark.changes.some((c) => c.includes('cánh hoa hồng'))).toBe(true);
    expect(dark.changes.some((c) => c.includes('Căn giữa'))).toBe(true);
    const titlePatch = dark.elementPatches.find((p) => p.id === 'title-1');
    expect(titlePatch?.updates.x).toBe(115);
    expect(titlePatch?.updates.textAlign).toBe('center');
    expect(titlePatch?.updates.color).toBe('#F8FAFC');

    const stopped = buildFallbackCanvasEdit({
      elements,
      prompt: 'Tắt hiệu ứng rơi',
    });
    expect(stopped.canvasPatch.fallingEffect).toEqual({ enabled: false, type: 'petals' });

    const selectionOnly = buildFallbackCanvasEdit({
      elements,
      prompt: 'căn giữa chữ',
      canvasWidth: 430,
      selectionOnly: true,
    });
    expect(selectionOnly.canvasPatch).toEqual({});
    expect(selectionOnly.elementPatches.some((p) => p.id === 'title-1')).toBe(true);
    expect(selectionOnly.elementPatches.every((p) => ['title-1', 'widget-1'].includes(p.id))).toBe(true);

    const generic = buildFallbackCanvasEdit({
      elements,
      prompt: 'làm thiệp lung linh hơn',
    });
    expect(generic.changes.length).toBeGreaterThan(0);
  });
});
