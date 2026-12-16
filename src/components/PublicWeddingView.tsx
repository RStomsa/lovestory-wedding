import React, { Suspense, cache } from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth/session';
import { defaultWeddingData } from '@/data/defaultWedding';
import { STUDIO_TEMPLATE_PRESETS, type StudioTemplatePreset } from '@/data/studioTemplatePresets';
import { getCustomStudioPresetsAsync } from '@/lib/studioPresetsService';
import TemplateRenderer from '@/components/TemplateRenderer';
import EnvelopeOpeningEffect from '@/components/common/EnvelopeOpeningEffect';
import StudioPublicSiteViewer from '@/components/editor/studio/StudioPublicSiteViewer';
import { getStudioTemplateAsync } from '@/lib/harvestedTemplateConverter';
import { buildScopedDbSlug, getAccountHandle } from '@/lib/siteUrl';
import type {
  CanvasConfig,
  CanvasElement,
  WeddingProfileData,
} from '@/components/editor/studio/studioTypes';
import { Heart, ArrowRight, Lock, Archive } from 'lucide-react';
import { notifySiteNearViewLimit } from '@/lib/notifications';
import { computeBackupExpiryOnTransition } from '@/lib/siteLifecycleSweep';
import FreeBrandingBadge from '@/components/common/FreeBrandingBadge';

function renderBackupScreen(title: string, viewCount: number, effectiveBackupExpiry: Date) {
  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col items-center justify-center p-6 text-center font-sans">
      <div className="max-w-md w-full bg-stone-900/80 border border-stone-800 p-8 rounded-3xl shadow-2xl backdrop-blur-md space-y-5">
        <div className="w-16 h-16 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mx-auto">
          <Heart className="w-8 h-8 fill-rose-500/20" />
        </div>

        <div className="space-y-2">
          <span className="text-[11px] uppercase tracking-wider text-amber-400 font-bold px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20">
            Lưu Trữ Kỷ Niệm (Backup 30 Ngày)
          </span>
          <h1 className="text-2xl font-serif font-bold text-white pt-1">{title}</h1>
          <p className="text-xs text-stone-400 leading-relaxed">
            Sự kiện cưới đã diễn ra viên mãn và đong đầy yêu thương. Cảm ơn tất cả người thân, bạn bè và quý khách đã gửi những lời chúc phúc ngọt ngào nhất!
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-stone-950/70 border border-stone-800/80 text-left text-xs space-y-1.5 text-stone-400">
          <div className="flex items-center justify-between text-[11px]">
            <span>Lượt xem đã ghi nhận:</span>
            <span className="font-bold text-stone-200">{viewCount} lượt</span>
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <span>Hạn lưu trữ backup trong DB:</span>
            <span className="font-semibold text-amber-400">
              {new Date(effectiveBackupExpiry).toLocaleDateString('vi-VN')}
            </span>
          </div>
        </div>

        <div className="pt-2 flex flex-col gap-2">
          <Link
            href="/login"
            className="w-full py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition-all shadow-md flex items-center justify-center gap-1.5"
          >
            <span>Dành Cho Cặp Đôi (Đăng Nhập Gia Hạn)</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/"
            className="w-full py-2 text-stone-500 hover:text-stone-300 text-xs transition-colors"
          >
            Về Trang Chủ LoveStory
          </Link>
        </div>
      </div>
    </div>
  );
}

export interface PublicWeddingSearch {
  guest?: string;
  role?: string;
  to?: string;
  khach?: string;
  envelope?: string;
  template?: string;
}

function pickDemoPreset<T>(items: readonly T[]): T {
  const idx = new Date().getUTCSeconds() % items.length;
  return items[idx];
}

