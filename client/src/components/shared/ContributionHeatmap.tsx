import React, { useMemo, useState } from 'react';
import { Activity, Calendar, Flame, Grid3X3 } from 'lucide-react';
import { cn } from '@/utils/cn';
import { formatDate } from '@/utils/format';
import type { ContributionDay } from '@/types/github';
import type { DateRange } from '@/types/common';

export interface ContributionHeatmapProps {
  days: readonly ContributionDay[];
  highlightRange?: DateRange;
  showLegend?: boolean;
  showTotal?: boolean;
  defaultMode?: 'grid' | 'pulse';
  className?: string;
}

const WEEKDAY_LABELS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'] as const;
const MONTH_NAMES = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'] as const;

const LEVEL_CLASSES: Record<ContributionDay['level'], string> = {
  0: 'fill-concrete/35',
  1: 'fill-signal/25',
  2: 'fill-signal/50',
  3: 'fill-signal/75',
  4: 'fill-signal',
};

const RANGE_DAYS: Record<DateRange, number> = {
  '7d': 7,
  '30d': 30,
  '90d': 90,
  '365d': 365,
};

interface HeatmapCellData {
  day: ContributionDay;
  weekIndex: number;
  weekday: number;
  inRange: boolean;
}

interface WeekPulse {
  weekIndex: number;
  total: number;
  startDate: string;
  endDate: string;
  monthLabel: string;
}

