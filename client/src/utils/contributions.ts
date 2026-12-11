import type { DateRange } from '@/types/common';
import type { ContributionDay } from '@/types/github';
import { DATE_RANGE_DAYS, MONTH_LABELS, WEEKDAY_LABELS, fromIsoDay, toIsoDay } from './date';

export interface ContributionStats {
  total: number;
  dailyAverage: number;
  currentStreak: number;
  longestStreak: number;
  mostActiveDay: string;
  activeDays: number;
  bestDay: ContributionDay | null;
}

export interface ChartBucket {
  label: string;
  /** ISO date that starts the bucket (used for keys/tooltips). */
  start: string;
  count: number;
}

export interface WeekdayBucket {
  day: string;
  total: number;
  average: number;
}

/** Days in the last `range`, assuming `days` is sorted ascending and ends today. */
export function sliceRange(days: readonly ContributionDay[], range: DateRange): ContributionDay[] {
  return days.slice(-DATE_RANGE_DAYS[range]);
}

export function computeStreaks(days: readonly ContributionDay[]): { current: number; longest: number } {
  let longest = 0;
  let running = 0;
  for (const day of days) {
    running = day.count > 0 ? running + 1 : 0;
    longest = Math.max(longest, running);
  }
  let current = 0;
  // A streak is still "current" if today has no contributions yet.
  const lastIndex = days.length - 1;
  const startIndex = days[lastIndex]?.count === 0 ? lastIndex - 1 : lastIndex;
  for (let index = startIndex; index >= 0; index -= 1) {
    if ((days[index]?.count ?? 0) === 0) break;
    current += 1;
  }
  return { current, longest };
}

export function weekdayDistribution(days: readonly ContributionDay[]): WeekdayBucket[] {
  const totals = WEEKDAY_LABELS.map(() => ({ total: 0, occurrences: 0 }));
  for (const day of days) {
    const bucket = totals[fromIsoDay(day.date).getDay()];
    if (bucket) {
      bucket.total += day.count;
      bucket.occurrences += 1;
    }
  }
  return WEEKDAY_LABELS.map((label, index) => {
    const bucket = totals[index] ?? { total: 0, occurrences: 0 };
    return {
      day: label,
      total: bucket.total,
      average: bucket.occurrences ? Math.round((bucket.total / bucket.occurrences) * 10) / 10 : 0,
    };
  });
}

/** Stats for the selected range. Streaks always consider the whole history. */
export function computeContributionStats(
  allDays: readonly ContributionDay[],
  range: DateRange,
): ContributionStats {
  const days = sliceRange(allDays, range);
  const total = days.reduce((sum, day) => sum + day.count, 0);
  const { current, longest } = computeStreaks(allDays);
  const weekdays = weekdayDistribution(days);
  const mostActive = weekdays.reduce<WeekdayBucket | null>(
    (best, bucket) => (!best || bucket.total > best.total ? bucket : best),
    null,
  );
  const bestDay = days.reduce<ContributionDay | null>(
    (best, day) => (!best || day.count > best.count ? day : best),
    null,
  );
  return {
    total,
    dailyAverage: days.length ? Math.round((total / days.length) * 10) / 10 : 0,
    currentStreak: current,
    longestStreak: longest,
    mostActiveDay: mostActive && mostActive.total > 0 ? mostActive.day : '—',
    activeDays: days.filter((day) => day.count > 0).length,
    bestDay,
  };
}

/** Last 12 calendar months, oldest first. */
export function monthlyBuckets(days: readonly ContributionDay[]): ChartBucket[] {
  const buckets = new Map<string, ChartBucket>();
  for (const day of days) {
    const date = fromIsoDay(day.date);
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    const existing = buckets.get(key);
    if (existing) existing.count += day.count;
    else
      buckets.set(key, {
        label: `${MONTH_LABELS[date.getMonth()] ?? ''} ${String(date.getFullYear()).slice(2)}`,
        start: toIsoDay(new Date(date.getFullYear(), date.getMonth(), 1)),
        count: day.count,
      });
  }
  return Array.from(buckets.values()).slice(-12);
}

/** Daily buckets for short ranges, weekly buckets for long ranges. */
export function trendBuckets(allDays: readonly ContributionDay[], range: DateRange): ChartBucket[] {
  const days = sliceRange(allDays, range);
  const formatShort = (iso: string) => {
    const date = fromIsoDay(iso);
    return `${MONTH_LABELS[date.getMonth()] ?? ''} ${date.getDate()}`;
  };
  if (range === '7d' || range === '30d') {
    return days.map((day) => ({ label: formatShort(day.date), start: day.date, count: day.count }));
  }
  const buckets: ChartBucket[] = [];
  for (let index = 0; index < days.length; index += 7) {
    const week = days.slice(index, index + 7);
    const first = week[0];
    if (!first) continue;
    buckets.push({
      label: formatShort(first.date),
      start: first.date,
      count: week.reduce((sum, day) => sum + day.count, 0),
    });
  }
  return buckets;
}
