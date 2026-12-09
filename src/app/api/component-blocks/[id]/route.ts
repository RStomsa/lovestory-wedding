import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import {
  deleteComponentBlock,
  getComponentBlockById,
  upsertComponentBlock,
} from '@/lib/componentBlocksService';
import { broadcastSyncEvent } from '@/lib/realtimeSync';
import type { CanvasElement } from '@/components/editor/studio/studioTypes';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const block = await getComponentBlockById(id);
    if (!block) {
      return NextResponse.json({ success: false, error: 'Không tìm thấy khối mẫu' }, { status: 404 });
    }

    if (!block.isPublic) {
      const user = await getCurrentUser().catch(() => null);
      if (!user || (user.role !== 'ADMIN' && user.id !== block.authorId)) {
        return NextResponse.json({ success: false, error: 'Không có quyền truy cập' }, { status: 403 });
      }
    }

    return NextResponse.json({ success: true, block });
  } catch (error) {
    console.error('Get component block error:', error);
    return NextResponse.json({ success: false, error: 'Lỗi tải khối mẫu' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Vui lòng đăng nhập' }, { status: 401 });
    }

    const { id } = await params;
    const existing = await getComponentBlockById(id);
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Không tìm thấy khối mẫu' }, { status: 404 });
    }

    if (user.role !== 'ADMIN' && existing.authorId !== user.id) {
      return NextResponse.json({ success: false, error: 'Không có quyền chỉnh sửa khối mẫu này' }, { status: 403 });
    }

    const body = await request.json();
    const updated = await upsertComponentBlock(id, {
      name: typeof body.name === 'string' && body.name.trim() ? body.name : existing.name,
      description:
        typeof body.description === 'string' ? body.description : existing.description,
      category: typeof body.category === 'string' ? body.category : existing.category,
      thumbnail: typeof body.thumbnail === 'string' ? body.thumbnail : existing.thumbnail,
      elements: Array.isArray(body.elements)
        ? (body.elements as CanvasElement[])
        : existing.elements,
      isPublic:
        user.role === 'ADMIN' && typeof body.isPublic === 'boolean'
          ? body.isPublic
          : existing.isPublic,
      authorId: existing.authorId,
    });

    if (user.role === 'ADMIN') {
      broadcastSyncEvent({
        source: 'web',
        clientId: `api-admin-${user.id}`,
        entityType: 'block',
        action: 'update',
        id: updated.id,
        data: updated,
        timestamp: Date.now(),
      });
    }

    return NextResponse.json({ success: true, block: updated });
  } catch (error) {
    console.error('Update component block error:', error);
    return NextResponse.json({ success: false, error: 'Lỗi cập nhật khối mẫu' }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Vui lòng đăng nhập' }, { status: 401 });
    }

    const { id } = await params;
    const existing = await getComponentBlockById(id);
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Không tìm thấy khối mẫu' }, { status: 404 });
    }

    if (user.role !== 'ADMIN' && existing.authorId !== user.id) {
      return NextResponse.json({ success: false, error: 'Không có quyền xóa khối mẫu này' }, { status: 403 });
    }

    await deleteComponentBlock(id);

    if (user.role === 'ADMIN') {
      broadcastSyncEvent({
        source: 'web',
        clientId: `api-admin-${user.id}`,
        entityType: 'block',
        action: 'delete',
        id,
        data: null,
        timestamp: Date.now(),
      });
    }

    return NextResponse.json({ success: true, deletedId: id });
  } catch (error) {
    console.error('Delete component block error:', error);
    return NextResponse.json({ success: false, error: 'Lỗi xóa khối mẫu' }, { status: 500 });
  }
}
