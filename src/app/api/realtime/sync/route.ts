import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth/session';
import { broadcastSyncEvent, SyncPayload } from '@/lib/realtimeSync';
import { saveCustomStudioPresetToDb } from '@/lib/studioPresetsService';
import { moveToTrashAsync } from '@/lib/templatesService';
import {
  deleteComponentBlock,
  upsertComponentBlock,
} from '@/lib/componentBlocksService';
import type { CanvasConfig, CanvasElement } from '@/components/editor/studio/studioTypes';

export const dynamic = 'force-dynamic';

function tryWriteLocalJson(filePath: string, value: unknown): void {
  try {
    fs.writeFileSync(filePath, JSON.stringify(value, null, 2), 'utf-8');
  } catch {
    // Ignore read-only filesystem errors on serverless deployments (e.g., Vercel)
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await getCurrentUser();
    if (!admin || admin.role !== 'ADMIN') {
      return NextResponse.json(
        { success: false, error: 'Chỉ Quản trị viên mới có quyền đồng bộ tài nguyên hệ thống' },
        { status: 403 }
      );
    }

    const payload = (await req.json()) as SyncPayload;

    if (!payload || !payload.entityType || !payload.action || !payload.id) {
      return NextResponse.json(
        { success: false, error: 'Thiếu dữ liệu bắt buộc trong SyncPayload' },
        { status: 400 }
      );
    }

    const timestamp = payload.timestamp || Date.now();
    payload.timestamp = timestamp;

    // 1. Persist Template Changes directly to PostgreSQL + local JSON fallback
    if (payload.entityType === 'template') {
      try {
        if (payload.action === 'delete') {
          await moveToTrashAsync(payload.id);
          const presetsPath = path.join(process.cwd(), 'src', 'data', 'customStudioPresets.json');
          if (fs.existsSync(presetsPath)) {
            const list = JSON.parse(fs.readFileSync(presetsPath, 'utf-8')) as Array<{
              id?: string;
              slug?: string;
            }>;
            if (Array.isArray(list)) {
              const filtered = list.filter((p) => p.slug !== payload.id && p.id !== payload.id);
              tryWriteLocalJson(presetsPath, filtered);
            }
          }
        } else if (payload.data && typeof payload.data === 'object') {
          const dataRecord = payload.data as Record<string, unknown>;
          const rawElements = Array.isArray(dataRecord.elements)
            ? (dataRecord.elements as CanvasElement[])
            : [];
          const rawConfig = (dataRecord.canvasConfig || dataRecord.config || {}) as Partial<CanvasConfig>;

          await saveCustomStudioPresetToDb(
            {
              id: typeof dataRecord.id === 'string' ? dataRecord.id : `studio-preset-${payload.id}`,
              slug: typeof dataRecord.slug === 'string' ? dataRecord.slug : payload.id,
              name: typeof dataRecord.name === 'string' ? dataRecord.name : payload.id,
              category:
                dataRecord.category === 'birthday' ||
                dataRecord.category === 'event' ||
                dataRecord.category === 'graduation'
                  ? dataRecord.category
                  : 'wedding',
              tier: dataRecord.tier === 'FREE' ? 'FREE' : 'PREMIUM',
              thumbnail: typeof dataRecord.thumbnail === 'string' ? dataRecord.thumbnail : '',
              imagesCount: rawElements.filter((e) => e.type === 'image').length || 10,
              description:
                typeof dataRecord.description === 'string'
                  ? dataRecord.description
                  : 'Mẫu thiết kế LoveStory Studio',
              config: rawConfig,
              elements: rawElements,
            },
            {
              price: typeof dataRecord.price === 'number' ? dataRecord.price : undefined,
              badge: typeof dataRecord.badge === 'string' ? dataRecord.badge : undefined,
            }
          );
        }
      } catch (err) {
        console.warn('Template DB sync note:', err);
      }
    }

    // 2. Persist Graphic Sticker Changes to PostgreSQL + customGraphics.json fallback
    if (payload.entityType === 'graphic') {
      try {
        if (payload.action === 'delete') {
          await prisma.customGraphic.deleteMany({ where: { id: payload.id } });
        } else if (payload.data && typeof payload.data === 'object') {
          const g = payload.data as Record<string, unknown>;
          const name = typeof g.name === 'string' ? g.name : payload.id;
          const src = typeof g.src === 'string' ? g.src : '';
          if (src) {
            await prisma.customGraphic.upsert({
              where: { id: payload.id },
              update: {
                name,
                src,
                category: typeof g.category === 'string' ? g.category : 'Yếu tố đám cưới',
                subCategory: typeof g.subCategory === 'string' ? g.subCategory : null,
                defaultWidth: typeof g.defaultWidth === 'number' ? g.defaultWidth : 100,
                defaultHeight: typeof g.defaultHeight === 'number' ? g.defaultHeight : 100,
              },
              create: {
                id: payload.id,
                name,
                src,
                category: typeof g.category === 'string' ? g.category : 'Yếu tố đám cưới',
                subCategory: typeof g.subCategory === 'string' ? g.subCategory : null,
                defaultWidth: typeof g.defaultWidth === 'number' ? g.defaultWidth : 100,
                defaultHeight: typeof g.defaultHeight === 'number' ? g.defaultHeight : 100,
                userId: admin.id,
              },
            });
          }
        }

        const graphicsPath = path.join(process.cwd(), 'src', 'data', 'customGraphics.json');
        let graphics: Array<Record<string, unknown>> = [];
        if (fs.existsSync(graphicsPath)) {
          graphics = JSON.parse(fs.readFileSync(graphicsPath, 'utf-8')) as Array<Record<string, unknown>>;
        }
        if (payload.action === 'delete') {
          graphics = graphics.filter((g) => g.id !== payload.id);
        } else if (payload.data && typeof payload.data === 'object') {
          const incoming = payload.data as Record<string, unknown>;
          const idx = graphics.findIndex((g) => g.id === payload.id);
          if (idx >= 0) {
            graphics[idx] = { ...graphics[idx], ...incoming };
          } else {
            graphics.unshift(incoming);
          }
        }
        tryWriteLocalJson(graphicsPath, graphics);
      } catch (err) {
        console.error('Failed to persist graphic sync:', err);
      }
    }

    // 3. Persist Component Blocks to dedicated ComponentBlock table + componentBlocks.json fallback
    if (payload.entityType === 'block') {
      try {
        if (payload.action === 'delete') {
          await deleteComponentBlock(payload.id);
        } else if (payload.data && typeof payload.data === 'object') {
          const incoming = payload.data as Record<string, unknown>;
          const rawElements = Array.isArray(incoming.elements)
            ? (incoming.elements as CanvasElement[])
            : [];
          await upsertComponentBlock(payload.id, {
            name: typeof incoming.name === 'string' ? incoming.name : payload.id,
            description:
              typeof incoming.description === 'string' ? incoming.description : null,
            category: typeof incoming.category === 'string' ? incoming.category : 'Chung',
            thumbnail: typeof incoming.thumbnail === 'string' ? incoming.thumbnail : null,
            elements: rawElements,
            width: typeof incoming.width === 'number' ? incoming.width : undefined,
            height: typeof incoming.height === 'number' ? incoming.height : undefined,
            isPublic: typeof incoming.isPublic === 'boolean' ? incoming.isPublic : true,
            authorId: admin.id,
          });
        }

        const blocksPath = path.join(process.cwd(), 'src', 'data', 'componentBlocks.json');
        let blocks: Array<Record<string, unknown>> = [];
        if (fs.existsSync(blocksPath)) {
          blocks = JSON.parse(fs.readFileSync(blocksPath, 'utf-8')) as Array<Record<string, unknown>>;
        }
        if (payload.action === 'delete') {
          blocks = blocks.filter((b) => b.id !== payload.id);
        } else if (payload.data && typeof payload.data === 'object') {
          const incoming = payload.data as Record<string, unknown>;
          const idx = blocks.findIndex((b) => b.id === payload.id);
          if (idx >= 0) {
            blocks[idx] = { ...blocks[idx], ...incoming };
          } else {
            blocks.unshift(incoming);
          }
        }
        tryWriteLocalJson(blocksPath, blocks);
      } catch (err) {
        console.error('Failed to persist block sync:', err);
      }
    }

    // 4. Broadcast to all active Web and Desktop clients
    broadcastSyncEvent(payload);

    return NextResponse.json({
      success: true,
      message: 'Đồng bộ realtime thành công!',
      timestamp,
      version: payload.version,
    });
  } catch (err: unknown) {
    console.error('Realtime sync API error:', err);
    const errorMessage = err instanceof Error ? err.message : 'Lỗi xử lý đồng bộ realtime';
    return NextResponse.json(
      { success: false, error: errorMessage },
      { status: 500 }
    );
  }
}
