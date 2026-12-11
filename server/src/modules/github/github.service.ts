import axios from 'axios';
import { env } from '../../config/env.js';
import { NotFoundError, RateLimitError } from '../../shared/errors/AppError.js';
import { cacheStore } from '../../shared/utils/cache.js';
import { withRetry } from '../../shared/utils/retry.js';

export interface PublicContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

const githubClient = axios.create({
  baseURL: 'https://api.github.com',
  timeout: 12_000,
  headers: {
    Accept: 'application/vnd.github+json',
    ...(env.GITHUB_TOKEN ? { Authorization: `Bearer ${env.GITHUB_TOKEN}` } : {}),
  },
});

/**
 * Parse GitHub's public contribution calendar HTML fragment (`/users/:username/contributions`).
 * Returns empty array if GitHub changes markup or is unreachable.
 */
export function parseContributionHtml(html: string): PublicContributionDay[] {
  const days = new Map<string, PublicContributionDay>();
  const cellRegex = /<td\b[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*data-level="([0-4])"[^>]*>/g;
  const altCellRegex = /<td\b[^>]*data-level="([0-4])"[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*>/g;

  // Map tooltip counts by cell id if present: <tool-tip for="contribution-day-component-0-0">12 contributions on ...</tool-tip>
  const countByDate = new Map<string, number>();
  const idToDate = new Map<string, string>();
  const idRegex = /id="(contribution-day-component-[^"]+)"[^>]*data-date="(\d{4}-\d{2}-\d{2})"/g;
  let idMatch: RegExpExecArray | null;
  while ((idMatch = idRegex.exec(html)) !== null) {
    if (idMatch[1] && idMatch[2]) idToDate.set(idMatch[1], idMatch[2]);
  }
  const tipRegex = /<tool-tip[^>]*for="(contribution-day-component-[^"]+)"[^>]*>([^<]+)<\/tool-tip>/g;
  let tipMatch: RegExpExecArray | null;
  while ((tipMatch = tipRegex.exec(html)) !== null) {
    const date = idToDate.get(tipMatch[1] ?? '');
    const text = tipMatch[2] ?? '';
    if (date) {
      const numMatch = /^(\d+)\s+contribution/i.exec(text.trim());
      countByDate.set(date, numMatch ? Number(numMatch[1]) : 0);
    }
  }

  const levelFallbackCounts = [0, 2, 5, 9, 14] as const;

  let match: RegExpExecArray | null;
  while ((match = cellRegex.exec(html)) !== null) {
    const date = match[1]!;
    const level = Number(match[2]) as 0 | 1 | 2 | 3 | 4;
    days.set(date, {
      date,
      level,
      count: countByDate.get(date) ?? levelFallbackCounts[level],
    });
  }
  while ((match = altCellRegex.exec(html)) !== null) {
    const level = Number(match[1]) as 0 | 1 | 2 | 3 | 4;
    const date = match[2]!;
    if (!days.has(date)) {
      days.set(date, {
        date,
        level,
        count: countByDate.get(date) ?? levelFallbackCounts[level],
      });
    }
  }

  return Array.from(days.values()).sort((a, b) => a.date.localeCompare(b.date));
}

async function fetchPublicContributions(username: string, year?: number): Promise<PublicContributionDay[]> {
  try {
    const encoded = encodeURIComponent(username);
    const url = year
      ? `https://github.com/users/${encoded}/contributions?from=${year}-01-01&to=${year}-12-31`
      : `https://github.com/users/${encoded}/contributions`;
    const { data } = await axios.get<string>(url, {
      timeout: 8_000,
      headers: { Accept: 'text/html' },
    });
    return parseContributionHtml(data);
  } catch {
    return [];
  }
}

export async function fetchPublicContributionsByYear(
  username: string,
  year?: number,
): Promise<PublicContributionDay[]> {
  const clean = username.trim().replace(/^@/, '');
  const cacheKey = `public-contributions:${clean.toLowerCase()}:${year ?? 'recent'}`;
  const cached = cacheStore.get<PublicContributionDay[]>(cacheKey);
  if (cached) return cached;

  const contributions = await fetchPublicContributions(clean, year);
  cacheStore.set(cacheKey, contributions, 5 * 60_000);
  return contributions;
}

export async function fetchPublicGithubBundle(username: string) {
  const clean = username.trim().replace(/^@/, '');
  const cacheKey = `public-github:${clean.toLowerCase()}`;
  const cached = cacheStore.get<{
    user: unknown;
    repos: unknown[];
    events: unknown[];
    contributions: PublicContributionDay[];
  }>(cacheKey);
  if (cached) return cached;

  try {
    const encoded = encodeURIComponent(clean);
    const [userRes, reposRes, eventsRes, contributions] = await Promise.all([
      withRetry(() => githubClient.get(`/users/${encoded}`)),
      withRetry(() =>
        githubClient.get(`/users/${encoded}/repos`, { params: { per_page: 100, sort: 'updated', type: 'owner' } }),
      ),
      withRetry(() => githubClient.get(`/users/${encoded}/events/public`, { params: { per_page: 15 } })).catch(() => ({
        data: [],
      })),
      fetchPublicContributions(clean),
    ]);

    const bundle = {
      user: userRes.data,
      repos: reposRes.data as unknown[],
      events: eventsRes.data as unknown[],
      contributions,
    };
    cacheStore.set(cacheKey, bundle, 5 * 60_000);
    return bundle;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      if (status === 404) throw new NotFoundError(`GitHub user "@${clean}" was not found`);
      if (status === 403 || status === 429) throw new RateLimitError('GitHub API rate limit exceeded');
    }
    throw error;
  }
}
