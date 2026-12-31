interface RateLimitEntry {
  count: number;
  resetTime: number;
}

const DEFAULT_MAX_REQUESTS = 10;
const DEFAULT_WINDOW_MS = 60_000;

function readNumericEnv(key: string, fallback: number): number {
  const raw =
    typeof import.meta !== 'undefined' && import.meta.env
      ? Number(import.meta.env[key])
      : NaN;
  return Number.isFinite(raw) && raw > 0 ? raw : fallback;
}

/**
 * Sliding-window client-side rate limiter to protect configured web LLM endpoints
 * from accidental bursts during demos and testing.
 */
export class RateLimiter {
  private readonly buckets = new Map<string, RateLimitEntry>();
  private readonly maxRequests: number;
  private readonly windowMs: number;

  constructor(maxRequests?: number, windowMs?: number) {
    this.maxRequests =
      maxRequests ?? readNumericEnv('VITE_RATE_LIMIT_REQUESTS', DEFAULT_MAX_REQUESTS);
    this.windowMs =
      windowMs ?? readNumericEnv('VITE_RATE_LIMIT_WINDOW', DEFAULT_WINDOW_MS);
  }

  isAllowed(clientId: string, now = Date.now()): boolean {
    const entry = this.buckets.get(clientId);

    if (!entry || now >= entry.resetTime) {
      this.buckets.set(clientId, { count: 1, resetTime: now + this.windowMs });
      return true;
    }

    if (entry.count >= this.maxRequests) {
      return false;
    }

    entry.count += 1;
    return true;
  }

  getRemaining(clientId: string, now = Date.now()): number {
    const entry = this.buckets.get(clientId);
    if (!entry || now >= entry.resetTime) {
      return this.maxRequests;
    }
    return Math.max(0, this.maxRequests - entry.count);
  }

  getResetTime(clientId: string, now = Date.now()): number {
    const entry = this.buckets.get(clientId);
    if (!entry || now >= entry.resetTime) {
      return now + this.windowMs;
    }
    return entry.resetTime;
  }

  reset(clientId?: string): void {
    if (clientId) {
      this.buckets.delete(clientId);
    } else {
      this.buckets.clear();
    }
  }
}

export const rateLimiter = new RateLimiter();
