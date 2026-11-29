import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import {
  DEFAULT_GEMINI_MODEL,
  GEMINI_MODEL_OPTIONS,
  getAiConfig,
  maskApiKey,
  saveAiConfig,
} from '@/lib/ai/aiConfigService';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const admin = await getCurrentUser();
    if (!admin || admin.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Không có quyền truy cập' }, { status: 403 });
    }

    const config = await getAiConfig();
    return NextResponse.json({
      success: true,
      hasApiKey: Boolean(config.geminiApiKey),
      maskedKey: maskApiKey(config.geminiApiKey),
      geminiModel: config.geminiModel || DEFAULT_GEMINI_MODEL,
      source: config.source,
      models: GEMINI_MODEL_OPTIONS,
    });
  } catch (err) {
    console.error('[GET /api/admin/ai-settings] error:', err);
    return NextResponse.json({ error: 'Lỗi tải cấu hình AI' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await getCurrentUser();
    if (!admin || admin.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Chỉ Admin mới có quyền cập nhật API Key AI' }, { status: 403 });
    }

    const body = await req.json();
    const { action = 'save', geminiApiKey, geminiModel, clearApiKey } = body as {
      action?: 'save' | 'test';
      geminiApiKey?: string;
      geminiModel?: string;
      clearApiKey?: boolean;
    };

    if (action === 'test') {
      const current = await getAiConfig();
      const keyToTest = (geminiApiKey && geminiApiKey.trim()) || current.geminiApiKey;
      const modelToTest = (geminiModel && geminiModel.trim()) || current.geminiModel || DEFAULT_GEMINI_MODEL;

      if (!keyToTest) {
        return NextResponse.json(
          { success: false, error: 'Chưa có Gemini API Key để kiểm tra.' },
          { status: 400 }
        );
      }

      const startTime = Date.now();
      const candidateModels = Array.from(
        new Set([modelToTest, 'gemini-3-flash-preview', 'gemini-3.1-flash-lite-preview'])
      );

      let lastErrMsg = '';
      let primaryErrorMsg = '';

      for (let i = 0; i < candidateModels.length; i++) {
        const candidate = candidateModels[i];
        try {
          const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(candidate)}:generateContent?key=${encodeURIComponent(keyToTest)}`,
            {
              method: 'POST',
              signal: AbortSignal.timeout(4500),
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [{ parts: [{ text: 'Trả lời ngắn gọn 1 câu tiếng Việt: Kết nối LoveStory AI thành công.' }] }],
                generationConfig: { maxOutputTokens: 40, temperature: 0.2 },
              }),
            }
          );

          const data = await res.json().catch(() => ({}));
          if (res.ok) {
            const latencyMs = Date.now() - startTime;
            const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || 'OK';
            const usedFallback = i > 0;
            return NextResponse.json({
              success: true,
              activeModel: candidate,
              usedFallback,
              primaryError: usedFallback ? primaryErrorMsg : undefined,
              message: usedFallback
                ? `Kết nối thành công qua model dự phòng ${candidate} (${latencyMs}ms) — do ${modelToTest} đang bận.`
                : `Kết nối ${candidate} thành công (${latencyMs}ms)!`,
              reply,
              latencyMs,
            });
          }

          const apiError = data?.error?.message || `HTTP ${res.status}`;
          lastErrMsg = `${candidate}: ${apiError}`;
          if (i === 0) primaryErrorMsg = apiError;

          // Nếu sai key / không có quyền (401/403) thì dừng ngay không cần thử model khác
          if (res.status === 400 || res.status === 401 || res.status === 403) {
            break;
          }
        } catch (err: unknown) {
          const msg = err instanceof Error && err.name === 'TimeoutError'
            ? `Quá thời gian chờ (>4.5s)`
            : 'Lỗi mạng khi gọi Gemini';
          lastErrMsg = `${candidate}: ${msg}`;
          if (i === 0) primaryErrorMsg = msg;
        }
      }

      const latencyMs = Date.now() - startTime;
      return NextResponse.json(
        {
          success: false,
          error: `Kết nối thất bại (${lastErrMsg})`,
          latencyMs,
        },
        { status: 400 }
      );
    }

    await saveAiConfig({
      geminiApiKey,
      clearApiKey: Boolean(clearApiKey),
      geminiModel,
    });

    const updated = await getAiConfig();
    return NextResponse.json({
      success: true,
      message: clearApiKey
        ? 'Đã gỡ API Key khỏi hệ thống.'
        : 'Đã lưu cấu hình Gemini AI thành công!',
      hasApiKey: Boolean(updated.geminiApiKey),
      maskedKey: maskApiKey(updated.geminiApiKey),
      geminiModel: updated.geminiModel,
      source: updated.source,
    });
  } catch (err) {
    console.error('[POST /api/admin/ai-settings] error:', err);
    return NextResponse.json({ error: 'Không thể lưu cấu hình AI' }, { status: 500 });
  }
}
