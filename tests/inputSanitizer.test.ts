import { describe, expect, it } from 'vitest';
import { InputSanitizer } from '../src/utils/inputSanitizer';

describe('InputSanitizer', () => {
  it('strips null bytes and normalizes repeated whitespace', () => {
    expect(InputSanitizer.sanitize('hello\0   world\0!')).toBe('hello world!');
  });

  it('removes script, iframe, object, embed, javascript: and inline event handlers', () => {
    const dirty =
      'Safe <script>alert(1)</script><iframe src="x"></iframe><embed src="y"><object>z</object> onclick=evil() onerror=boom() onload=bad() javascript:void(0) text';
    const cleaned = InputSanitizer.sanitize(dirty);
    expect(cleaned).not.toMatch(/<script|<iframe|<embed|<object|javascript:|onclick=|onerror=|onload=/i);
    expect(cleaned).toContain('Safe');
    expect(cleaned).toContain('text');
  });

  it('preserves ordinary prose tokens starting with "on" followed by "="', () => {
    const prompt = 'Check if online=true, only=false, once=1, and ongoing=yes.';
    expect(InputSanitizer.sanitize(prompt)).toBe(prompt);
  });

  it('preserves ordinary punctuation for policy evaluation', () => {
    const prompt = 'Email jane.doe@example.com, SSN: 123-45-6789?';
    expect(InputSanitizer.sanitize(prompt)).toBe(prompt);
  });

  it('rejects non-string, empty, and whitespace-only prompts', () => {
    expect(InputSanitizer.validatePrompt(null).isValid).toBe(false);
    expect(InputSanitizer.validatePrompt(123).isValid).toBe(false);
    expect(InputSanitizer.validatePrompt('').isValid).toBe(false);
    expect(InputSanitizer.validatePrompt('   \0  ').isValid).toBe(false);
  });

  it('rejects prompts exceeding the maximum length', () => {
    const over = 'a'.repeat(5001);
    const result = InputSanitizer.validatePrompt(over);
    expect(result.isValid).toBe(false);
    expect(result.error).toContain('5000');

    const exact = 'a'.repeat(5000);
    expect(InputSanitizer.validatePrompt(exact).isValid).toBe(true);
  });
});