export const ContributionHeatmap: React.FC<ContributionHeatmapProps> = ({
  days,
  highlightRange = '365d',
  showLegend = true,
  showTotal = true,
  defaultMode = 'grid',
  className,
}) => {
  const [mode, setMode] = useState<'grid' | 'pulse'>(defaultMode);
  const [hovered, setHovered] = useState<{
    day: ContributionDay;
    x: number;
    y: number;
  } | null>(null);
  const [hoveredWeek, setHoveredWeek] = useState<WeekPulse | null>(null);

  const {
    cells,
    weeks,
    monthMarkers,
    totalInRange,
    weeklyPulses,
    maxWeekTotal,
    weekdayTotals,
    maxWeekdayTotal,
    longestStreak,
    currentStreak,
    peakDay,
  } = useMemo(() => {
    if (days.length === 0) {
      return {
        cells: [] as HeatmapCellData[],
        weeks: 0,
        monthMarkers: [] as Array<{ weekIndex: number; label: string }>,
        totalInRange: 0,
        weeklyPulses: [] as WeekPulse[],
        maxWeekTotal: 0,
        weekdayTotals: [0, 0, 0, 0, 0, 0, 0],
        maxWeekdayTotal: 0,
        longestStreak: 0,
        currentStreak: 0,
        peakDay: null as ContributionDay | null,
      };
    }

    const cutoffIndex = Math.max(0, days.length - RANGE_DAYS[highlightRange]);
    const firstDate = new Date(`${days[0]!.date}T00:00:00`);
    const leadingOffset = firstDate.getDay();

    const mapped: HeatmapCellData[] = [];
    const seenMonths = new Set<string>();
    const markers: Array<{ weekIndex: number; label: string }> = [];
    const weekMap = new Map<number, WeekPulse>();
    const byWeekday = [0, 0, 0, 0, 0, 0, 0];

    let rangeSum = 0;
    let bestStreak = 0;
    let runningStreak = 0;
    let bestDay: ContributionDay | null = null;

    days.forEach((day, idx) => {
      const slot = idx + leadingOffset;
      const weekIndex = Math.floor(slot / 7);
      const weekday = slot % 7;
      const inRange = idx >= cutoffIndex;

      if (inRange) {
        rangeSum += day.count;
        byWeekday[weekday] = (byWeekday[weekday] ?? 0) + day.count;
        if (!bestDay || day.count > bestDay.count) {
          bestDay = day;
        }
      }

      if (day.count > 0) {
        runningStreak += 1;
        if (runningStreak > bestStreak) bestStreak = runningStreak;
      } else {
        runningStreak = 0;
      }

      const d = new Date(`${day.date}T00:00:00`);
      const mLabel = MONTH_NAMES[d.getMonth()] ?? '';
      const monthKey = `${d.getFullYear()}-${d.getMonth()}`;
      if (!seenMonths.has(monthKey) && weekday <= 2) {
        seenMonths.add(monthKey);
        markers.push({ weekIndex, label: mLabel });
      }

      const existingWeek = weekMap.get(weekIndex);
      if (existingWeek) {
        existingWeek.total += day.count;
        existingWeek.endDate = day.date;
      } else {
        weekMap.set(weekIndex, {
          weekIndex,
          total: day.count,
          startDate: day.date,
          endDate: day.date,
          monthLabel: mLabel,
        });
      }

      mapped.push({ day, weekIndex, weekday, inRange });
    });

    // Current streak from the latest day backwards
    let activeStreak = 0;
    for (let i = days.length - 1; i >= 0; i -= 1) {
      if (days[i]!.count > 0) {
        activeStreak += 1;
      } else if (i < days.length - 1) {
        break;
      }
    }

    const totalWeeks = Math.max(1, Math.ceil((days.length + leadingOffset) / 7));
    const pulses = Array.from(weekMap.values()).sort((a, b) => a.weekIndex - b.weekIndex);
    const maxWeek = pulses.reduce((max, w) => Math.max(max, w.total), 0);
    const maxWday = Math.max(...byWeekday, 0);

    return {
      cells: mapped,
      weeks: totalWeeks,
      monthMarkers: markers,
      totalInRange: rangeSum,
      weeklyPulses: pulses,
      maxWeekTotal: maxWeek,
      weekdayTotals: byWeekday,
      maxWeekdayTotal: maxWday,
      longestStreak: bestStreak,
      currentStreak: activeStreak,
      peakDay: bestDay,
    };
  }, [days, highlightRange]);

  // 2D grid geometry
  const CELL_SIZE = 12;
  const CELL_GAP = 3;
  const STEP = CELL_SIZE + CELL_GAP;
  const LEFT_PAD = 32;
  const TOP_PAD = 22;
  const gridWidth = LEFT_PAD + Math.max(weeks, 1) * STEP;
  const gridHeight = TOP_PAD + 7 * STEP;

  // Pulse skyline geometry
  const PULSE_W = 680;
  const PULSE_H = 124;
  const PULSE_BAR_TOP = 18;
  const PULSE_BAR_BOTTOM = 102;
  const PULSE_MAX_BAR_H = PULSE_BAR_BOTTOM - PULSE_BAR_TOP;
  const avgWeekTotal = weeklyPulses.length > 0 ? totalInRange / weeklyPulses.length : 0;
  const avgLineY =
    maxWeekTotal > 0 ? PULSE_BAR_BOTTOM - (avgWeekTotal / maxWeekTotal) * PULSE_MAX_BAR_H : PULSE_BAR_BOTTOM;

  return (
    <div className={cn('relative select-none', className)}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        {showTotal ? (
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-ash">
            <Calendar className="h-3.5 w-3.5 text-signal" />
            <span>
              <strong className="text-carbon">{totalInRange.toLocaleString()}</strong> contributions in selected range
            </span>
          </div>
        ) : (
          <span />
        )}

        <div className="inline-flex border border-concrete bg-paper p-0.5" role="group" aria-label="Heatmap view mode">
          <button
            type="button"
            onClick={() => setMode('grid')}
            aria-pressed={mode === 'grid'}
            className={cn(
              'inline-flex items-center gap-1 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider transition-colors',
              mode === 'grid' ? 'bg-carbon text-chalk' : 'text-ash hover:text-carbon',
            )}
          >
            <Grid3X3 className="h-3 w-3" />
            Grid
          </button>
          <button
            type="button"
            onClick={() => setMode('pulse')}
            aria-pressed={mode === 'pulse'}
            className={cn(
              'inline-flex items-center gap-1 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider transition-colors',
              mode === 'pulse' ? 'bg-signal text-chalk' : 'text-ash hover:text-carbon',
            )}
          >
            <Activity className="h-3 w-3" />
            Pulse
          </button>
        </div>
      </div>

      {mode === 'grid' ? (
        <div className="relative overflow-x-auto">
          <svg
            viewBox={`0 0 ${gridWidth} ${gridHeight}`}
            className="block h-auto min-w-[680px] w-full"
            role="img"
            aria-label={`Contribution heatmap showing ${totalInRange} contributions`}
          >
            {monthMarkers.map((m, idx) => (
              <text
                key={`${m.label}-${idx}`}
                x={LEFT_PAD + m.weekIndex * STEP}
                y={12}
                className="fill-ash font-mono text-[9px] tracking-wider"
              >
                {m.label}
              </text>
            ))}

            {[1, 3, 5].map((dayIdx) => (
              <text
                key={dayIdx}
                x={0}
                y={TOP_PAD + dayIdx * STEP + 9}
                className="fill-ash font-mono text-[9px]"
              >
                {WEEKDAY_LABELS[dayIdx]}
              </text>
            ))}

            {cells.map((cell) => {
              const cx = LEFT_PAD + cell.weekIndex * STEP;
              const cy = TOP_PAD + cell.weekday * STEP;
              return (
                <rect
                  key={cell.day.date}
                  x={cx}
                  y={cy}
                  width={CELL_SIZE}
                  height={CELL_SIZE}
                  data-testid="heatmap-cell"
                  data-level={cell.day.level}
                  tabIndex={0}
                  className={cn(
                    'cursor-pointer stroke-concrete/40 stroke-[0.5] transition-opacity outline-none focus:stroke-carbon focus:stroke-[1.5]',
                    LEVEL_CLASSES[cell.day.level],
                    !cell.inRange && 'opacity-25',
                  )}
                  aria-label={`${formatDate(cell.day.date)}: ${cell.day.count} contributions`}
                  onMouseEnter={() =>
                    setHovered({
                      day: cell.day,
                      x: ((cx + CELL_SIZE / 2) / gridWidth) * 100,
                      y: (cy / gridHeight) * 100,
                    })
                  }
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() =>
                    setHovered({
                      day: cell.day,
                      x: ((cx + CELL_SIZE / 2) / gridWidth) * 100,
                      y: (cy / gridHeight) * 100,
                    })
                  }
                  onBlur={() => setHovered(null)}
                />
              );
            })}
          </svg>

          {hovered ? (
            <div
              role="tooltip"
              style={{
                left: `${Math.min(86, Math.max(14, hovered.x))}%`,
                top: `${Math.max(12, hovered.y)}%`,
              }}
              className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full border border-carbon bg-carbon px-2.5 py-1 font-mono text-[11px] whitespace-nowrap text-chalk shadow-sm"
            >
              <span className="font-semibold text-signal">{hovered.day.count}</span>{' '}
              {hovered.day.count === 1 ? 'contribution' : 'contributions'} on{' '}
              {formatDate(hovered.day.date)}
            </div>
          ) : null}
        </div>
      ) : (
        <div className="space-y-4">
          {/* 52-Week Activity Pulse Skyline */}
          <div className="border border-concrete/70 bg-paper/50 p-3">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-ash">
              <span className="uppercase tracking-wider">Weekly Commit Pulse</span>
              <span className="text-carbon">
                {hoveredWeek
                  ? `${formatDate(hoveredWeek.startDate)} – ${formatDate(hoveredWeek.endDate)} · ${hoveredWeek.total} commits`
                  : `Avg ${avgWeekTotal.toFixed(1)} commits / week`}
              </span>
            </div>

            <div className="overflow-x-auto">
              <svg
                viewBox={`0 0 ${PULSE_W} ${PULSE_H}`}
                className="block h-auto min-w-[560px] w-full"
                role="img"
                aria-label="Weekly contribution pulse chart"
              >
                {/* Dotted weekly average baseline */}
                <line
                  x1={0}
                  y1={avgLineY}
                  x2={PULSE_W}
                  y2={avgLineY}
                  stroke="#77736C"
                  strokeDasharray="3 3"
                  strokeWidth="0.9"
                />

                {weeklyPulses.map((wk, idx) => {
                  const slotW = PULSE_W / Math.max(1, weeklyPulses.length);
                  const barW = Math.max(4, slotW - 3);
                  const x = idx * slotW + 1.5;
                  const barH =
                    wk.total > 0 && maxWeekTotal > 0
                      ? Math.max(4, (wk.total / maxWeekTotal) * PULSE_MAX_BAR_H)
                      : 2;
                  const y = PULSE_BAR_BOTTOM - barH;
                  const isActive = hoveredWeek?.weekIndex === wk.weekIndex;
                  const isHigh = maxWeekTotal > 0 && wk.total / maxWeekTotal >= 0.6;

                  return (
                    <g
                      key={wk.weekIndex}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredWeek(wk)}
                      onMouseLeave={() => setHoveredWeek(null)}
                    >
                      <rect
                        x={x}
                        y={y}
                        width={barW}
                        height={barH}
                        fill={isActive ? '#20201E' : wk.total === 0 ? '#D4D1C8' : isHigh ? '#E44835' : '#EC8476'}
                      />
                    </g>
                  );
                })}

                {/* Month baseline labels */}
                {monthMarkers.map((m, idx) => {
                  const slotW = PULSE_W / Math.max(1, weeklyPulses.length);
                  return (
                    <text
                      key={`${m.label}-${idx}`}
                      x={m.weekIndex * slotW}
                      y={PULSE_H - 4}
                      className="fill-ash font-mono text-[8.5px] tracking-wider"
                    >
                      {m.label}
                    </text>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Weekday Rhythm + Streak Strip */}
          <div className="grid gap-4 md:grid-cols-12">
            <div className="border border-concrete/70 bg-paper/50 p-3 md:col-span-7">
              <p className="mb-2.5 font-mono text-[10px] uppercase tracking-wider text-ash">
                Weekday Rhythm
              </p>
              <div className="grid grid-cols-7 gap-2">
                {WEEKDAY_LABELS.map((label, idx) => {
                  const count = weekdayTotals[idx] ?? 0;
                  const pct = maxWeekdayTotal > 0 ? Math.round((count / maxWeekdayTotal) * 100) : 0;
                  const isPeak = maxWeekdayTotal > 0 && count === maxWeekdayTotal;
                  return (
                    <div key={label} className="flex flex-col items-center gap-1.5">
                      <div className="flex h-14 w-full items-end bg-chalk p-0.5 border border-concrete/60">
                        <div
                          className={cn('w-full transition-all', isPeak ? 'bg-signal' : 'bg-carbon/75')}
                          style={{ height: `${Math.max(8, pct)}%` }}
                        />
                      </div>
                      <span className={cn('font-mono text-[9px]', isPeak ? 'font-bold text-signal' : 'text-ash')}>
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-px border border-concrete bg-concrete md:col-span-5">
              <div className="flex flex-col justify-between bg-chalk p-2.5 sm:p-3">
                <span className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider text-ash">
                  <Flame className="h-3 w-3 shrink-0 text-signal" /> Streak
                </span>
                <p className="mt-2 font-mono text-base font-bold text-carbon sm:text-lg">{currentStreak}d</p>
              </div>
              <div className="flex flex-col justify-between bg-chalk p-2.5 sm:p-3">
                <span className="font-mono text-[9px] uppercase tracking-wider text-ash">Best Run</span>
                <p className="mt-2 font-mono text-base font-bold text-carbon sm:text-lg">{longestStreak}d</p>
              </div>
              <div className="flex flex-col justify-between bg-chalk p-2.5 sm:p-3">
                <span className="font-mono text-[9px] uppercase tracking-wider text-ash">Peak Day</span>
                <p className="mt-2 font-mono text-base font-bold text-signal sm:text-lg">{peakDay?.count ?? 0}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {showLegend && mode === 'grid' ? (
        <div className="mt-2.5 flex items-center justify-end gap-1.5 font-mono text-[10px] text-ash">
          <span>Less</span>
          {([0, 1, 2, 3, 4] as const).map((level) => (
            <span
              key={level}
              className={cn(
                'inline-block h-2.5 w-2.5 border border-concrete/50',
                level === 0 && 'bg-concrete/35',
                level === 1 && 'bg-signal/25',
                level === 2 && 'bg-signal/50',
                level === 3 && 'bg-signal/75',
                level === 4 && 'bg-signal',
              )}
            />
          ))}
          <span>More</span>
        </div>
      ) : null}
    </div>
  );
};
