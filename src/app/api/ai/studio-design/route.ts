import { NextRequest, NextResponse } from 'next/server';
import {
  AiArtDirectionPlan,
  AiDesignRequest,
  AiDesignResult,
  AiLayoutVariant,
  AiScreenDirectionInput,
  AiSectionOrder,
  AiWidgetStyleVariant,
  LAYOUT_LABELS,
  SECTION_ORDER_LABELS,
  VALID_LAYOUT_VARIANTS,
  VALID_SECTION_ORDERS,
  applyAiArtDirection,
  buildAiScreenDesignVariants,
  buildFallbackCanvasEdit,
  buildFallbackElementEditPatch,
  buildWidgetVariantsFromAnalysis,
  generateAlgorithmicTemplate,
  generateFallbackWidgetStyleVariants,
  pickCreativePlanSuggestion,
  restyleCanvasPalette,
  sanitizeTemplateNameForWarehouse,
  generateWeddingWording,
} from '@/lib/ai/aiStudioService';
import {
  buildPaletteAnalysisFromHexList,
  describePaletteAnalysis,
  sanitizePaletteAnalysis,
} from '@/lib/ai/imagePaletteAnalysis';
import type { CanvasElement } from '@/components/editor/studio/studioTypes';
import { DEFAULT_GEMINI_MODEL, getAiConfig } from '@/lib/ai/aiConfigService';
import { getCurrentUser } from '@/lib/auth/session';
import prisma from '@/lib/prisma';
import { buildScopedDbSlug } from '@/lib/siteUrl';
import { getStudioTemplateAsync } from '@/lib/harvestedTemplateConverter';

interface LlmCallResult {
  text: string;
  provider: 'gemini' | 'claude' | 'openai';
  modelUsed: string;
}

const VALID_FALLING_TYPES = [
  'petals',
  'rose-petals',
  'eucalyptus',
  'gold-leaf',
  'fireflies',
  'snow',
  'stars',
  'hearts',
  'bubbles',
  'confetti',
  'butterfly',
  'heart-snow',
] as const;
const VALID_VI_SCRIPT_FONTS = ['Corinthia', 'Pinyon Script', 'Great Vibes', 'Alex Brush', 'Beau Rivage'];
const VALID_VI_SERIF_FONTS = ['Playfair Display', 'Cormorant Garamond', 'Cormorant SC', 'Playfair Display SC'];

async function getConfiguredProviderInfo() {
  const aiConfig = await getAiConfig();
  const anthropicKey = process.env.ANTHROPIC_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;

  if (aiConfig.geminiApiKey) {
    return {
      hasExternalAi: true,
      provider: 'gemini' as const,
      configuredModel: aiConfig.geminiModel || DEFAULT_GEMINI_MODEL,
    };
  }
  if (anthropicKey) {
    return {
      hasExternalAi: true,
      provider: 'claude' as const,
      configuredModel: process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5',
    };
  }
  if (openaiKey) {
    return {
      hasExternalAi: true,
      provider: 'openai' as const,
      configuredModel: process.env.OPENAI_MODEL || 'gpt-6.2-sol',
    };
  }
  return {
    hasExternalAi: false,
    provider: 'algorithmic_studio_engine' as const,
    configuredModel: 'Studio Engine Pro',
  };
}

