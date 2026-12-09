import prisma from '@/lib/prisma';
import type { CanvasElement } from '@/components/editor/studio/studioTypes';

export interface ComponentBlockDTO {
  id: string;
  name: string;
  description: string | null;
  category: string;
  thumbnail: string | null;
  elements: CanvasElement[];
  width: number;
  height: number;
  isPublic: boolean;
  authorId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UpsertComponentBlockInput {
  id?: string;
  name: string;
  description?: string | null;
  category?: string;
  thumbnail?: string | null;
  elements: CanvasElement[];
  width?: number;
  height?: number;
  isPublic?: boolean;
  authorId?: string | null;
}

/**
 * Normalize a group of CanvasElements so their top-most y starts at 0,
 * making the block cleanly reusable at any vertical position on any canvas.
 */
export function normalizeBlockElements(elements: CanvasElement[]): {
  normalized: CanvasElement[];
  width: number;
  height: number;
} {
  if (!Array.isArray(elements) || elements.length === 0) {
    return { normalized: [], width: 500, height: 300 };
  }

  let minY = Infinity;
  let maxY = 0;
  let maxX = 500;

  for (const el of elements) {
    const y = Number(el.y) || 0;
    const h = Number(el.height) || 0;
    const x = Number(el.x) || 0;
    const w = Number(el.width) || 0;
    if (y < minY) minY = y;
    if (y + h > maxY) maxY = y + h;
    if (x + w > maxX) maxX = x + w;
  }

  if (!Number.isFinite(minY)) minY = 0;

  const normalized = elements.map((el) => ({
    ...el,
    y: Math.max(0, Math.round((Number(el.y) || 0) - minY)),
  }));

  const height = Math.max(80, Math.round(maxY - minY));
  const width = Math.max(200, Math.min(800, Math.round(maxX)));

  return { normalized, width, height };
}

function mapRecordToDTO(record: {
  id: string;
  name: string;
  description: string | null;
  category: string;
  thumbnail: string | null;
  elements: string;
  width: number;
  height: number;
  isPublic: boolean;
  authorId: string | null;
  createdAt: Date;
  updatedAt: Date;
}): ComponentBlockDTO {
  let parsedElements: CanvasElement[] = [];
  try {
    const raw = JSON.parse(record.elements);
    if (Array.isArray(raw)) parsedElements = raw;
  } catch {
    parsedElements = [];
  }

  return {
    id: record.id,
    name: record.name,
    description: record.description,
    category: record.category,
    thumbnail: record.thumbnail,
    elements: parsedElements,
    width: record.width,
    height: record.height,
    isPublic: record.isPublic,
    authorId: record.authorId,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

export async function listComponentBlocks(options?: {
  category?: string;
  userId?: string | null;
  includePrivateForAdmin?: boolean;
}): Promise<ComponentBlockDTO[]> {
  const where: Record<string, unknown> = {};
  if (options?.category && options.category !== 'Tất cả') {
    where.category = options.category;
  }
  if (!options?.includePrivateForAdmin) {
    where.OR = options?.userId
      ? [{ isPublic: true }, { authorId: options.userId }]
      : [{ isPublic: true }];
  }

  const rows = await prisma.componentBlock.findMany({
    where,
    orderBy: { updatedAt: 'desc' },
  });

  return rows.map(mapRecordToDTO);
}

export async function getComponentBlockById(id: string): Promise<ComponentBlockDTO | null> {
  const row = await prisma.componentBlock.findUnique({ where: { id } });
  return row ? mapRecordToDTO(row) : null;
}

export async function createComponentBlock(
  input: UpsertComponentBlockInput
): Promise<ComponentBlockDTO> {
  const { normalized, width, height } = normalizeBlockElements(input.elements);
  const created = await prisma.componentBlock.create({
    data: {
      ...(input.id ? { id: input.id } : {}),
      name: input.name.trim(),
      description: input.description?.trim() || null,
      category: input.category?.trim() || 'Chung',
      thumbnail: input.thumbnail || null,
      elements: JSON.stringify(normalized),
      width: input.width || width,
      height: input.height || height,
      isPublic: input.isPublic ?? true,
      authorId: input.authorId ?? null,
    },
  });
  return mapRecordToDTO(created);
}

export async function upsertComponentBlock(
  id: string,
  input: UpsertComponentBlockInput
): Promise<ComponentBlockDTO> {
  const { normalized, width, height } = normalizeBlockElements(input.elements);
  const saved = await prisma.componentBlock.upsert({
    where: { id },
    update: {
      name: input.name.trim(),
      description: input.description?.trim() || null,
      category: input.category?.trim() || 'Chung',
      thumbnail: input.thumbnail ?? undefined,
      elements: JSON.stringify(normalized),
      width: input.width || width,
      height: input.height || height,
      ...(typeof input.isPublic === 'boolean' ? { isPublic: input.isPublic } : {}),
    },
    create: {
      id,
      name: input.name.trim(),
      description: input.description?.trim() || null,
      category: input.category?.trim() || 'Chung',
      thumbnail: input.thumbnail || null,
      elements: JSON.stringify(normalized),
      width: input.width || width,
      height: input.height || height,
      isPublic: input.isPublic ?? true,
      authorId: input.authorId ?? null,
    },
  });
  return mapRecordToDTO(saved);
}

export async function deleteComponentBlock(id: string): Promise<boolean> {
  const res = await prisma.componentBlock.deleteMany({ where: { id } });
  return res.count > 0;
}
