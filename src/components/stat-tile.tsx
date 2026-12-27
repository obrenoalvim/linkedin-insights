import { ArrowDown, ArrowRight, ArrowUp, type LucideIcon } from 'lucide-react';
import { Card } from './ui';
import { cn } from '../lib/utils';

type Delta = { value: number; unit: '%' | ' p.p.'; note?: string };

export function StatTile({
  label,
  value,
  sub,
  icon: Icon,
  accent = 'series-1',
  delta,
}: {
  label: string;
  value: string;
  sub?: string;
  delta?: Delta;
  icon: LucideIcon;
  accent?: 'series-1' | 'series-2' | 'series-3' | 'series-4';
}) {
  return (
    <Card className="relative overflow-hidden p-5">
      <div
        className={cn('absolute -top-6 -right-6 size-24 rounded-full opacity-[0.08]')}
        style={{ background: `var(--${accent})` }}
        aria-hidden
      />
      <div className="relative flex items-start justify-between">
        <p className="text-muted-foreground text-sm font-medium">{label}</p>
        <Icon className="text-muted-foreground size-4" strokeWidth={1.75} />
      </div>
      <p className="text-foreground relative mt-2 font-mono text-3xl font-semibold tabular-nums">
        {value}
      </p>
      {sub && <p className="text-muted-foreground relative mt-1 text-xs">{sub}</p>}
      {delta && <DeltaLine {...delta} />}
    </Card>
  );
}

function DeltaLine({ value, unit, note = 'vs. período comparado' }: Delta) {
  const rounded = Math.round(value * 10) / 10;
  const Arrow = rounded > 0 ? ArrowUp : rounded < 0 ? ArrowDown : ArrowRight;
  return (
    <p className="text-muted-foreground relative mt-2 text-xs">
      <span
        className={cn(
          'mr-1 inline-flex items-center gap-0.5 font-medium',
          rounded > 0 && 'text-[var(--chart-good)]',
          rounded < 0 && 'text-destructive',
        )}
      >
        <Arrow className="size-3" aria-hidden />
        {rounded > 0 && '+'}
        {rounded.toFixed(1).replace('.', ',')}
        {unit}
      </span>
      {note}
    </p>
  );
}