async function callDesignLLM(params: {
  prompt: string;
  jsonMode?: boolean;
  maxOutputTokens?: number;
  temperature?: number;
  imageParts?: Array<{ mimeType: string; data: string }>;
}): Promise<LlmCallResult | null> {
  const { prompt, jsonMode = false, maxOutputTokens = 512, temperature = 0.75, imageParts = [] } = params;

  const aiConfig = await getAiConfig();
  const geminiKey = aiConfig.geminiApiKey;
  if (geminiKey) {
    const primaryModel = aiConfig.geminiModel || DEFAULT_GEMINI_MODEL;
    const candidateModels = Array.from(
      new Set([primaryModel, 'gemini-3-flash-preview', 'gemini-3.1-flash-lite-preview'])
    );

    const effectiveMaxTokens = jsonMode
      ? Math.max(maxOutputTokens, 2048)
      : Math.max(maxOutputTokens, 800);

    const geminiContentsParts: Array<Record<string, unknown>> = [
      { text: prompt },
      ...imageParts.map((img) => ({
        inlineData: { mimeType: img.mimeType, data: img.data },
      })),
    ];

    for (const modelId of candidateModels) {
      const supportsZeroThinking = modelId.includes('gemini-3') || modelId.includes('flash');
      const requestPayloads = supportsZeroThinking
        ? [
            {
              ...(jsonMode ? { responseMimeType: 'application/json' } : {}),
              temperature,
              maxOutputTokens: effectiveMaxTokens,
              thinkingConfig: { thinkingBudget: 0 },
            },
            {
              ...(jsonMode ? { responseMimeType: 'application/json' } : {}),
              temperature,
              maxOutputTokens: effectiveMaxTokens,
            },
          ]
        : [
            {
              ...(jsonMode ? { responseMimeType: 'application/json' } : {}),
              temperature,
              maxOutputTokens: effectiveMaxTokens,
            },
          ];

      for (const genCfg of requestPayloads) {
        try {
          const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelId)}:generateContent?key=${encodeURIComponent(geminiKey)}`,
            {
              method: 'POST',
              signal: AbortSignal.timeout(18000),
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [{ parts: geminiContentsParts }],
                generationConfig: genCfg,
              }),
            }
          );

          if (res.ok) {
            const data = await res.json();
            const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
            if (text) {
              return { text, provider: 'gemini', modelUsed: modelId };
            }
          }

          if (res.status !== 400) {
            break;
          }
        } catch (err) {
          console.warn(`[Gemini API:${modelId}] call failed:`, err);
          break;
        }
      }
    }
  }

  const anthropicKey = process.env.ANTHROPIC_API_KEY;
  if (anthropicKey) {
    const modelId = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5';
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': anthropicKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: modelId,
          max_tokens: maxOutputTokens,
          messages: [{ role: 'user', content: prompt }],
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const text = data?.content?.[0]?.text?.trim();
        if (text) {
          return { text, provider: 'claude', modelUsed: modelId };
        }
      }
    } catch (err) {
      console.warn(`[Anthropic API:${modelId}] call failed:`, err);
    }
  }

  const openaiKey = process.env.OPENAI_API_KEY;
  if (openaiKey) {
    const modelId = process.env.OPENAI_MODEL || 'gpt-6.2-sol';
    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: modelId,
          max_tokens: maxOutputTokens,
          ...(jsonMode ? { response_format: { type: 'json_object' } } : {}),
          messages: [{ role: 'user', content: prompt }],
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const text = data?.choices?.[0]?.message?.content?.trim();
        if (text) {
          return { text, provider: 'openai', modelUsed: modelId };
        }
      }
    } catch (err) {
      console.warn(`[OpenAI API:${modelId}] call failed:`, err);
    }
  }

  return null;
}

function parseJsonPayload(raw: string): Record<string, any> | null {
  try {
    const cleaned = raw
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```$/i, '')
      .trim();
    return JSON.parse(cleaned);
  } catch {
    const start = raw.indexOf('{');
    const end = raw.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(raw.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

function isValidHexColor(val: unknown): val is string {
  return typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val.trim());
}

export async function GET() {
  const currentUser = await getCurrentUser();
  if (!currentUser || currentUser.role !== 'ADMIN') {
    return NextResponse.json(
      { success: false, message: 'Tính năng AI Studio chỉ dành riêng cho Quản trị viên (Admin).' },
      { status: 403 }
    );
  }
  const info = await getConfiguredProviderInfo();
  return NextResponse.json({
    success: true,
    ...info,
  });
}

export async function POST(req: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== 'ADMIN') {
      return NextResponse.json(
        { success: false, message: 'Tính năng AI Studio chỉ dành riêng cho Quản trị viên (Admin).' },
        { status: 403 }
      );
    }

    const body = (await req.json()) as AiDesignRequest;

    if (!body || !body.mode) {
      return NextResponse.json(
        { success: false, message: 'Thiếu thông tin chế độ thiết kế (mode).' },
        { status: 400 }
      );
    }

    // MODE 1: Restyle Palette
    if (body.mode === 'restyle_palette') {
      const targetPalette = body.targetPalette || 'korean_pastel';
      const result = restyleCanvasPalette(body.currentElements || [], targetPalette);
      return NextResponse.json({
        success: true,
        message: `Đã áp dụng bảng màu "${result.paletteName}" thành công!`,
        paletteName: result.paletteName,
        elements: result.elements,
        config: {
          background: result.background,
        },
        aiEngineUsed: 'algorithmic_studio_engine',
        modelUsed: 'Studio Engine Pro',
      } as AiDesignResult);
    }

    // MODE 2: Rewrite Wording
    if (body.mode === 'rewrite_wording') {
      const tone = body.wordingTone || 'romantic';
      const groom = body.groomName?.trim() || 'Minh Thành';
      const bride = body.brideName?.trim() || 'Bảo Ngọc';

      const tonePromptMap = {
        formal: 'trang trọng, tôn nghiêm, kính cẩn kính mời trưởng bối và quan khách hai họ',
        romantic: 'ngọt ngào, lãng mạn, kể về tình yêu son sắt và sự đồng hành trọn đời',
        modern: 'trẻ trung, tươi vui, gần gũi, chia sẻ niềm hạnh phúc cùng bạn bè',
        minimal: 'tinh tế, súc tích, ngắn gọn nhưng đọng lại nhiều chiều sâu cảm xúc',
      };

      const aiPrompt = `Bạn là chuyên gia cố vấn thiệp cưới cao cấp của LoveStory. Hãy viết 1 đoạn văn lời mời cưới ngắn (35-55 từ) bằng tiếng Việt chuẩn dấu với giọng điệu ${tonePromptMap[tone] || 'lãng mạn'}. Chú rể: ${groom}, Cô dâu: ${bride}. Không dùng markdown hay dấu sao, chỉ trả về đúng nội dung đoạn văn.`;

      const llmRes = await callDesignLLM({ prompt: aiPrompt, jsonMode: false, maxOutputTokens: 240 });
      if (llmRes?.text) {
        return NextResponse.json({
          success: true,
          message: `AI (${llmRes.modelUsed}) đã tạo lời mời cưới thành công!`,
          generatedText: llmRes.text,
          aiEngineUsed: llmRes.provider,
          modelUsed: llmRes.modelUsed,
        } as AiDesignResult);
      }

      const text = generateWeddingWording(tone, groom, bride);
      return NextResponse.json({
        success: true,
        message: 'Đã tạo lời mời cưới bằng Studio Engine Pro!',
        generatedText: text,
        aiEngineUsed: 'algorithmic_studio_engine',
        modelUsed: 'Studio Engine Pro',
      } as AiDesignResult);
    }

    // MODE 2b: Rewrite / Refine Specific Text Element Copy with AI
    if ((body.mode as string) === 'rewrite_element_text') {
      const rawCurrent = typeof (body as any).currentText === 'string' ? (body as any).currentText.trim() : '';
      const instruction = body.prompt?.trim() || 'Viết lại câu chữ cho tự nhiên, tinh tế và giàu cảm xúc hơn';
      const tone = String((body as any).tone || '').trim();
      const groom = body.groomName?.trim() || '';
      const bride = body.brideName?.trim() || '';

      const coupleCtx =
        groom && bride
          ? `Thông tin cặp đôi đang dùng trên thiệp: Chú rể "${groom}", Cô dâu "${bride}".`
          : '';

      const lengthHint =
        rawCurrent.length > 0 && rawCurrent.length <= 45
          ? 'Đoạn gốc là tiêu đề / dòng ngắn: hãy giữ ngắn gọn tương đương (khoảng 3-12 từ), KHÔNG kéo dài thành đoạn văn.'
          : 'Nếu đoạn gốc là lời mời / lời cảm ơn / lời chúc dài: hãy viết mượt mà khoảng 20-60 từ bằng tiếng Việt chuẩn dấu.';

      const rewritePrompt = `Bạn là Biên Tập Viên Ngôn Từ Thiệp Cưới LoveStory Studio.
Đoạn chữ hiện tại:
"""
${rawCurrent || '(Trống — cần viết mới hoàn toàn)'}
"""
${coupleCtx}
Yêu cầu chỉnh sửa từ người dùng: "${instruction}"${tone ? ` (Sắc thái ưu tiên: ${tone})` : ''}.
Quy tắc:
- ${lengthHint}
- Giữ nguyên thông tin tên riêng/ngày giờ có trong đoạn gốc hoặc hồ sơ cặp đôi, TRỪ KHI người dùng yêu cầu bỏ/thay đổi.
- Không thêm dấu ngoặc kép bao quanh, không dùng markdown hay giải thích thêm; CHỈ trả về đúng nội dung chữ sau khi sửa.`;

      const llmRes = await callDesignLLM({
        prompt: rewritePrompt,
        jsonMode: false,
        maxOutputTokens: 320,
        temperature: 0.88,
      });

      if (llmRes?.text) {
        const cleaned = llmRes.text
          .trim()
          .replace(/^["'“”`]+|["'“”`]+$/g, '')
          .trim();
        if (cleaned) {
          return NextResponse.json({
            success: true,
            message: `AI (${llmRes.modelUsed}) đã viết lại nội dung chữ!`,
            generatedText: cleaned.slice(0, 600),
            aiEngineUsed: llmRes.provider,
            modelUsed: llmRes.modelUsed,
          } as AiDesignResult);
        }
      }

      // Contextual algorithmic fallback when external LLM is unavailable
      const pairLabel = groom && bride ? `${groom} & ${bride}` : 'chúng mình';
      const effectiveTone: 'formal' | 'romantic' | 'modern' | 'minimal' =
        tone === 'formal' || /trang trọng|lịch thiệp/i.test(instruction)
          ? 'formal'
          : tone === 'short' || /ngắn|rút gọn|súc tích/i.test(instruction)
          ? 'minimal'
          : tone === 'poetic' || /thơ|văn/i.test(instruction)
          ? 'romantic'
          : 'modern';
      const fallbackText =
        rawCurrent.length > 0 && rawCurrent.length <= 42 && !/thêm|dài/i.test(instruction)
          ? effectiveTone === 'formal'
            ? 'Trân Trọng Kính Mời Chung Vui'
            : effectiveTone === 'minimal'
            ? `Ngày Chung Đôi — ${pairLabel}`
            : `Khoảnh Khắc Hạnh Phúc • ${pairLabel}`
          : generateWeddingWording(effectiveTone, groom || 'Chú Rể', bride || 'Cô Dâu');

      return NextResponse.json({
        success: true,
        message: 'Studio Engine Pro đã viết lại nội dung chữ!',
        generatedText: fallbackText,
        aiEngineUsed: 'algorithmic_studio_engine',
        modelUsed: 'Studio Engine Pro',
      } as AiDesignResult);
    }

    // MODE 3: Generate Full Template
    if (body.mode === 'generate_template') {
      let generated = generateAlgorithmicTemplate(body);
      const groom = body.groomName?.trim() || 'Minh Quân';
      const bride = body.brideName?.trim() || 'Thùy Dung';
      const weddingDateStr = body.weddingDate?.trim() || '2026-11-28';

      const seedNum = Math.max(0, Number(body.variationSeed || 0));
      const suggestion = pickCreativePlanSuggestion(body);
      const avoidLayouts = Array.isArray(body.avoidLayouts) ? body.avoidLayouts : [];

      if (body.prompt) {
        const enrichPrompt = `Bạn là Giám đốc Sáng tạo thiệp cưới của LoveStory Studio (tham khảo phong cách Minted, Bliss & Bone, Paperless Post, WithJoy và Thiệp Cưới Việt Nam).
Yêu cầu thiết kế riêng từ khách hàng: "${body.prompt}".${body.tweakNote ? `\nYêu cầu thiết kế lại/tinh chỉnh thêm: "${body.tweakNote}".` : ''}
Phiên sáng tạo biến thể #${seedNum + 1}: BẮT BUỘC sáng tạo một mẫu KHÁC BIỆT HOÀN TOÀN so với các lần trước về cấu trúc bìa, sắc độ bảng màu, cặp font và lời văn tiếng Việt.
${avoidLayouts.length > 0 ? `TUYỆT ĐỐI TRÁNH lặp lại các kiến trúc vừa dùng gần đây: ${avoidLayouts.join(', ')}.` : ''}
Định hướng nghệ thuật gợi ý cho lượt này:
- Sắc độ bảng màu chủ đạo: ${suggestion.tonalHint} (gợi ý tham khảo bg: ${suggestion.palette.bg}, cardBg: ${suggestion.palette.cardBg}, accent: ${suggestion.palette.accent}, primaryText: ${suggestion.palette.primaryText}).
- Kiến trúc bìa đề xuất nếu người dùng chọn auto: "${suggestion.layoutVariant}".
- Thứ tự màn đề xuất nếu người dùng chọn auto: "${suggestion.sectionOrder}".
- Bộ họa tiết đề xuất: "${suggestion.ornamentTheme}".
Preset gợi ý: "${body.stylePreset || 'custom'}".
Bố cục người dùng yêu cầu: "${body.layoutVariant || 'auto'}". Thứ tự khối yêu cầu: "${body.sectionOrder || 'auto'}".
Chú rể: ${groom}, Cô dâu: ${bride}, Ngày cưới: ${weddingDateStr}, Địa điểm: ${body.venue || 'LoveStory Palace'}.

Hãy sáng tạo một thiết kế thiệp cưới ĐỘC BẢN, ĐA DẠNG SẮP XẾP, KHÁC BIỆT HOÀN TOÀN theo đúng mô tả trên:
- Chọn "layoutVariant" trong 12 kiến trúc bìa & ảnh:
  * "editorial_arch": Bìa ảnh khung vòm cong sang trọng, đường chia tối giản Hàn Quốc
  * "full_bleed_cinema": Ảnh bìa tràn màn 500px + thẻ nổi phía dưới, đậm chất điện ảnh
  * "split_magazine": Bố cục tạp chí Vogue bất đối xứng, ảnh phụ nghiêng góc + tách 2 ảnh chân dung Chú rể & Cô dâu
  * "floral_classic": Thiệp khung viền đôi cổ điển thanh lịch với thẻ lời mời đóng khung
  * "newspaper_gazette": Kiểu báo cưới retro Wedding Gazette với đường kẻ kép, cột biên niên sử
  * "dual_portrait_card": Đôi chân dung Chú rể & Cô dâu song song 2 khung cạnh nhau trên bìa
  * "polaroid_scrapbook": Bưu ảnh Polaroid nghiêng dán băng keo washi + chữ viết tay
  * "circle_medallion": Huy hiệu ảnh tròn đồng tâm + chữ Save The Date uốn cong
  * "luxury_monogram": Hoàng gia chữ lồng Monogram giữa bìa + khung đôi thanh mảnh
  * "korean_typo_poster": Áp phích chữ cỡ đại bên trái + khung ảnh lệch phải chuẩn tạp chí Hàn
  * "triptych_mosaic": Bộ ba khung ảnh kỷ niệm (1 ảnh chính lớn giữa + 2 ảnh phụ hai bên)
  * "passport_boarding": Vé cưới Boarding Pass với đường xé vé ngang & con dấu ngày cưới
- Chọn "sectionOrder" trong 8 thứ tự sắp xếp các khối thiệp:
  * "classic_story": Truyền thống (Bìa → Lời mời & Gia đình → Lịch trình → Lịch cưới → Album → Bản đồ & RSVP)
  * "calendar_first": Hiện đại Hàn Quốc (Bìa → Đếm ngược & Lịch ngay đầu → Lời mời → Album → Lịch trình → RSVP)
  * "gallery_spotlight": Tập trung ảnh cưới (Bìa → Album kỷ niệm ngay đầu → Lời mời → Lịch → Lịch trình → RSVP)
  * "invite_rsvp_fast": Phong cách Paperless Post/WithJoy (Bìa → Lời mời, Địa điểm & RSVP nhanh → Lịch → Album → Lịch trình)
  * "story_timeline_first": Kể chuyện tình yêu ngay sau bìa (Bìa → Dòng thời gian → Lời mời → Lịch → Album → RSVP)
  * "venue_map_hero": Dẫn đường & Tiệc cưới ngay đầu (Bìa → Địa điểm & RSVP → Lời mời → Lịch → Lịch trình → Album)
  * "minimal_essential": Tinh gọn 1 chạm 4 màn (Bìa → Lời mời & Gia đình → Đếm ngược & Lịch → Địa điểm & RSVP)
  * "album_calendar_duo": Album ảnh + Đếm ngược ngay đầu (Bìa → Album → Lịch & Đếm ngược → Lời mời → RSVP)
- Chọn "ornamentTheme" đồ họa trang trí phù hợp nhất trong 4 bộ họa tiết:
  * "botanical_leaves": Cành lá xanh & hoa trắng thanh khiết ôm khung vòm
  * "floral_pastel": Cành hoa cưới thủy mặc & góc hoa lãng mạn Hàn Quốc
  * "royal_emblem": Chữ Song Hỷ, huy hiệu cưới & hoa văn vàng góc hoàng gia
  * "minimal_lines": Khung góc hình học tối giản hiện đại (phù hợp Tạp chí / Báo cưới / Tối giản)
- Chọn "scriptFont" trong: ${VALID_VI_SCRIPT_FONTS.join(', ')}
- Chọn "serifFont" trong: ${VALID_VI_SERIF_FONTS.join(', ')}
- Chọn "fallingType" trong: ${VALID_FALLING_TYPES.join(', ')}
- Viết mới hoàn toàn các câu chữ tiếng Việt chuẩn dấu, KHÔNG lặp lại cùng 1 ý/cụm từ giữa các màn ("heroTitle" tối đa 3-4 từ, "closingQuote" tối đa 5-9 từ ngắn gọn, TUYỆT ĐỐI KHÔNG dùng các câu sáo rỗng lặp lại như "Sự hiện diện của bạn là món quà vô giá" hay "Hân hạnh được đón tiếp").
- "templateName" PHẢI đặt theo phong cách nghệ thuật / chủ đề thị giác (4-7 từ), TUYỆT ĐỐI KHÔNG chứa tên cô dâu/chú rể (${groom}, ${bride}) hay cụm "Đám cưới [Tên]".

Trả về JSON hợp lệ theo mẫu:
{
  "templateName": "Tên bộ sưu tập theo phong cách nghệ thuật cho lượt #${seedNum + 1} (KHÔNG chứa tên cô dâu chú rể)",
  "description": "Mô tả 1 câu về phong cách nghệ thuật và bố cục",
  "layoutVariant": "${suggestion.layoutVariant}",
  "sectionOrder": "${suggestion.sectionOrder}",
  "ornamentTheme": "${suggestion.ornamentTheme}",
  "heroTitle": "Save The Date",
  "subtitleTag": "NHÃN PHỤ VIẾT HOA (2-5 TỪ)",
  "s2Title": "TIÊU ĐỀ MÀN LỜI MỜI",
  "s2GuestTag": "Lời xưng hô thân mật với khách mời",
  "wording": "Đoạn lời ngỏ mời cưới mới hoàn toàn 35-55 từ chuẩn tiếng Việt",
  "s3Title": "TIÊU ĐỀ MÀN LỊCH TRÌNH",
  "s4Title": "TIÊU ĐỀ MÀN ALBUM ẢNH",
  "s5Title": "TIÊU ĐỀ MÀN ĐỊA ĐIỂM",
  "s6Title": "TIÊU ĐỀ MÀN MỪNG CƯỚI",
  "closingQuote": "Lời cảm ơn kết thiệp sáng tạo 5-9 từ (không sáo rỗng)",
  "scriptFont": "${suggestion.scriptFont}",
  "serifFont": "${suggestion.serifFont}",
  "palette": {
    "bg": "${suggestion.palette.bg}",
    "primaryText": "${suggestion.palette.primaryText}",
    "secondaryText": "${suggestion.palette.secondaryText}",
    "accent": "${suggestion.palette.accent}",
    "cardBg": "${suggestion.palette.cardBg}",
    "fallingType": "${suggestion.palette.fallingType}"
  }
}`;

        const llmRes = await callDesignLLM({
          prompt: enrichPrompt,
          jsonMode: true,
          maxOutputTokens: 2048,
          temperature: 0.95,
        });

        if (llmRes?.text) {
          const parsed = parseJsonPayload(llmRes.text) as AiArtDirectionPlan | null;
          if (parsed) {
            const pal = parsed.palette || {};
            const hasCustomPalette =
              isValidHexColor(pal.bg) &&
              isValidHexColor(pal.primaryText) &&
              isValidHexColor(pal.accent);

            const cleanPaletteName = sanitizeTemplateNameForWarehouse(parsed.templateName, {
              groomNames: [groom],
              brideNames: [bride],
              background: pal.bg,
              fallbackName: suggestion.palette.name,
            }).cleanName;

            const resolvedPalette = hasCustomPalette
              ? {
                  name: cleanPaletteName,
                  bg: pal.bg as string,
                  primaryText: pal.primaryText as string,
                  secondaryText: isValidHexColor(pal.secondaryText) ? pal.secondaryText : (pal.primaryText as string),
                  accent: pal.accent as string,
                  cardBg: isValidHexColor(pal.cardBg) ? pal.cardBg : '#FFFFFF',
                  fallingType: VALID_FALLING_TYPES.includes(pal.fallingType as any)
                    ? (pal.fallingType as (typeof VALID_FALLING_TYPES)[number])
                    : suggestion.palette.fallingType,
                }
              : undefined;

            const chosenScript = VALID_VI_SCRIPT_FONTS.includes(parsed.scriptFont || '')
              ? parsed.scriptFont
              : undefined;
            const chosenSerif = VALID_VI_SERIF_FONTS.includes(parsed.serifFont || '')
              ? parsed.serifFont
              : undefined;

            generated = applyAiArtDirection(body, parsed, resolvedPalette, {
              scriptFont: chosenScript,
              serifFont: chosenSerif,
            });

            const effectiveLayout = generated.layoutVariant || suggestion.layoutVariant;
            const effectiveOrder = generated.sectionOrder || suggestion.sectionOrder;

            generated.aiEngineUsed = llmRes.provider;
            generated.modelUsed = llmRes.modelUsed;
            if (body.sectionOrder !== 'custom') {
              generated.paletteName = `${LAYOUT_LABELS[effectiveLayout]} • ${SECTION_ORDER_LABELS[effectiveOrder].split('(')[0].trim()}`;
            }
            generated.message = `AI (${llmRes.modelUsed}) đã kiến tạo "${generated.name}" — ${LAYOUT_LABELS[effectiveLayout]}!`;
          }
        }
      }

      return NextResponse.json(generated);
    }

    const WIDGET_BUILTIN_STYLES: Record<string, Array<{ id: string; name: string }>> = {
      calendar: [
        { id: 'heart-handdrawn', name: 'Khoanh Trái Tim Viết Tay' },
        { id: 'swiss-minimal', name: 'Tối Giản Thụy Sĩ' },
        { id: 'ticket-pass', name: 'Vé Cưới Boarding Pass' },
        { id: 'polaroid-torn', name: 'Bưu Ảnh Washi Tape' },
        { id: 'arch-mirror', name: 'Gương Vòm Hoàng Gia' },
        { id: 'floating-pill', name: 'Kính Lỏng Digital UI' },
        { id: 'classic-grid', name: 'Lưới Tháng Cổ Điển' },
        { id: 'mini-strip', name: 'Dải Ngang Tuần Lễ' },
        { id: 'card-pin', name: 'Bưu Thiếp Vintage' },
        { id: 'frosted-glass', name: 'Pha Lê Kính Mờ' },
        { id: 'editorial-poster', name: 'Tạp Chí Editorial' },
        { id: 'botanical-arch', name: 'Vòm Hoa Nghệ Thuật' },
      ],
      countdown: [
        { id: 'boxes', name: 'Hộp Số Hiện Đại' },
        { id: 'editorial-split', name: 'Tạp Chí Chia Cột Vogue' },
        { id: 'minimal', name: 'Chữ Tối Giản' },
        { id: 'circles', name: 'Vòng Tròn Đồng Hồ' },
        { id: 'flip-card', name: 'Thẻ Lật Cổ Điển' },
        { id: 'glass', name: 'Pha Lê Kính Mờ' },
        { id: 'romantic', name: 'Trái Tim Lãng Mạn' },
      ],
      rsvp: [
        { id: 'modern-card', name: 'Thẻ Bo Tròn Hiện Đại' },
        { id: 'minimal-line', name: 'Đường Kẻ Tối Giản' },
        { id: 'envelope-card', name: 'Thư Mời Thanh Lịch' },
        { id: 'luxury-dark', name: 'Thẻ Đen Vàng Kim' },
      ],
      wishes: [
        { id: 'masonry-cards', name: 'Thẻ Lời Chúc Rải Đều' },
        { id: 'editorial-quotes', name: 'Trích Dẫn Tạp Chí' },
        { id: 'frosted-wall', name: 'Tường Kính Mờ' },
      ],
      giftbox: [
        { id: 'bank-cards', name: 'Thẻ QR Đôi Song Song' },
        { id: 'envelope-gold', name: 'Hộp Mừng Phong Bì' },
        { id: 'minimal-qr', name: 'Khung QR Tinh Gọn' },
      ],
      map: [
        { id: 'interactive-card', name: 'Thẻ Tương Tác Kèm Nút' },
        { id: 'editorial-concierge', name: 'Thẻ Concierge Tạp Chí' },
        { id: 'dark-luxury-map', name: 'Thẻ Sảnh Tiệc Sang Trọng' },
        { id: 'split-venue', name: 'Chia Đôi Giờ & Địa Điểm' },
        { id: 'minimal-pin', name: 'Ghim Vị Trí Tối Giản' },
        { id: 'directions-card', name: 'Chỉ Đường Chi Tiết' },
      ],
      music_player: [
        { id: 'vinyl-retro', name: 'Đĩa Than Retro Xoay 360' },
        { id: 'cassette', name: 'Băng Cassette Vintage' },
        { id: 'compact-bar', name: 'Thanh Mini Tối Giản' },
        { id: 'glass-pill-player', name: 'Thanh Kính Mờ Playing' },
        { id: 'editorial-track', name: 'Thẻ Tạp Chí Minimalist' },
      ],
      family_info: [
        { id: 'editorial-vogue', name: 'Tạp Chí Vogue & Dấu Nối' },
        { id: 'quiet-luxury', name: 'Quiet Luxury Song Ngữ' },
        { id: 'royal-arch', name: 'Khung Vòm Song Hỷ' },
        { id: 'envelope-seal', name: 'Thư Mời Dấu Sáp Hỷ' },
        { id: 'two-column-card', name: 'Hai Cột Trang Trọng' },
        { id: 'minimal-divider', name: 'Đường Kẻ Tối Giản' },
        { id: 'stacked-flow', name: 'Xếp Tầng Đứng Hiện Đại' },
      ],
      album: [
        { id: 'grid', name: 'Lưới Ảnh Vuông' },
        { id: 'masonry', name: 'Xếp Gạch Nghệ Thuật' },
        { id: 'carousel', name: 'Băng Chuyền Kỷ Niệm' },
      ],
      guest_name: [
        { id: 'gold-badge', name: 'Huy Hiệu Mạ Vàng' },
        { id: 'calligraphy', name: 'Thư Pháp Bay Bổng' },
        { id: 'ticket-seal', name: 'Vé Mời Vintage Đóng Dấu' },
        { id: 'editorial-name', name: 'Nhãn Tên Tạp Chí' },
        { id: 'ribbon-banner', name: 'Dải Ruy Băng Danh Thiếp' },
        { id: 'glass-name', name: 'Thẻ Kính Mờ VIP' },
      ],
      reminder: [
        { id: 'pill-button', name: 'Nút Bo Tròn Nổi Bật' },
        { id: 'editorial-date-bar', name: 'Thanh Tạp Chí Vogue' },
        { id: 'floating-glass', name: 'Nút Nổi Đậm Sắc Màu' },
        { id: 'minimal-outline', name: 'Viền Mảnh Tối Giản' },
      ],
      call: [
        { id: 'hotline-bar', name: 'Thanh Pill Đôi' },
        { id: 'editorial-concierge', name: 'Thẻ Concierge Tạp Chí' },
        { id: 'glass-buttons', name: 'Nút Kính Mờ Hiện Đại' },
        { id: 'minimal-line', name: 'Gạch Chân Tối Giản' },
      ],
      story_timeline: [
        { id: 'vertical-dots', name: 'Trục Dọc Điểm Chấm' },
        { id: 'milestone-cards', name: 'Thẻ Cột Mốc Xen Kẽ' },
        { id: 'editorial-chronicle', name: 'Biên Niên Sử Tạp Chí' },
        { id: 'floral-ribbon', name: 'Nhánh Hoa Kỷ Niệm' },
        { id: 'polaroid-story', name: 'Thẻ Cột Mốc 3 Cột' },
        { id: 'minimal-chapters', name: 'Chương Tình Yêu (01.02.03)' },
      ],
      dresscode: [
        { id: 'color-swatches', name: 'Bảng Mẫu Tròn Màu' },
        { id: 'palette-cards', name: 'Thẻ Pantone Thời Trang' },
        { id: 'editorial-strip', name: 'Dải Màu Tạp Chí' },
        { id: 'lookbook-arch', name: 'Vòm Lookbook Thời Trang' },
        { id: 'fabric-tags', name: 'Thẻ Nhãn Vải (Color Tags)' },
        { id: 'minimal-dots', name: 'Chấm Màu Tối Giản' },
      ],
    };

    const sanitizeAiWidgetVariants = (
      rawList: any[],
      availableStyles: Array<{ id: string; name: string }>,
      limit = 4
    ): AiWidgetStyleVariant[] => {
      const validFonts = [
        'Be Vietnam Pro',
        'Playfair Display',
        'Cormorant Garamond',
        'Montserrat',
        'Corinthia',
        'Great Vibes',
        'Dancing Script',
      ];
      const validStyleIds = new Set(availableStyles.map((s) => s.id));
      const validBorderStyles = new Set(['solid', 'dashed', 'dotted', 'double']);
      const validShadows = new Set(['none', 'soft', 'elevated', 'glow']);
      const validOrnaments = new Set([
        'none',
        'floral_corners',
        'botanical_branch',
        'arch_gold',
        'editorial_crest',
        'sakura_drift',
      ]);
      const validTextures = new Set([
        'none',
        'cotton',
        'do-paper',
        'linen',
        'gold-speckle',
        'rose-emboss',
      ]);
      const validFrames = new Set([
        'none',
        'double-gold',
        'arch-top',
        'corner-brackets',
        'stitched',
        'frosted-glow',
        'editorial-bar',
      ]);
      const fallbackOrnaments = ['editorial_crest', 'floral_corners', 'sakura_drift', 'arch_gold'];
      const usedStyles = new Set<string>();

      return rawList.slice(0, limit).map((item: any, idx: number) => {
        const bg =
          typeof item?.backgroundColor === 'string' && item.backgroundColor.trim()
            ? item.backgroundColor.trim()
            : 'transparent';
        const grad =
          typeof item?.backgroundGradient === 'string' &&
          (item.backgroundGradient.includes('linear-gradient') ||
            item.backgroundGradient.includes('radial-gradient'))
            ? item.backgroundGradient.trim().slice(0, 260)
            : undefined;
        const accent = isValidHexColor(item?.accentColor) ? item.accentColor.trim() : '#9F1239';
        const text = isValidHexColor(item?.textColor) ? item.textColor.trim() : '#111827';
        const borderCol = isValidHexColor(item?.borderColor) ? item.borderColor.trim() : '#E5E7EB';
        const bw =
          typeof item?.borderWidth === 'number'
            ? Math.min(4, Math.max(0, Math.round(item.borderWidth)))
            : 1;
        const br =
          typeof item?.borderRadius === 'number'
            ? Math.min(80, Math.max(0, Math.round(item.borderRadius)))
            : 16;

        let chosenStyle = validStyleIds.has(item?.style) ? item.style : '';
        if (!chosenStyle || usedStyles.has(chosenStyle)) {
          const unused = availableStyles.find((s) => !usedStyles.has(s.id));
          chosenStyle =
            unused?.id || availableStyles[idx % Math.max(1, availableStyles.length)]?.id || '';
        }
        if (chosenStyle) usedStyles.add(chosenStyle);

        const paperTex =
          typeof item?.paperTexture === 'string' && validTextures.has(item.paperTexture)
            ? item.paperTexture
            : undefined;
        const framePre =
          typeof item?.framePreset === 'string' && validFrames.has(item.framePreset)
            ? item.framePreset
            : undefined;

        return {
          id: `ai-w-${Date.now()}-${idx}`,
          name:
            typeof item?.name === 'string' && item.name.trim()
              ? item.name.trim()
              : `Mẫu AI #${idx + 1}`,
          desc:
            typeof item?.desc === 'string' && item.desc.trim()
              ? item.desc.trim()
              : 'Thiết kế bởi Gemini AI',
          style: chosenStyle,
          backgroundColor: bg,
          ...(grad ? { backgroundGradient: grad } : {}),
          ...(paperTex && paperTex !== 'none' ? { paperTexture: paperTex } : {}),
          ...(framePre && framePre !== 'none' ? { framePreset: framePre } : {}),
          accentColor: accent,
          markerColor: accent,
          textColor: text,
          borderColor: borderCol,
          borderWidth: bw,
          borderStyle: validBorderStyles.has(item?.borderStyle) ? item.borderStyle : 'solid',
          borderRadius: br,
          fontFamily: validFonts.includes(item?.fontFamily) ? item.fontFamily : 'Be Vietnam Pro',
          ...(validFonts.includes(item?.typoFont) ? { typoFont: item.typoFont } : {}),
          ...(typeof item?.letterSpacing === 'number'
            ? {
                letterSpacing: Number(
                  Math.min(3, Math.max(-0.5, item.letterSpacing)).toFixed(1)
                ),
              }
            : {}),
          ...(typeof item?.innerPadding === 'number'
            ? { innerPadding: Math.min(24, Math.max(0, Math.round(item.innerPadding))) }
            : {}),
          backdropBlur: Boolean(item?.backdropBlur) || bg.toLowerCase().startsWith('rgba('),
          shadowStyle: validShadows.has(item?.shadowStyle) ? item.shadowStyle : 'soft',
          ornament: validOrnaments.has(item?.ornament)
            ? item.ornament
            : fallbackOrnaments[idx % fallbackOrnaments.length],
          scriptHeader:
            typeof item?.scriptHeader === 'string' && item.scriptHeader.trim()
              ? item.scriptHeader.trim().slice(0, 40)
              : undefined,
        };
      });
    };

    // MODE 4: Generate Multiple AI Widget Style Variants
    if (body.mode === 'generate_widget_styles') {
      const widgetType = body.widgetType || 'calendar';
      const availableStyles =
        Array.isArray(body.availableStyles) && body.availableStyles.length > 0
          ? body.availableStyles
          : (WIDGET_BUILTIN_STYLES[widgetType] || []);
      const canvasBg = body.canvasBackground || '#FAF7F2';
      const userPrompt =
        body.prompt?.trim() ||
        'Đa dạng 4 trường phái 2025-2026: Editorial Vogue, Frosted Glassmorphism, Quiet Luxury, và Dark Nocturne';

      const styleChoicesText =
        availableStyles.length > 0
          ? availableStyles.map((s) => `${s.id} (${s.name})`).join(', ')
          : 'mặc định';

      const widgetPrompt = `Bạn là Giám đốc Nghệ thuật UI/UX thiệp cưới đương đại (phong cách Vogue Weddings, Bliss & Bone, Paperless Post 2025-2026).
Hãy sáng tạo ĐÚNG 4 phương án kiểu dáng HIỆN ĐẠI, ĐỘT PHÁ VÀ KHÁC BIỆT HOÀN TOÀN cho tiện ích "${widgetType}" đặt trên nền thiệp "${canvasBg}".
Yêu cầu từ người dùng: "${userPrompt}".
Các giá trị "style" hợp lệ cho tiện ích này: ${styleChoicesText}.
Các font hỗ trợ tiếng Việt hợp lệ: Be Vietnam Pro, Playfair Display, Cormorant Garamond, Montserrat, Corinthia, Great Vibes, Dancing Script.

QUY TẮC THẨM MỸ & CHẤT LIỆU SÁNG TẠO:
1. 4 phương án phải tương phản rõ rệt về chất liệu và sắc độ:
   - Phương án 1 (Editorial Vogue): Nền trắng sứ #FFFFFF (hoặc than chì #18181B), viền 1px mảnh tinh tế (#E5E7EB), framePreset: "editorial-bar" hoặc "none", font "Cormorant Garamond" hoặc "Playfair Display", shadowStyle: "soft".
   - Phương án 2 (Frosted Glassmorphism / Pastel Gradient): Nền kính mờ ("rgba(255,255,255,0.68)") hoặc backgroundGradient pastel nhẹ (VD: "linear-gradient(135deg, #FFF5F7 0%, #FFE4EC 100%)"), backdropBlur: true, framePreset: "frosted-glow", bo góc 20-24px.
   - Phương án 3 (Paper Craft / Quiet Luxury): Kết hợp paperTexture ("cotton" | "do-paper" | "linen" | "gold-speckle" | "rose-emboss") và framePreset ("arch-top" | "double-gold" | "corner-brackets" | "stitched"), màu nhấn sang trọng (#14532D, #881337, #B08968).
   - Phương án 4 (Nocturne Dark Luxury): Nền tối chiều sâu (#0F172A, #1C1917 hoặc #2E0B16), chữ sáng (#F8FAFC), màu nhấn vàng champagne #EAB308, framePreset: "corner-brackets" hoặc "double-gold", shadowStyle: "glow".
2. HẠN CHẾ LỖI THỜI & LẶP LẠI:
   - 4 phương án dùng 4 "style" (bố cục) KHÁC NHAU trong danh sách ${styleChoicesText}, kết hợp "ornament" ("none" | "floral_corners" | "botanical_branch" | "arch_gold" | "editorial_crest" | "sakura_drift"), "paperTexture", "framePreset", và "scriptHeader" ngắn 2-4 từ.
3. Đảm bảo độ tương phản chữ ("textColor") rõ nét với nền/gradient.

Trả về JSON hợp lệ:
{
  "variants": [
    {
      "name": "Tên kiểu ngắn (2-4 từ)",
      "desc": "Mô tả chất liệu 1 câu ngắn gọn",
      "style": "${availableStyles[0]?.id || ''}",
      "backgroundColor": "rgba(255,255,255,0.68)",
      "backgroundGradient": "",
      "paperTexture": "none",
      "framePreset": "editorial-bar",
      "accentColor": "#9F1239",
      "textColor": "#111827",
      "borderColor": "#E5E7EB",
      "borderWidth": 1,
      "borderStyle": "solid",
      "borderRadius": 20,
      "fontFamily": "Cormorant Garamond",
      "typoFont": "Corinthia",
      "letterSpacing": 0.4,
      "innerPadding": 6,
      "backdropBlur": true,
      "shadowStyle": "elevated",
      "ornament": "floral_corners",
      "scriptHeader": "Save the Date"
    }
  ]
}`;

      const llmRes = await callDesignLLM({
        prompt: widgetPrompt,
        jsonMode: true,
        maxOutputTokens: 2000,
      });

      if (llmRes?.text) {
        const parsed = parseJsonPayload(llmRes.text);
        const rawList = Array.isArray(parsed?.variants) ? parsed.variants : [];
        const sanitized = sanitizeAiWidgetVariants(rawList, availableStyles, 4);

        if (sanitized.length > 0) {
          return NextResponse.json({
            success: true,
            message: `AI (${llmRes.modelUsed}) đã tạo ${sanitized.length} kiểu dáng cho tiện ích!`,
            variants: sanitized,
            aiEngineUsed: llmRes.provider,
            modelUsed: llmRes.modelUsed,
          } as AiDesignResult);
        }
      }

      const fallbackVariants = generateFallbackWidgetStyleVariants(availableStyles, canvasBg);
      return NextResponse.json({
        success: true,
        message: 'Đã tạo 4 kiểu dáng gợi ý đồng bộ với nền thiệp!',
        variants: fallbackVariants,
        aiEngineUsed: 'algorithmic_studio_engine',
        modelUsed: 'Studio Engine Pro',
      } as AiDesignResult);
    }

    // MODE 4B: Extract & Recreate Widget Design from Screenshot / Reference Image via Gemini Vision
    if (body.mode === 'widget_from_image') {
      const widgetType = body.widgetType || 'calendar';
      const availableStyles =
        Array.isArray(body.availableStyles) && body.availableStyles.length > 0
          ? body.availableStyles
          : WIDGET_BUILTIN_STYLES[widgetType] || [];
      const canvasBg = body.canvasBackground || '#FAF7F2';
      const rawImg = body.referenceImageBase64?.trim() || '';
      const rawMime = body.referenceImageMimeType?.trim() || 'image/jpeg';

      if (!rawImg) {
        return NextResponse.json(
          { success: false, message: 'Vui lòng tải lên hoặc dán ảnh chụp mẫu thiết kế trước khi chạy AI.' },
          { status: 400 }
        );
      }

      const commaIdx = rawImg.indexOf(',');
      const detectedMimeMatch = rawImg.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,/);
      const mimeType = detectedMimeMatch?.[1] || rawMime;
      const cleanB64 = commaIdx >= 0 ? rawImg.slice(commaIdx + 1) : rawImg;

      if (!cleanB64 || cleanB64.length > 7_000_000) {
        return NextResponse.json(
          { success: false, message: 'Ảnh tham chiếu không hợp lệ hoặc vượt quá 5MB.' },
          { status: 400 }
        );
      }

      const styleChoicesText =
        availableStyles.length > 0
          ? availableStyles.map((s) => `${s.id} (${s.name})`).join(', ')
          : 'mặc định';
      const refineNote = body.prompt?.trim()
        ? `Yêu cầu tinh chỉnh thêm từ Admin: "${body.prompt.trim()}".`
        : 'Giữ trọn tinh thần thẩm mỹ, bảng màu, chất liệu và khung viền của ảnh mẫu.';

      const visionPrompt = `Bạn là Giám đốc Nghệ thuật UI/UX thiệp cưới cao cấp. Hãy QUAN SÁT KỸ BỨC ẢNH MẪU đính kèm và chuyển thể ngôn ngữ thiết kế trong ảnh thành cấu hình tiện ích "${widgetType}" trên nền sân khấu "${canvasBg}".
${refineNote}

Các lựa chọn "style" (bố cục) hợp lệ của tiện ích này: ${styleChoicesText}.
Các "paperTexture" hợp lệ: "none", "cotton", "do-paper", "linen", "gold-speckle", "rose-emboss".
Các "framePreset" hợp lệ: "none", "double-gold", "arch-top", "corner-brackets", "stitched", "frosted-glow", "editorial-bar".
Các "ornament" hợp lệ: "none", "floral_corners", "botanical_branch", "arch_gold", "editorial_crest", "sakura_drift".
Các "fontFamily" / "typoFont" hợp lệ: Be Vietnam Pro, Playfair Display, Cormorant Garamond, Montserrat, Corinthia, Great Vibes, Dancing Script.

Hãy trả về JSON gồm:
1. "extractedNotes": Mô tả ngắn 1-2 câu bằng tiếng Việt về bảng màu, chất liệu giấy/kính, kiểu khung viền, font chữ và bố cục bạn nhìn thấy trong ảnh mẫu.
2. "variants": ĐÚNG 3 phương án chuyển thể:
   - Phương án 1 ("Sát ảnh mẫu"): Khớp sát màu nền, màu nhấn, màu chữ, kiểu khung, bo góc và chất liệu như ảnh chụp nhất.
   - Phương án 2 ("Nâng cấp Editorial"): Cùng bảng màu với ảnh nhưng tinh giản, cân chữ & khung sắc nét kiểu tạp chí cưới.
   - Phương án 3 ("Biến tấu Sáng tạo"): Giữ sắc thái chủ đạo nhưng phối thêm kính mờ hoặc gradient/vân giấy mềm mại hơn.

Đảm bảo mỗi phương án đều đủ độ tương phản chữ và dùng đúng enum hợp lệ:
{
  "extractedNotes": "...",
  "variants": [
    {
      "name": "Tên phương án (2-4 từ)",
      "desc": "Mô tả 1 câu ngắn",
      "style": "${availableStyles[0]?.id || ''}",
      "backgroundColor": "#FAF7F2",
      "backgroundGradient": "",
      "paperTexture": "cotton",
      "framePreset": "double-gold",
      "accentColor": "#9F1239",
      "textColor": "#1C1917",
      "borderColor": "#D6C5B3",
      "borderWidth": 1,
      "borderStyle": "solid",
      "borderRadius": 18,
      "fontFamily": "Cormorant Garamond",
      "typoFont": "Corinthia",
      "letterSpacing": 0.4,
      "innerPadding": 6,
      "backdropBlur": false,
      "shadowStyle": "soft",
      "ornament": "floral_corners",
      "scriptHeader": "Save the Date"
    }
  ]
}`;

      const llmRes = await callDesignLLM({
        prompt: visionPrompt,
        imageParts: [{ mimeType, data: cleanB64 }],
        jsonMode: true,
        maxOutputTokens: 2200,
        temperature: 0.65,
      });

      if (llmRes?.text) {
        const parsed = parseJsonPayload(llmRes.text);
        const rawList = Array.isArray(parsed?.variants) ? parsed.variants : [];
        const sanitized = sanitizeAiWidgetVariants(rawList, availableStyles, 3);
        const extractedNotes =
          typeof parsed?.extractedNotes === 'string' && parsed.extractedNotes.trim()
            ? parsed.extractedNotes.trim()
            : 'Đã bóc tách bảng màu, chất liệu bề mặt và bố cục từ ảnh tham chiếu.';

        if (sanitized.length > 0) {
          return NextResponse.json({
            success: true,
            message: `AI (${llmRes.modelUsed}) đã phân tích ảnh chụp & tạo ${sanitized.length} thiết kế!`,
            extractedNotes,
            variants: sanitized,
            aiEngineUsed: llmRes.provider,
            modelUsed: llmRes.modelUsed,
          } as AiDesignResult);
        }
      }

      // Studio Engine Pro fallback: đọc bảng màu ảnh mẫu đã trích xuất phía client (không cần AI Vision).
      const referenceAnalysis = sanitizePaletteAnalysis(body.referencePalette);
      if (referenceAnalysis) {
        const engineVariants = buildWidgetVariantsFromAnalysis({
          analysis: referenceAnalysis,
          availableStyles,
          canvasBackground: canvasBg,
          refineNote: body.prompt?.trim(),
        });
        if (engineVariants.length > 0) {
          return NextResponse.json({
            success: true,
            message: `Studio Engine Pro đã đọc bảng màu ảnh mẫu & tạo ${engineVariants.length} thiết kế!`,
            extractedNotes: describePaletteAnalysis(referenceAnalysis),
            variants: engineVariants,
            aiEngineUsed: 'algorithmic_studio_engine',
            modelUsed: 'Studio Engine Pro',
          } as AiDesignResult);
        }
      }

      return NextResponse.json(
        {
          success: false,
          message:
            'Không đọc được bảng màu từ ảnh mẫu. Vui lòng thử ảnh PNG/JPG khác, hoặc cấu hình Gemini API Key trong /admin/ai-settings để dùng AI Vision.',
        },
        { status: 400 }
      );
    }

    // Shared helpers for MODE 5 (edit_element) & MODE 6 (edit_canvas)
    const VALID_EDIT_FONTS = new Set([
      'Be Vietnam Pro',
      'Playfair Display',
      'Cormorant Garamond',
      'Montserrat',
      'Corinthia',
      'Great Vibes',
      'Pinyon Script',
    ]);
    const VALID_ENTRANCE_ANIMS = new Set([
      'none',
      'fade-in',
      'slide-left',
      'slide-right',
      'slide-up',
      'slide-down',
      'zoom-in',
      'zoom-out',
      'rotate-in',
      'bounce-in',
      'bounce',
      'flip',
    ]);
    const VALID_CONTINUOUS_ANIMS = new Set([
      'none',
      'floating',
      'heartbeat',
      'wobble',
      'spin',
      'pulse',
      'glow',
      'sway',
      'bounce-slow',
      'rotate-slow',
    ]);
    const VALID_IMAGE_PRESETS = new Set([
      'none',
      'pastel',
      'vintage',
      'sunset',
      'noir',
      'warm',
      'cool',
      'bnw',
      'romance',
      'golden',
      'film',
    ]);

    const sanitizeBgValue = (val: unknown): string | undefined => {
      if (typeof val !== 'string') return undefined;
      const trimmed = val.trim();
      if (trimmed === 'transparent' || isValidHexColor(trimmed) || /^rgba?\(/i.test(trimmed)) {
        return trimmed;
      }
      return undefined;
    };

    const sanitizeWidgetConfigPatch = (
      rawCfg: any,
      existingCfg: Record<string, any> = {},
      validStyleIds?: Set<string>
    ): Record<string, any> | undefined => {
      if (!rawCfg || typeof rawCfg !== 'object') return undefined;
      const nextCfg: Record<string, any> = { ...existingCfg };
      let hasAny = false;

      if (typeof rawCfg.style === 'string' && (!validStyleIds || validStyleIds.size === 0 || validStyleIds.has(rawCfg.style))) {
        nextCfg.style = rawCfg.style;
        hasAny = true;
      }
      const bgVal = sanitizeBgValue(rawCfg.backgroundColor);
      if (bgVal) {
        nextCfg.backgroundColor = bgVal;
        hasAny = true;
      }
      if (isValidHexColor(rawCfg.accentColor)) {
        nextCfg.accentColor = rawCfg.accentColor.trim();
        nextCfg.markerColor = rawCfg.accentColor.trim();
        hasAny = true;
      }
      if (isValidHexColor(rawCfg.textColor)) {
        nextCfg.textColor = rawCfg.textColor.trim();
        hasAny = true;
      }
      const borderCol = sanitizeBgValue(rawCfg.borderColor);
      if (borderCol) {
        nextCfg.borderColor = borderCol;
        hasAny = true;
      }
      if (typeof rawCfg.borderWidth === 'number') {
        nextCfg.borderWidth = Math.min(4, Math.max(0, Math.round(rawCfg.borderWidth)));
        hasAny = true;
      }
      if (rawCfg.borderStyle === 'solid' || rawCfg.borderStyle === 'dashed' || rawCfg.borderStyle === 'double') {
        nextCfg.borderStyle = rawCfg.borderStyle;
        hasAny = true;
      }
      if (typeof rawCfg.borderRadius === 'number') {
        nextCfg.borderRadius = Math.min(36, Math.max(0, Math.round(rawCfg.borderRadius)));
        hasAny = true;
      }
      if (typeof rawCfg.fontFamily === 'string' && VALID_EDIT_FONTS.has(rawCfg.fontFamily)) {
        nextCfg.fontFamily = rawCfg.fontFamily;
        hasAny = true;
      }
      if (typeof rawCfg.backdropBlur === 'boolean') {
        nextCfg.backdropBlur = rawCfg.backdropBlur;
        hasAny = true;
      }
      if (['none', 'soft', 'elevated', 'glow'].includes(rawCfg.shadowStyle)) {
        nextCfg.shadowStyle = rawCfg.shadowStyle;
        hasAny = true;
      }
      if (['none', 'floral_corners', 'botanical_branch', 'arch_gold', 'editorial_crest', 'sakura_drift'].includes(rawCfg.ornament)) {
        nextCfg.ornament = rawCfg.ornament;
        hasAny = true;
      }
      if (['corners', 'top', 'watermark', 'top-right'].includes(rawCfg.ornamentPosition)) {
        nextCfg.ornamentPosition = rawCfg.ornamentPosition;
        hasAny = true;
      }
      if (['ring', 'heart-sketch', 'circle-ink', 'heart-fill', 'badge', 'sparkle'].includes(rawCfg.markerShape)) {
        nextCfg.markerShape = rawCfg.markerShape;
        hasAny = true;
      }
      if (rawCfg.weekStartsOn === 'sunday' || rawCfg.weekStartsOn === 'monday') {
        nextCfg.weekStartsOn = rawCfg.weekStartsOn;
        hasAny = true;
      }
      if (['vi', 'en', 'numeric'].includes(rawCfg.headerFormat)) {
        nextCfg.headerFormat = rawCfg.headerFormat;
        hasAny = true;
      }
      if (typeof rawCfg.showAddCalendarBtn === 'boolean') {
        nextCfg.showAddCalendarBtn = rawCfg.showAddCalendarBtn;
        hasAny = true;
      }
      if (typeof rawCfg.typoFont === 'string' && VALID_EDIT_FONTS.has(rawCfg.typoFont)) {
        nextCfg.typoFont = rawCfg.typoFont;
        hasAny = true;
      }
      if (typeof rawCfg.baseLayout === 'string' && rawCfg.baseLayout.trim()) {
        nextCfg.baseLayout = rawCfg.baseLayout.trim();
        hasAny = true;
      }

      // Copywriting strings inside widgetConfig
      const copyKeys = [
        'headerText',
        'subHeader',
        'invitationNote',
        'title',
        'subtitle',
        'weddingTitle',
        'scriptHeader',
        'quote',
        'prefix',
        'placeholder',
        'label',
        'groomLabel',
        'brideLabel',
      ];
      for (const k of copyKeys) {
        if (typeof rawCfg[k] === 'string' && rawCfg[k].trim().length > 0) {
          nextCfg[k] = rawCfg[k].trim().slice(0, 260);
          hasAny = true;
        }
      }
      return hasAny ? nextCfg : undefined;
    };

    const sanitizeElementPatch = (
      raw: any,
      targetEl: CanvasElement,
      canvasW = 430,
      validStyleIds?: Set<string>
    ): Partial<CanvasElement> => {
      const out: Partial<CanvasElement> = {};
      if (!raw || typeof raw !== 'object') return out;

      // Geometry & transform
      if (typeof raw.width === 'number') out.width = Math.min(canvasW, Math.max(40, Math.round(raw.width)));
      if (typeof raw.height === 'number') out.height = Math.min(1600, Math.max(20, Math.round(raw.height)));
      const effectiveW = out.width ?? targetEl.width;
      if (raw.centerHorizontally === true) {
        out.x = Math.max(0, Math.round((canvasW - effectiveW) / 2));
      } else if (typeof raw.x === 'number') {
        out.x = Math.min(Math.max(0, canvasW - 24), Math.max(0, Math.round(raw.x)));
      }
      if (typeof raw.y === 'number') out.y = Math.max(0, Math.round(raw.y));
      if (typeof raw.rotation === 'number') out.rotation = Math.min(45, Math.max(-45, Math.round(raw.rotation)));
      if (typeof raw.opacity === 'number') out.opacity = Math.min(1, Math.max(0.15, Number(raw.opacity.toFixed(2))));

      // Motion & shadow
      if (raw.animation && typeof raw.animation === 'object' && VALID_ENTRANCE_ANIMS.has(raw.animation.type)) {
        out.animation = {
          type: raw.animation.type,
          duration: typeof raw.animation.duration === 'number' ? Math.min(3, Math.max(0.3, raw.animation.duration)) : 0.8,
          delay: typeof raw.animation.delay === 'number' ? Math.min(3, Math.max(0, raw.animation.delay)) : 0,
        };
      } else if (typeof raw.animationType === 'string' && VALID_ENTRANCE_ANIMS.has(raw.animationType)) {
        out.animation = { type: raw.animationType as any, duration: 0.8, delay: 0 };
      }

      if (raw.continuousAnimation && typeof raw.continuousAnimation === 'object' && VALID_CONTINUOUS_ANIMS.has(raw.continuousAnimation.type)) {
        out.continuousAnimation = {
          type: raw.continuousAnimation.type,
          duration: typeof raw.continuousAnimation.duration === 'number' ? Math.min(8, Math.max(1, raw.continuousAnimation.duration)) : 3,
          delay: 0,
        };
      }

      if (raw.shadow && typeof raw.shadow === 'object' && typeof raw.shadow.enabled === 'boolean') {
        out.shadow = {
          enabled: raw.shadow.enabled,
          color: sanitizeBgValue(raw.shadow.color) || 'rgba(15,23,42,0.18)',
          blur: typeof raw.shadow.blur === 'number' ? Math.min(40, Math.max(0, Math.round(raw.shadow.blur))) : 16,
          x: typeof raw.shadow.x === 'number' ? Math.round(raw.shadow.x) : 0,
          y: typeof raw.shadow.y === 'number' ? Math.round(raw.shadow.y) : 6,
        };
      }

      // Type-specific fields
      if (targetEl.type === 'text') {
        if (typeof raw.text === 'string' && raw.text.trim()) out.text = raw.text.trim().slice(0, 600);
        if (typeof raw.fontFamily === 'string' && VALID_EDIT_FONTS.has(raw.fontFamily)) out.fontFamily = raw.fontFamily;
        if (typeof raw.fontSize === 'number') out.fontSize = Math.min(96, Math.max(10, Math.round(raw.fontSize)));
        if (isValidHexColor(raw.color)) out.color = raw.color.trim();
        if (raw.fontWeight === 'normal' || raw.fontWeight === 'bold' || raw.fontWeight === '600' || raw.fontWeight === '700') out.fontWeight = raw.fontWeight;
        if (raw.fontStyle === 'normal' || raw.fontStyle === 'italic') out.fontStyle = raw.fontStyle;
        if (raw.textAlign === 'left' || raw.textAlign === 'center' || raw.textAlign === 'right') out.textAlign = raw.textAlign;
        if (typeof raw.letterSpacing === 'number') out.letterSpacing = Math.min(12, Math.max(-2, Number(raw.letterSpacing.toFixed(1))));
        if (typeof raw.lineHeight === 'number') out.lineHeight = Math.min(2.5, Math.max(0.9, Number(raw.lineHeight.toFixed(2))));
        if (['gold', 'rosegold', 'silver', 'emerald', 'champagne', 'pearl', 'crimson', 'none'].includes(raw.foilEffect)) out.foilEffect = raw.foilEffect;
        if (['none', 'neon', 'shadow-3d', 'outline', 'gradient-sunset', 'letterpress', 'double-shadow'].includes(raw.textEffect)) out.textEffect = raw.textEffect;
        if (typeof raw.isCurved === 'boolean') out.isCurved = raw.isCurved;
        if (typeof raw.curvature === 'number') out.curvature = Math.min(100, Math.max(-100, Math.round(raw.curvature)));
        if (isValidHexColor(raw.strokeColor)) out.strokeColor = raw.strokeColor.trim();
        if (typeof raw.strokeWidth === 'number') out.strokeWidth = Math.min(4, Math.max(0.5, Number(raw.strokeWidth.toFixed(1))));
        if (isValidHexColor(raw.textGlowColor)) out.textGlowColor = raw.textGlowColor.trim();
      } else if (targetEl.type === 'image') {
        if (typeof raw.borderRadius === 'number') out.borderRadius = Math.min(250, Math.max(0, Math.round(raw.borderRadius)));
        const overlayCol = sanitizeBgValue(raw.overlayColor);
        if (overlayCol) out.overlayColor = overlayCol;
        if (typeof raw.overlayOpacity === 'number') out.overlayOpacity = Math.min(80, Math.max(0, Math.round(raw.overlayOpacity)));
        if (raw.filter && typeof raw.filter === 'object') {
          out.filter = {
            ...(targetEl.filter || {}),
            ...(VALID_IMAGE_PRESETS.has(raw.filter.preset) ? { preset: raw.filter.preset } : {}),
            ...(typeof raw.filter.brightness === 'number' ? { brightness: Math.min(150, Math.max(50, Math.round(raw.filter.brightness))) } : {}),
            ...(typeof raw.filter.contrast === 'number' ? { contrast: Math.min(150, Math.max(50, Math.round(raw.filter.contrast))) } : {}),
            ...(typeof raw.filter.saturate === 'number' ? { saturate: Math.min(200, Math.max(0, Math.round(raw.filter.saturate))) } : {}),
            ...(typeof raw.filter.sepia === 'number' ? { sepia: Math.min(100, Math.max(0, Math.round(raw.filter.sepia))) } : {}),
          };
        }
      } else if (targetEl.type === 'shape' || targetEl.type === 'graphic') {
        const fillCol = sanitizeBgValue(raw.fillColor);
        if (fillCol) out.fillColor = fillCol;
        const borderCol = sanitizeBgValue(raw.borderColor);
        if (borderCol) out.borderColor = borderCol;
        if (typeof raw.borderWidth === 'number') out.borderWidth = Math.min(12, Math.max(0, Math.round(raw.borderWidth)));
        if (typeof raw.borderRadius === 'number') out.borderRadius = Math.min(200, Math.max(0, Math.round(raw.borderRadius)));
        const overlayCol = sanitizeBgValue(raw.overlayColor);
        if (overlayCol) out.overlayColor = overlayCol;
        if (typeof raw.overlayOpacity === 'number') out.overlayOpacity = Math.min(80, Math.max(0, Math.round(raw.overlayOpacity)));
      } else if (targetEl.type === 'widget') {
        const wCfgPatch = sanitizeWidgetConfigPatch(raw.widgetConfig || raw, targetEl.widgetConfig || {}, validStyleIds);
        if (wCfgPatch) out.widgetConfig = wCfgPatch;
      }

      return out;
    };

    // MODE 5: Comprehensive AI Element Editor (edits copywriting, design, layout, filters & animations simultaneously)
    if (body.mode === 'edit_element') {
      const targetEl = body.element;
      const userPrompt = body.prompt?.trim();
      if (!targetEl || !userPrompt) {
        return NextResponse.json(
          { success: false, message: 'Thiếu phần tử hoặc yêu cầu chỉnh sửa.' },
          { status: 400 }
        );
      }

      const canvasW = body.canvasWidth || 430;
      const canvasBg = body.canvasBackground || '#FAF7F2';
      const widgetKey = targetEl.type === 'widget' ? (targetEl.widgetType || '') : '';
      const availableStyles =
        Array.isArray(body.availableStyles) && body.availableStyles.length > 0
          ? body.availableStyles
          : (WIDGET_BUILTIN_STYLES[widgetKey] || []);
      const validStyleIds = new Set(availableStyles.map((s) => s.id));

      const compactElSnapshot = {
        type: targetEl.type,
        widgetType: targetEl.widgetType,
        x: targetEl.x,
        y: targetEl.y,
        width: targetEl.width,
        height: targetEl.height,
        opacity: targetEl.opacity,
        text: targetEl.text,
        fontFamily: targetEl.fontFamily,
        fontSize: targetEl.fontSize,
        color: targetEl.color,
        textAlign: targetEl.textAlign,
        borderRadius: targetEl.borderRadius,
        filter: targetEl.filter,
        animation: targetEl.animation,
        continuousAnimation: targetEl.continuousAnimation,
        widgetConfig: targetEl.widgetConfig,
      };

      const styleChoicesDesc =
        availableStyles.length > 0
          ? `Các style hợp lệ cho widget này: ${availableStyles.map((s) => `${s.id} (${s.name})`).join(', ')}.`
          : '';

      const elementEditPrompt = `Bạn là AI Co-Pilot Chỉnh Sửa Thiệp Cưới LoveStory (2025-2026 Modern UI).
Người dùng đang chọn 1 phần tử trên canvas rộng ${canvasW}px, nền "${canvasBg}".
Thông tin hiện tại của phần tử:
${JSON.stringify(compactElSnapshot)}
${styleChoicesDesc}

YÊU CẦU TỪ NGƯỜI DÙNG: "${userPrompt}"

NHIỆM VỤ: Chỉnh sửa ĐỒNG THỜI tất cả các khía cạnh liên quan đến yêu cầu (nội dung câu chữ, phông chữ, màu sắc sang trọng — TUYỆT ĐỐI KHÔNG dùng tím neon chói #D946EF/#EC4899 — chất liệu kính mờ/bóng đổ/bo góc, họa tiết hoa trang trí "ornament", tiêu đề thư pháp nghệ thuật "scriptHeader", kích thước & căn giữa, hiệu ứng xuất hiện & chuyển động). CHỈ trả về các trường thực sự cần thay đổi trong "patch".
- Fonts tiếng Việt hợp lệ: Be Vietnam Pro, Playfair Display, Cormorant Garamond, Montserrat, Corinthia, Great Vibes, Pinyon Script.
- Hiệu ứng chữ hợp lệ khi phần tử là "text":
  * "foilEffect": "none" | "gold" | "rosegold" | "silver" | "champagne" | "emerald" | "pearl" | "crimson" (ép kim lấp lánh).
  * "textEffect": "none" | "neon" (phát sáng lung linh kèm "textGlowColor") | "shadow-3d" (chữ nổi 3D) | "outline" (chữ viền rỗng kèm "strokeColor", "strokeWidth") | "gradient-sunset" (chuyển sắc đào-hoàng hôn) | "letterpress" (dập chìm giấy) | "double-shadow" (bóng đôi retro).
  * "isCurved": true/false (uốn cong chữ), "curvature": -100..100.
- Entrance animations hợp lệ ("animation.type"): none, fade-in, slide-up, slide-down, slide-left, slide-right, zoom-in.
- Continuous animations hợp lệ ("continuousAnimation.type"): none, floating, pulse, glow, sway.
- Họa tiết SVG trang trí trực tiếp trong widget ("widgetConfig.ornament"): "none" | "floral_corners" (hoa góc lãng mạn) | "botanical_branch" (cành lá oliu) | "arch_gold" (khung vòm thanh mảnh) | "editorial_crest" (khung Vogue) | "sakura_drift" (cánh hoa sakura). Khi người dùng yêu cầu "họa tiết hoa" / "cành lá" / "vòm", BẮT BUỘC đặt "widgetConfig.ornament" và tùy chọn "widgetConfig.ornamentPosition" ("corners" | "top" | "top-right" | "watermark")!
- Chữ Typo nghệ thuật ("widgetConfig.scriptHeader"): dòng thư pháp ngắn 2-4 từ (VD: "Save the Date", "Ngày Chung Đôi", "Our Eternal Love", "Our Wedding Day") + "widgetConfig.typoFont" ("Great Vibes" | "Corinthia" | "Pinyon Script" | "Playfair Display" | "Cormorant Garamond"). Nếu muốn đổi bố cục ("widgetConfig.style"), CHỈ chọn trong danh sách style hợp lệ của chính widget này ở trên (TUYỆT ĐỐI KHÔNG lấy style của calendar gán cho story_timeline hay dresscode)!
- Nếu là widget "story_timeline": ưu tiên các style "milestone-cards", "editorial-chronicle" hoặc "floral-ribbon" để tránh lặp lại bố cục trục dọc đơn điệu. Nếu là "dresscode": ưu tiên "palette-cards" hoặc "editorial-strip".
- Nếu là widget "family_info": sửa chữ qua "widgetConfig.headerText", "widgetConfig.subHeader", "widgetConfig.invitationNote" (KHÔNG tự ý bịa đổi tên cha mẹ/cô dâu chú rể nếu người dùng không yêu cầu).
- Nếu là widget "rsvp"/"wishes"/"album"/"giftbox": sửa "widgetConfig.title", "widgetConfig.subtitle", "widgetConfig.placeholder".
- Nếu là widget "countdown": sửa "widgetConfig.quote". Nếu là "calendar": sửa "widgetConfig.weddingTitle", "widgetConfig.invitationNote", "widgetConfig.scriptHeader", "widgetConfig.style", "widgetConfig.markerShape" ("heart-sketch" | "circle-ink" | "heart-fill" | "ring" | "badge" | "sparkle"), "widgetConfig.weekStartsOn" ("sunday" | "monday"), "widgetConfig.headerFormat" ("vi" | "en" | "numeric"), "widgetConfig.showAddCalendarBtn" (boolean).
- Nếu là "image": có thể chỉnh "filter" ({ preset: "pastel"|"vintage"|"film"|"golden"|"romance"|"noir"|"bnw", brightness, contrast, saturate, sepia }), "borderRadius", "overlayColor", "overlayOpacity", "shadow".
- Nếu người dùng muốn căn giữa, đặt "centerHorizontally": true.

Trả về JSON hợp lệ:
{
  "patch": {
    "centerHorizontally": true,
    "animation": { "type": "fade-in", "duration": 0.9, "delay": 0 },
    "widgetConfig": {
      "headerText": "...",
      "backgroundColor": "rgba(255,255,255,0.7)",
      "backdropBlur": true,
      "shadowStyle": "elevated"
    }
  },
  "summaryList": [
    "Liệt kê ngắn gọn 2-5 gạch đầu dòng những gì đã chỉnh sửa bằng tiếng Việt"
  ]
}`;

      const llmRes = await callDesignLLM({
        prompt: elementEditPrompt,
        jsonMode: true,
        maxOutputTokens: 1600,
      });

      if (llmRes?.text) {
        const parsed = parseJsonPayload(llmRes.text);
        if (parsed?.patch && typeof parsed.patch === 'object') {
          const sanitizedPatch = sanitizeElementPatch(parsed.patch, targetEl, canvasW, validStyleIds);
          const summaryList = Array.isArray(parsed.summaryList)
            ? parsed.summaryList.filter((x: unknown) => typeof x === 'string' && x.trim()).slice(0, 6)
            : [];

          if (Object.keys(sanitizedPatch).length > 0) {
            return NextResponse.json({
              success: true,
              message: `AI (${llmRes.modelUsed}) đã chỉnh sửa thành công!`,
              elementPatch: sanitizedPatch,
              appliedChanges: summaryList.length > 0 ? summaryList : ['Đã tối ưu lại thuộc tính phần tử theo yêu cầu'],
              aiEngineUsed: llmRes.provider,
              modelUsed: llmRes.modelUsed,
            } as AiDesignResult);
          }
        }
      }

      const fallback = buildFallbackElementEditPatch(targetEl, userPrompt, canvasW);
      return NextResponse.json({
        success: true,
        message: 'Đã áp dụng chỉnh sửa thông minh theo yêu cầu!',
        elementPatch: fallback.patch,
        appliedChanges: fallback.changes,
        aiEngineUsed: 'algorithmic_studio_engine',
        modelUsed: 'Studio Engine Pro',
      } as AiDesignResult);
    }

    // MODE 6: Whole Canvas or Selected Block Multi-Element AI Editor
    if (body.mode === 'edit_canvas') {
      const elements = Array.isArray(body.currentElements) ? body.currentElements : [];
      const userPrompt = body.prompt?.trim();
      const canvasW = body.canvasWidth || 430;
      const currentBg = body.currentConfig?.background || '#FAF7F2';
      const selectionOnly = Boolean((body as any).selectionOnly);

      if (!userPrompt) {
        return NextResponse.json(
          { success: false, message: selectionOnly ? 'Vui lòng nhập yêu cầu chỉnh sửa khối đang chọn.' : 'Vui lòng nhập yêu cầu chỉnh sửa toàn thiệp.' },
          { status: 400 }
        );
      }

      const compactList = elements.slice(0, 45).map((el) => ({
        id: el.id,
        type: el.type,
        widgetType: el.widgetType,
        x: el.x,
        y: el.y,
        width: el.width,
        height: el.height,
        text: el.text ? el.text.slice(0, 70) : undefined,
        fontFamily: el.fontFamily,
        fontSize: el.fontSize,
        color: el.color,
        foilEffect: el.foilEffect,
        textEffect: el.textEffect,
        borderRadius: el.borderRadius,
        fillColor: el.fillColor,
      }));

      const canvasEditPrompt = `Bạn là Giám đốc Nghệ thuật AI LoveStory.
${
  selectionOnly
    ? `Người dùng đang chọn RIÊNG một KHỐI/NHÓM gồm ${elements.length} phần tử (nền thiệp hiện tại "${currentBg}", chiều rộng ${canvasW}px). CHỈ sửa các phần tử trong danh sách bên dưới, TUYỆT ĐỐI KHÔNG đổi nền toàn thiệp.`
    : `Người dùng muốn chỉnh sửa ĐỒNG LOẠT toàn bộ thiệp cưới (nền hiện tại "${currentBg}", chiều rộng ${canvasW}px).`
}
Danh sách phần tử:
${JSON.stringify(compactList)}

YÊU CẦU: "${userPrompt}"

Hãy trả về JSON điều chỉnh:
{
  ${selectionOnly ? '' : '"canvasBackground": "#RRGGBB hoặc bỏ trống nếu không đổi nền",\n  "fallingEffect": { "enabled": true, "type": "petals" },'}
  "updates": [
    {
      "id": "id phần tử cần sửa",
      "centerHorizontally": true,
      "color": "#RRGGBB",
      "fontFamily": "Cormorant Garamond",
      "fontSize": 22,
      "foilEffect": "champagne",
      "textEffect": "none",
      "borderRadius": 16,
      "text": "chỉ ghi nếu cần viết lại câu chữ",
      "animationType": "fade-in",
      "continuousAnimation": { "type": "floating", "duration": 2.4, "delay": 0 },
      "widgetConfig": { "accentColor": "#RRGGBB", "textColor": "#RRGGBB" }
    }
  ],
  "summaryList": ["Tóm tắt 2-5 thay đổi đã áp dụng"]
}
Quy tắc: fallingEffect.type thuộc: ${VALID_FALLING_TYPES.join(', ')}. Fonts hợp lệ: Be Vietnam Pro, Playfair Display, Cormorant Garamond, Montserrat, Corinthia, Great Vibes, Pinyon Script. foilEffect thuộc: none, gold, rosegold, silver, champagne, emerald, pearl, crimson.`;

      const llmRes = await callDesignLLM({
        prompt: canvasEditPrompt,
        jsonMode: true,
        maxOutputTokens: 2048,
      });

      const elById = new Map(elements.map((e) => [e.id, e]));
      if (llmRes?.text) {
        const parsed = parseJsonPayload(llmRes.text);
        if (parsed && typeof parsed === 'object') {
          const canvasPatch: { background?: string; fallingEffect?: { enabled: boolean; type: any } } = {};
          if (!selectionOnly) {
            if (isValidHexColor(parsed.canvasBackground)) {
              canvasPatch.background = parsed.canvasBackground.trim();
            }
            if (
              parsed.fallingEffect &&
              typeof parsed.fallingEffect.enabled === 'boolean' &&
              VALID_FALLING_TYPES.includes(parsed.fallingEffect.type)
            ) {
              canvasPatch.fallingEffect = {
                enabled: parsed.fallingEffect.enabled,
                type: parsed.fallingEffect.type,
              };
            }
          }

          const elementPatches: Array<{ id: string; updates: Partial<CanvasElement> }> = [];
          if (Array.isArray(parsed.updates)) {
            for (const u of parsed.updates) {
              if (!u?.id) continue;
              const orig = elById.get(u.id);
              if (!orig) continue;
              const sanitized = sanitizeElementPatch(u, orig, canvasW);
              if (Object.keys(sanitized).length > 0) {
                elementPatches.push({ id: orig.id, updates: sanitized });
              }
            }
          }

          const summaryList = Array.isArray(parsed.summaryList)
            ? parsed.summaryList.filter((x: unknown) => typeof x === 'string' && x.trim()).slice(0, 6)
            : [];

          return NextResponse.json({
            success: true,
            message: selectionOnly
              ? `AI (${llmRes.modelUsed}) đã chỉnh sửa khối ${elementPatches.length} phần tử!`
              : `AI (${llmRes.modelUsed}) đã đồng bộ chỉnh sửa toàn thiệp!`,
            canvasPatch,
            elementPatches,
            appliedChanges:
              summaryList.length > 0
                ? summaryList
                : [`Đã cập nhật ${elementPatches.length} phần tử`],
            aiEngineUsed: llmRes.provider,
            modelUsed: llmRes.modelUsed,
          } as AiDesignResult);
        }
      }

      // Studio Engine Pro fallback: bảng màu, hiệu ứng rơi, căn giữa & tinh chỉnh phần tử.
      const engineCanvasEdit = buildFallbackCanvasEdit({
        elements,
        prompt: userPrompt,
        canvasWidth: canvasW,
        selectionOnly,
      });
      const { canvasPatch, elementPatches, changes } = engineCanvasEdit;

      return NextResponse.json({
        success: true,
        message: selectionOnly
          ? `Studio Engine Pro đã chỉnh sửa đồng bộ ${elementPatches.length} phần tử trong khối!`
          : 'Studio Engine Pro đã đồng bộ chỉnh sửa toàn thiệp!',
        canvasPatch,
        elementPatches,
        appliedChanges: changes.length > 0 ? changes : ['Đã tối ưu đồng bộ khối đã chọn'],
        aiEngineUsed: 'algorithmic_studio_engine',
        modelUsed: 'Studio Engine Pro',
      } as AiDesignResult);
    }

    // MODE 7: Design Screen Block (Lego Block per screen fold)
    if (body.mode === 'design_screen_block') {
      const screenIdx = typeof body.screenIndex === 'number' ? Math.max(0, body.screenIndex) : 0;
      const startY = typeof body.startY === 'number' ? body.startY : screenIdx * 850;
      const canvasW = body.canvasWidth || 500;
      const groom = body.groomName?.trim() || 'Minh Thành';
      const bride = body.brideName?.trim() || 'Bảo Ngọc';
      const weddingDate = body.weddingDate?.trim() || '28 . 11 . 2026';
      const venue = body.venue?.trim() || 'Trung Tâm Tiệc Cưới Trống Đồng Palace';
      const screenLabel = body.screenLabel?.trim() || `Màn ${screenIdx + 1}`;
      const userPrompt =
        body.prompt?.trim() ||
        'Tạo 3 phương án thiết kế đương đại 2026 khác biệt rõ rệt: Editorial Vogue, Quiet Luxury Ngọc Lục Bảo, và Nocturne Đêm Tiệc';

      const currentElems = Array.isArray(body.currentElements) ? body.currentElements : [];
      const existingPhotos = currentElems
        .filter((e) => e.type === 'image' && typeof e.src === 'string' && e.src.trim().length > 0)
        .map((e) => e.src as string);

      const screenBlockPrompt = `Bạn là Giám đốc Nghệ thuật Thiệp Cưới LoveStory Studio (2025-2026).
Người dùng đang muốn đổi toàn bộ thiết kế riêng cho KHỐI MÀN HÌNH: "${screenLabel}" (Màn ${screenIdx + 1}, từ y=${startY}px đến ${startY + 850}px, rộng ${canvasW}px).
Cặp đôi: Chú rể "${groom}" & Cô dâu "${bride}", Ngày cưới "${weddingDate}", Địa điểm "${venue}".
Yêu cầu sáng tạo từ Quản trị viên: "${userPrompt}".

Hãy sáng tạo ĐÚNG 3 phương án thiết kế hoàn chỉnh KHÁC BIỆT HOÀN TOÀN về trường phái (TUYỆT ĐỐI KHÔNG lặp lại màu be cũ hay tím neon #D946EF/#EC4899):
- Phương án 1: Đương đại / Tạp chí Vogue ("layoutStyle": "full-bleed" nếu là Màn 1, nền trắng sứ #FFFFFF hoặc xám than).
- Phương án 2: Quiet Luxury / Botanical ("layoutStyle": "arch-hero", nền ivory #F9F7F3 kết hợp xanh ngọc lục bảo #14532D hoặc burgundy #881337).
- Phương án 3: Song Ảnh hoặc Đêm Tiệc Nocturne ("layoutStyle": "dual-portrait", nền sâu #0F172A/#1C1917 nhấn vàng champagne #EAB308).

Trả về JSON hợp lệ:
{
  "directions": [
    {
      "name": "Tên phương án 3-5 từ",
      "styleName": "Nhãn trường phái 2-3 từ",
      "desc": "Mô tả 1 câu thuyết phục",
      "heroEyebrow": "CHỮ IN HOA NGẮN",
      "headline": "${groom} & ${bride}",
      "subNote": "Lời mời ngắn tiếng Việt tinh tế",
      "layoutStyle": "arch-hero | full-bleed | dual-portrait",
      "palette": { "bg": "#F9F7F3", "accent": "#14532D", "text": "#1C1917", "cardBg": "rgba(255,255,255,0.75)" },
      "scriptFont": "Corinthia | Great Vibes | Pinyon Script",
      "serifFont": "Cormorant Garamond | Playfair Display",
      "ornament": "none | floral_corners | botanical_branch | arch_gold | editorial_crest | sakura_drift",
      "scriptHeader": "Save the Date | Ngày Chung Đôi | Forever Begins",
      "calStyle": "heart-handdrawn | swiss-minimal | ticket-pass | polaroid-torn | arch-mirror | floating-pill",
      "familyStyle": "editorial-vogue | quiet-luxury | royal-arch | envelope-seal",
      "timelineStyle": "milestone-cards | editorial-chronicle | floral-ribbon | minimal-chapters",
      "mapStyle": "editorial-concierge | split-venue | dark-luxury-map",
      "dresscodeStyle": "palette-cards | lookbook-arch | fabric-tags"
    }
  ]
}`;

      const llmRes = await callDesignLLM({
        prompt: screenBlockPrompt,
        jsonMode: true,
        maxOutputTokens: 2048,
      });

      let aiDirections: AiScreenDirectionInput[] = [];
      if (llmRes?.text) {
        const parsed = parseJsonPayload(llmRes.text);
        if (Array.isArray(parsed?.directions)) {
          aiDirections = parsed.directions.slice(0, 3);
        }
      }

      const screenVariants = buildAiScreenDesignVariants({
        screenIndex: screenIdx,
        startY,
        canvasWidth: canvasW,
        groom,
        bride,
        weddingDate,
        venue,
        existingPhotos,
        prompt: userPrompt,
        aiDirections,
      });

      return NextResponse.json({
        success: true,
        message: llmRes?.text
          ? `AI (${llmRes.modelUsed}) đã tạo ${screenVariants.length} kiểu thiết kế mới cho Màn ${screenIdx + 1}!`
          : `Studio Engine Pro đã tạo ${screenVariants.length} kiểu thiết kế cho Màn ${screenIdx + 1}!`,
        screenVariants,
        aiEngineUsed: llmRes?.provider || 'algorithmic_studio_engine',
        modelUsed: llmRes?.modelUsed || 'Studio Engine Pro',
      } as AiDesignResult);
    }

    // MODE 8: Clone Template from Reference Image or Reference URL
    if (body.mode === 'clone_from_reference') {
      const refUrl = body.referenceUrl?.trim() || '';
      const rawImg = body.referenceImageBase64?.trim() || '';
      const rawMime = body.referenceImageMimeType?.trim() || 'image/jpeg';

      if (!refUrl && !rawImg) {
        return NextResponse.json(
          { success: false, message: 'Vui lòng tải ảnh mẫu hoặc dán đường dẫn thiệp để sao chép thiết kế.' },
          { status: 400 }
        );
      }

      const groom = body.groomName?.trim() || 'Minh Thành';
      const bride = body.brideName?.trim() || 'Bảo Ngọc';
      const weddingDateStr = body.weddingDate?.trim() || '2026-11-28';
      const fidelity =
        body.cloneFidelity === 'inspired'
          ? 'biến tấu sáng tạo theo tinh thần mẫu gốc'
          : 'sao chép sát nhất bảng màu, cấu trúc khung ảnh và bố cục chữ của mẫu gốc';

      const imageParts: Array<{ mimeType: string; data: string }> = [];
      let extractedHtmlContext = '';
      let extractedTopColors: string[] = [];

      if (rawImg) {
        const commaIdx = rawImg.indexOf(',');
        const cleanB64 = commaIdx >= 0 ? rawImg.slice(commaIdx + 1) : rawImg;
        if (cleanB64.length > 7_000_000) {
          return NextResponse.json(
            { success: false, message: 'Ảnh tham chiếu quá lớn (tối đa ~5MB). Vui lòng chọn ảnh nhẹ hơn.' },
            { status: 400 }
          );
        }
        imageParts.push({ mimeType: rawMime, data: cleanB64 });
      }

      if (refUrl) {
        let parsedUrl: URL | null = null;
        try {
          parsedUrl = refUrl.startsWith('/')
            ? new URL(refUrl, req.nextUrl.origin)
            : new URL(refUrl);
        } catch {
          return NextResponse.json(
            { success: false, message: 'Đường dẫn URL không hợp lệ. Vui lòng nhập đường dẫn bắt đầu bằng https:// hoặc /thiep/...' },
            { status: 400 }
          );
        }

        const isInternalOrigin =
          refUrl.startsWith('/') ||
          parsedUrl.hostname === req.nextUrl.hostname ||
          ((parsedUrl.hostname === 'localhost' || parsedUrl.hostname === '127.0.0.1') &&
            (parsedUrl.port === req.nextUrl.port || !parsedUrl.port));

        if (isInternalOrigin) {
          const tplParam = parsedUrl.searchParams.get('template') || parsedUrl.searchParams.get('preset');
          const segments = parsedUrl.pathname.split('/').filter(Boolean);
          let dbSite: { title: string; slug: string; publishedSnapshot: string | null; draftData: string } | null = null;

          if (segments[0] === 'thiep' && segments.length >= 3) {
            const scoped = buildScopedDbSlug(segments[1], segments[2]);
            dbSite = await prisma.site.findUnique({ where: { slug: scoped } });
            if (!dbSite) {
              dbSite = await prisma.site.findFirst({ where: { slug: segments[2] } });
            }
          } else if (segments.length === 1 && !['admin', 'editor', 'dashboard', 'templates', 'login'].includes(segments[0])) {
            dbSite = await prisma.site.findUnique({ where: { slug: segments[0] } });
          }

          if (dbSite) {
            try {
              const rawSiteData = JSON.parse(dbSite.publishedSnapshot || dbSite.draftData || '{}');
              if (Array.isArray(rawSiteData.elements) && rawSiteData.elements.length > 0) {
                const stamp = Date.now().toString(36);
                const clonedElements = rawSiteData.elements.map((el: CanvasElement, idx: number) => ({
                  ...el,
                  id: `clone-${stamp}-${idx}`,
                  isLocked: false,
                }));
                return NextResponse.json({
                  success: true,
                  message: `Đã sao chép 100% bố cục trực tiếp từ thiệp "${dbSite.title}"!`,
                  name: `Bản sao — ${dbSite.title}`,
                  description: `Sao chép nguyên bản từ đường dẫn ${parsedUrl.pathname}`,
                  config: rawSiteData.canvas || { width: 500, height: 5000, background: '#ffffff' },
                  elements: clonedElements,
                  paletteName: 'Sao chép trực tiếp LoveStory',
                  aiEngineUsed: 'algorithmic_studio_engine',
                  modelUsed: 'LoveStory Direct Clone',
                } as AiDesignResult);
              }
            } catch {}
          }

          const templateLookupSlug = tplParam || (segments.length === 1 ? segments[0] : null);
          if (templateLookupSlug) {
            const preset = await getStudioTemplateAsync(templateLookupSlug);
            if (preset && Array.isArray(preset.elements)) {
              const stamp = Date.now().toString(36);
              const clonedElements = preset.elements.map((el: CanvasElement, idx: number) => ({
                ...el,
                id: `clone-tpl-${stamp}-${idx}`,
                isLocked: false,
              }));
              return NextResponse.json({
                success: true,
                message: `Đã sao chép mẫu "${preset.name}" từ đường dẫn!`,
                name: `Bản sao — ${preset.name}`,
                description: preset.description || `Sao chép từ mẫu ${templateLookupSlug}`,
                config: preset.config,
                elements: clonedElements,
                paletteName: 'Sao chép từ kho mẫu',
                aiEngineUsed: 'algorithmic_studio_engine',
                modelUsed: 'Template Direct Clone',
              } as AiDesignResult);
            }
          }
        }

        // Block SSRF private/loopback/link-local hosts (including redirect hops)
        const isBlockedExternalUrl = (urlObj: URL): boolean => {
          const host = urlObj.hostname.toLowerCase().replace(/^\[|\]$/g, '');
          if (
            !['http:', 'https:'].includes(urlObj.protocol) ||
            host === 'localhost' ||
            host === '0.0.0.0' ||
            host === '::1' ||
            host === '::' ||
            host.startsWith('fe80:') ||
            host.startsWith('fc') ||
            host.startsWith('fd') ||
            host.startsWith('::ffff:') ||
            host.endsWith('.local') ||
            host.endsWith('.internal')
          ) {
            return true;
          }
          const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
          if (ipv4Match) {
            const [, a, b] = ipv4Match.map(Number);
            if (
              a === 10 ||
              a === 127 ||
              a === 0 ||
              (a === 169 && b === 254) ||
              (a === 172 && b >= 16 && b <= 31) ||
              (a === 192 && b === 168)
            ) {
              return true;
            }
          }
          return false;
        };

        if (isBlockedExternalUrl(parsedUrl)) {
          return NextResponse.json(
            { success: false, message: 'Không thể truy cập địa chỉ nội bộ/localhost từ trình lấy mẫu ngoài.' },
            { status: 400 }
          );
        }

        try {
          let currentUrl = parsedUrl;
          let extRes: Response | null = null;
          for (let hop = 0; hop <= 2; hop++) {
            const res = await fetch(currentUrl.toString(), {
              redirect: 'manual',
              signal: AbortSignal.timeout(10000),
              headers: {
                'User-Agent': 'Mozilla/5.0 (compatible; LoveStoryStudioBot/1.0)',
                Accept: 'text/html,image/*;q=0.9,*/*;q=0.8',
              },
            });

            if (res.status >= 300 && res.status < 400) {
              const location = res.headers.get('location');
              if (!location || hop === 2) {
                return NextResponse.json(
                  { success: false, message: 'Đường dẫn chuyển hướng không hợp lệ hoặc quá nhiều lần chuyển hướng.' },
                  { status: 400 }
                );
              }
              let nextUrl: URL;
              try {
                nextUrl = new URL(location, currentUrl);
              } catch {
                return NextResponse.json(
                  { success: false, message: 'Đường dẫn chuyển hướng không hợp lệ.' },
                  { status: 400 }
                );
              }
              if (isBlockedExternalUrl(nextUrl)) {
                return NextResponse.json(
                  { success: false, message: 'Không thể chuyển hướng tới địa chỉ nội bộ/localhost.' },
                  { status: 400 }
                );
              }
              currentUrl = nextUrl;
              continue;
            }

            extRes = res;
            break;
          }

          if (!extRes) {
            return NextResponse.json(
              { success: false, message: 'Không thể tải nội dung từ đường dẫn chuyển hướng.' },
              { status: 400 }
            );
          }
          if (!extRes.ok) {
            return NextResponse.json(
              {
                success: false,
                message: `Không thể tải nội dung từ đường dẫn (HTTP ${extRes.status}). Bạn có thể chụp ảnh màn hình mẫu đó rồi dán trực tiếp vào ô ảnh!`,
              },
              { status: 400 }
            );
          }

          const contentType = (extRes.headers.get('content-type') || '').toLowerCase();
          if (contentType.startsWith('image/')) {
            const buf = Buffer.from(await extRes.arrayBuffer());
            if (buf.byteLength > 4_000_000) {
              return NextResponse.json(
                { success: false, message: 'Ảnh từ link vượt quá 4MB.' },
                { status: 400 }
              );
            }
            imageParts.push({
              mimeType: contentType.split(';')[0] || 'image/jpeg',
              data: buf.toString('base64'),
            });
          } else {
            const html = (await extRes.text()).slice(0, 280_000);
            const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
            const descMatch = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i);
            const ogTitleMatch = html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i);
            const hexCounts = new Map<string, number>();
            for (const m of html.matchAll(/#([0-9a-fA-F]{6})\b/g)) {
              const hex = `#${m[1].toUpperCase()}`;
              hexCounts.set(hex, (hexCounts.get(hex) || 0) + 1);
            }
            const topColors = Array.from(hexCounts.entries())
              .sort((a, b) => b[1] - a[1])
              .slice(0, 10)
              .map(([c]) => c);
            extractedTopColors = topColors;
            const textSnippets = html
              .replace(/<script[\s\S]*?<\/script>/gi, ' ')
              .replace(/<style[\s\S]*?<\/style>/gi, ' ')
              .replace(/<[^>]+>/g, ' ')
              .replace(/\s+/g, ' ')
              .trim()
              .slice(0, 1800);

            extractedHtmlContext = [
              `URL nguồn: ${parsedUrl.toString()}`,
              `Tiêu đề trang: ${ogTitleMatch?.[1] || titleMatch?.[1] || ''}`,
              `Mô tả: ${descMatch?.[1] || ''}`,
              `Mã màu xuất hiện nhiều: ${topColors.join(', ') || 'không rõ'}`,
              `Đoạn chữ trích từ trang: ${textSnippets}`,
            ].join('\n');
          }
        } catch {
          return NextResponse.json(
            {
              success: false,
              message: 'Không thể kết nối tới đường dẫn này (hoặc trang chặn bot). Mẹo: hãy chụp ảnh màn hình mẫu thiệp đó và dán (Ctrl+V) vào khung Ảnh bên trên!',
            },
            { status: 400 }
          );
        }
      }

      const clonePrompt = `Bạn là Chuyên gia Phục Dựng & Thiết Kế Thiệp Cưới của LoveStory Studio.
Nhiệm vụ: Hãy phân tích kỹ ${imageParts.length > 0 ? 'HÌNH ẢNH MẪU THIỆP ĐÍNH KÈM' : 'DỮ LIỆU TRÍCH XUẤT TỪ ĐƯỜNG DẪN MẪU'} để ${fidelity}.
${extractedHtmlContext ? `\n--- DỮ LIỆU TRÍCH TỪ LINK ---\n${extractedHtmlContext}\n` : ''}
${body.prompt?.trim() ? `\nGhi chú thêm của Admin: "${body.prompt.trim()}"\n` : ''}
Thay thông tin cặp đôi mới bằng: Chú rể ${groom}, Cô dâu ${bride}, Ngày cưới ${weddingDateStr}, Địa điểm ${body.venue || 'LoveStory Palace'}.

Hãy chọn chính xác nhất:
- "layoutVariant" trong 12 kiến trúc: ${VALID_LAYOUT_VARIANTS.join(', ')}
- "sectionOrder" trong 8 thứ tự: ${VALID_SECTION_ORDERS.join(', ')}
- "ornamentTheme" trong: botanical_leaves, floral_pastel, royal_emblem, minimal_lines
- "scriptFont" trong: ${VALID_VI_SCRIPT_FONTS.join(', ')}
- "serifFont" trong: ${VALID_VI_SERIF_FONTS.join(', ')}
- Bảng màu "palette" gồm các mã hex #RRGGBB lấy sát màu nền (bg), màu thẻ (cardBg), màu chữ chính (primaryText), màu chữ phụ (secondaryText), màu nhấn (accent) và hiệu ứng rơi "fallingType" trong ${VALID_FALLING_TYPES.join(', ')}.

Trả về JSON hợp lệ theo schema ("templateName" đặt theo phong cách nghệ thuật, KHÔNG chứa tên cô dâu chú rể; "closingQuote" viết mới 5-9 từ, KHÔNG lặp câu "Sự hiện diện của bạn là món quà vô giá"):
{
  "templateName": "Tên mẫu theo phong cách nghệ thuật",
  "description": "Mô tả 1 câu về phong cách vừa sao chép từ mẫu tham chiếu",
  "layoutVariant": "editorial_arch",
  "sectionOrder": "classic_story",
  "ornamentTheme": "botanical_leaves",
  "heroTitle": "Save The Date",
  "subtitleTag": "NHÃN PHỤ NGẮN",
  "s2Title": "TRÂN TRỌNG KÍNH MỜI",
  "s2GuestTag": "Quý Khách & Người Thương",
  "wording": "Lời ngỏ mời cưới 35-55 từ chuẩn tiếng Việt hợp với phong cách mẫu tham chiếu",
  "s3Title": "LỊCH TRÌNH TIỆC CƯỚI",
  "s4Title": "ALBUM KỶ NIỆM",
  "s5Title": "ĐỊA ĐIỂM TỔ CHỨC",
  "s6Title": "HỘP MỪNG CƯỚI",
  "closingQuote": "Lời cảm ơn kết thiệp sáng tạo 5-9 từ",
  "scriptFont": "Corinthia",
  "serifFont": "Playfair Display",
  "palette": {
    "bg": "#FAF7F2",
    "primaryText": "#3E2F2B",
    "secondaryText": "#6E5A53",
    "accent": "#B08968",
    "cardBg": "#FFFFFF",
    "fallingType": "petals"
  }
}`;

      const llmRes = await callDesignLLM({
        prompt: clonePrompt,
        jsonMode: true,
        maxOutputTokens: 2048,
        imageParts,
      });

      if (llmRes?.text) {
        const parsed = parseJsonPayload(llmRes.text) as AiArtDirectionPlan | null;
        if (parsed) {
          const pal = parsed.palette || {};
          const cleanClonePaletteName = sanitizeTemplateNameForWarehouse(parsed.templateName, {
            groomNames: [groom],
            brideNames: [bride],
            background: pal.bg,
            fallbackName: 'Mẫu Sao Chép Nghệ Thuật',
          }).cleanName;
          const resolvedPalette =
            isValidHexColor(pal.bg) && isValidHexColor(pal.primaryText) && isValidHexColor(pal.accent)
              ? {
                  name: cleanClonePaletteName,
                  bg: pal.bg as string,
                  primaryText: pal.primaryText as string,
                  secondaryText: isValidHexColor(pal.secondaryText) ? pal.secondaryText : (pal.primaryText as string),
                  accent: pal.accent as string,
                  cardBg: isValidHexColor(pal.cardBg) ? pal.cardBg : '#FFFFFF',
                  fallingType: VALID_FALLING_TYPES.includes(pal.fallingType as any)
                    ? (pal.fallingType as (typeof VALID_FALLING_TYPES)[number])
                    : 'petals',
                }
              : undefined;

          const result = applyAiArtDirection(body, parsed, resolvedPalette, {
            scriptFont: VALID_VI_SCRIPT_FONTS.includes(parsed.scriptFont || '') ? parsed.scriptFont : undefined,
            serifFont: VALID_VI_SERIF_FONTS.includes(parsed.serifFont || '') ? parsed.serifFont : undefined,
          });
          result.aiEngineUsed = llmRes.provider;
          result.modelUsed = llmRes.modelUsed;
          result.message = `AI (${llmRes.modelUsed}) đã dựng lại mẫu thiết kế từ ${imageParts.length > 0 ? 'ảnh tham chiếu' : 'đường dẫn'}!`;
          return NextResponse.json(result);
        }
      }

      const enginePalette =
        sanitizePaletteAnalysis(body.referencePalette) ||
        (imageParts.length === 0 ? buildPaletteAnalysisFromHexList(extractedTopColors) : null);
      if (enginePalette) {
        const engineResult = generateAlgorithmicTemplate({
          ...body,
          referencePalette: enginePalette,
          prompt: body.prompt || '',
        });
        engineResult.aiEngineUsed = 'algorithmic_studio_engine';
        engineResult.modelUsed = 'Studio Engine Pro';
        engineResult.message =
          imageParts.length > 0
            ? `Studio Engine Pro đã phân tích bảng màu ảnh mẫu & tái tạo mẫu "${engineResult.name}"!`
            : `Studio Engine Pro đã phân tích màu sắc & nội dung từ đường dẫn và tái tạo mẫu "${engineResult.name}"!`;
        engineResult.extractedNotes = describePaletteAnalysis(enginePalette);
        return NextResponse.json(engineResult);
      }

      if (imageParts.length > 0) {
        // Ảnh không trích xuất được bảng màu (ảnh lỗi / bị chặn canvas): vẫn dựng mẫu
        // theo mô tả thay vì chặn người dùng, kèm ghi chú trung thực.
        const imageFallback = generateAlgorithmicTemplate({
          ...body,
          prompt: body.prompt || '',
        });
        imageFallback.message = `Studio Engine Pro chưa đọc được bảng màu ảnh mẫu nên đã dựng mẫu "${imageFallback.name}" theo mô tả.`;
        imageFallback.extractedNotes = 'Không trích xuất được bảng màu từ ảnh — dùng bảng màu mặc định theo mô tả.';
        return NextResponse.json(imageFallback);
      }

      const fallbackResult = generateAlgorithmicTemplate({
        ...body,
        prompt: `${body.prompt || ''} ${extractedHtmlContext}`.trim(),
      });
      fallbackResult.message = 'Đã phân tích màu sắc & nội dung từ đường dẫn bằng Studio Engine Pro!';
      return NextResponse.json(fallbackResult);
    }

    return NextResponse.json(
      { success: false, message: 'Chế độ (mode) không hợp lệ.' },
      { status: 400 }
    );
  } catch (error: unknown) {
    console.error('AI Studio API Error:', error);
    const msg = error instanceof Error ? error.message : 'Lỗi nội bộ AI Studio';
    return NextResponse.json({ success: false, message: msg }, { status: 500 });
  }
}
