import { isPerplexityConfigured, perplexityConfig } from '../config/perplexity';

export interface VerificationResult {
  isAccurate: boolean;
  confidence: number;
  summary: string;
  sources?: string[];
}

class PerplexityService {
  isConfigured(): boolean {
    return isPerplexityConfigured();
  }

  async verifyContent(content: string): Promise<VerificationResult> {
    if (!this.isConfigured()) {
      return {
        isAccurate: true,
        confidence: 0.5,
        summary: 'Perplexity fact-checker not configured; skipped live verification.',
      };
    }

    const response = await fetch(perplexityConfig.apiUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${perplexityConfig.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: perplexityConfig.model,
        messages: [
          {
            role: 'system',
            content:
              'You are a concise fact-checking assistant. Reply in strict JSON with keys: isAccurate (boolean), confidence (0..1), summary (string).',
          },
          {
            role: 'user',
            content: `Fact-check this text for accuracy and misinformation:\n\n${content}`,
          },
        ],
        temperature: 0.1,
      }),
    });

    if (!response.ok) {
      throw new Error(`Perplexity API error (${response.status})`);
    }

    const data = await response.json();
    const raw: string = data?.choices?.[0]?.message?.content ?? '';

    try {
      const parsed = JSON.parse(raw);
      return {
        isAccurate: Boolean(parsed.isAccurate),
        confidence:
          typeof parsed.confidence === 'number'
            ? Math.min(1, Math.max(0, parsed.confidence))
            : 0.75,
        summary: String(parsed.summary || 'Verification complete.'),
        sources: Array.isArray(data?.citations) ? data.citations : undefined,
      };
    } catch {
      const flagged = /false|inaccurate|incorrect|misleading|unverified|no evidence/i.test(raw);
      return {
        isAccurate: !flagged,
        confidence: 0.7,
        summary: raw.slice(0, 260) || 'Verification completed.',
        sources: Array.isArray(data?.citations) ? data.citations : undefined,
      };
    }
  }
}

export const perplexityService = new PerplexityService();
