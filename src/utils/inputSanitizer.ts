export interface ValidationResult {
  isValid: boolean;
  sanitized?: string;
  error?: string;
}

const DEFAULT_MAX_LENGTH = 5000;

function getMaxPromptLength(): number {
  const raw =
    typeof import.meta !== 'undefined' && import.meta.env
      ? Number(import.meta.env.VITE_MAX_PROMPT_LENGTH)
      : NaN;
  return Number.isFinite(raw) && raw > 0 ? raw : DEFAULT_MAX_LENGTH;
}

const UNSAFE_HTML_PATTERNS: RegExp[] = [
  /<script\b[^>]*>[\s\S]*?<\/script>/gi,
  /<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi,
  /<object\b[^>]*>[\s\S]*?<\/object>/gi,
  /<embed\b[^>]*>/gi,
  /javascript\s*:/gi,
  /\bon(?:abort|animation\w+|auxclick|beforeinput|blur|canplay\w*|change|click|close|contextmenu|copy|cut|dblclick|drag\w*|drop|ended|error|focus\w*|input|invalid|key\w+|load\w*|mouse\w*|paste|pause|play\w*|pointer\w*|progress|reset|resize|scroll|search|seek\w*|select\w*|submit|toggle|touch\w+|transition\w*|unload|wheel)\s*=/gi,
];

/**
 * Strips potentially dangerous HTML/script payloads and normalizes whitespace
 * while preserving ordinary prompt punctuation for policy evaluation.
 */
export class InputSanitizer {
  static sanitize(input: string): string {
    let cleaned = input.split('\0').join('').trim();
    for (const pattern of UNSAFE_HTML_PATTERNS) {
      cleaned = cleaned.replace(pattern, '');
    }
    return cleaned.replace(/\s{2,}/g, ' ').trim();
  }

  static validatePrompt(prompt: unknown): ValidationResult {
    if (typeof prompt !== 'string') {
      return { isValid: false, error: 'Prompt must be text.' };
    }

    const sanitized = this.sanitize(prompt);

    if (sanitized.length === 0) {
      return { isValid: false, error: 'Prompt cannot be empty.' };
    }

    const maxLength = getMaxPromptLength();
    if (sanitized.length > maxLength) {
      return {
        isValid: false,
        error: `Prompt exceeds the maximum length of ${maxLength} characters.`,
      };
    }

    return { isValid: true, sanitized };
  }
}
