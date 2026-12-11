import type { TooltipProps } from 'recharts';

/** Carbon tooltip shared by all Recharts charts. */
export function ChartTooltip({ active, payload, label, unit = 'contributions' }: TooltipProps<number, string> & { unit?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="border border-carbon bg-carbon px-3 py-2 font-mono text-2xs text-chalk shadow-hard-signal">
      <p className="text-concrete">{label}</p>
      {payload.map((entry) => (
        <p key={String(entry.dataKey)} className="mt-0.5">
          <span className="font-bold text-signal">{entry.value}</span> {entry.name === 'count' ? unit : entry.name}
        </p>
      ))}
    </div>
  );
}
