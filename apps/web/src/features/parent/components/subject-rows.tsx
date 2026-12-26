import { strings } from '@/strings';
import { Arc } from '@/ui/arc';
import { LocalTime } from '@/ui/local-time';
import { percentText } from '../model/progress';
import type { SubjectSummary } from '../model/types';

const t = strings.parent;

/** When the child last worked, in the reader's time zone. */
function Activity({ at }: { at: string | null }) {
  if (!at) return <>{t.neverActive}</>;
  return (
    <>
      {t.lastActive} <LocalTime iso={at} mode="date" />
    </>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col">
      <dt className="text-text-muted type-caption">{label}</dt>
      <dd className="font-medium text-ink tabular-nums type-body">{value}</dd>
    </div>
  );
}

/** A child's subjects as rows: the arc, lessons done and the average exam. */
function SubjectRows({ subjects }: { subjects: SubjectSummary[] }) {
  if (subjects.length === 0) return <p className="text-text-muted type-body">{t.noSubjects}</p>;
  return (
    <ul className="divide-y divide-line">
      {subjects.map((s) => (
        <li
          key={s.subject_id}
          className="flex flex-col gap-4 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-4">
            <Arc
              value={s.completed_pct / 100}
              size={56}
              label={t.arc(percentText(s.completed_pct))}
            >
              <span className="font-display text-sm font-medium text-ink tabular-nums">
                {percentText(s.completed_pct)}
              </span>
            </Arc>
            <div className="flex flex-col">
              <span className="font-medium text-ink type-body-lg">
                {s.school_year ? t.subject(s.subject_title, s.school_year) : s.subject_title}
              </span>
              <span className="text-text-muted type-caption">
                <Activity at={s.last_activity_at} />
              </span>
            </div>
          </div>
          <dl className="flex gap-8 pl-[72px] sm:pl-0">
            <Fact label={t.lessonsDone} value={t.of(s.lessons_completed, s.lessons_total)} />
            <Fact label={t.averageExam} value={percentText(s.avg_best_exam_pct)} />
          </dl>
        </li>
      ))}
    </ul>
  );
}

export { SubjectRows };
