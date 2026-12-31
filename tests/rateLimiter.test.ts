import { describe, expect, it } from 'vitest';
import { RateLimiter } from '../src/utils/rateLimiter';

describe('RateLimiter', () => {
  it('allows requests up to the limit and blocks afterwards', () => {
    const limiter = new RateLimiter(3, 1000);
    expect(limiter.isAllowed('a', 100)).toBe(true);
    expect(limiter.isAllowed('a', 200)).toBe(true);
    expect(limiter.isAllowed('a', 300)).toBe(true);
    expect(limiter.isAllowed('a', 400)).toBe(false);
    expect(limiter.getRemaining('a', 400)).toBe(0);
    expect(limiter.getResetTime('a', 400)).toBe(1100);
  });

  it('resets window after expiration and isolates clients', () => {
    const limiter = new RateLimiter(2, 1000);
    expect(limiter.isAllowed('a', 0)).toBe(true);
    expect(limiter.isAllowed('a', 100)).toBe(true);
    expect(limiter.isAllowed('a', 200)).toBe(false);

    // Different client is unaffected
    expect(limiter.isAllowed('b', 200)).toBe(true);
    expect(limiter.getRemaining('b', 200)).toBe(1);

    // Window expired for client a
    expect(limiter.isAllowed('a', 1000)).toBe(true);
    expect(limiter.getRemaining('a', 1000)).toBe(1);
  });

  it('supports manual reset', () => {
    const limiter = new RateLimiter(1, 5000);
    expect(limiter.isAllowed('x', 0)).toBe(true);
    expect(limiter.isAllowed('x', 10)).toBe(false);
    limiter.reset('x');
    expect(limiter.isAllowed('x', 20)).toBe(true);
  });
});
