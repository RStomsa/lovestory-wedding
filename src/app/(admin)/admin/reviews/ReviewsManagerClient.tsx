'use client';

import React, { useState } from 'react';
import { Star, Check, X, Trash2, MessageSquareHeart } from 'lucide-react';

interface ReviewRow {
  id: string;
  userId: string;
  rating: number;
  content: string;
  displayName: string;
  status: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
}

export default function ReviewsManagerClient({ initialReviews }: { initialReviews: ReviewRow[] }) {
  const [reviews, setReviews] = useState<ReviewRow[]>(initialReviews);

  const handleStatus = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    const res = await fetch(`/api/admin/reviews/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Xóa đánh giá này?')) return;
    const res = await fetch(`/api/admin/reviews/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setReviews((prev) => prev.filter((r) => r.id !== id));
    }
  };

  if (reviews.length === 0) {
    return (
      <div className="p-12 rounded-2xl bg-white border border-stone-200/90 text-center text-xs text-stone-500 space-y-2">
        <MessageSquareHeart className="w-7 h-7 mx-auto text-stone-300" />
        <p className="font-medium text-stone-700">Chưa có đánh giá nào từ khách hàng trong cơ sở dữ liệu.</p>
        <p>Người dùng có thiệp đang hoạt động có thể gửi đánh giá ngay trong trang Dashboard của họ.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {reviews.map((r) => (
        <div
          key={r.id}
          className="p-5 rounded-2xl bg-white border border-stone-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="font-bold text-sm text-stone-900">{r.displayName}</span>
              <span className="text-[11px] font-mono text-stone-500">{r.user.email}</span>
              <span className="inline-flex items-center gap-0.5 text-amber-500">
                {Array.from({ length: r.rating }).map((_, idx) => (
                  <Star key={idx} className="w-3.5 h-3.5 fill-amber-400" />
                ))}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                  r.status === 'APPROVED'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : r.status === 'REJECTED'
                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200'
                }`}
              >
                {r.status}
              </span>
            </div>
            <p className="text-xs text-stone-700 leading-relaxed">{r.content}</p>
            <p className="text-[10px] text-stone-400">
              {new Date(r.createdAt).toLocaleString('vi-VN')}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {r.status !== 'APPROVED' && (
              <button
                type="button"
                onClick={() => handleStatus(r.id, 'APPROVED')}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" /> Duyệt hiển thị
              </button>
            )}
            {r.status !== 'REJECTED' && (
              <button
                type="button"
                onClick={() => handleStatus(r.id, 'REJECTED')}
                className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" /> Ẩn
              </button>
            )}
            <button
              type="button"
              onClick={() => handleDelete(r.id)}
              className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 cursor-pointer"
              title="Xóa"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
