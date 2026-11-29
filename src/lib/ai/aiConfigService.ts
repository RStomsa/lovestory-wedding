import prisma from '@/lib/prisma';

export const DEFAULT_GEMINI_MODEL = 'gemini-3.8-flash';

export const GEMINI_MODEL_OPTIONS = [
  {
    id: 'gemini-3.8-flash',
    name: 'Gemini 3.8 Flash',
    desc: 'Mặc định — Thế hệ mới nhất (tự dự phòng sang 3.0 Flash nếu Google quá tải)',
  },
  {
    id: 'gemini-3-flash-preview',
    name: 'Gemini 3.0 Flash Preview',
    desc: 'Khuyên dùng ổn định — Phản hồi ~1.5s, tương thích mọi API Key mới',
  },
  {
    id: 'gemini-3.1-flash-lite-preview',
    name: 'Gemini 3.1 Flash-Lite Preview',
    desc: 'Siêu nhẹ & tối ưu tốc độ cho viết lời ngỏ, tiêu đề nhanh',
  },
  {
    id: 'gemini-3.1-pro-preview',
    name: 'Gemini 3.1 Pro Preview',
    desc: 'Suy luận thiết kế sâu (yêu cầu gói trả phí / có quota Pro)',
  },
  {
    id: 'gemini-flash-latest',
    name: 'Gemini Flash Latest',
    desc: 'Alias tự động trỏ bản Flash mới nhất từ Google AI Studio',
  },
] as const;

const SETTING_KEYS = {
  geminiApiKey: 'ai_gemini_api_key',
  geminiModel: 'ai_gemini_model',
} as const;

export interface AiRuntimeConfig {
  geminiApiKey: string;
  geminiModel: string;
  source: 'database' | 'env' | 'none';
}

export function maskApiKey(key?: string | null): string {
  if (!key) return '';
  const trimmed = key.trim();
  if (trimmed.length <= 8) return '••••••••';
  return `${trimmed.slice(0, 6)}••••••••${trimmed.slice(-4)}`;
}

export async function getAiConfig(): Promise<AiRuntimeConfig> {
  let dbKey = '';
  let dbModel = '';

  try {
    const rows = await prisma.systemSetting.findMany({
      where: {
        key: { in: [SETTING_KEYS.geminiApiKey, SETTING_KEYS.geminiModel] },
      },
    });
    for (const row of rows) {
      if (row.key === SETTING_KEYS.geminiApiKey) dbKey = row.value.trim();
      if (row.key === SETTING_KEYS.geminiModel) dbModel = row.value.trim();
    }
  } catch (err) {
    console.warn('[aiConfigService] Read SystemSetting fallback to env:', err);
  }

  const envKey = (process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY || '').trim();
  const envModel = (process.env.GEMINI_MODEL || '').trim();

  const geminiApiKey = dbKey || envKey;
  const geminiModel = dbModel || envModel || DEFAULT_GEMINI_MODEL;
  const source: AiRuntimeConfig['source'] = dbKey ? 'database' : envKey ? 'env' : 'none';

  return {
    geminiApiKey,
    geminiModel,
    source,
  };
}

export async function saveAiConfig(params: {
  geminiApiKey?: string;
  clearApiKey?: boolean;
  geminiModel?: string;
}): Promise<void> {
  const ops: Promise<unknown>[] = [];

  if (params.clearApiKey) {
    ops.push(
      prisma.systemSetting.deleteMany({
        where: { key: SETTING_KEYS.geminiApiKey },
      })
    );
  } else if (typeof params.geminiApiKey === 'string' && params.geminiApiKey.trim()) {
    const cleanKey = params.geminiApiKey.trim();
    ops.push(
      prisma.systemSetting.upsert({
        where: { key: SETTING_KEYS.geminiApiKey },
        update: { value: cleanKey },
        create: { key: SETTING_KEYS.geminiApiKey, value: cleanKey },
      })
    );
  }

  if (typeof params.geminiModel === 'string' && params.geminiModel.trim()) {
    const cleanModel = params.geminiModel.trim();
    ops.push(
      prisma.systemSetting.upsert({
        where: { key: SETTING_KEYS.geminiModel },
        update: { value: cleanModel },
        create: { key: SETTING_KEYS.geminiModel, value: cleanModel },
      })
    );
  }

  await Promise.all(ops);
}
