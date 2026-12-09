import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import {
  getCustomBackgrounds,
  getBuiltInBackgrounds,
  addCustomBackground,
  updateCustomBackground,
  deleteCustomBackground,
} from '@/lib/systemAssetsService';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const admin = await getCurrentUser();
    if (!admin || admin.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Không có quyền truy cập' }, { status: 403 });
    }

    const customBackgrounds = await getCustomBackgrounds(true);
    const builtInBackgrounds = getBuiltInBackgrounds();

    return NextResponse.json({
      success: true,
      customBackgrounds,
      builtInBackgrounds,
    });
  } catch (error) {
    console.error('Fetch backgrounds error:', error);
    return NextResponse.json({ error: 'Lỗi nạp danh sách hình nền' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await getCurrentUser();
    if (!admin || admin.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Chỉ Quản trị viên mới có quyền thêm hình nền hệ thống' }, { status: 403 });
    }

    const body = await request.json();
    const { name, src, category, defaultMode, defaultOpacity } = body;

    if (!name || typeof name !== 'string' || !name.trim() || !src || typeof src !== 'string' || !src.trim()) {
      return NextResponse.json(
        { error: 'Vui lòng nhập tên hình nền và chọn tệp hoặc đường dẫn hình ảnh' },
        { status: 400 }
      );
    }

    const background = await addCustomBackground({
      name: name.trim(),
      src: src.trim(),
      category: typeof category === 'string' && category.trim() ? category.trim() : 'Giấy cưới',
      defaultMode: typeof defaultMode === 'string' ? defaultMode : 'tile',
      defaultOpacity: Number.isFinite(Number(defaultOpacity)) ? Number(defaultOpacity) : 100,
      userId: admin.id,
    });

    return NextResponse.json({
      success: true,
      message: `Đã thêm hình nền "${background.name}" vào kho hệ thống!`,
      background,
    });
  } catch (error) {
    console.error('Add custom background error:', error);
    return NextResponse.json({ error: 'Lỗi khi thêm hình nền mới' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const admin = await getCurrentUser();
    if (!admin || admin.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Chỉ Quản trị viên mới có quyền cập nhật hình nền' }, { status: 403 });
    }

    const body = await request.json();
    const { id, name, category, defaultMode, defaultOpacity, isActive } = body;

    if (!id || typeof id !== 'string') {
      return NextResponse.json({ error: 'Thiếu ID hình nền cần cập nhật' }, { status: 400 });
    }

    const updated = await updateCustomBackground(id, {
      name: typeof name === 'string' ? name : undefined,
      category: typeof category === 'string' ? category : undefined,
      defaultMode: typeof defaultMode === 'string' ? defaultMode : undefined,
      defaultOpacity:
        defaultOpacity !== undefined && Number.isFinite(Number(defaultOpacity))
          ? Number(defaultOpacity)
          : undefined,
      isActive: typeof isActive === 'boolean' ? isActive : undefined,
    });

    if (!updated) {
      return NextResponse.json({ error: 'Không tìm thấy hình nền để cập nhật' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      background: updated,
    });
  } catch (error) {
    console.error('Update custom background error:', error);
    return NextResponse.json({ error: 'Lỗi khi cập nhật hình nền' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const admin = await getCurrentUser();
    if (!admin || admin.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Chỉ Quản trị viên mới có quyền xóa hình nền' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Thiếu ID hình nền cần xóa' }, { status: 400 });
    }

    const ok = await deleteCustomBackground(id);
    if (!ok) {
      return NextResponse.json(
        { error: 'Không thể xóa hình nền mặc định hoặc không tìm thấy ID' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Đã xóa hình nền thành công',
    });
  } catch (error) {
    console.error('Delete custom background error:', error);
    return NextResponse.json({ error: 'Lỗi khi xóa hình nền' }, { status: 500 });
  }
}
