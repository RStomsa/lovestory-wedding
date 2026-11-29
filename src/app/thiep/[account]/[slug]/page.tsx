import React from 'react';
import { Metadata } from 'next';
import PublicWeddingView, {
  buildPublicWeddingMetadata,
  type PublicWeddingSearch,
} from '@/components/PublicWeddingView';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ account: string; slug: string }>;
  searchParams: Promise<PublicWeddingSearch>;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { account, slug } = await params;
  const search = await searchParams;
  return buildPublicWeddingMetadata({ account, slug, search });
}

export default async function AccountScopedWeddingPage({ params, searchParams }: Props) {
  const { account, slug } = await params;
  const search = await searchParams;
  return <PublicWeddingView account={account} slug={slug} search={search} />;
}