async function loadDemoTemplateList(): Promise<{
  adminPresets: StudioTemplatePreset[];
  allPresets: StudioTemplatePreset[];
}> {
  let adminPresets: StudioTemplatePreset[] = [];
  try {
    const fetched = await getCustomStudioPresetsAsync();
    adminPresets = fetched.filter((p) => Array.isArray(p.elements) && p.elements.length > 0);
  } catch {
    adminPresets = [];
  }

  const seen = new Set(adminPresets.map((p) => p.slug.toLowerCase()));
  const fallbackPresets = STUDIO_TEMPLATE_PRESETS.filter(
    (p) => Array.isArray(p.elements) && p.elements.length > 0 && !seen.has(p.slug.toLowerCase())
  );

  return {
    adminPresets,
    allPresets: [...adminPresets, ...fallbackPresets],
  };
}

const getSiteByRouteParams = cache(async (slug: string, account?: string) => {
  if (account) {
    const scopedSlug = buildScopedDbSlug(account, slug);
    const scopedMatch = await prisma.site.findUnique({
      where: { slug: scopedSlug },
      include: {
        owner: { select: { id: true, name: true, email: true, phone: true, plan: true, planExpiresAt: true } },
        template: { select: { id: true, name: true, tier: true } },
      },
    });
    if (scopedMatch) return scopedMatch;

    // Fallback: match un-scoped legacy site owned by this account handle
    const candidates = await prisma.site.findMany({
      where: { slug },
      include: {
        owner: { select: { id: true, name: true, email: true, phone: true, plan: true, planExpiresAt: true } },
        template: { select: { id: true, name: true, tier: true } },
      },
    });
    const normalizedAcc = account.toLowerCase();
    const matchedLegacy = candidates.find(
      (c) => getAccountHandle(c.owner).toLowerCase() === normalizedAcc
    );
    if (matchedLegacy) return matchedLegacy;
  }

  return await prisma.site.findUnique({
    where: { slug },
    include: {
      owner: { select: { id: true, name: true, email: true, phone: true, plan: true, planExpiresAt: true } },
      template: { select: { id: true, name: true, tier: true } },
    },
  });
});

export async function buildPublicWeddingMetadata(params: {
  slug: string;
  account?: string;
  search: PublicWeddingSearch;
}): Promise<Metadata> {
  const { slug, account, search } = params;
  const guestName = search.to || search.guest || search.khach;

  let title = `Thiệp Cưới Chú Rể & Cô Dâu`;
  let description = `Trân trọng kính mời bạn đến chung vui cùng gia đình chúng tôi tại ngày trọng đại!`;
  let coverImage = defaultWeddingData.coverImage;

  if (!account && slug === 'chu-re-va-co-dau') {
    title = `Thiệp Cưới Chú Rể & Cô Dâu`;
  } else {
    const site = await getSiteByRouteParams(slug, account);
    if (site && site.status === 'ACTIVE') {
      title = site.title;
      try {
        const data = JSON.parse(site.publishedSnapshot || site.draftData);
        if (data.canvas?.description && typeof data.canvas.description === 'string') {
          description = data.canvas.description;
        }
        if (data.canvas?.coverImage && typeof data.canvas.coverImage === 'string') {
          coverImage = data.canvas.coverImage;
        } else if (data.coverImage) {
          coverImage = data.coverImage;
        } else if (Array.isArray(data.elements)) {
          const firstImg = data.elements.find(
            (e: { type?: string; src?: string }) => e.type === 'image' && e.src
          );
          if (firstImg?.src) coverImage = firstImg.src;
        }
      } catch {}
    }
  }

  const guestText = guestName ? ` - Kính mời ${guestName}` : '';
  const isUserSite = Boolean(account) || slug !== 'chu-re-va-co-dau';

  return {
    title: `${title}${guestText}`,
    description,
    ...(isUserSite ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      title: `${title}${guestText}`,
      description,
      images: [{ url: coverImage, width: 1200, height: 630, alt: title }],
    },
  };
}

