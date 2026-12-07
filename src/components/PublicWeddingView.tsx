import React, { Suspense, cache } from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import prisma from '@/lib/prisma';
import { defaultWeddingData } from '@/data/defaultWedding';
import { STUDIO_TEMPLATE_PRESETS } from '@/data/studioTemplatePresets';
import { getCustomStudioPresetsAsync } from '@/lib/studioPresetsService';
import TemplateRenderer from '@/components/TemplateRenderer';
import EnvelopeOpeningEffect from '@/components/common/EnvelopeOpeningEffect';
import StudioPublicSiteViewer from '@/components/editor/studio/StudioPublicSiteViewer';
import { getStudioTemplateAsync } from '@/lib/harvestedTemplateConverter';
import { buildScopedDbSlug, getAccountHandle } from '@/lib/siteUrl';
import { Heart, ArrowRight } from 'lucide-react';

export interface PublicWeddingSearch {
  guest?: string;
  role?: string;
  to?: string;
  khach?: string;
  envelope?: string;
}

const getSiteByRouteParams = cache(async (slug: string, account?: string) => {
  if (account) {
    const scopedSlug = buildScopedDbSlug(account, slug);
    const scopedMatch = await prisma.site.findUnique({
      where: { slug: scopedSlug },
      include: {
        owner: { select: { id: true, name: true, email: true, plan: true } },
        template: { select: { id: true, name: true, tier: true } },
      },
    });
    if (scopedMatch) return scopedMatch;

    // Fallback: match un-scoped legacy site owned by this account handle
    const candidates = await prisma.site.findMany({
      where: { slug },
      include: {
        owner: { select: { id: true, name: true, email: true, plan: true } },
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
      owner: { select: { id: true, name: true, email: true, plan: true } },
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
    if (site) {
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
          const firstImg = data.elements.find((e: { type?: string; src?: string }) => e.type === 'image' && e.src);
          if (firstImg?.src) coverImage = firstImg.src;
        }
      } catch {}
    }
  }

  const guestText = guestName ? ` - Kính mời ${guestName}` : '';

  return {
    title: `${title}${guestText}`,
    description,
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
    try {
      const adminPresets = await getCustomStudioPresetsAsync();
      if (adminPresets.length > 0) {
        const picked = adminPresets[Math.floor(Math.random() * adminPresets.length)];
        if (Array.isArray(picked.elements) && picked.elements.length > 0) {
          return (
            <StudioPublicSiteViewer
              canvas={{
                width: 500,
                height: 5000,
                background: '#ffffff',
                title: picked.name,
                status: 'published',
                ...picked.config,
              }}
              elements={picked.elements}
              guestName={guestName}
              guestRole={role}
              showEnvelope={showEnvelope}
              siteTitle={picked.name || 'Thiệp Cưới Mẫu Demo'}
              slug="chu-re-va-co-dau"
            />
          );
        }
      }
    } catch {
      // Fallback to static presets if DB query fails
    }

    if (STUDIO_TEMPLATE_PRESETS.length > 0) {
      const randomPreset =
        STUDIO_TEMPLATE_PRESETS[Math.floor(Math.random() * STUDIO_TEMPLATE_PRESETS.length)];
      return (
        <StudioPublicSiteViewer
          canvas={{
            width: 500,
            height: 5000,
            background: '#ffffff',
            title: randomPreset.name,
            status: 'published',
            ...randomPreset.config,
          }}
          elements={randomPreset.elements}
          guestName={guestName}
          guestRole={role}
          showEnvelope={showEnvelope}
          siteTitle={randomPreset.name || 'Thiệp Cưới Mẫu Demo'}
          slug="chu-re-va-co-dau"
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
        <Suspense fallback={<div className="min-h-screen bg-stone-900 flex items-center justify-center text-white">Đang tải thiệp cưới...</div>}>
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
        <Suspense fallback={<div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center text-[#8C7355]">Đang tải thiệp cưới...</div>}>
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
        <Suspense fallback={<div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center text-[#8C7355]">Đang tải thiệp cưới...</div>}>
          <TemplateRenderer data={{ ...defaultWeddingData, templateId: 'our-love-begins' }} guestName={guestName} guestRole={role} />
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
        <Suspense fallback={<div className="min-h-screen bg-[#590d22] flex items-center justify-center text-rose-200">Đang tải thiệp cưới...</div>}>
          <TemplateRenderer data={{ ...defaultWeddingData, templateId: 'our-love-story-rose' }} guestName={guestName} guestRole={role} />
        </Suspense>
      </>
    );
  }

  const site = await getSiteByRouteParams(slug, account);

  if (!site) {
    if (!account) {
      const templatePreset = await getStudioTemplateAsync(slug);
      if (templatePreset) {
        return (
          <StudioPublicSiteViewer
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
          />
        );
      }
    }
    notFound();
  }

  const now = new Date();
  const isViewLimitReached = site.maxViews > 0 && site.viewCount >= site.maxViews;
  const isActiveExpired = site.activeExpiresAt ? now > site.activeExpiresAt : false;
  const isExpired = site.status === 'EXPIRED_BACKUP' || isViewLimitReached || isActiveExpired;

  if (isExpired) {
    if (site.status !== 'EXPIRED_BACKUP') {
      await prisma.site.update({
        where: { id: site.id },
        data: { status: 'EXPIRED_BACKUP' },
      });
    }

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
            <h1 className="text-2xl font-serif font-bold text-white pt-1">{site.title}</h1>
            <p className="text-xs text-stone-400 leading-relaxed">
              Sự kiện cưới đã diễn ra viên mãn và đong đầy yêu thương. Cảm ơn tất cả người thân, bạn bè và quý khách đã gửi những lời chúc phúc ngọt ngào nhất!
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-stone-950/70 border border-stone-800/80 text-left text-xs space-y-1.5 text-stone-400">
            <div className="flex items-center justify-between text-[11px]">
              <span>Lượt xem đã ghi nhận:</span>
              <span className="font-bold text-stone-200">{site.viewCount} lượt</span>
            </div>
            {site.backupExpiresAt && (
              <div className="flex items-center justify-between text-[11px]">
                <span>Hạn lưu trữ backup trong DB:</span>
                <span className="font-semibold text-amber-400">
                  {new Date(site.backupExpiresAt).toLocaleDateString('vi-VN')}
                </span>
              </div>
            )}
          </div>

          <div className="pt-2 flex flex-col gap-2">
            <Link
              href="/login"
              className="w-full py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition-all shadow-md flex items-center justify-center gap-1.5"
            >
              <span>Dành Cho Cặp Đôi (Đăng Nhập Gia Hạn)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link href="/" className="w-full py-2 text-stone-500 hover:text-stone-300 text-xs transition-colors">
              Về Trang Chủ LoveStory
            </Link>
          </div>
        </div>
      </div>
    );
  }

  await prisma.site.update({
    where: { id: site.id },
    data: {
      viewCount: { increment: 1 },
      ...(site.maxViews > 0 && site.viewCount + 1 >= site.maxViews ? { status: 'EXPIRED_BACKUP' } : {}),
    },
  });

  let isStudioDesign = false;
  let studioData: { canvas?: any; elements?: any[]; weddingProfile?: any } | null = null;
  let parsedData = defaultWeddingData;

  try {
    const raw = JSON.parse(site.publishedSnapshot || site.draftData || '{}');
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

  if (isStudioDesign && studioData?.elements) {
    return (
      <StudioPublicSiteViewer
        canvas={studioData.canvas || { width: 500, height: 5000, background: '#ffffff', title: site.title }}
        elements={studioData.elements}
        weddingProfile={studioData.weddingProfile}
        guestName={guestName}
        guestRole={role}
        showEnvelope={showEnvelope}
        siteTitle={site.title}
        slug={site.slug}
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
      <Suspense fallback={<div className="min-h-screen bg-stone-900 flex items-center justify-center text-white">Đang tải thiệp cưới...</div>}>
        <TemplateRenderer data={parsedData} guestName={guestName} guestRole={role} />
      </Suspense>
    </>
  );
}
