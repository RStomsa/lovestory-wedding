'use client';

import React, { useState } from 'react';
import { Tag, Plus, Trash2, CheckCircle2, PauseCircle, AlertCircle } from 'lucide-react';

interface CouponRow {
  id: string;
  code: string;
  description: string | null;
  partnerName: string | null;
  discountType: string;
  discountValue: number;
  maxUses: number | null;
  usedCount: number;
  appliesTo: string;
  expiresAt: string | null;
  isActive: boolean;
  createdAt: string;
  paidCount: number;
  paidRevenue: number;
}

export default function CouponsManagerClient({ initialCoupons }: { initialCoupons: CouponRow[] }) {
  const [coupons, setCoupons] = useState<CouponRow[]>(initialCoupons);
  const [code, setCode] = useState('');
  const [partnerName, setPartnerName] = useState('');
  const [description, setDescription] = useState('');
  const [discountType, setDiscountType] = useState<'PERCENT' | 'FIXED'>('PERCENT');
  const [discountValue, setDiscountValue] = useState('15');
  const [appliesTo, setAppliesTo] = useState('ALL');
  const [maxUses, setMaxUses] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          partnerName: partnerName.trim() || null,
          description: description.trim() || null,
          discountType,
          discountValue: Number(discountValue),
          appliesTo,
          maxUses: maxUses ? Number(maxUses) : null,
          expiresAt: expiresAt || null,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Tạo mã thất bại');
      }
      setCoupons((prev) => [data.coupon, ...prev]);
      setCode('');
      setPartnerName('');
      setDescription('');
      setMaxUses('');
      setExpiresAt('');
      setFeedback({ text: `Đã tạo mã ${data.coupon.code}`, type: 'success' });
    } catch (err: unknown) {
      setFeedback({
        text: err instanceof Error ? err.message : 'Lỗi tạo mã giảm giá',
        type: 'error',
      });
    } finally {
      setIsCreating(false);
    }
  };

  const handleToggle = async (c: CouponRow) => {
    const res = await fetch(`/api/admin/coupons/${c.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !c.isActive }),
    });
    if (res.ok) {
      setCoupons((prev) =>
        prev.map((row) => (row.id === c.id ? { ...row, isActive: !c.isActive } : row))
      );
    }
  };

  const handleDelete = async (c: CouponRow) => {
    if (!confirm(`Xóa mã giảm giá ${c.code}?`)) return;
    const res = await fetch(`/api/admin/coupons/${c.id}`, { method: 'DELETE' });
    if (res.ok) {
      setCoupons((prev) => prev.filter((row) => row.id !== c.id));
    }
  };

  return (
    <div className="space-y-6">
      {/* Create Form */}
      <form
        onSubmit={handleCreate}
        className="p-6 rounded-2xl bg-white border border-stone-200/90 shadow-xs space-y-4"
      >
        <div className="flex items-center gap-2 text-sm font-bold text-stone-900">
          <Plus className="w-4 h-4 text-rose-600" />
          <span>Tạo Mã Giảm Giá / Đối Tác Mới</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="block font-medium text-stone-600 mb-1">Mã giảm giá *</label>
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="VD: STUDIO_LAN15"
              className="w-full px-3 py-2 rounded-xl border border-stone-200 font-mono uppercase"
            />
          </div>
          <div>
            <label className="block font-medium text-stone-600 mb-1">Tên đối tác (Studio/Nhà hàng)</label>
            <input
              type="text"
              value={partnerName}
              onChange={(e) => setPartnerName(e.target.value)}
              placeholder="VD: Áo Cưới Lan Anh"
              className="w-full px-3 py-2 rounded-xl border border-stone-200"
            />
          </div>
          <div>
            <label className="block font-medium text-stone-600 mb-1">Loại &amp; Giá trị giảm *</label>
            <div className="flex gap-1.5">
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value as 'PERCENT' | 'FIXED')}
                className="px-2.5 py-2 rounded-xl border border-stone-200 bg-white"
              >
                <option value="PERCENT">%</option>
                <option value="FIXED">VNĐ</option>
              </select>
              <input
                type="number"
                required
                min={1}
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-stone-200"
              />
            </div>
          </div>
          <div>
            <label className="block font-medium text-stone-600 mb-1">Áp dụng cho</label>
            <select
              value={appliesTo}
              onChange={(e) => setAppliesTo(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white"
            >
              <option value="ALL">Tất cả gói &amp; dịch vụ</option>
              <option value="PLAN_PREMIUM_399K">Gói Thiệp Xinh (399k)</option>
              <option value="PLAN_COMPLETE_899K">Gói Trọn Vẹn (899k)</option>
              <option value="PLAN_FULLSERVICE_1990K">Gói Trọn Gói (1.990k)</option>
              <option value="SINGLE_TEMPLATE_VIP">Mua lẻ Template VIP</option>
              <option value="ADDON">Dịch vụ thêm (Add-ons)</option>
              <option value="PLAN_LIFETIME_VIP_200K">Gói cũ VIP Trọn Đời (200k)</option>
              <option value="PLAN_ANNUAL_50K">Gói cũ Chuẩn 1 Năm (50k)</option>
            </select>
          </div>
          <div>
            <label className="block font-medium text-stone-600 mb-1">Số lượt tối đa (để trống = không GH)</label>
            <input
              type="number"
              min={1}
              value={maxUses}
              onChange={(e) => setMaxUses(e.target.value)}
              placeholder="Không giới hạn"
              className="w-full px-3 py-2 rounded-xl border border-stone-200"
            />
          </div>
          <div>
            <label className="block font-medium text-stone-600 mb-1">Ngày hết hạn</label>
            <input
              type="date"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-medium text-stone-600 mb-1">Ghi chú</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="VD: Ưu đãi khách chụp ảnh mùa cưới"
                className="flex-1 px-3 py-2 rounded-xl border border-stone-200"
              />
              <button
                type="submit"
                disabled={isCreating}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold shrink-0 disabled:opacity-50 cursor-pointer"
              >
                {isCreating ? 'Đang tạo...' : 'Tạo Mã'}
              </button>
            </div>
          </div>
        </div>

        {feedback && (
          <div
            className={`p-3 rounded-xl text-xs flex items-center gap-2 border ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}
      </form>

      {/* Coupons List */}
      <div className="rounded-2xl bg-white border border-stone-200/90 overflow-hidden shadow-xs">
        {coupons.length === 0 ? (
          <div className="p-12 text-center text-xs text-stone-500 space-y-2">
            <Tag className="w-7 h-7 mx-auto text-stone-300" />
            <p className="font-medium text-stone-700">Chưa có mã giảm giá nào trong cơ sở dữ liệu.</p>
            <p>Hãy tạo mã đầu tiên phía trên để gửi cho đối tác hoặc chạy chương trình ưu đãi.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50 text-stone-600 text-[11px]">
                  <th className="py-3 px-4">Mã</th>
                  <th className="py-3 px-4">Đối tác / Mô tả</th>
                  <th className="py-3 px-4">Mức giảm</th>
                  <th className="py-3 px-4">Phạm vi</th>
                  <th className="py-3 px-4">Lượt dùng / Đơn PAID</th>
                  <th className="py-3 px-4">Doanh thu PAID</th>
                  <th className="py-3 px-4">Trạng thái</th>
                  <th className="py-3 px-4 text-right">Tác vụ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {coupons.map((c) => (
                  <tr key={c.id} className="hover:bg-stone-50/70">
                    <td className="py-3 px-4 font-mono font-bold text-stone-900">{c.code}</td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-stone-800">{c.partnerName || '—'}</div>
                      {c.description && <div className="text-[11px] text-stone-500">{c.description}</div>}
                    </td>
                    <td className="py-3 px-4 font-semibold text-rose-600">
                      {c.discountType === 'PERCENT'
                        ? `${c.discountValue}%`
                        : `${c.discountValue.toLocaleString('vi-VN')} đ`}
                    </td>
                    <td className="py-3 px-4 text-[11px] font-mono text-stone-600">{c.appliesTo}</td>
                    <td className="py-3 px-4 font-mono">
                      {c.usedCount}
                      {c.maxUses !== null ? ` / ${c.maxUses}` : ' / ∞'} ({c.paidCount} PAID)
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold text-emerald-700">
                      {c.paidRevenue.toLocaleString('vi-VN')} đ
                    </td>
                    <td className="py-3 px-4">
                      {c.isActive ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-medium">
                          <CheckCircle2 className="w-3 h-3" /> Đang bật
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 border border-stone-200 text-[10px] font-medium">
                          <PauseCircle className="w-3 h-3" /> Tạm ngưng
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => handleToggle(c)}
                        className="px-2.5 py-1 rounded-lg border border-stone-200 hover:bg-stone-100 text-[11px] font-medium cursor-pointer"
                      >
                        {c.isActive ? 'Tắt' : 'Bật'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(c)}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 inline-flex items-center cursor-pointer"
                        title="Xóa mã"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
