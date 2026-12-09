import React from 'react';
import Link from 'next/link';
import { Heart } from 'lucide-react';

interface Props {
  slug: string;
  dark?: boolean;
}

export default function FreeBrandingBadge({ slug, dark = false }: Props) {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || '').replace(/\/$/, '');
  const href = `${baseUrl}/?utm_source=wedding_site&utm_medium=badge&utm_campaign=${encodeURIComponent(
    slug || 'demo'
  )}`;

  return (
    <footer
      className={`w-full py-6 px-4 text-center text-xs font-sans z-20 flex flex-col items-center gap-1.5 border-t pb-[max(1.5rem,env(safe-area-inset-bottom))] ${
        dark
          ? 'border-stone-900 bg-stone-950 text-stone-400'
          : 'border-stone-200/80 bg-white/95 text-stone-600'
      }`}
    >
      <div
        className={`flex items-center gap-1.5 font-serif font-bold text-sm ${
          dark ? 'text-stone-200' : 'text-stone-800'
        }`}
      >
        <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 shrink-0" />
        <span>LoveStory</span>
      </div>
      <Link
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={`text-[11px] font-medium hover:underline transition-colors px-4 ${
          dark ? 'text-rose-400 hover:text-rose-300' : 'text-rose-600 hover:text-rose-700'
        }`}
      >
        Thiệp cưới được tạo bởi LoveStory — Tạo thiệp miễn phí
      </Link>
    </footer>
  );
}
