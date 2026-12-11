import type { LanguageShare, Repository } from '@/types/github';
import { languageColor } from '@/config/constants';

/** Language distribution weighted by repository size. */
export function computeLanguageShares(repositories: readonly Repository[]): LanguageShare[] {
  const totals = new Map<string, { size: number; repoCount: number }>();
  for (const repo of repositories) {
    const entry = totals.get(repo.language) ?? { size: 0, repoCount: 0 };
    entry.size += repo.sizeKb;
    entry.repoCount += 1;
    totals.set(repo.language, entry);
  }
  const grandTotal = Array.from(totals.values()).reduce((sum, entry) => sum + entry.size, 0) || 1;
  return Array.from(totals.entries())
    .map(([name, entry]) => ({
      name,
      repoCount: entry.repoCount,
      percentage: Math.round((entry.size / grandTotal) * 1000) / 10,
      color: languageColor(name),
    }))
    .sort((a, b) => b.percentage - a.percentage);
}
