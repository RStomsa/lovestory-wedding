import fs from 'fs';
import path from 'path';
import prisma from '@/lib/prisma';
import { CATALOG_TEMPLATES, CatalogTemplate } from '@/data/templatesCatalog';

const CUSTOM_TEMPLATES_FILE = path.join(process.cwd(), 'src', 'data', 'customTemplates.json');
const TRASHED_TEMPLATES_FILE = path.join(process.cwd(), 'src', 'data', 'trashedTemplates.json');

function readCustomTemplates(): CatalogTemplate[] {
  try {
    if (fs.existsSync(CUSTOM_TEMPLATES_FILE)) {
      const data = fs.readFileSync(CUSTOM_TEMPLATES_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Failed to read custom templates:', err);
  }
  return [];
}

function writeCustomTemplates(list: CatalogTemplate[]) {
  try {
    fs.writeFileSync(CUSTOM_TEMPLATES_FILE, JSON.stringify(list, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Local customTemplates.json write skipped:', err instanceof Error ? err.message : err);
  }
}

export function getTrashedTemplates(): CatalogTemplate[] {
  try {
    if (fs.existsSync(TRASHED_TEMPLATES_FILE)) {
      const data = fs.readFileSync(TRASHED_TEMPLATES_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Failed to read trashed templates:', err);
  }
  return [];
}

function writeTrashedTemplates(list: CatalogTemplate[]) {
  try {
    fs.writeFileSync(TRASHED_TEMPLATES_FILE, JSON.stringify(list, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Local trashedTemplates.json write skipped:', err instanceof Error ? err.message : err);
  }
}

function mapDbRowToCatalogTemplate(row: {
  id: string;
  name: string;
  code: string | null;
  subtitle: string | null;
  slug: string;
  category: string;
  tier: string;
  price: number;
  badge: string | null;
  thumbnail: string;
  description: string;
  isCustom: boolean;
  isPublished: boolean;
  trashedAt: Date | null;
  trashedReason: string | null;
}): CatalogTemplate {
  const normalizedTier: 'FREE' | 'BASIC' | 'PREMIUM' =
    row.tier === 'VIP' || row.tier === 'PREMIUM'
      ? 'PREMIUM'
      : row.tier === 'FREE'
      ? 'FREE'
      : 'BASIC';

  return {
    id: row.id,
    name: row.name,
    ...(row.code ? { code: row.code } : {}),
    ...(row.subtitle ? { subtitle: row.subtitle } : {}),
    slug: row.slug,
    category: (row.category as CatalogTemplate['category']) || 'wedding',
    tier: normalizedTier,
    price: row.price,
    badge:
      row.badge ||
      (normalizedTier === 'PREMIUM' ? 'Premium' : normalizedTier === 'BASIC' ? 'Basic' : 'Miễn phí'),
    longThumbnail: row.thumbnail,
    baseTemplateId: row.slug,
    description: row.description,
    isPublished: row.isPublished,
    isCustom: row.isCustom,
    likes: 0,
    views: 0,
    ...(row.trashedAt ? { trashedAt: row.trashedAt.toISOString() } : {}),
    ...(row.trashedReason ? { trashedReason: row.trashedReason } : {}),
  };
}

/**
 * Move a template to the Trash bin (Thùng rác)
 * Allows restoring later or permanent deletion
 */
export function moveToTrash(id: string): { success: boolean; message: string; template?: CatalogTemplate } {
  const normId = id.trim().toLowerCase();
  const custom = readCustomTemplates();
  const trashed = getTrashedTemplates();

  // 1. Check in custom templates
  const customIndex = custom.findIndex(
    (t) => t.id.toLowerCase() === normId || (t.slug && t.slug.toLowerCase() === normId)
  );

  let targetTemplate: CatalogTemplate | null = null;

  if (customIndex >= 0) {
    targetTemplate = custom[customIndex];
    custom.splice(customIndex, 1);
    writeCustomTemplates(custom);
  } else {
    // 2. Check in built-in CATALOG_TEMPLATES
    const builtIn = CATALOG_TEMPLATES.find(
      (t) => t.id.toLowerCase() === normId || (t.slug && t.slug.toLowerCase() === normId)
    );
    if (builtIn) {
      targetTemplate = { ...builtIn };
    }
  }

  if (!targetTemplate) {
    return { success: false, message: 'Không tìm thấy mẫu thiệp cần bỏ vào thùng rác.' };
  }

  const trashedItem: CatalogTemplate = {
    ...targetTemplate,
    trashedAt: new Date().toISOString(),
    trashedReason: 'Đã chuyển vào thùng rác bởi Quản trị viên',
  };

  // Prevent duplicate in trash
  const existingTrashIdx = trashed.findIndex(
    (t) => t.id.toLowerCase() === trashedItem.id.toLowerCase() || t.slug.toLowerCase() === trashedItem.slug.toLowerCase()
  );

  if (existingTrashIdx >= 0) {
    trashed[existingTrashIdx] = trashedItem;
  } else {
    trashed.unshift(trashedItem);
  }

  writeTrashedTemplates(trashed);
  return { success: true, message: `Đã bỏ mẫu "${trashedItem.name}" vào thùng rác thành công.`, template: trashedItem };
}

/**
 * Restore a template from the Trash bin back to active catalog
 */
export function restoreFromTrash(id: string): { success: boolean; message: string; template?: CatalogTemplate } {
  const normId = id.trim().toLowerCase();
  const trashed = getTrashedTemplates();
  const trashIndex = trashed.findIndex(
    (t) => t.id.toLowerCase() === normId || (t.slug && t.slug.toLowerCase() === normId)
  );

  if (trashIndex < 0) {
    return { success: false, message: 'Không tìm thấy mẫu thiệp trong thùng rác.' };
  }

  const [item] = trashed.splice(trashIndex, 1);
  writeTrashedTemplates(trashed);

  const restoredItem: CatalogTemplate = {
    ...item,
    trashedAt: undefined,
    trashedReason: undefined,
    isCustom: true,
  };

  const custom = readCustomTemplates();
  const existingCustomIdx = custom.findIndex(
    (t) => t.id.toLowerCase() === restoredItem.id.toLowerCase() || t.slug.toLowerCase() === restoredItem.slug.toLowerCase()
  );

  if (existingCustomIdx >= 0) {
    custom[existingCustomIdx] = restoredItem;
  } else {
    custom.unshift(restoredItem);
  }

  writeCustomTemplates(custom);
  return { success: true, message: `Đã khôi phục mẫu "${restoredItem.name}" về danh mục hoạt động!`, template: restoredItem };
}

/**
 * Permanently delete a template from Trash
 */
export function permanentlyDeleteFromTrash(id: string): boolean {
  const normId = id.trim().toLowerCase();
  const trashed = getTrashedTemplates();
  const filtered = trashed.filter(
    (t) => t.id.toLowerCase() !== normId && (!t.slug || t.slug.toLowerCase() !== normId)
  );

  if (filtered.length !== trashed.length) {
    writeTrashedTemplates(filtered);
    return true;
  }
  return false;
}

/**
 * Empty the entire Trash bin
 */
export function emptyTrash(): boolean {
  try {
    writeTrashedTemplates([]);
    return true;
  } catch (err) {
    console.error('Failed to empty trash:', err);
    return false;
  }
}

/**
 * Get all available catalog templates (built-in + admin created)
 * Excludes any templates currently in the Trash bin
 */
export function getAllCatalogTemplates(): CatalogTemplate[] {
  const custom = readCustomTemplates();
  const trashed = getTrashedTemplates();

  const trashedIds = new Set(trashed.map((t) => t.id.toLowerCase()));
  const trashedSlugs = new Set(trashed.map((t) => (t.slug || '').toLowerCase()).filter(Boolean));

  // Filter custom templates (remove any trashed ones)
  const activeCustom = custom.filter(
    (c) => !trashedIds.has(c.id.toLowerCase()) && !trashedSlugs.has((c.slug || '').toLowerCase())
  );

  const activeCustomIds = new Set(activeCustom.map((c) => c.id.toLowerCase()));
  const activeCustomSlugs = new Set(activeCustom.map((c) => (c.slug || c.id).toLowerCase()));

  // Filter built-in templates (not trashed and not overridden by custom)
  const remainingBuiltIn = CATALOG_TEMPLATES.filter((t) => {
    const idNorm = t.id.toLowerCase();
    const slugNorm = (t.slug || '').toLowerCase();
    if (trashedIds.has(idNorm) || (slugNorm && trashedSlugs.has(slugNorm))) return false;
    if (activeCustomIds.has(idNorm) || (slugNorm && activeCustomSlugs.has(slugNorm))) return false;
    return true;
  });

  return [...activeCustom, ...remainingBuiltIn];
}

/**
 * Update an existing catalog template (custom or built-in override)
 */
export function updateCatalogTemplate(id: string, updates: Partial<CatalogTemplate>): CatalogTemplate | null {
  const custom = readCustomTemplates();
  const existingCustomIndex = custom.findIndex((t) => t.id === id || t.slug === id);

  if (existingCustomIndex >= 0) {
    const updated = { ...custom[existingCustomIndex], ...updates };
    custom[existingCustomIndex] = updated;
    writeCustomTemplates(custom);
    return updated;
  }

  // If it's a built-in template, clone it into custom templates with the updates
  const builtIn = CATALOG_TEMPLATES.find((t) => t.id === id || t.slug === id);
  if (builtIn) {
    const updated: CatalogTemplate = { ...builtIn, ...updates, isCustom: true };
    custom.unshift(updated);
    writeCustomTemplates(custom);
    return updated;
  }

  return null;
}

/**
 * Add and publish a new custom template
 */
export function addCustomTemplate(
  template: Omit<CatalogTemplate, 'likes' | 'views'> & { likes?: number; views?: number }
): CatalogTemplate {
  const custom = readCustomTemplates();
  const existingIndex = custom.findIndex((t) => t.id === template.id || t.slug === template.slug);

  const newTemplate: CatalogTemplate = {
    ...template,
    likes: template.likes || 0,
    views: template.views || 0,
    isCustom: true,
  };

  if (existingIndex >= 0) {
    custom[existingIndex] = { ...custom[existingIndex], ...newTemplate };
  } else {
    custom.unshift(newTemplate);
  }

  writeCustomTemplates(custom);

  // If it was in trash before, remove from trash
  const trashed = getTrashedTemplates();
  const trashIdx = trashed.findIndex((t) => t.id === template.id || t.slug === template.slug);
  if (trashIdx >= 0) {
    trashed.splice(trashIdx, 1);
    writeTrashedTemplates(trashed);
  }

  return newTemplate;
}

/**
 * Delete a custom template directly (or legacy fallback)
 */
export function deleteCustomTemplate(id: string): boolean {
  const result = moveToTrash(id);
  return result.success;
}

/**
 * Cloud-first DB + local fallback: get all active catalog templates (custom + built-in)
 * Enriched with 100% real aggregated DB metrics (views, usageCount, likes) — Zero-Mock Policy.
 */
export async function getAllCatalogTemplatesAsync(): Promise<CatalogTemplate[]> {
  try {
    const [dbRows, siteStats, purchaseStats] = await Promise.all([
      prisma.template.findMany({
        orderBy: { updatedAt: 'desc' },
      }),
      prisma.site.groupBy({
        by: ['templateId'],
        _count: { id: true },
        _sum: { viewCount: true },
      }),
      prisma.userPurchasedTemplate.groupBy({
        by: ['templateId'],
        _count: { id: true },
      }),
    ]);

    const viewsByKey = new Map<string, number>();
    const usageByKey = new Map<string, number>();
    const purchasesByKey = new Map<string, number>();

    for (const st of siteStats) {
      const k = st.templateId.toLowerCase();
      viewsByKey.set(k, (viewsByKey.get(k) || 0) + (st._sum.viewCount || 0));
      usageByKey.set(k, (usageByKey.get(k) || 0) + (st._count.id || 0));
    }
    for (const pt of purchaseStats) {
      const k = pt.templateId.toLowerCase();
      purchasesByKey.set(k, (purchasesByKey.get(k) || 0) + (pt._count.id || 0));
    }

    const dbCustomRows = dbRows.filter((r) => (r.isCustom || r.presetData) && !r.isTrashed);
    const dbTrashedRows = dbRows.filter((r) => r.isTrashed);

    const fileCustom = readCustomTemplates();
    const fileTrashed = getTrashedTemplates();

    const trashedIds = new Set<string>([
      ...dbTrashedRows.map((t) => t.id.toLowerCase()),
      ...fileTrashed.map((t) => t.id.toLowerCase()),
    ]);
    const trashedSlugs = new Set<string>([
      ...dbTrashedRows.map((t) => t.slug.toLowerCase()),
      ...fileTrashed.map((t) => (t.slug || '').toLowerCase()).filter(Boolean),
    ]);

    const dbCustomMapped = dbCustomRows.map(mapDbRowToCatalogTemplate);
    const dbIds = new Set(dbCustomMapped.map((c) => c.id.toLowerCase()));
    const dbSlugs = new Set(dbCustomMapped.map((c) => c.slug.toLowerCase()));

    const activeFileCustom = fileCustom.filter((c) => {
      const idN = c.id.toLowerCase();
      const slugN = (c.slug || '').toLowerCase();
      if (trashedIds.has(idN) || (slugN && trashedSlugs.has(slugN))) return false;
      if (dbIds.has(idN) || (slugN && dbSlugs.has(slugN))) return false;
      return true;
    });

    const activeCustom = [...dbCustomMapped, ...activeFileCustom];
    const activeIds = new Set(activeCustom.map((c) => c.id.toLowerCase()));
    const activeSlugs = new Set(activeCustom.map((c) => (c.slug || c.id).toLowerCase()));

    const remainingBuiltIn = CATALOG_TEMPLATES.filter((t) => {
      const idNorm = t.id.toLowerCase();
      const slugNorm = (t.slug || '').toLowerCase();
      if (trashedIds.has(idNorm) || (slugNorm && trashedSlugs.has(slugNorm))) return false;
      if (activeIds.has(idNorm) || (slugNorm && activeSlugs.has(slugNorm))) return false;
      return true;
    });

    const merged = [...activeCustom, ...remainingBuiltIn];

    return merged.map((tmpl) => {
      const keys = Array.from(
        new Set(
          [tmpl.id, tmpl.slug, tmpl.baseTemplateId]
            .filter(Boolean)
            .map((k) => String(k).toLowerCase())
        )
      );
      let realViews = 0;
      let realUsage = 0;
      let realPurchases = 0;
      for (const k of keys) {
        realViews += viewsByKey.get(k) || 0;
        realUsage += usageByKey.get(k) || 0;
        realPurchases += purchasesByKey.get(k) || 0;
      }
      return {
        ...tmpl,
        views: realViews,
        usageCount: realUsage,
        likes: realUsage + realPurchases,
      };
    });
  } catch (err) {
    console.warn('DB getAllCatalogTemplatesAsync fallback to local JSON:', err);
    return getAllCatalogTemplates().map((tmpl) => ({
      ...tmpl,
      views: 0,
      likes: 0,
      usageCount: 0,
    }));
  }
}

/**
 * Find a single active published catalog template by slug or id (case-insensitive).
 */
export async function getCatalogTemplateBySlugAsync(
  slugOrId: string
): Promise<CatalogTemplate | null> {
  const norm = decodeURIComponent(slugOrId || '').trim().toLowerCase();
  if (!norm) return null;
  const all = await getAllCatalogTemplatesAsync();
  return (
    all.find(
      (t) =>
        t.isPublished !== false &&
        (t.slug?.toLowerCase() === norm ||
          t.id.toLowerCase() === norm ||
          t.baseTemplateId?.toLowerCase() === norm)
    ) || null
  );
}

export async function getTrashedTemplatesAsync(): Promise<CatalogTemplate[]> {
  try {
    const dbTrashed = await prisma.template.findMany({
      where: { isTrashed: true },
      orderBy: { trashedAt: 'desc' },
    });
    const mappedDb = dbTrashed.map(mapDbRowToCatalogTemplate);
    const dbIds = new Set(mappedDb.map((t) => t.id.toLowerCase()));
    const dbSlugs = new Set(mappedDb.map((t) => t.slug.toLowerCase()));

    // Check if any file-trashed item was already restored in DB (isTrashed: false)
    const activeDb = await prisma.template.findMany({
      where: { isTrashed: false },
      select: { id: true, slug: true },
    });
    const activeSet = new Set(activeDb.flatMap((a) => [a.id.toLowerCase(), a.slug.toLowerCase()]));

    const fileTrashed = getTrashedTemplates().filter(
      (f) =>
        !dbIds.has(f.id.toLowerCase()) &&
        !dbSlugs.has((f.slug || '').toLowerCase()) &&
        !activeSet.has(f.id.toLowerCase()) &&
        !activeSet.has((f.slug || '').toLowerCase())
    );
    return [...mappedDb, ...fileTrashed];
  } catch (err) {
    console.warn('DB getTrashedTemplatesAsync fallback to local JSON:', err);
    return getTrashedTemplates();
  }
}

export async function addCustomTemplateAsync(
  template: Omit<CatalogTemplate, 'likes' | 'views'> & { likes?: number; views?: number }
): Promise<CatalogTemplate> {
  const localTpl = addCustomTemplate(template);
  try {
    const dbTier = localTpl.tier === 'PREMIUM' ? 'VIP' : localTpl.tier;
    const presetJson = localTpl.studioPresetData
      ? JSON.stringify({
          config: localTpl.studioPresetData.canvas || {},
          elements: localTpl.studioPresetData.elements || [],
          imagesCount: (localTpl.studioPresetData.elements || []).filter((e: any) => e.type === 'image').length,
        })
      : undefined;

    await prisma.template.upsert({
      where: { slug: localTpl.slug },
      update: {
        name: localTpl.name,
        code: localTpl.code || null,
        subtitle: localTpl.subtitle || null,
        description: localTpl.description,
        category: localTpl.category || 'wedding',
        tier: dbTier,
        price: localTpl.price,
        badge: localTpl.badge,
        thumbnail: localTpl.longThumbnail,
        isCustom: true,
        isPublished: localTpl.isPublished !== false,
        isTrashed: false,
        trashedAt: null,
        trashedReason: null,
        isActive: true,
        ...(presetJson ? { presetData: presetJson } : {}),
      },
      create: {
        id: localTpl.slug,
        name: localTpl.name,
        code: localTpl.code || null,
        subtitle: localTpl.subtitle || null,
        slug: localTpl.slug,
        description: localTpl.description,
        category: localTpl.category || 'wedding',
        tier: dbTier,
        price: localTpl.price,
        badge: localTpl.badge,
        thumbnail: localTpl.longThumbnail,
        isCustom: true,
        isPublished: localTpl.isPublished !== false,
        isTrashed: false,
        isActive: true,
        ...(presetJson ? { presetData: presetJson } : {}),
      },
    });
  } catch (err) {
    console.warn('DB addCustomTemplateAsync error:', err);
  }
  return localTpl;
}

export async function updateCatalogTemplateAsync(
  id: string,
  updates: Partial<CatalogTemplate> & { isActive?: boolean; displayOrder?: number }
): Promise<CatalogTemplate | null> {
  const updatedLocal = updateCatalogTemplate(id, updates);

  try {
    const existing = await prisma.template.findFirst({
      where: { OR: [{ id }, { slug: id }] },
    });

    const rawTier = updates.tier ? String(updates.tier).toUpperCase() : '';
    const mappedDbTier =
      rawTier === 'PREMIUM' || rawTier === 'VIP'
        ? 'VIP'
        : rawTier === 'FREE'
        ? 'FREE'
        : rawTier === 'BASIC'
        ? 'BASIC'
        : undefined;

    if (existing) {
      const updatedDb = await prisma.template.update({
        where: { id: existing.id },
        data: {
          ...(updates.name ? { name: updates.name.trim() } : {}),
          ...(updates.code !== undefined ? { code: updates.code?.trim() || null } : {}),
          ...(updates.subtitle !== undefined ? { subtitle: updates.subtitle?.trim() || null } : {}),
          ...(updates.category ? { category: updates.category } : {}),
          ...(mappedDbTier ? { tier: mappedDbTier } : {}),
          ...(updates.price !== undefined ? { price: Number(updates.price) } : {}),
          ...(updates.badge !== undefined ? { badge: String(updates.badge).trim() } : {}),
          ...(updates.longThumbnail ? { thumbnail: updates.longThumbnail.trim() } : {}),
          ...(updates.description !== undefined ? { description: String(updates.description).trim() } : {}),
          ...(updates.isPublished !== undefined ? { isPublished: Boolean(updates.isPublished) } : {}),
          ...(updates.isActive !== undefined
            ? { isActive: Boolean(updates.isActive) }
            : updates.isPublished !== undefined
            ? { isActive: Boolean(updates.isPublished) }
            : {}),
          ...(updates.displayOrder !== undefined ? { displayOrder: Number(updates.displayOrder) } : {}),
          isCustom: true,
        },
      });
      return mapDbRowToCatalogTemplate(updatedDb);
    }

    // If overriding a built-in template for the first time in DB
    const builtIn = CATALOG_TEMPLATES.find((t) => t.id === id || t.slug === id);
    if (builtIn) {
      const merged = { ...builtIn, ...updates };
      const created = await prisma.template.create({
        data: {
          id: merged.id,
          slug: merged.slug,
          name: merged.name,
          code: merged.code || null,
          subtitle: merged.subtitle || null,
          category: merged.category || 'wedding',
          tier: mappedDbTier || (merged.tier === 'PREMIUM' ? 'VIP' : merged.tier),
          price: merged.price,
          badge: merged.badge,
          thumbnail: merged.longThumbnail,
          description: merged.description,
          isCustom: true,
          isPublished: merged.isPublished !== false,
          isActive: updates.isActive ?? merged.isPublished !== false,
        },
      });
      return mapDbRowToCatalogTemplate(created);
    }
  } catch (err) {
    console.warn('DB updateCatalogTemplateAsync error:', err);
  }

  return updatedLocal;
}

export async function moveToTrashAsync(
  id: string
): Promise<{ success: boolean; message: string; template?: CatalogTemplate }> {
  const norm = id.trim();
  const localResult = moveToTrash(norm);

  try {
    const existing = await prisma.template.findFirst({
      where: {
        OR: [
          { id: { equals: norm, mode: 'insensitive' } },
          { slug: { equals: norm, mode: 'insensitive' } },
        ],
      },
    });

    if (existing) {
      const updated = await prisma.template.update({
        where: { id: existing.id },
        data: {
          isTrashed: true,
          trashedAt: new Date(),
          trashedReason: 'Đã chuyển vào thùng rác bởi Quản trị viên',
          isActive: false,
        },
      });
      return {
        success: true,
        message: `Đã bỏ mẫu "${updated.name}" vào thùng rác thành công.`,
        template: mapDbRowToCatalogTemplate(updated),
      };
    }

    // Built-in catalog template -> create a trashed record in DB so both localhost & Vercel stay in sync
    const builtIn = CATALOG_TEMPLATES.find(
      (t) => t.id.toLowerCase() === norm.toLowerCase() || (t.slug && t.slug.toLowerCase() === norm.toLowerCase())
    );
    if (builtIn) {
      const created = await prisma.template.create({
        data: {
          id: builtIn.id,
          slug: builtIn.slug,
          name: builtIn.name,
          description: builtIn.description,
          category: builtIn.category || 'wedding',
          tier: builtIn.tier === 'PREMIUM' ? 'VIP' : builtIn.tier,
          price: builtIn.price,
          badge: builtIn.badge,
          thumbnail: builtIn.longThumbnail,
          isCustom: true,
          isTrashed: true,
          trashedAt: new Date(),
          trashedReason: 'Đã chuyển vào thùng rác bởi Quản trị viên',
          isActive: false,
        },
      });
      return {
        success: true,
        message: `Đã bỏ mẫu "${created.name}" vào thùng rác thành công.`,
        template: mapDbRowToCatalogTemplate(created),
      };
    }
  } catch (err) {
    console.warn('DB moveToTrashAsync error:', err);
  }

  return localResult;
}

export async function restoreFromTrashAsync(
  id: string
): Promise<{ success: boolean; message: string; template?: CatalogTemplate }> {
  const norm = id.trim();
  const localResult = restoreFromTrash(norm);

  try {
    const existing = await prisma.template.findFirst({
      where: {
        OR: [
          { id: { equals: norm, mode: 'insensitive' } },
          { slug: { equals: norm, mode: 'insensitive' } },
        ],
      },
    });
    if (existing) {
      const updated = await prisma.template.update({
        where: { id: existing.id },
        data: {
          isTrashed: false,
          trashedAt: null,
          trashedReason: null,
          isActive: true,
        },
      });
      return {
        success: true,
        message: `Đã khôi phục mẫu "${updated.name}" về danh mục hoạt động!`,
        template: mapDbRowToCatalogTemplate(updated),
      };
    }
  } catch (err) {
    console.warn('DB restoreFromTrashAsync error:', err);
  }

  return localResult;
}

export async function permanentlyDeleteFromTrashAsync(id: string): Promise<boolean> {
  const localDeleted = permanentlyDeleteFromTrash(id);
  try {
    const existing = await prisma.template.findFirst({
      where: {
        isTrashed: true,
        OR: [
          { id: { equals: id, mode: 'insensitive' } },
          { slug: { equals: id, mode: 'insensitive' } },
        ],
      },
      include: { sites: { select: { id: true } }, purchases: { select: { id: true } } },
    });
    if (existing) {
      if (existing.sites.length > 0 || existing.purchases.length > 0) {
        // Preserve referential integrity for existing customer sites while hiding & stripping preset payload
        await prisma.template.update({
          where: { id: existing.id },
          data: { isActive: false, isPublished: false, presetData: null },
        });
      } else {
        await prisma.template.delete({ where: { id: existing.id } });
      }
      return true;
    }
  } catch (err) {
    console.warn('DB permanentlyDeleteFromTrashAsync error:', err);
  }
  return localDeleted;
}

export async function emptyTrashAsync(): Promise<boolean> {
  const localOk = emptyTrash();
  try {
    const trashedRows = await prisma.template.findMany({
      where: { isTrashed: true },
      include: { sites: { select: { id: true } }, purchases: { select: { id: true } } },
    });
    for (const row of trashedRows) {
      if (row.sites.length > 0 || row.purchases.length > 0) {
        await prisma.template.update({
          where: { id: row.id },
          data: { isActive: false, isPublished: false, presetData: null },
        });
      } else {
        await prisma.template.delete({ where: { id: row.id } });
      }
    }
    return true;
  } catch (err) {
    console.warn('DB emptyTrashAsync error:', err);
    return localOk;
  }
}