export default async function PublicWeddingView({
  slug,
  account,
  search,
}: {
  slug: string;
  account?: string;
  search: PublicWeddingSearch;
}) {
  const guestName = search.to || search.guest || search.khach;
  const role = search.role;
  const showEnvelope = search.envelope === '1' || search.envelope === 'true' || Boolean(search.to);

  if (!account && slug === 'chu-re-va-co-dau') {
    const { adminPresets, allPresets } = await loadDemoTemplateList();
    const requestedTpl = search.template?.trim().toLowerCase();
    const matchedPreset = requestedTpl
      ? allPresets.find(
          (p) => p.slug.toLowerCase() === requestedTpl || p.id.toLowerCase() === requestedTpl
        )
      : undefined;

    const selectedPreset =
      matchedPreset ||
      (adminPresets.length > 0
        ? pickDemoPreset(adminPresets)
        : allPresets.length > 0
        ? pickDemoPreset(allPresets)
        : null);

    if (selectedPreset) {
      return (
        <StudioPublicSiteViewer
          key={selectedPreset.slug}
          canvas={{
            width: 500,
            height: 5000,
            background: '#ffffff',
            title: selectedPreset.name,
            status: 'published',
            ...selectedPreset.config,
          }}
          elements={selectedPreset.elements}
          guestName={guestName}
          guestRole={role}
          showEnvelope={showEnvelope}
          siteTitle={selectedPreset.name || 'Thiệp Cưới Mẫu Demo'}
          slug="chu-re-va-co-dau"
          demoSwitcher={{
            currentSlug: selectedPreset.slug,
            currentName: selectedPreset.name,
            templates: allPresets.map((p) => ({
              slug: p.slug,
              name: p.name,
              tier: p.tier,
            })),
          }}
        />
      );
    }
    return (
      <>
        {showEnvelope && (
          <EnvelopeOpeningEffect
            guestName={guestName}
            groomName={defaultWeddingData.groom.shortName}
            brideName={defaultWeddingData.bride.shortName}
          />
        )}
        <Suspense
          fallback={
            <div className="min-h-screen bg-stone-900 flex items-center justify-center text-white">
              Đang tải thiệp cưới...
            </div>
          }
        >
          <TemplateRenderer data={defaultWeddingData} guestName={guestName} guestRole={role} />
        </Suspense>
      </>
    );
  }

  if (!account && slug === 'thiep-cuoi-165') {
    const data165 = {
      ...defaultWeddingData,
      templateId: 'save-the-date-cream-gold' as const,
      groom: { ...defaultWeddingData.groom, name: 'Mạn Tiểu Mạn', shortName: 'Tiểu Mạn' },
      bride: { ...defaultWeddingData.bride, name: 'Mei Tiểu Mai', shortName: 'Tiểu Mai' },
      events: [
        {
          id: 'ev-165',
          title: 'Lễ Thành Hôn & Tiệc Cưới',
          date: '2026-12-28',
          time: '12:00',
          locationName: 'Khách sạn LoveStory, Tòa nhà A, Tầng 9, Sảnh tiệc Happiness',
          address: 'Sảnh tiệc Happiness, Tòa nhà A, Tầng 9',
          mapUrl: 'https://maps.google.com',
        },
      ],
    };
    return (
      <>
        {showEnvelope && (
          <EnvelopeOpeningEffect
            guestName={guestName}
            groomName={data165.groom.shortName}
            brideName={data165.bride.shortName}
          />
        )}
        <Suspense
          fallback={
            <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center text-[#8C7355]">
              Đang tải thiệp cưới...
            </div>
          }
        >
          <TemplateRenderer data={data165} guestName={guestName} guestRole={role} />
        </Suspense>
      </>
    );
  }

  if (!account && slug === 'thiep-cuoi-61') {
    return (
      <>
        {showEnvelope && (
          <EnvelopeOpeningEffect
            guestName={guestName}
            groomName={defaultWeddingData.groom.shortName}
            brideName={defaultWeddingData.bride.shortName}
          />
        )}
        <Suspense
          fallback={
            <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center text-[#8C7355]">
              Đang tải thiệp cưới...
            </div>
          }
        >
          <TemplateRenderer
            data={{ ...defaultWeddingData, templateId: 'our-love-begins' }}
            guestName={guestName}
            guestRole={role}
          />
        </Suspense>
      </>
    );
  }

  if (!account && slug === 'thiep-cuoi-39') {
    return (
      <>
        {showEnvelope && (
          <EnvelopeOpeningEffect
            guestName={guestName}
            groomName={defaultWeddingData.groom.shortName}
            brideName={defaultWeddingData.bride.shortName}
          />
        )}
        <Suspense
          fallback={
            <div className="min-h-screen bg-[#590d22] flex items-center justify-center text-rose-200">
              Đang tải thiệp cưới...
            </div>
          }
        >
          <TemplateRenderer
            data={{ ...defaultWeddingData, templateId: 'our-love-story-rose' }}
            guestName={guestName}
            guestRole={role}
          />
        </Suspense>
      </>
    );
  }

  const site = await getSiteByRouteParams(slug, account);

  if (!site) {
    if (!account) {
      const templatePreset = await getStudioTemplateAsync(slug);
      if (templatePreset) {
        const { allPresets } = await loadDemoTemplateList();
        const hasCurrent = allPresets.some(
          (p) => p.slug.toLowerCase() === templatePreset.slug.toLowerCase()
        );
        const switcherList = hasCurrent
          ? allPresets
          : [templatePreset, ...allPresets];

        return (
          <StudioPublicSiteViewer
            key={templatePreset.slug}
            canvas={{
              width: 500,
              height: 5000,
              background: '#ffffff',
              title: templatePreset.name,
              status: 'published',
              ...templatePreset.config,
            }}
            elements={templatePreset.elements}
            guestName={guestName}
            guestRole={role}
            showEnvelope={showEnvelope}
            siteTitle={templatePreset.name}
            slug={slug}
            demoSwitcher={{
              currentSlug: templatePreset.slug,
              currentName: templatePreset.name,
              templates: switcherList.map((p) => ({
                slug: p.slug,
                name: p.name,
                tier: p.tier,
              })),
            }}
          />
        );
      }
    }
    notFound();
  }

  // 1. Protect DRAFT sites: only site owner or ADMIN can preview unpublished drafts
  if (site.status === 'DRAFT') {
    const viewer = await getCurrentUser();
    const canPreviewDraft =
      Boolean(viewer) && (viewer?.id === site.ownerId || viewer?.role === 'ADMIN');

    if (!canPreviewDraft) {
      return (
        <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col items-center justify-center p-6 text-center font-sans">
          <div className="max-w-md w-full bg-stone-900/80 border border-stone-800 p-8 rounded-3xl shadow-2xl backdrop-blur-md space-y-5">
            <div className="w-16 h-16 rounded-full bg-stone-800/80 border border-stone-700 text-stone-300 flex items-center justify-center mx-auto">
              <Lock className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <span className="text-[11px] uppercase tracking-wider text-stone-300 font-bold px-2.5 py-0.5 rounded-full bg-stone-800 border border-stone-700">
                Bản Nháp Chưa Xuất Bản
              </span>
              <h1 className="text-2xl font-serif font-bold text-white pt-1">{site.title}</h1>
              <p className="text-xs text-stone-400 leading-relaxed">
                Thiệp cưới này đang được cặp đôi hoàn thiện và chưa mở công khai. Nếu bạn là chủ sở hữu thiệp, vui lòng đăng nhập để xem trước hoặc bấm xuất bản.
              </p>
            </div>
            <div className="pt-2 flex flex-col gap-2">
              <Link
                href="/login"
                className="w-full py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition-all shadow-md flex items-center justify-center gap-1.5"
              >
                <span>Đăng Nhập Tài Khoản Cặp Đôi</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/"
                className="w-full py-2 text-stone-500 hover:text-stone-300 text-xs transition-colors"
              >
                Về Trang Chủ LoveStory
              </Link>
            </div>
          </div>
        </div>
      );
    }
  }

  // 2. Protect ARCHIVED sites without overwriting ARCHIVED status back to EXPIRED_BACKUP
  if (site.status === 'ARCHIVED') {
    return (
      <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col items-center justify-center p-6 text-center font-sans">
        <div className="max-w-md w-full bg-stone-900/80 border border-stone-800 p-8 rounded-3xl shadow-2xl backdrop-blur-md space-y-5">
          <div className="w-16 h-16 rounded-full bg-stone-800/80 border border-stone-700 text-stone-300 flex items-center justify-center mx-auto">
            <Archive className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <span className="text-[11px] uppercase tracking-wider text-stone-400 font-bold px-2.5 py-0.5 rounded-full bg-stone-800 border border-stone-700">
              Đã Đóng Lưu Trữ (Archived)
            </span>
            <h1 className="text-2xl font-serif font-bold text-white pt-1">{site.title}</h1>
            <p className="text-xs text-stone-400 leading-relaxed">
              Thiệp cưới đã kết thúc thời hạn hiển thị công khai và chuyển vào kho lưu trữ hệ thống LoveStory.
            </p>
          </div>
          <div className="pt-2 flex flex-col gap-2">
            <Link
              href="/login"
              className="w-full py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition-all shadow-md flex items-center justify-center gap-1.5"
            >
              <span>Đăng Nhập Khôi Phục & Gia Hạn</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/"
              className="w-full py-2 text-stone-500 hover:text-stone-300 text-xs transition-colors"
            >
              Về Trang Chủ LoveStory
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 3. Check view limit & active expiration for ACTIVE / EXPIRED_BACKUP sites
  const now = new Date();
  const isViewLimitReached = site.maxViews > 0 && site.viewCount >= site.maxViews;
  const isActiveExpired = site.activeExpiresAt ? now > site.activeExpiresAt : false;
  const isExpired =
    site.status === 'EXPIRED_BACKUP' ||
    (site.status === 'ACTIVE' && (isViewLimitReached || isActiveExpired));

  if (isExpired) {
    const effectiveBackupExpiry =
      site.status === 'ACTIVE'
        ? computeBackupExpiryOnTransition(now)
        : site.backupExpiresAt ?? computeBackupExpiryOnTransition(now);

    if (site.status === 'ACTIVE') {
      const orConditions: Array<Record<string, unknown>> = [{ activeExpiresAt: { lte: now } }];
      if (site.maxViews > 0 && site.viewCount >= site.maxViews) {
        orConditions.push({ maxViews: { gt: 0, lte: site.viewCount } });
      }
      await prisma.site.updateMany({
        where: {
          id: site.id,
          status: 'ACTIVE',
          OR: orConditions,
        },
        data: {
          status: 'EXPIRED_BACKUP',
          backupExpiresAt: effectiveBackupExpiry,
        },
      });
    }

    return renderBackupScreen(site.title, site.viewCount, effectiveBackupExpiry);
  }

  // Only count views on published ACTIVE sites atomically (prevents race past 300-view limit)
  if (site.status === 'ACTIVE') {
    const transitionBackupExpiry = computeBackupExpiryOnTransition(now);
    const updatedRows = await prisma.$queryRaw<
      Array<{ viewCount: number; maxViews: number; status: string; backupExpiresAt: Date | null }>
    >`
      UPDATE "Site"
      SET
        "viewCount" = "viewCount" + 1,
        "status" = CASE
          WHEN "maxViews" > 0 AND "viewCount" + 1 >= "maxViews" THEN 'EXPIRED_BACKUP'
          ELSE "status"
        END,
        "backupExpiresAt" = CASE
          WHEN "maxViews" > 0 AND "viewCount" + 1 >= "maxViews" THEN ${transitionBackupExpiry}
          ELSE "backupExpiresAt"
        END,
        "updatedAt" = ${now}
      WHERE "id" = ${site.id}
        AND "status" = 'ACTIVE'
        AND ("maxViews" <= 0 OR "viewCount" < "maxViews")
        AND ("activeExpiresAt" IS NULL OR "activeExpiresAt" > ${now})
      RETURNING "viewCount", "maxViews", "status", "backupExpiresAt"
    `;

    if (updatedRows.length === 0) {
      return renderBackupScreen(
        site.title,
        site.viewCount,
        site.backupExpiresAt ?? transitionBackupExpiry
      );
    }

    const updatedView = updatedRows[0];
    if (
      updatedView.maxViews > 0 &&
      updatedView.status === 'ACTIVE' &&
      updatedView.viewCount >= Math.ceil(updatedView.maxViews * 0.85) &&
      site.owner
    ) {
      void notifySiteNearViewLimit({
        userId: site.owner.id,
        email: site.owner.email,
        phone: site.owner.phone,
        userName: site.owner.name,
        siteId: site.id,
        siteTitle: site.title,
        slug: site.slug,
        viewCount: updatedView.viewCount,
        maxViews: updatedView.maxViews,
      }).catch(() => {});
    }
  }

  let isStudioDesign = false;
  let studioData: {
    canvas?: Partial<CanvasConfig>;
    elements?: CanvasElement[];
    weddingProfile?: WeddingProfileData;
  } | null = null;
  let parsedData = defaultWeddingData;

  try {
    const rawSource =
      site.status === 'DRAFT' ? site.draftData : site.publishedSnapshot || site.draftData || '{}';
    const raw = JSON.parse(rawSource);
    if (raw && (Array.isArray(raw.elements) || raw.canvas)) {
      isStudioDesign = true;
      studioData = raw;
    } else {
      parsedData = {
        ...defaultWeddingData,
        ...raw,
        groom: { ...defaultWeddingData.groom, ...(raw.groom || {}) },
        bride: { ...defaultWeddingData.bride, ...(raw.bride || {}) },
        music: { ...defaultWeddingData.music, ...(raw.music || {}) },
        events: raw.events || defaultWeddingData.events,
        gallery: raw.gallery || defaultWeddingData.gallery,
        loveStory: raw.loveStory || defaultWeddingData.loveStory,
      };
    }
  } catch (err) {
    console.error('Failed to parse wedding data for site:', site.slug, err);
  }

  const isFreePlan =
    !site.owner ||
    site.owner.plan === 'FREE' ||
    (site.owner.plan === 'ANNUAL_50K' &&
      Boolean(site.owner.planExpiresAt && new Date(site.owner.planExpiresAt) <= now));

  if (isStudioDesign && studioData?.elements) {
    const mergedCanvas: CanvasConfig = {
      width: 500,
      height: 5000,
      background: '#ffffff',
      title: site.title,
      status: site.status === 'DRAFT' ? 'draft' : 'published',
      ...studioData.canvas,
    };

    return (
      <StudioPublicSiteViewer
        canvas={mergedCanvas}
        elements={studioData.elements}
        weddingProfile={studioData.weddingProfile}
        guestName={guestName}
        guestRole={role}
        showEnvelope={showEnvelope}
        siteTitle={site.title}
        slug={site.slug}
        showBrandingBadge={isFreePlan}
      />
    );
  }

  return (
    <>
      {showEnvelope && (
        <EnvelopeOpeningEffect
          guestName={guestName}
          groomName={parsedData.groom.shortName || parsedData.groom.name}
          brideName={parsedData.bride.shortName || parsedData.bride.name}
        />
      )}
      <Suspense
        fallback={
          <div className="min-h-screen bg-stone-900 flex items-center justify-center text-white">
            Đang tải thiệp cưới...
          </div>
        }
      >
        <TemplateRenderer data={parsedData} guestName={guestName} guestRole={role} />
      </Suspense>
      {isFreePlan && <FreeBrandingBadge slug={site.slug} />}
    </>
  );
}
