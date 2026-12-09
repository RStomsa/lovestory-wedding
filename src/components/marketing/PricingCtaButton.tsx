'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import type { OrderType } from '@/lib/payments/config';

interface Props {
  orderType: OrderType;
  label: string;
  className?: string;
}

export default function PricingCtaButton({ orderType, label, className }: Props) {
  const { user, openUpgradeModal } = useAuth();
  const router = useRouter();

  const handleClick = () => {
    if (user) {
      openUpgradeModal({ defaultType: orderType });
      return;
    }
    const target = `/dashboard?upgrade=1&type=${encodeURIComponent(orderType)}`;
    router.push(`/login?redirect=${encodeURIComponent(target)}`);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={
        className ||
        'w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold text-center transition-colors cursor-pointer'
      }
    >
      {label}
    </button>
  );
}
