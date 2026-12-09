import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import {
  createComponentBlock,
  listComponentBlocks,
} from '@/lib/componentBlocksService';
import { broadcastSyncEvent } from '@/lib/realtimeSync';
import type { CanvasElement } from '@/components/editor/studio/studioTypes';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser().catch(() => null);
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category') || undefined;

    const blocks = await listComponentBlocks({
      category,
      userId: user?.id ?? null,
      includePrivateForAdmin: user?.role === 'ADMIN',
    });

    return NextResponse.json({ success: true, blocks });
  } catch (error) {
    console.error('List component blocks error:', error);
    return NextResponse.json(
      { success: false, error: 'Lỗi tải danh sách khối mẫu' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Vui lòng đăng nhập để lưu khối mẫu' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const elements = Array.isArray(body.elements) ? (body.elements as CanvasElement[]) : [];

    if (!name) {
      return NextResponse.json(
        { success: false, error: 'Vui lòng nhập tên khối mẫu' },
        { status: 400 }
      );
    }
    if (elements.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Khối mẫu cần chứa ít nhất 1 thành phần' },
        { status: 400 }
      );
    }

    const isAdmin = user.role === 'ADMIN';
    const block = await createComponentBlock({
      name,
      description: typeof body.description === 'string' ? body.description : null,
      category: typeof body.category === 'string' ? body.category : 'Chung',
      thumbnail: typeof body.thumbnail === 'string' ? body.thumbnail : null,
      elements,
      isPublic: isAdmin ? body.isPublic !== false : false,
      authorId: user.id,
    });

    if (isAdmin) {
      broadcastSyncEvent({
        source: 'web',
        clientId: `api-admin-${user.id}`,
        entityType: 'block',
        action: 'create',
        id: block.id,
        data: block,
        timestamp: Date.now(),
      });
    }

    return NextResponse.json({ success: true, block }, { status: 201 });
  } catch (error) {
    console.error('Create component block error:', error);
    return NextResponse.json(
      { success: false, error: 'Lỗi lưu khối mẫu' },
      { status: 500 }
    );
  }
}
