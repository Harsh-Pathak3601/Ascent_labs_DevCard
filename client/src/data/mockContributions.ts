import type { ContributionDay, ContributionLevel } from '@/types/github';
import { addDays, startOfDay, toIsoDay } from '@/utils/date';
import { createRandom, MOCK_NOW } from './random';

export function levelFor(count: number): ContributionLevel {
  if (count === 0) return 0;
  if (count < 4) return 1;
  if (count < 8) return 2;
  if (count < 13) return 3;
  return 4;
}

/**
 * One year of daily contributions ending today. The window starts on a
 * Sunday so the heatmap renders complete week columns.
 */
function buildContributions(): ContributionDay[] {
  const random = createRandom(7);
  const today = startOfDay(MOCK_NOW);
  const firstDay = addDays(today, -364);
  const start = addDays(firstDay, -firstDay.getDay());
  const days: ContributionDay[] = [];
  let burst = 0;

  for (let date = start; date <= today; date = addDays(date, 1)) {
    const weekday = date.getDay();
    const isWeekend = weekday === 0 || weekday === 6;
    if (burst === 0 && random.chance(0.04)) burst = random.int(3, 9);
    const base = isWeekend ? random.int(0, 4) : random.int(0, 9);
    const rest = random.chance(isWeekend ? 0.45 : 0.14);
    let count = rest ? 0 : base + (burst > 0 ? random.int(5, 14) : 0);
    if (burst > 0) burst -= 1;
    // Keep a healthy current streak for the demo profile.
    if (today.getTime() - date.getTime() < 12 * 24 * 60 * 60 * 1000) count = Math.max(count, random.int(1, 6));
    days.push({ date: toIsoDay(date), count, level: levelFor(count) });
  }
  return days;
}

export const MOCK_CONTRIBUTIONS: ContributionDay[] = buildContributions();
