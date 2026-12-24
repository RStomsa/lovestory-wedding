import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import prisma from '@/lib/prisma';
import { CATALOG_TEMPLATES } from '@/data/templatesCatalog';
import { computeSiteLifecycleForPlan } from '@/lib/payments/fulfillment';
import { isPaidAccountPlan } from '@/lib/payments/config';
import {
  buildScopedDbSlug,
  getAccountHandle,
  getPublicSitePath,
  parseScopedDbSlug,
  slugifySegment,
} from '@/lib/siteUrl';

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: 'Vui lòng đăng nhập để lưu trữ thiệp cưới trên đám mây' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { slug, shortSlug, title, templateId, data, createNew } = body;

    const rawRequestedSlug = String(shortSlug || slug || '').trim();
    if (!rawRequestedSlug || !data) {
      return NextResponse.json({ error: 'Thiếu dữ liệu thiệp cưới hoặc đường dẫn' }, { status: 400 });
    }

    const accountHandle = getAccountHandle(user);
    const parsedInput = parseScopedDbSlug(rawRequestedSlug, user);
    const cleanShort = slugifySegment(parsedInput.shortSlug || rawRequestedSlug);
    if (!cleanShort) {
      return NextResponse.json({ error: 'Đường dẫn thiệp cưới không hợp lệ' }, { status: 400 });
    }

    // Account-scoped slug prevents collisions across 1,000+ user accounts
    let targetDbSlug = buildScopedDbSlug(accountHandle, cleanShort);

    // Resolve template in database
    let resolvedTemplateId = templateId || 'thiep-cuoi-165';
    let template = await prisma.template.findUnique({
      where: { id: resolvedTemplateId },
    });

    if (!template) {
      template = await prisma.template.findUnique({
        where: { slug: resolvedTemplateId },
      });
      if (template) {
        resolvedTemplateId = template.id;
      }
    }

    // If still not found, search in CATALOG_TEMPLATES or fallback
    if (!template) {
      const cat = CATALOG_TEMPLATES.find((c) => c.id === resolvedTemplateId || c.slug === resolvedTemplateId) || CATALOG_TEMPLATES[0];
      const tier = cat?.tier === 'PREMIUM' ? 'VIP' : 'BASIC';
      template = await prisma.template.upsert({
        where: { id: cat.id },
        update: {
          name: cat.name,
          slug: cat.slug,
          thumbnail: cat.longThumbnail,
          tier,
        },
        create: {
          id: cat.id,
          name: cat.name,
          slug: cat.slug,
          description: cat.description,
          tier,
          price: cat.price || 0,
          thumbnail: cat.longThumbnail,
          isActive: true,
        },
      });
      resolvedTemplateId = template.id;
    }

    // Calculate lifecycle and limits according to plan
    const now = new Date();
    const lifecycle = computeSiteLifecycleForPlan(user.plan, user.planExpiresAt, now);

    // Resolve collisions safely for concurrent or multiple cards
    let existing = await prisma.site.findUnique({
      where: { slug: targetDbSlug },
    });

    if (existing && (existing.ownerId !== user.id || createNew === true)) {
      let attempt = 2;
      while (attempt <= 50) {
        const candidate = buildScopedDbSlug(accountHandle, `${cleanShort}-${attempt}`);
        const taken = await prisma.site.findUnique({ where: { slug: candidate } });
        if (!taken) {
          targetDbSlug = candidate;
          existing = null;
          break;
        }
        attempt++;
      }
      if (existing) {
        targetDbSlug = buildScopedDbSlug(accountHandle, `${cleanShort}-${Date.now().toString(36).slice(-4)}`);
        existing = null;
      }
    }

    let updateLifecycleData: Record<string, unknown> = {};
    if (existing) {
      if (user.plan === 'LIFETIME_VIP_200K') {
        updateLifecycleData = {
          maxViews: -1,
          activeExpiresAt: null,
          backupExpiresAt: null,
        };
      } else if (
        isPaidAccountPlan(user.plan) &&
        lifecycle.maxViews === -1 &&
        existing.maxViews !== -1
      ) {
        const cappedActiveEnd = user.planExpiresAt
          ? new Date(user.planExpiresAt)
          : lifecycle.activeExpiresAt;
        const cappedBackupEnd = cappedActiveEnd
          ? new Date(cappedActiveEnd.getTime() + 30 * 24 * 60 * 60 * 1000)
          : lifecycle.backupExpiresAt;
        updateLifecycleData = {
          maxViews: -1,
          activeExpiresAt: cappedActiveEnd,
          backupExpiresAt: cappedBackupEnd,
        };
      }
    }

    const site = await prisma.site.upsert({
      where: { slug: targetDbSlug },
      update: {
        title: title || 'Thiệp Cưới LoveStory',
        templateId: resolvedTemplateId,
        draftData: typeof data === 'string' ? data : JSON.stringify(data),
        ...updateLifecycleData,
      },
      create: {
        slug: targetDbSlug,
        ownerId: user.id,
        templateId: resolvedTemplateId,
        title: title || 'Thiệp Cưới LoveStory',
        status: 'DRAFT',
        draftData: typeof data === 'string' ? data : JSON.stringify(data),
        maxViews: lifecycle.maxViews,
        activeExpiresAt: lifecycle.activeExpiresAt,
        backupExpiresAt: lifecycle.backupExpiresAt,
      },
    });

    const parsedSaved = parseScopedDbSlug(site.slug, user);

    return NextResponse.json({
      success: true,
      site: {
        id: site.id,
        slug: site.slug,
        shortSlug: parsedSaved.shortSlug,
        accountHandle: parsedSaved.accountHandle,
        publicPath: getPublicSitePath(site.slug, user),
        status: site.status,
        viewCount: site.viewCount,
        maxViews: site.maxViews,
        activeExpiresAt: site.activeExpiresAt,
        backupExpiresAt: site.backupExpiresAt,
      },
    });
  } catch (error) {
    console.error('Save site error:', error);
    return NextResponse.json({ error: 'Lỗi lưu thiệp cưới' }, { status: 500 });
  }
}
