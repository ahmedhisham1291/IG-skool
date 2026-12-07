import { Arc } from '@/ui/arc';
import { formatPct, toFraction } from '../model/format';

// One number of a summary: the arc with the value inside, the name under it.

interface StatProps {
  label: string;
  value: number | null;
  /** Read by screen readers in place of the arc's default. */
  arcLabel: string;
  /** Shown in place of the number when there is none yet. */
  emptyText?: string;
}

function Stat({ label, value, arcLabel, emptyText }: StatProps) {
  return (
    <div className="flex items-center gap-4">
      <Arc value={toFraction(value)} size={48} label={arcLabel} />
      <div className="flex flex-col gap-0.5">
        <span className="font-display text-ink tabular-nums type-heading">
          {value === null && emptyText ? emptyText : formatPct(value)}
        </span>
        <span className="text-text-muted type-label">{label}</span>
      </div>
    </div>
  );
}

/** A plain count beside the arcs, such as the number of students. */
function CountStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col justify-center gap-0.5">
      <span className="font-display text-ink tabular-nums type-heading">{value}</span>
      <span className="text-text-muted type-label">{label}</span>
    </div>
  );
}

/** The row of numbers that leads a teacher's page (docs/DESIGN.md: a summary, then the table). */
function StatRow({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-center gap-x-12 gap-y-6 rounded-card border border-line bg-surface px-6 py-5">
      {children}
    </div>
  );
}

export { CountStat, Stat, StatRow };
