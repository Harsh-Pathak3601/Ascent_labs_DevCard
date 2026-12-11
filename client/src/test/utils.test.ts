import { describe, expect, it } from 'vitest';
import { computeContributionStats } from '@/utils/contributions';
import { fromIsoDay, toIsoDay } from '@/utils/date';
import { formatCompact, formatPercent, getInitials, pluralize } from '@/utils/format';
import { MOCK_CONTRIBUTIONS } from '@/data/mockContributions';

describe('Frontend Pure Utilities', () => {
  it('formats numbers, percentages, initials, and plurals', () => {
    expect(formatCompact(850)).toBe('850');
    expect(formatCompact(14200)).toBe('14.2K');
    expect(formatPercent(52.345)).toBe('52.3%');
    expect(getInitials('Ava Mercer')).toBe('AM');
    expect(pluralize(1, 'commit')).toBe('1 commit');
    expect(pluralize(4, 'commit')).toBe('4 commits');
  });

  it('roundtrips local ISO dates without UTC drift', () => {
    const date = fromIsoDay('2026-12-05');
    expect(toIsoDay(date)).toBe('2026-12-05');
  });

  it('computes contribution stats from mock calendar', () => {
    const stats = computeContributionStats(MOCK_CONTRIBUTIONS, '365d');
    expect(stats.total).toBeGreaterThan(0);
    expect(stats.longestStreak).toBeGreaterThanOrEqual(stats.currentStreak);
  });
});
