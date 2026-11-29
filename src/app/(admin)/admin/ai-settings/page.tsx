import React from 'react';
import { requireAdmin } from '@/lib/auth/guard';
import { GEMINI_MODEL_OPTIONS, getAiConfig, maskApiKey } from '@/lib/ai/aiConfigService';
import AiSettingsClient from './AiSettingsClient';

export const dynamic = 'force-dynamic';

export default async function AdminAiSettingsPage() {
  await requireAdmin();
  const config = await getAiConfig();

  return (
    <div className="p-6">
      <AiSettingsClient
        initialHasKey={Boolean(config.geminiApiKey)}
        initialMaskedKey={maskApiKey(config.geminiApiKey)}
        initialModel={config.geminiModel}
        initialSource={config.source}
        modelOptions={GEMINI_MODEL_OPTIONS}
      />
    </div>
  );
}
