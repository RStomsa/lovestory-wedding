'use client';

import React, { useRef, useState } from 'react';
import {
  Plus,
  Image as ImageIcon,
  Type,
  Palette,
  Calendar,
  Sparkles,
  PaintBucket,
  Edit3,
  Check,
  Copy,
  Trash2,
  Layers,
  Wand2,
  Sliders,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Bold,
  Italic,
  FlipHorizontal,
  FolderOpen,
  Eye,
  Crop,
  UserCheck,
  LayoutTemplate,
  Mail,
} from 'lucide-react';
import { useStudioStore } from './studioStore';
import { useAuth } from '@/context/AuthContext';
import { removeImageBackgroundClient, type BgRemovalProgress } from '@/lib/clientAiBackgroundRemoval';

export default function StudioMobileBottomBar() {
  const { isAdmin } = useAuth();
  const {
    elements,
    selectedId,
    selectElement,
    updateElement,
    duplicateElement,
    removeElement,
    bringToFront,
    sendToBack,
    setActiveMobileSheet,
    croppingElementId,
    setCroppingElementId,
    setProfileModalOpen,
    setAiDesignerModalOpen,
    promoteImageToCardBackground,
    weddingProfile,
    canvas,
  } = useStudioStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const selectedEl = elements.find((e) => e.id === selectedId);
  const [bgRemovalProgress, setBgRemovalProgress] = useState<BgRemovalProgress | null>(null);

  const handleRemoveBackground = async () => {
    if (!selectedEl || selectedEl.type !== 'image' || !selectedEl.src) return;
    try {
      const cutOutDataUrl = await removeImageBackgroundClient(selectedEl.src, (p) => {
        setBgRemovalProgress(p);
      });
      updateElement(selectedEl.id, { src: cutOutDataUrl, isCutout: true, borderRadius: 0 }, true);
    } catch {
      alert('Không thể tách nền ảnh này. Vui lòng thử lại với ảnh rõ nét hơn!');
    } finally {
      setBgRemovalProgress(null);
    }
  };

  const handleMobilePhotoPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      if (selectedEl && selectedEl.type === 'image') {
        updateElement(selectedEl.id, { src: dataUrl }, true);
      } else {
        // Add new image to center of canvas
        const canvasNode = document.getElementById('studio-main-canvas');
        const scrollContainer = canvasNode?.parentElement?.parentElement;
        const currentY = scrollContainer?.scrollTop ? Math.round(scrollContainer.scrollTop + 180) : 300;
        useStudioStore.getState().addElement({
          type: 'image',
          x: 40,
          y: currentY,
          width: 420,
          height: 480,
          rotation: 0,
          opacity: 1,
          src: dataUrl,
          borderRadius: 20,
          objectFit: 'cover',
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="md:hidden shrink-0 w-full z-40 bg-white/95 dark:bg-stone-900/95 backdrop-blur-md border-t border-stone-200 dark:border-stone-800 shadow-2xl safe-area-bottom select-none">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleMobilePhotoPick}
        accept="image/*"
        className="hidden"
      />

      {/* =========================================================================
          MODE A: NO ELEMENT SELECTED -> GENERAL MOBILE TOOLS (CANVA STYLE)
      ========================================================================= */}
      {!selectedEl ? (
        <div className="flex items-center gap-1.5 px-3 py-2 overflow-x-auto no-scrollbar">
          {/* ⚡ Express Wedding Customizer (Thay nhanh thông tin & ảnh 1-chạm) */}
          <button
            onClick={() => setActiveMobileSheet('quick-setup')}
            className="flex-shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-gradient-to-r from-rose-600 via-pink-600 to-amber-500 text-white font-bold text-xs shadow-md shadow-rose-500/25 active:scale-95 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-200 animate-pulse" />
            <span>Thay nhanh thiệp</span>
          </button>

          {/* 🎨 Kho Mẫu Thiệp Cưới (Duyệt & Đổi Mẫu Khác Trực Tiếp) */}
          <button
            onClick={() => setActiveMobileSheet('templates')}
            className="flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300 border border-rose-200 dark:border-rose-800 font-bold text-xs active:scale-95 transition-all"
          >
            <LayoutTemplate className="w-3.5 h-3.5 text-rose-500" />
            <span>Kho mẫu</span>
          </button>

          {/* ✉️ Bìa & Hiệu Ứng Mở Thiệp Cưới */}
          <button
            onClick={() => setActiveMobileSheet('envelope')}
            className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl font-bold text-xs active:scale-95 transition-all ${
              canvas.envelopeCover?.enabled !== false
                ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300'
            }`}
          >
            <Mail className="w-3.5 h-3.5 text-amber-500" />
            <span>Mở thiệp</span>
          </button>

          {/* 🧩 Tiện Ích Cưới (Lịch, Countdown, Bản đồ, QR Bank, RSVP...) */}
          <button
            onClick={() => setActiveMobileSheet('add-widget')}
            className="flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-bold text-xs active:scale-95 transition-all"
          >
            <Calendar className="w-3.5 h-3.5 text-emerald-500" />
            <span>Tiện ích</span>
          </button>

          {/* ✨ Đồ Họa & Sticker (Hoa lá, Chữ Hỷ, Khung...) */}
          <button
            onClick={() => setActiveMobileSheet('add-graphic')}
            className="flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 font-bold text-xs active:scale-95 transition-all"
          >
            <Palette className="w-3.5 h-3.5 text-purple-500" />
            <span>Đồ họa</span>
          </button>

          {/* 🖼️ Quick Photo Replacement Drawer */}
          <button
            onClick={() => setActiveMobileSheet('photos')}
            className="flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 font-bold text-xs active:scale-95 transition-all"
          >
            <ImageIcon className="w-3.5 h-3.5 text-blue-500" />
            <span>Thay ảnh</span>
          </button>

          {/* ✍️ Add Text */}
          <button
            onClick={() => setActiveMobileSheet('add-text')}
            className="flex-shrink-0 flex items-center gap-1 px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 font-medium text-xs hover:bg-stone-200 active:scale-95 transition-all"
          >
            <Type className="w-3.5 h-3.5 text-amber-600" />
            <span>Văn bản</span>
          </button>

          {/* + Big Add Button (Tất cả thành phần) */}
          <button
            onClick={() => setActiveMobileSheet('add')}
            className="flex-shrink-0 flex items-center gap-1 px-3 py-2 rounded-xl bg-stone-900 text-white font-medium text-xs shadow-xs active:scale-95 transition-transform"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Thêm khác</span>
          </button>

          {/* Wedding Profile Quick Fill */}
          <button
            onClick={() => setProfileModalOpen(true)}
            className={`flex-shrink-0 flex items-center gap-1 px-3 py-2 rounded-xl font-semibold text-xs active:scale-95 transition-all ${
              weddingProfile.isLinked
                ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5 text-rose-500" />
            <span>Hồ sơ cưới</span>
          </button>

          {/* AI Designer (Admin-only) */}
          {isAdmin && (
            <button
              onClick={() => setAiDesignerModalOpen(true)}
              className="flex-shrink-0 flex items-center gap-1 px-3 py-2 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 font-semibold text-xs active:scale-95 transition-all"
            >
              <Sparkles className="w-3.5 h-3.5 text-purple-500" />
              <span>AI Thiết kế</span>
            </button>
          )}

          {/* Falling Effects */}
          <button
            onClick={() => setActiveMobileSheet('effects')}
            className="flex-shrink-0 flex items-center gap-1 px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 font-medium text-xs hover:bg-stone-200 active:scale-95 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-rose-500" />
            <span>Hiệu ứng</span>
          </button>

          {/* Background */}
          <button
            onClick={() => setActiveMobileSheet('background')}
            className="flex-shrink-0 flex items-center gap-1 px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 font-medium text-xs hover:bg-stone-200 active:scale-95 transition-all"
          >
            <PaintBucket className="w-3.5 h-3.5 text-teal-500" />
            <span>Màu nền</span>
          </button>

          {/* Live Guest Preview */}
          <button
            onClick={() => setActiveMobileSheet('preview')}
            className="flex-shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 text-white font-bold text-xs active:scale-95 transition-all shadow-xs"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Xem trước</span>
          </button>
        </div>
      ) : (
        /* =========================================================================
            MODE B: ELEMENT SELECTED -> CONTEXTUAL MOBILE ACTION STRIP (CANVA STYLE)
        ========================================================================= */
        <div className="flex items-center justify-between px-2 py-1.5 gap-2">
          {/* Scrollable Action Buttons */}
          <div className="flex-1 flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            {/* 1. TEXT ACTIONS */}
            {selectedEl.type === 'text' && (
              <>
                <button
                  onClick={() => setActiveMobileSheet('edit-text')}
                  className="flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 font-bold text-xs border border-rose-200 dark:border-rose-800 active:scale-95"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Sửa chữ</span>
                </button>

                <button
                  onClick={() => setActiveMobileSheet('font')}
                  className="flex-shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 text-xs font-medium active:scale-95"
                >
                  <Type className="w-3.5 h-3.5 text-stone-500" />
                  <span className="truncate max-w-[80px]">{selectedEl.fontFamily || 'Phông chữ'}</span>
                </button>

                <button
                  onClick={() => setActiveMobileSheet('fontSize')}
                  className="flex-shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 text-xs font-mono font-medium active:scale-95"
                >
                  <span>{selectedEl.fontSize || 16}px</span>
                </button>

                <button
                  onClick={() => setActiveMobileSheet('color')}
                  className="flex-shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 text-xs font-medium active:scale-95"
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-stone-300 shadow-2xs"
                    style={{ backgroundColor: selectedEl.color || '#000' }}
                  />
                  <span>Màu</span>
                </button>

                {/* Alignment cycle */}
                <button
                  onClick={() => {
                    const aligns: ('left' | 'center' | 'right')[] = ['left', 'center', 'right'];
                    const nextIdx = (aligns.indexOf(selectedEl.textAlign || 'center') + 1) % aligns.length;
                    updateElement(selectedEl.id, { textAlign: aligns[nextIdx] }, true);
                  }}
                  className="flex-shrink-0 p-2 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 active:scale-95"
                  title="Căn lề"
                >
                  {selectedEl.textAlign === 'left' ? (
                    <AlignLeft className="w-3.5 h-3.5" />
                  ) : selectedEl.textAlign === 'right' ? (
                    <AlignRight className="w-3.5 h-3.5" />
                  ) : (
                    <AlignCenter className="w-3.5 h-3.5" />
                  )}
                </button>

                {/* Bold toggle */}
                <button
                  onClick={() =>
                    updateElement(
                      selectedEl.id,
                      { fontWeight: selectedEl.fontWeight === 'bold' ? 'normal' : 'bold' },
                      true
                    )
                  }
                  className={`flex-shrink-0 p-2 rounded-xl active:scale-95 ${
                    selectedEl.fontWeight === 'bold'
                      ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-600'
                      : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300'
                  }`}
                  title="In đậm"
                >
                  <Bold className="w-3.5 h-3.5" />
                </button>
              </>
            )}

            {/* 2. IMAGE ACTIONS */}
            {selectedEl.type === 'image' && (
              <>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-bold text-xs border border-blue-200 dark:border-blue-800 active:scale-95"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Thay ảnh</span>
                </button>

                <button
                  onClick={() => setActiveMobileSheet('crop')}
                  className={`flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-xl font-bold text-xs border active:scale-95 ${
                    croppingElementId === selectedEl.id
                      ? 'bg-rose-600 text-white border-rose-600'
                      : 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800'
                  }`}
                >
                  <Crop className="w-3.5 h-3.5" />
                  <span>Căn khung</span>
                </button>

                <button
                  onClick={handleRemoveBackground}
                  disabled={bgRemovalProgress !== null}
                  className="flex-shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 text-xs font-semibold active:scale-95"
                  title="Xóa phông AI miễn phí"
                >
                  <Wand2 className="w-3.5 h-3.5 text-purple-500" />
                  <span>Xóa phông AI</span>
                </button>

                <button
                  onClick={() => setActiveMobileSheet('filter')}
                  className="flex-shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 text-xs font-medium active:scale-95"
                >
                  <Sliders className="w-3.5 h-3.5 text-stone-500" />
                  <span>Bộ lọc</span>
                </button>

                <button
                  onClick={() => {
                    const currentRadius = selectedEl.borderRadius ?? 0;
                    const nextRadius = currentRadius === 0 ? 16 : currentRadius === 16 ? 28 : currentRadius === 28 ? 9999 : 0;
                    updateElement(selectedEl.id, { borderRadius: nextRadius }, true);
                  }}
                  className="flex-shrink-0 px-2.5 py-1.5 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 text-xs font-medium active:scale-95"
                >
                  <span>Bo góc: {selectedEl.borderRadius ?? 0}</span>
                </button>
                <button
                  onClick={() => promoteImageToCardBackground(selectedEl.id)}
                  className="flex-shrink-0 px-2.5 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60 text-xs font-semibold active:scale-95"
                >
                  <span>Làm nền</span>
                </button>
              </>
            )}

            {/* 3. WIDGET ACTIONS */}
            {selectedEl.type === 'widget' && (
              <>
                {(selectedEl.widgetType === 'album' || selectedEl.widgetType === 'slideshow') && (
                  <button
                    onClick={() => setActiveMobileSheet('widgetConfig')}
                    className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 text-white font-bold text-xs shadow-sm shadow-amber-500/20 active:scale-95"
                  >
                    <ImageIcon className="w-3.5 h-3.5 text-white" />
                    <span>Quản lý ảnh Album</span>
                  </button>
                )}
                <button
                  onClick={() => setActiveMobileSheet('widgetConfig')}
                  className="flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 font-bold text-xs border border-rose-200 dark:border-rose-800 active:scale-95"
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>
                    {selectedEl.widgetType === 'album'
                      ? 'Bố cục & Hiệu ứng'
                      : selectedEl.widgetType === 'slideshow'
                      ? 'Kiểu trình chiếu'
                      : selectedEl.widgetType === 'family_info'
                      ? 'Sửa thông tin Gia đình'
                      : selectedEl.widgetType === 'story_timeline'
                      ? 'Sửa Dòng thời gian'
                      : selectedEl.widgetType === 'dresscode'
                      ? 'Sửa Trang phục'
                      : selectedEl.widgetType === 'map'
                      ? 'Sửa Bản đồ & Địa điểm'
                      : selectedEl.widgetType === 'call'
                      ? 'Sửa Hotline liên hệ'
                      : selectedEl.widgetType === 'wishes'
                      ? 'Sửa Sổ lưu bút'
                      : selectedEl.widgetType === 'music_player'
                      ? 'Chọn Nhạc nền'
                      : selectedEl.widgetType === 'countdown'
                      ? 'Cài đặt Đếm ngược'
                      : selectedEl.widgetType === 'calendar'
                      ? 'Cài đặt Lịch cưới'
                      : selectedEl.widgetType === 'rsvp'
                      ? 'Cài đặt RSVP'
                      : selectedEl.widgetType === 'giftbox'
                      ? 'Cài đặt Mừng cưới'
                      : selectedEl.widgetType === 'video'
                      ? 'Cài đặt Video'
                      : `Cài đặt ${selectedEl.widgetType}`}
                  </span>
                </button>
              </>
            )}

            {/* 4. GRAPHIC & SHAPE ACTIONS */}
            {(selectedEl.type === 'graphic' || selectedEl.type === 'shape') && (
              <>
                <button
                  onClick={() => setActiveMobileSheet('color')}
                  className="flex-shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 text-xs font-medium active:scale-95"
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-stone-300 shadow-2xs"
                    style={{ backgroundColor: selectedEl.fillColor || '#FAF7F2' }}
                  />
                  <span>Màu nền</span>
                </button>

                <button
                  onClick={() => updateElement(selectedEl.id, { flipX: !selectedEl.flipX }, true)}
                  className="flex-shrink-0 p-2 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 active:scale-95"
                  title="Lật gương ngang"
                >
                  <FlipHorizontal className="w-3.5 h-3.5" />
                </button>
              </>
            )}

            {/* COMMON ACTIONS: Anim, Layers, Duplicate, Delete */}
            <button
              onClick={() => setActiveMobileSheet('anim')}
              className="flex-shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 text-xs font-medium active:scale-95"
            >
              <Sparkles className="w-3.5 h-3.5 text-rose-500" />
              <span>Hiệu ứng</span>
            </button>

            <button
              onClick={() => setActiveMobileSheet('layers')}
              className="flex-shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 text-xs font-medium active:scale-95"
            >
              <Layers className="w-3.5 h-3.5 text-stone-500" />
              <span>Lớp</span>
            </button>

            <button
              onClick={() => duplicateElement(selectedEl.id)}
              className="flex-shrink-0 p-2 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:text-stone-900 active:scale-95"
              title="Nhân bản"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => removeElement(selectedEl.id)}
              className="flex-shrink-0 p-2 rounded-xl bg-red-50 text-red-500 hover:bg-red-100 active:scale-95"
              title="Xóa phần tử"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* DONE BUTTON (Exits crop mode or deselects element & returns to scroll mode) */}
          <button
            onClick={() => {
              if (croppingElementId === selectedEl.id) {
                setCroppingElementId(null);
              } else {
                selectElement(null);
              }
            }}
            className="flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 active:scale-95 transition-transform"
            title="Hoàn tất và quay lại chế độ cuộn"
          >
            <Check className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Xong</span>
          </button>
        </div>
      )}

      {/* In-Browser AI Background Removal Progress Modal */}
      {bgRemovalProgress && (
        <div className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-white text-center animate-in fade-in select-none">
          <div className="w-16 h-16 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center mb-4 shadow-xl">
            <Wand2 className="w-8 h-8 text-rose-400 animate-spin" />
          </div>
          <h4 className="text-base font-bold mb-1">Xóa Phông AI (Tách Nền)</h4>
          <p className="text-xs text-stone-300 mb-4">{bgRemovalProgress.message || 'Đang xử lý...'}</p>
          <div className="w-64 bg-white/20 h-2.5 rounded-full overflow-hidden mb-2 shadow-inner">
            <div
              className="bg-gradient-to-r from-rose-500 to-amber-400 h-full transition-all duration-300 rounded-full"
              style={{ width: `${bgRemovalProgress.percent}%` }}
            />
          </div>
          <span className="text-xs font-mono font-bold">{bgRemovalProgress.percent}%</span>
          <span className="text-[10px] text-stone-400 mt-3">Xử lý trực tiếp trên máy của bạn • 100% Miễn phí</span>
        </div>
      )}
    </div>
  );
}
