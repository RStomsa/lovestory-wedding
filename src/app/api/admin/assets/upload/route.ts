import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import path from 'path';
import { uploadAsset } from '@/lib/storage';
import { rateLimit } from '@/lib/security/rateLimit';
import { sanitizeSvg } from '@/lib/svgSanitizer';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const limited = rateLimit(request, { bucket: 'asset-upload', limit: 30, windowMs: 60_000 });
    if (limited) return limited;

    const user = await getCurrentUser();
    if (!user && process.env.NODE_ENV === 'production') {
      return NextResponse.json({ error: 'Vui lòng đăng nhập để tải tệp lên' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'Không tìm thấy tệp tải lên' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const originalName = file.name || 'upload.png';
    const ext = path.extname(originalName).toLowerCase();
    const fontExts = ['.ttf', '.otf', '.woff', '.woff2'];
    const imageExts = ['.png', '.jpg', '.jpeg', '.webp', '.svg', '.gif'];
    const audioExts = ['.mp3', '.wav', '.m4a'];
    const videoExts = ['.mp4', '.webm', '.mov', '.m4v'];
    const allowedExts = [...imageExts, ...audioExts, ...fontExts, ...videoExts];

    const maxBytes = videoExts.includes(ext) ? 60 * 1024 * 1024 : 20 * 1024 * 1024;
    if (buffer.length > maxBytes) {
      return NextResponse.json(
        { error: videoExts.includes(ext) ? 'Dung lượng video tối đa là 60MB' : 'Dung lượng tệp tối đa là 20MB' },
        { status: 400 }
      );
    }

    if (!allowedExts.includes(ext)) {
      return NextResponse.json(
        { error: `Định dạng tệp ${ext} không được hỗ trợ. Vui lòng chọn ảnh, video (MP4, WebM, MOV), phông chữ hoặc nhạc.` },
        { status: 400 }
      );
    }

    // Determine subfolder based on file type
    const requestedFolder = String(formData.get('folder') || '').trim();
    let subfolder: 'fonts' | 'graphics' | 'music' | 'videos' | 'backgrounds' = 'graphics';
    if (fontExts.includes(ext)) {
      subfolder = 'fonts';
    } else if (audioExts.includes(ext)) {
      subfolder = 'music';
    } else if (videoExts.includes(ext)) {
      subfolder = 'videos';
    } else if (imageExts.includes(ext) && requestedFolder === 'backgrounds') {
      subfolder = 'backgrounds';
    }

    let uploadBuffer: Buffer = buffer;
    if (ext === '.svg') {
      const sanitizedSvg = sanitizeSvg(buffer.toString('utf-8'));
      if (!sanitizedSvg || !/<svg\b/i.test(sanitizedSvg)) {
        return NextResponse.json(
          { error: 'Tệp SVG không hợp lệ hoặc chứa nội dung không an toàn' },
          { status: 400 }
        );
      }
      uploadBuffer = Buffer.from(sanitizedSvg, 'utf-8');
    }

    const result = await uploadAsset(uploadBuffer, originalName, subfolder);

    return NextResponse.json({
      success: true,
      url: result.url,
      filename: result.filename,
      fileType: fontExts.includes(ext)
        ? 'font'
        : imageExts.includes(ext)
        ? 'image'
        : videoExts.includes(ext)
        ? 'video'
        : 'audio',
      size: result.size,
      storageType: result.storageType,
    });
  } catch (error) {
    console.error('File upload error:', error);
    return NextResponse.json({ error: 'Lỗi tải tệp lên máy chủ' }, { status: 500 });
  }
}
