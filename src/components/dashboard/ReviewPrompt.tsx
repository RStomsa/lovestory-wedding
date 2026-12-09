'use client';

import React, { useEffect, useState } from 'react';
import { Gift, Copy, Check, Star, Send, CheckCircle2 } from 'lucide-react';

interface Props {
  hasActiveSite: boolean;
  userName: string;
}

interface ExistingReview {
  id: string;
  rating: number;
  content: string;
  displayName: string;
  status: string;
}

export default function ReviewPrompt({ hasActiveSite, userName }: Props) {
  const [referralCode, setReferralCode] = useState<string | null>(null);
  const [referralCount, setReferralCount] = useState<number>(0);
  const [copiedRef, setCopiedRef] = useState(false);

  const [existingReview, setExistingReview] = useState<ExistingReview | null>(null);
  const [rating, setRating] = useState(5);
  const [displayName, setDisplayName] = useState(userName || '');
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    fetch('/api/referral')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.success) {
          setReferralCode(d.referralCode || null);
          setReferralCount(d.referralCount || 0);
        }
      })
      .catch(() => {});

    if (hasActiveSite) {
      fetch('/api/reviews?mine=1')
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.review) {
            setExistingReview(d.review);
            setRating(d.review.rating);
            setDisplayName(d.review.displayName);
            setContent(d.review.content);
          }
        })
        .catch(() => {});
    }
  }, [hasActiveSite]);

  const handleCopyRef = () => {
    if (!referralCode) return;
    navigator.clipboard.writeText(referralCode);
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2000);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating, displayName, content }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Không thể gửi đánh giá');
      }
      setExistingReview(data.review);
      setFeedback({
        text: 'Cảm ơn bạn! Đánh giá đã được ghi nhận và đang chờ duyệt hiển thị.',
        type: 'success',
      });
    } catch (err: unknown) {
      setFeedback({
        text: err instanceof Error ? err.message : 'Lỗi gửi đánh giá',
        type: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4">
      {/* Referral Code Card */}
      <div className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-stone-900 dark:text-white">
            <div className="w-8 h-8 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 flex items-center justify-center">
              <Gift className="w-4 h-4" />
            </div>
            <span>Mã Giới Thiệu Bạn Bè (Giảm 10%)</span>
          </div>
          <span className="text-[11px] font-medium text-stone-500">
            Đã giới thiệu: <strong>{referralCount}</strong>
          </span>
        </div>

        <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
          Gửi mã giới thiệu bên dưới cho bạn bè sắp cưới — họ sẽ được giảm ngay <strong>10%</strong> khi nâng cấp gói hoặc mua dịch vụ trên LoveStory.
        </p>

        <div className="flex items-center gap-2">
          <div className="flex-1 px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-mono text-sm font-bold text-rose-600 tracking-wider">
            {referralCode || 'Đang tạo mã...'}
          </div>
          <button
            type="button"
            disabled={!referralCode}
            onClick={handleCopyRef}
            className="px-4 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
          >
            {copiedRef ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedRef ? 'Đã chép' : 'Sao chép'}</span>
          </button>
        </div>
      </div>

      {/* Customer Review Form */}
      <div className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-stone-900 dark:text-white">
            <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
            <span>Chia Sẻ Cảm Nhận Của Bạn</span>
          </div>
          {existingReview && (
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                existingReview.status === 'APPROVED'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}
            >
              {existingReview.status === 'APPROVED' ? 'Đã duyệt hiển thị' : 'Đang chờ duyệt'}
            </span>
          )}
        </div>

        {!hasActiveSite ? (
          <p className="text-xs text-stone-500 leading-relaxed">
            Sau khi xuất bản ít nhất 1 thiệp cưới công khai, bạn có thể viết đánh giá trải nghiệm thực tế tại đây.
          </p>
        ) : (
          <form onSubmit={handleSubmitReview} className="space-y-3 text-xs">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-0.5 cursor-pointer"
                    aria-label={`${star} sao`}
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= rating ? 'text-amber-400 fill-amber-400' : 'text-stone-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Tên hiển thị (VD: Tuấn & Dương)"
                className="flex-1 px-3 py-1.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-xs"
              />
            </div>

            <textarea
              rows={2}
              required
              minLength={10}
              maxLength={600}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Trải nghiệm tạo thiệp và gửi mời khách của bạn như thế nào? (tối thiểu 10 ký tự)"
              className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-xs"
            />

            {feedback && (
              <div
                className={`text-[11px] flex items-center gap-1.5 ${
                  feedback.type === 'success' ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{feedback.text}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{existingReview ? 'Cập Nhật Đánh Giá' : 'Gửi Đánh Giá'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
