import type { AttemptHistoryRow } from '@ig-skool/shared';

import { strings } from '@/strings';
import { EmptyState } from '@/ui/empty-state';
import { LocalTime } from '@/ui/local-time';
import { Pager } from '@/ui/pager';
import { percentText, scoreText } from '../model/progress';
import { PARENT_ROUTES } from '../model/routes';
import type { AttemptPage } from '../model/types';

const t = strings.parent.attempt;

function AttemptRow({ row }: { row: AttemptHistoryRow }) {
  const closed = row.status === 'submitted';
  return (
    <li className="flex items-center justify-between gap-6 px-5 py-3">
      <span className="flex min-w-0 flex-col">
        <span className="text-ink type-body-lg">{row.assessment_title}</span>
        <span className="text-text-muted type-caption">
          {t.facts(t.kinds[row.kind], row.attempt_number)} <LocalTime iso={row.started_at} />
        </span>
      </span>
      <span className="flex shrink-0 flex-col items-end tabular-nums">
        {closed ? (
          <>
            <span className="font-display text-ink type-heading">{percentText(row.percent)}</span>
            <span className="text-text-muted type-caption">{scoreText(row)}</span>
          </>
        ) : (
          <span className="text-text-muted type-body">{t.status[row.status]}</span>
        )}
      </span>
    </li>
  );
}

/** A child's quiz and exam tries, newest first, a page at a time. */
function AttemptList({ kidId, attempts }: { kidId: string; attempts: AttemptPage }) {
  const { rows, total, page, pages } = attempts;
  if (rows.length === 0) return <EmptyState title={t.empty.title} body={t.empty.body} />;
  return (
    <section aria-label={t.heading}>
      <ul className="divide-y divide-line rounded-card border border-line bg-surface">
        {rows.map((row) => (
          <AttemptRow key={row.attempt_id} row={row} />
        ))}
      </ul>
      <Pager
        summary={t.shown(rows.length, total)}
        page={page}
        pages={pages}
        pageLabel={t.page(page, pages)}
        previousLabel={t.previous}
        nextLabel={t.next}
        hrefFor={(to) => PARENT_ROUTES.child(kidId, 'attempts', to)}
      />
    </section>
  );
}

export { AttemptList };
