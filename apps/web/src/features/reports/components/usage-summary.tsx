import { wholePercent } from '@ig-skool/shared';
import { strings } from '@/strings';
import { Arc } from '@/ui/arc';
import type { UsageSummary } from '../model/types';

const t = strings.reports.usage;

function Stat({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="flex flex-col gap-1 px-6 py-5">
      <dt className="text-text-muted type-label">{label}</dt>
      <dd className="flex flex-col gap-1">
        <span className="text-ink type-numeral">{value}</span>
        <span className="text-text-muted type-caption">{note}</span>
      </dd>
    </div>
  );
}

/** The short summary that leads the page: active students, completed lessons, the grade arc. */
function UsageSummaryCard({ summary }: { summary: UsageSummary }) {
  const grade = summary.avgExamPct;
  return (
    <section aria-label={t.summaryLabel} className="rounded-card border border-line bg-surface">
      <dl className="grid divide-y divide-line lg:grid-cols-4 lg:divide-x lg:divide-y-0">
        <Stat
          label={t.active7}
          value={String(summary.active7d)}
          note={t.ofKids(summary.kidsTotal)}
        />
        <Stat
          label={t.active30}
          value={String(summary.active30d)}
          note={t.ofKids(summary.kidsTotal)}
        />
        <Stat
          label={t.completed}
          value={String(summary.lessonsCompleted)}
          note={t.completed30(summary.lessonsCompleted30d)}
        />
        <div className="flex flex-col gap-1 px-6 py-5">
          <dt className="text-text-muted type-label">{t.grade}</dt>
          <dd className="flex items-center justify-between gap-4">
            <span className="flex flex-col gap-1">
              <span className="text-ink type-numeral">
                {grade === null ? '–' : `${wholePercent(grade)}%`}
              </span>
              <span className="text-text-muted type-caption">
                {grade === null ? t.noGrade : t.gradeHint}
              </span>
            </span>
            <Arc value={(grade ?? 0) / 100} size={64} decorative />
          </dd>
        </div>
      </dl>
    </section>
  );
}

export { UsageSummaryCard };
