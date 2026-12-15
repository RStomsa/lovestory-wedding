import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import { getCurrentUser } from '@/lib/auth/session';
import { createPresignedUploadUrl } from '@/lib/storage';
import { rateLimit } from '@/lib/security/rateLimit';

export const dynamic = 'force-dynamic';

const ALLOWED_SUBFOLDERS = ['fonts', 'graphics', 'music', 'photos', 'videos', 'thumbnails'] as const;
type Subfolder = (typeof ALLOWED_SUBFOLDERS)[number];

const FONT_EXTS = ['.ttf', '.otf', '.woff', '.woff2'];
const IMAGE_EXTS = ['.png', '.jpg', '.jpeg', '.webp', '.gif'];
const AUDIO_EXTS = ['.mp3', '.wav', '.m4a'];
const VIDEO_EXTS = ['.mp4', '.webm', '.mov', '.m4v'];
const ALLOWED_EXTS = [...IMAGE_EXTS, ...AUDIO_EXTS, ...FONT_EXTS, ...VIDEO_EXTS];

export async function POST(request: NextRequest) {
  try {
    const limited = rateLimit(request, { bucket: 'storage-presign', limit: 30, windowMs: 60_000 });
    if (limited) return limited;

    const user = await getCurrentUser();
    if (!user && process.env.NODE_ENV === 'production') {
      return NextResponse.json({ error: 'Vui lòng đăng nhập để tải tệp lên' }, { status: 401 });
    }

    const body = await request.json();
    const originalName = String(body.filename || 'upload.png');
    const size = Number(body.size);
    const requestedSubfolder = String(body.subfolder || 'graphics') as Subfolder;

    const ext = path.extname(originalName).toLowerCase();
    if (ext === '.svg') {
      return NextResponse.json(
        { error: 'Tệp SVG phải được tải lên qua máy chủ (/api/admin/assets/upload) để kiểm duyệt an toàn.' },
        { status: 400 }
      );
    }
    if (!ALLOWED_EXTS.includes(ext)) {
      return NextResponse.json(
        { error: `Định dạng tệp ${ext} không được hỗ trợ.` },
        { status: 400 }
      );
    }

    if (!Number.isFinite(size) || size <= 0) {
      return NextResponse.json(
        { error: 'Dung lượng tệp không hợp lệ.' },
        { status: 400 }
      );
    }

    const maxBytes = VIDEO_EXTS.includes(ext) ? 60 * 1024 * 1024 : 20 * 1024 * 1024;
    if (size > maxBytes) {
      return NextResponse.json(
        { error: VIDEO_EXTS.includes(ext) ? 'Dung lượng video tối đa là 60MB' : 'Dung lượng tệp tối đa là 20MB' },
        { status: 400 }
      );
    }

    const subfolder: Subfolder = ALLOWED_SUBFOLDERS.includes(requestedSubfolder)
      ? requestedSubfolder
      : FONT_EXTS.includes(ext)
      ? 'fonts'
      : AUDIO_EXTS.includes(ext)
      ? 'music'
      : VIDEO_EXTS.includes(ext)
      ? 'videos'
      : 'graphics';

    const presigned = await createPresignedUploadUrl(
      originalName,
      subfolder,
      300,
      Math.trunc(size)
    );

    return NextResponse.json({
      success: true,
      ...presigned,
    });
  } catch (error) {
    console.error('Presign upload error:', error);
    const message = error instanceof Error ? error.message : 'Không thể tạo Presigned URL';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
