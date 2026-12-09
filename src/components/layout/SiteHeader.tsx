'use client';

import React from 'react';
import Link from 'next/link';
import { Heart, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import UserDropdown from '@/components/auth/UserDropdown';
import { useAuth } from '@/context/AuthContext';

export default function SiteHeader() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  return (
    <nav className="fixed top-0 inset-x-0 h-16 bg-white/85 dark:bg-stone-900/85 backdrop-blur-md border-b border-stone-200/70 dark:border-stone-800 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-4">
        <Link href="/" className="font-serif text-xl sm:text-2xl font-bold text-rose-600 flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-xl bg-rose-600 flex items-center justify-center shadow-sm">
            <Heart className="w-4 h-4 text-white fill-white" />
          </div>
          <span>LoveStory</span>
        </Link>

        <div className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-600 dark:text-stone-300">
          <Link href="/templates" className="hover:text-rose-600 transition-colors">
            Kho Giao Diện
          </Link>
          <Link href="/bang-gia" className="hover:text-rose-600 transition-colors">
            Bảng Giá
          </Link>
          <Link href="/faq" className="hover:text-rose-600 transition-colors">
            FAQ
          </Link>
          <Link href="/blog" className="hover:text-rose-600 transition-colors">
            Blog Cưới
          </Link>
          <Link href="/chu-re-va-co-dau" className="text-rose-600 hover:underline">
            Xem Thiệp Demo
          </Link>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          {isAdmin && (
            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-md shadow-purple-600/20 transition-all active:scale-95"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin</span>
            </Link>
          )}
          {user && (
            <Link
              href="/dashboard"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-xs font-semibold transition-all active:scale-95"
            >
              <Sparkles className="w-3.5 h-3.5 text-rose-500" />
              <span>Bảng Điều Khiển</span>
            </Link>
          )}
          <UserDropdown variant="navbar" />
          <Link
            href="/templates"
            className="hidden sm:flex px-4 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-700 hover:to-amber-700 text-white text-xs font-semibold shadow-md shadow-rose-600/20 items-center gap-1.5 transition-transform active:scale-95"
          >
            <span>Chọn Mẫu Thiệp</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </nav>
  );
}
