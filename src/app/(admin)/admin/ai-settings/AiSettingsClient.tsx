'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  KeyRound,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Trash2,
  Zap,
  ExternalLink,
  Save,
  Wifi,
  WifiOff,
} from 'lucide-react';

interface ModelOption {
  id: string;
  name: string;
  desc: string;
}

interface Props {
  initialHasKey: boolean;
  initialMaskedKey: string;
  initialModel: string;
  initialSource: 'database' | 'env' | 'none';
  modelOptions: readonly ModelOption[];
}

export default function AiSettingsClient({
  initialHasKey,
  initialMaskedKey,
  initialModel,
  initialSource,
  modelOptions,
}: Props) {
  const [hasKey, setHasKey] = useState(initialHasKey);
  const [maskedKey, setMaskedKey] = useState(initialMaskedKey);
  const [source, setSource] = useState(initialSource);
  const [selectedModel, setSelectedModel] = useState(initialModel || 'gemini-3.8-flash');
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [showKey, setShowKey] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [connectionState, setConnectionState] = useState<
    'unconfigured' | 'connecting' | 'connected' | 'error'
  >(initialHasKey ? 'connecting' : 'unconfigured');
  const [connectionDetail, setConnectionDetail] = useState<string>(
    initialHasKey
      ? 'Đang kiểm tra kết nối tới Google Gemini API...'
      : 'Chưa có Gemini API Key. Hệ thống đang chạy chế độ nội bộ Studio Engine Pro.'
  );
  const [lastLatencyMs, setLastLatencyMs] = useState<number | null>(null);
  const [lastCheckedAt, setLastCheckedAt] = useState<string | null>(null);

  const runLiveConnectionCheck = useCallback(
    async (opts?: { customKey?: string; modelOverride?: string; showBanner?: boolean }) => {
      const targetModel = opts?.modelOverride || selectedModel;
      const customKey = opts?.customKey?.trim();
      setIsTesting(true);
      setConnectionState('connecting');
      setConnectionDetail(`Đang kết nối tới Google Gemini (${targetModel})...`);
      if (opts?.showBanner) setFeedback(null);

      try {
        const res = await fetch('/api/admin/ai-settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'test',
            geminiModel: targetModel,
            ...(customKey ? { geminiApiKey: customKey } : {}),
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          const errMsg = data.error || 'Kiểm tra kết nối thất bại';
          setConnectionState('error');
          setConnectionDetail(errMsg);
          setLastLatencyMs(typeof data.latencyMs === 'number' ? data.latencyMs : null);
          setLastCheckedAt(new Date().toLocaleTimeString('vi-VN'));
          if (opts?.showBanner) {
            setFeedback({ type: 'error', text: errMsg });
          }
          return false;
        }

        const latency = typeof data.latencyMs === 'number' ? data.latencyMs : null;
        const activeModel = String(data.activeModel || targetModel);
        setConnectionState('connected');
        setLastLatencyMs(latency);
        setLastCheckedAt(new Date().toLocaleTimeString('vi-VN'));
        setConnectionDetail(
          data.usedFallback
            ? `API Key hợp lệ & trực tuyến qua ${activeModel} (vì ${targetModel} đang bận/quá tải)${latency !== null ? ` • ${latency}ms` : ''}`
            : `Kết nối Google Gemini (${activeModel}) trực tuyến${latency !== null ? ` • Độ trễ ${latency}ms` : ''}`
        );
        if (opts?.showBanner) {
          setFeedback({
            type: 'success',
            text: `${data.message}${data.reply ? ` — Phản hồi: "${data.reply}"` : ''}`,
          });
        }
        return true;
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Không thể kết nối tới Gemini API';
        setConnectionState('error');
        setConnectionDetail(msg);
        setLastCheckedAt(new Date().toLocaleTimeString('vi-VN'));
        if (opts?.showBanner) {
          setFeedback({ type: 'error', text: msg });
        }
        return false;
      } finally {
        setIsTesting(false);
      }
    },
    [selectedModel]
  );

  // Tự động kiểm tra kết nối thực tế khi mở trang nếu đã gắn API Key
  useEffect(() => {
    if (!initialHasKey) return;
    const timer = setTimeout(() => {
      void runLiveConnectionCheck({ modelOverride: initialModel || 'gemini-3.8-flash', showBanner: false });
    }, 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setFeedback(null);

    const trimmedInputKey = apiKeyInput.trim();

    try {
      const res = await fetch('/api/admin/ai-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'save',
          geminiModel: selectedModel,
          ...(trimmedInputKey ? { geminiApiKey: trimmedInputKey } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Lưu cấu hình thất bại');
      }

      const nextHasKey = Boolean(data.hasApiKey);
      const nextModel = data.geminiModel || selectedModel;
      setHasKey(nextHasKey);
      setMaskedKey(data.maskedKey || '');
      setSource(data.source || 'database');
      setSelectedModel(nextModel);
      setApiKeyInput('');
      setFeedback({ type: 'success', text: data.message });

      if (nextHasKey) {
        await runLiveConnectionCheck({ modelOverride: nextModel, showBanner: false });
      } else {
        setConnectionState('unconfigured');
        setLastLatencyMs(null);
        setLastCheckedAt(null);
        setConnectionDetail('Chưa có Gemini API Key. Hệ thống đang chạy chế độ nội bộ Studio Engine Pro.');
      }
    } catch (err: unknown) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Có lỗi xảy ra khi lưu cấu hình AI',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestConnection = async () => {
    await runLiveConnectionCheck({
      customKey: apiKeyInput.trim() || undefined,
      modelOverride: selectedModel,
      showBanner: true,
    });
  };

  const handleClearKey = async () => {
    setIsSaving(true);
    setFeedback(null);

    try {
      const res = await fetch('/api/admin/ai-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'save',
          clearApiKey: true,
          geminiModel: selectedModel,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Không thể xóa API Key');
      }

      setHasKey(Boolean(data.hasApiKey));
      setMaskedKey(data.maskedKey || '');
      setSource(data.source || 'none');
      setApiKeyInput('');
      setFeedback({ type: 'success', text: data.message });

      if (data.hasApiKey) {
        await runLiveConnectionCheck({ modelOverride: selectedModel, showBanner: false });
      } else {
        setConnectionState('unconfigured');
        setLastLatencyMs(null);
        setLastCheckedAt(null);
        setConnectionDetail('Đã gỡ Gemini API Key. Hệ thống quay về chế độ nội bộ Studio Engine Pro.');
      }
    } catch (err: unknown) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Lỗi khi xóa API Key',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-stone-900 flex items-center gap-2.5">
            <Sparkles className="w-6 h-6 text-rose-600" />
            <span>Cấu Hình Trợ Lý AI Studio</span>
          </h1>
          <p className="text-xs text-stone-600 mt-1">
            Quản lý Gemini API Key và lựa chọn model AI cho trình thiết kế thiệp tại{' '}
            <Link href="/admin/studio" className="text-rose-700 font-semibold hover:underline">
              /admin/studio
            </Link>
            .
          </p>
        </div>

        <Link
          href="/admin/studio"
          className="px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 self-start transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>Mở Admin Studio</span>
        </Link>
      </div>

      {/* Live Status Card */}
      <div className="p-4 rounded-2xl bg-white border border-stone-200/90 shadow-2xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                connectionState === 'connected'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : connectionState === 'connecting'
                    ? 'bg-sky-50 text-sky-700 border border-sky-200'
                    : connectionState === 'error'
                      ? 'bg-rose-50 text-rose-700 border border-rose-200'
                      : 'bg-amber-50 text-amber-700 border border-amber-200'
              }`}
            >
              {connectionState === 'connecting' ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : connectionState === 'connected' ? (
                <Wifi className="w-5 h-5" />
              ) : connectionState === 'error' ? (
                <WifiOff className="w-5 h-5" />
              ) : (
                <KeyRound className="w-5 h-5" />
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-stone-900">
                  {hasKey ? 'Đã gắn Gemini API Key' : 'Chưa gắn Gemini API Key'}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    hasKey
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {hasKey ? (source === 'database' ? 'Lưu trong Database' : 'Biến môi trường .env') : 'Chế độ nội bộ'}
                </span>
              </div>
              <p className="text-xs text-stone-600 mt-0.5 font-mono">
                Model đang chọn: <strong className="text-stone-900">{selectedModel}</strong>
                {hasKey && maskedKey ? ` • Key: ${maskedKey}` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                connectionState === 'connected'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : connectionState === 'connecting'
                    ? 'bg-sky-50 text-sky-700 border-sky-200'
                    : connectionState === 'error'
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : 'bg-stone-100 text-stone-700 border-stone-200'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  connectionState === 'connected'
                    ? 'bg-emerald-500 animate-pulse'
                    : connectionState === 'connecting'
                      ? 'bg-sky-500 animate-ping'
                      : connectionState === 'error'
                        ? 'bg-rose-500'
                        : 'bg-stone-400'
                }`}
              />
              <span>
                {connectionState === 'connected'
                  ? 'Đã kết nối AI'
                  : connectionState === 'connecting'
                    ? 'Đang kết nối...'
                    : connectionState === 'error'
                      ? 'Lỗi kết nối'
                      : 'Chưa kết nối'}
              </span>
            </span>

            {hasKey && source === 'database' && (
              <button
                type="button"
                onClick={handleClearKey}
                disabled={isSaving}
                className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Gỡ Key Đã Lưu</span>
              </button>
            )}
          </div>
        </div>

        <div className="pt-2.5 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span
            className={`font-medium ${
              connectionState === 'error'
                ? 'text-rose-700'
                : connectionState === 'connected'
                  ? 'text-emerald-700'
                  : connectionState === 'connecting'
                    ? 'text-sky-700'
                    : 'text-stone-600'
            }`}
          >
            {connectionDetail}
          </span>
          {(lastLatencyMs !== null || lastCheckedAt) && (
            <span className="font-mono text-stone-500">
              {lastCheckedAt ? `Kiểm tra lúc ${lastCheckedAt}` : ''}
              {lastLatencyMs !== null ? ` • ${lastLatencyMs}ms` : ''}
            </span>
          )}
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`p-3.5 rounded-2xl border text-xs font-medium flex items-start gap-2.5 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Configuration Form */}
      <form
        onSubmit={handleSave}
        className="p-6 rounded-3xl bg-white border border-stone-200/90 shadow-xs space-y-6"
      >
        {/* Step 1: API Key Input */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs font-bold text-stone-800 uppercase tracking-wider">
              1. Google Gemini API Key
            </label>
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] font-semibold text-rose-700 hover:underline inline-flex items-center gap-1"
            >
              <span>Lấy key tại Google AI Studio</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="relative">
            <input
              type={showKey ? 'text' : 'password'}
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              placeholder={
                hasKey
                  ? `Đang dùng key ${maskedKey} (để trống nếu giữ nguyên, nhập mới để thay thế)`
                  : 'Dán Gemini API Key của bạn vào đây (VD: AIzaSy...)'
              }
              autoComplete="off"
              className="w-full rounded-xl border border-stone-300 bg-stone-50/70 focus:bg-white pl-3.5 pr-10 py-2.5 text-xs font-mono text-stone-900 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/15"
            />
            <button
              type="button"
              onClick={() => setShowKey((prev) => !prev)}
              aria-label={showKey ? 'Ẩn API Key' : 'Hiện API Key'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-stone-500 hover:text-stone-800 cursor-pointer"
            >
              {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-[11px] text-stone-600">
            API Key được lưu trực tiếp trong cơ sở dữ liệu phía máy chủ (chỉ Admin mới xem/chỉnh sửa được, không lộ ra trình duyệt khách).
          </p>
        </div>

        {/* Step 2: Model Selection */}
        <div className="space-y-2.5 pt-2 border-t border-stone-100">
          <label className="text-xs font-bold text-stone-800 uppercase tracking-wider block">
            2. Chọn Model Gemini AI
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {modelOptions.map((m) => {
              const isSelected = selectedModel === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedModel(m.id)}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'border-rose-600 bg-rose-50/60 ring-1 ring-rose-600'
                      : 'border-stone-200 hover:border-stone-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-stone-900">{m.name}</span>
                    {m.id === 'gemini-3.8-flash' && (
                      <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[9px] font-bold uppercase">
                        Mặc định
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-stone-600 mt-1 leading-snug">{m.desc}</p>
                  <span className="text-[10px] font-mono text-stone-500 block mt-1.5">{m.id}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-4 border-t border-stone-100">
          <button
            type="button"
            onClick={handleTestConnection}
            disabled={isTesting || (!hasKey && !apiKeyInput.trim())}
            className="px-4 py-2.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            {isTesting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-rose-600" />
            ) : (
              <Zap className="w-3.5 h-3.5 text-amber-600" />
            )}
            <span>Kiểm Tra Kết Nối AI</span>
          </button>

          <button
            type="submit"
            disabled={isSaving}
            className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-sm flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            {isSaving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            <span>Lưu Cấu Hình AI</span>
          </button>
        </div>
      </form>
    </div>
  );
}
