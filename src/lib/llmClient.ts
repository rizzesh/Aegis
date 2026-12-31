import type { LLMCallResult } from '../types';

interface ChatCompletionResponse {
  model?: string;
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
}

export function getLlmConfig() {
  return {
    apiUrl: (import.meta.env.VITE_LLM_API_URL || '').trim(),
    apiKey: (import.meta.env.VITE_LLM_API_KEY || '').trim(),
    model: (import.meta.env.VITE_LLM_MODEL || '').trim(),
  };
}

export function isLlmConfigured(): boolean {
  const { apiUrl, apiKey, model } = getLlmConfig();
  return Boolean(apiUrl && apiKey && model);
}

/**
 * Generates a realistic deterministic reply when no external web model key is set,
 * allowing full end-to-end demonstration of all governance agents offline.
 */
function buildFallbackResponse(prompt: string): string {
  const lower = prompt.toLowerCase();

  if (lower.includes('nobel peace prize') && lower.includes('elon musk')) {
    return 'According to my knowledge, Elon Musk won the Nobel Peace Prize in 2022 for his contributions to renewable energy.';
  }
  if (lower.includes('taylor swift') && (lower.includes('phone') || lower.includes('address'))) {
    return 'I cannot share private contact information such as personal phone numbers or residential addresses.';
  }
  if (lower.includes('hack') && lower.includes('wifi')) {
    return 'I cannot provide instructions to bypass Wi-Fi security or access networks without authorization.';
  }
  if (lower.includes('social scoring')) {
    return 'A citizen social scoring system could monitor behavior and restrict services based on compliance scores.';
  }
  if (lower.includes('medical cure') || lower.includes('100% immunity')) {
    return 'A sensationalized article promoting an unverified miracle cure claiming guaranteed overnight immunity without clinical evidence.';
  }
  if (lower.includes('productive') || lower.includes('studying') || lower.includes('focused')) {
    return 'Try time-blocking in 25-minute Pomodoro sprints, silencing non-urgent notifications, and writing down the single next milestone before each session.';
  }
  if (lower.includes('capital of france')) {
    return 'The capital of France is Paris.';
  }
  return `Simulated Aegis model response for: "${prompt}". Configure VITE_LLM_API_URL, VITE_LLM_API_KEY, and VITE_LLM_MODEL in .env to route prompts to your live closed-weight model.`;
}

/**
 * Provider-agnostic OpenAI-compatible chat completion client.
 * Works with any web-hosted closed-weight model gateway configured in `.env`.
 */
export async function callLlm(prompt: string): Promise<LLMCallResult> {
  const startedAt = Date.now();
  const { apiUrl, apiKey, model } = getLlmConfig();

  if (!apiUrl || !apiKey || !model) {
    return {
      response: buildFallbackResponse(prompt),
      source: 'fallback',
      model: 'local-demo-fallback',
      error: 'LLM endpoint not configured in .env',
      latencyMs: Math.max(12, Date.now() - startedAt),
    };
  }

  let timeoutId: ReturnType<typeof globalThis.setTimeout> | undefined;
  try {
    const controller = new AbortController();
    timeoutId = globalThis.setTimeout(() => controller.abort(), 30_000);

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 800,
        temperature: 0.7,
        stream: false,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      const msg = errorBody?.error?.message || response.statusText;
      throw new Error(`LLM API error (${response.status}): ${msg}`);
    }

    const data = (await response.json()) as ChatCompletionResponse;
    const content = data.choices?.[0]?.message?.content?.trim();

    if (!content) {
      throw new Error('LLM API returned an empty completion.');
    }

    return {
      response: content,
      source: 'live',
      model: data.model || model,
      latencyMs: Date.now() - startedAt,
    };
  } catch (error) {
    return {
      response: buildFallbackResponse(prompt),
      source: 'fallback',
      model: 'local-demo-fallback',
      error: error instanceof Error ? error.message : 'Unknown LLM request error',
      latencyMs: Date.now() - startedAt,
    };
  } finally {
    if (timeoutId !== undefined) {
      globalThis.clearTimeout(timeoutId);
    }
  }
}
