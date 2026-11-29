import React from 'react';
import { Metadata } from 'next';
import PublicWeddingView, {
  buildPublicWeddingMetadata,
  type PublicWeddingSearch,
} from '@/components/PublicWeddingView';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<PublicWeddingSearch>;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  const search = await searchParams;
  return buildPublicWeddingMetadata({ slug, search });
}

export default async function PublicWeddingPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const search = await searchParams;
  return <PublicWeddingView slug={slug} search={search} />;
}
