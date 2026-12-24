import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { saveCustomStudioPresetToDb } from '@/lib/studioPresetsService';
import { addCustomTemplateAsync } from '@/lib/templatesService';
import { uploadAsset } from '@/lib/storage';
import { StudioTemplatePreset } from '@/data/studioTemplatePresets';
import { broadcastSyncEvent } from '@/lib/realtimeSync';
import { sanitizeTemplateNameForWarehouse } from '@/lib/ai/aiStudioService';

export const dynamic = 'force-dynamic';

async function persistThumbnailToCloud(thumb: string, slug: string): Promise<string> {
  if (!thumb || !thumb.startsWith('data:image/')) return thumb;
  try {
    const matches = thumb.match(/^data:image\/([a-zA-Z0-9]+);base64,(.+)$/);
    if (!matches) return thumb;
    const ext = matches[1] === 'jpeg' ? 'jpg' : matches[1];
    let buffer: Buffer = Buffer.from(matches[2], 'base64');

    // Optimize width <= 750px without cropping height so full-card longThumbnail stays intact for hover scroll
    try {
      const sharp = (await import('sharp')).default;
      const meta = await sharp(buffer).metadata();
      if (meta.width && meta.width > 750) {
        buffer = await sharp(buffer)
          .resize({ width: 750, withoutEnlargement: true })
          .toBuffer();
      }
    } catch (optimizeErr) {
      console.warn('Sharp thumbnail optimization skipped:', optimizeErr);
    }

    const safeSlug = slug.replace(/[^a-z0-9-]/gi, '-') || 'tpl';
    const uploaded = await uploadAsset(buffer, `${safeSlug}-thumb.${ext}`, 'thumbnails');
    return uploaded.url;
  } catch (err) {
    console.error('Failed to persist thumbnail to cloud storage:', err);
    return thumb;
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await getCurrentUser();
    if (!admin || admin.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Chỉ Quản trị viên (Admin) mới có quyền lưu mẫu vào kho hệ thống' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      name,
      slug,
      category,
      tier,
      price,
      badge,
      description,
      thumbnail,
      elements,
      config,
    } = body;

    if (!name || !name.trim()) {
      return NextResponse.json(
        { error: 'Vui lòng nhập tên mẫu thiệp' },
        { status: 400 }
      );
    }

    const { cleanName: sanitizedName, strippedCoupleNames } = sanitizeTemplateNameForWarehouse(name, {
      groomNames: [config?.weddingProfile?.groom?.fullName, config?.weddingProfile?.groom?.shortName],
      brideNames: [config?.weddingProfile?.bride?.fullName, config?.weddingProfile?.bride?.shortName],
      background: config?.background,
      fallbackName: 'Thiệp Cưới Nghệ Thuật LoveStory',
    });
    const finalName = sanitizedName || name.trim();
    const rawSlug = slug?.trim() || '';
    const slugLooksCouple = !rawSlug || (strippedCoupleNames && /^dam-cuoi-/i.test(rawSlug));

    // Auto generate clean slug
    const cleanSlug = (
      (!slugLooksCouple ? rawSlug : '') ||
      finalName
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '')
    ) || `template-${Date.now().toString(36)}`;

    const id = `studio-preset-${cleanSlug}`;
    const safeTier = tier === 'FREE' ? 'FREE' : tier === 'BASIC' ? 'BASIC' : 'PREMIUM';
    // Comply with project pricing: FREE = 0, BASIC = 50000, PREMIUM (VIP) = 30000 single
    const safePrice = safeTier === 'FREE' ? 0 : Number(price) || (safeTier === 'BASIC' ? 50000 : 30000);
    const safeBadge = badge?.trim() || (safeTier === 'PREMIUM' ? 'VIP' : safeTier === 'BASIC' ? 'Basic' : 'Miễn Phí');
    let rawThumbnail = thumbnail?.trim();
    if (!rawThumbnail || rawThumbnail.startsWith('[') || (!rawThumbnail.startsWith('http') && !rawThumbnail.startsWith('/') && !rawThumbnail.startsWith('data:'))) {
      rawThumbnail = '/assets/wedding/samples/sample_01.jpg';
    }
    const safeThumbnail = await persistThumbnailToCloud(rawThumbnail, cleanSlug);
    const safeDesc = description?.trim() || 'Mẫu thiệp cao cấp được thiết kế bởi LoveStory Studio.';

    const safeElements = Array.isArray(elements) ? elements : [];
    const imagesCount = safeElements.filter(
      (e: { type?: string }) => e?.type === 'image' || e?.type === 'photo'
    ).length;

    // 1. Build & Save Studio Preset directly to Supabase PostgreSQL + local JSON fallback
    const presetData: StudioTemplatePreset = {
      id,
      slug: cleanSlug,
      name: finalName,
      category: category || 'wedding',
      tier: safeTier,
      thumbnail: safeThumbnail,
      imagesCount,
      description: safeDesc,
      config: config || {},
      elements: safeElements,
    };

    await saveCustomStudioPresetToDb(presetData, {
      price: safePrice,
      badge: safeBadge,
      isPublished: true,
    });

    // 2. Register into local JSON Catalog Templates fallback as well (best-effort)
    await addCustomTemplateAsync({
      id: cleanSlug,
      name: finalName,
      slug: cleanSlug,
      category: category || 'wedding',
      tier: safeTier,
      price: safePrice,
      badge: safeBadge,
      longThumbnail: safeThumbnail,
      baseTemplateId: cleanSlug,
      description: safeDesc,
      studioPresetData: {
        elements: safeElements,
        canvas: config || {},
      },
      isCustom: true,
      views: 0,
      likes: 0,
    });

    // Broadcast realtime sync event to Desktop App and all Web clients
    try {
      broadcastSyncEvent({
        source: 'web',
        clientId: 'admin_server',
        entityType: 'template',
        action: 'create',
        id: cleanSlug,
        data: {
          id: cleanSlug,
          slug: cleanSlug,
          name: finalName,
          category: category || 'wedding',
          tier: safeTier,
          price: safePrice,
          badge: safeBadge,
          thumbnail: safeThumbnail,
          description: safeDesc,
          elements: presetData.elements,
          config: presetData.config,
          updatedAt: new Date().toISOString(),
        },
        timestamp: Date.now(),
      });
    } catch (broadcastErr) {
      console.warn('Realtime broadcast error on save preset:', broadcastErr);
    }

    return NextResponse.json({
      success: true,
      message: `Đã lưu mẫu "${presetData.name}" vào kho mẫu thiệp thành công!`,
      preset: presetData,
    });
  } catch (error) {
    console.error('Save preset error:', error);
    return NextResponse.json(
      { error: 'Lỗi máy chủ khi lưu mẫu thiệp' },
      { status: 500 }
    );
  }
}
