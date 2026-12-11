import { useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Sector, type SectorProps } from 'recharts';
import type { LanguageShare } from '@/types/github';
import { CHART_COLORS } from '@/config/constants';
import { cn } from '@/utils/cn';
import { formatPercent } from '@/utils/format';

export interface LanguageDonutProps {
  languages: readonly LanguageShare[];
  className?: string;
  size?: number;
}

function renderActiveShape(props: unknown) {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } = props as SectorProps;
  return (
    <Sector
      cx={cx}
      cy={cy}
      innerRadius={innerRadius}
      outerRadius={Number(outerRadius ?? 0) + 6}
      startAngle={startAngle}
      endAngle={endAngle}
      fill={fill}
    />
  );
}

/** Interactive language distribution donut with a linked legend. */
export function LanguageDonut({ languages, className, size = 200 }: LanguageDonutProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = languages[activeIndex] ?? languages[0];
  const data = languages.map((language) => ({ ...language }));

  return (
    <div className={cn('flex flex-col items-center gap-6 sm:flex-row sm:items-center', className)}>
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="percentage"
              nameKey="name"
              innerRadius="62%"
              outerRadius="88%"
              paddingAngle={1.5}
              stroke={CHART_COLORS.chalk}
              strokeWidth={2}
              activeIndex={activeIndex}
              activeShape={renderActiveShape}
              onMouseEnter={(_, index) => setActiveIndex(index)}
              isAnimationActive={false}
            >
              {data.map((language) => (
                <Cell key={language.name} fill={language.color} className="cursor-pointer outline-none" />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        {active && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-mono text-2xl font-bold">{formatPercent(active.percentage)}</span>
            <span className="label mt-0.5">{active.name}</span>
          </div>
        )}
      </div>
      <ul className="w-full flex-1 divide-y divide-concrete/70" aria-label="Languages">
        {languages.map((language, index) => (
          <li key={language.name}>
            <button
              type="button"
              onMouseEnter={() => setActiveIndex(index)}
              onFocus={() => setActiveIndex(index)}
              onClick={() => setActiveIndex(index)}
              aria-pressed={index === activeIndex}
              className={cn(
                'flex w-full flex-col gap-1.5 py-2 text-left text-sm transition-colors',
                index === activeIndex ? 'text-carbon' : 'text-ash hover:text-carbon',
              )}
            >
              <div className="flex w-full items-center gap-3">
                <span className="h-2.5 w-2.5 shrink-0" style={{ backgroundColor: language.color }} aria-hidden />
                <span className={cn('flex-1 truncate', index === activeIndex && 'font-medium')}>{language.name}</span>
                <span className="font-mono text-xs tabular-nums">{formatPercent(language.percentage)}</span>
              </div>
              <div className="h-1 w-full bg-paper">
                <div
                  className="h-full transition-all"
                  style={{
                    width: `${Math.max(2, Math.min(100, language.percentage))}%`,
                    backgroundColor: language.color,
                  }}
                />
              </div>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
