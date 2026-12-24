import fs from 'fs';
import path from 'path';
import prisma from '@/lib/prisma';
import { StudioTemplatePreset } from '@/data/studioTemplatePresets';

const DATA_DIR = path.join(process.cwd(), 'src', 'data');
const CUSTOM_PRESETS_FILE = path.join(DATA_DIR, 'customStudioPresets.json');

function readPresetsFile(): StudioTemplatePreset[] {
  try {
    if (fs.existsSync(CUSTOM_PRESETS_FILE)) {
      const data = fs.readFileSync(CUSTOM_PRESETS_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Failed to read custom studio presets:', err);
  }
  return [];
}

function writePresetsFile(list: StudioTemplatePreset[]): boolean {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(CUSTOM_PRESETS_FILE, JSON.stringify(list, null, 2), 'utf-8');
    return true;
  } catch (err) {
    // Graceful on read-only serverless filesystems (e.g. Vercel)
    console.warn('Local JSON preset write skipped:', err instanceof Error ? err.message : err);
    return false;
  }
}

export function mapDbTemplateRowToPreset(row: {
  id: string;
  slug: string;
  name: string;
  category: string;
  tier: string;
  thumbnail: string;
  description: string;
  presetData: string | null;
}): StudioTemplatePreset | null {
  if (!row.presetData) return null;
  try {
    const parsed = JSON.parse(row.presetData);
    const elements = Array.isArray(parsed?.elements) ? parsed.elements : [];
    const normalizedTier =
      row.tier === 'VIP' || row.tier === 'PREMIUM'
        ? 'PREMIUM'
        : row.tier === 'FREE'
        ? 'FREE'
        : 'BASIC';

    return {
      id: `studio-preset-${row.slug}`,
      slug: row.slug,
      name: row.name,
      category: (row.category as StudioTemplatePreset['category']) || 'wedding',
      tier: normalizedTier,
      thumbnail: row.thumbnail,
      imagesCount:
        typeof parsed?.imagesCount === 'number'
          ? parsed.imagesCount
          : elements.filter((e: any) => e.type === 'image' || e.type === 'photo').length,
      description: row.description,
      config: parsed?.config || {},
      elements,
    };
  } catch (err) {
    console.error('Failed to parse presetData from DB for', row.slug, err);
    return null;
  }
}

/**
 * Sync local fallback helper
 */
export function getCustomStudioPresets(): StudioTemplatePreset[] {
  return readPresetsFile();
}

/**
 * Cloud-first DB + local fallback getter (shared across localhost & Vercel)
 */
export async function getCustomStudioPresetsAsync(): Promise<StudioTemplatePreset[]> {
  const filePresets = readPresetsFile();
  try {
    const dbRows = await prisma.template.findMany({
      where: {
        isTrashed: false,
        isActive: true,
        presetData: { not: null },
      },
      orderBy: { updatedAt: 'desc' },
    });

    const dbPresets = dbRows
      .map(mapDbTemplateRowToPreset)
      .filter((p): p is StudioTemplatePreset => p !== null);

    const trashedRows = await prisma.template.findMany({
      where: { isTrashed: true },
      select: { slug: true, id: true },
    });
    const trashedSet = new Set(
      trashedRows.flatMap((t) => [t.slug.toLowerCase(), t.id.toLowerCase()])
    );
    const dbSlugSet = new Set(dbPresets.map((p) => p.slug.toLowerCase()));

    const fallbackOnly = filePresets.filter(
      (f) => !dbSlugSet.has(f.slug.toLowerCase()) && !trashedSet.has(f.slug.toLowerCase())
    );
    return [...dbPresets, ...fallbackOnly];
  } catch (err) {
    console.warn('DB getCustomStudioPresetsAsync fallback to local JSON:', err);
    return filePresets;
  }
}

/**
 * Sync local fallback getter
 */
export function getCustomStudioPreset(slugOrId: string): StudioTemplatePreset | null {
  const norm = slugOrId.toLowerCase().trim();
  const list = readPresetsFile();
  return (
    list.find(
      (p) => p.slug.toLowerCase() === norm || p.id.toLowerCase() === norm
    ) || null
  );
}

/**
 * Cloud-first DB + local fallback preset lookup by slug or ID
 */
export async function getCustomStudioPresetAsync(slugOrId: string): Promise<StudioTemplatePreset | null> {
  const norm = slugOrId.toLowerCase().trim();
  const bareSlug = norm.replace(/^studio-preset-/, '');
  try {
    const row = await prisma.template.findFirst({
      where: {
        isTrashed: false,
        OR: [
          { slug: { equals: norm, mode: 'insensitive' } },
          { id: { equals: norm, mode: 'insensitive' } },
          { slug: { equals: bareSlug, mode: 'insensitive' } },
          { id: { equals: bareSlug, mode: 'insensitive' } },
        ],
      },
    });
    if (row) {
      const mapped = mapDbTemplateRowToPreset(row);
      if (mapped) return mapped;
    }
  } catch (err) {
    console.warn('DB getCustomStudioPresetAsync fallback to local JSON:', err);
  }
  return getCustomStudioPreset(slugOrId);
}

/**
 * Save or update a custom studio template preset (local JSON helper)
 */
export function saveCustomStudioPreset(preset: StudioTemplatePreset): StudioTemplatePreset {
  const list = readPresetsFile();
  const existingIndex = list.findIndex(
    (p) => p.slug === preset.slug || p.id === preset.id
  );

  if (existingIndex >= 0) {
    list[existingIndex] = { ...list[existingIndex], ...preset };
  } else {
    list.unshift(preset);
  }

  writePresetsFile(list);
  return preset;
}

/**
 * Save or update a custom studio preset directly to Supabase PostgreSQL + best-effort local JSON
 */
export async function saveCustomStudioPresetToDb(
  preset: StudioTemplatePreset,
  meta?: {
    price?: number;
    badge?: string;
    code?: string;
    subtitle?: string;
    isPublished?: boolean;
  }
): Promise<StudioTemplatePreset> {
  const serializedPresetData = JSON.stringify({
    config: preset.config || {},
    elements: preset.elements || [],
    imagesCount:
      preset.imagesCount ??
      (preset.elements || []).filter((e: any) => e.type === 'image' || e.type === 'photo').length,
  });

  const safeTier = preset.tier === 'FREE' ? 'FREE' : preset.tier === 'BASIC' ? 'BASIC' : 'PREMIUM';
  const dbTier = safeTier === 'PREMIUM' ? 'VIP' : safeTier;
  const safePrice =
    safeTier === 'FREE'
      ? 0
      : meta?.price !== undefined
      ? Number(meta.price)
      : safeTier === 'BASIC'
      ? 50000
      : 30000;
  const safeBadge =
    meta?.badge?.trim() || (safeTier === 'PREMIUM' ? 'VIP' : safeTier === 'BASIC' ? 'Basic' : 'Miễn Phí');

  const existingBySlug = await prisma.template.findFirst({
    where: { OR: [{ id: preset.slug }, { slug: preset.slug }] },
  });

  const payload = {
    name: preset.name.trim(),
    slug: preset.slug,
    description: preset.description || 'Mẫu thiệp cưới cao cấp được thiết kế bởi LoveStory Studio.',
    category: preset.category || 'wedding',
    code: meta?.code?.trim() || null,
    subtitle: meta?.subtitle?.trim() || null,
    tier: dbTier,
    price: safePrice,
    badge: safeBadge,
    thumbnail: preset.thumbnail,
    presetData: serializedPresetData,
    isCustom: true,
    isPublished: meta?.isPublished !== undefined ? Boolean(meta.isPublished) : true,
    isTrashed: false,
    trashedAt: null,
    trashedReason: null,
    isActive: true,
  };

  if (existingBySlug) {
    await prisma.template.update({
      where: { id: existingBySlug.id },
      data: payload,
    });
  } else {
    await prisma.template.create({
      data: {
        id: preset.slug,
        ...payload,
        displayOrder: 0,
      },
    });
  }

  saveCustomStudioPreset(preset);
  return preset;
}

/**
 * Delete a custom studio preset by slug or ID
 */
export function deleteCustomStudioPreset(slugOrId: string): boolean {
  const list = readPresetsFile();
  const filtered = list.filter(
    (p) => p.slug !== slugOrId && p.id !== slugOrId
  );
  if (filtered.length !== list.length) {
    writePresetsFile(filtered);
    return true;
  }
  return false;
}
