import axios from 'axios';

export interface RetryOptions {
  maxRetries?: number;
  baseDelayMs?: number;
}

function isRetryableError(error: unknown): boolean {
  if (!axios.isAxiosError(error)) return false;
  if (!error.response) return true; // Network / timeout
  const { status } = error.response;
  return status === 429 || status >= 500;
}

function parseRetryAfterMs(error: unknown): number | null {
  if (!axios.isAxiosError(error) || !error.response) return null;
  const header = error.response.headers['retry-after'];
  if (typeof header !== 'string') return null;
  const seconds = Number(header);
  if (!Number.isNaN(seconds) && seconds >= 0) return Math.min(seconds * 1000, 15_000);
  return null;
}

/** Execute an async operation with bounded exponential backoff + Retry-After support. */
export async function withRetry<T>(fn: () => Promise<T>, options: RetryOptions = {}): Promise<T> {
  const { maxRetries = 2, baseDelayMs = 300 } = options;
  let attempt = 0;

  while (true) {
    try {
      return await fn();
    } catch (error) {
      if (attempt >= maxRetries || !isRetryableError(error)) {
        throw error;
      }
      const retryAfter = parseRetryAfterMs(error);
      const backoff = retryAfter ?? baseDelayMs * 2 ** attempt;
      attempt += 1;
      await new Promise((resolve) => setTimeout(resolve, backoff));
    }
  }
}
