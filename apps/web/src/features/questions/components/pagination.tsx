import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { cn } from '@/lib/utils';
import { strings } from '@/strings';
import { filtersQuery, pageCount, type QuestionFilters } from '../model/filters';
import { QUESTION_ROUTES } from '../model/routes';

function PageLink({
  page,
  filters,
  label,
  children,
}: {
  page: number | null;
  filters: QuestionFilters;
  label: string;
  children: React.ReactNode;
}) {
  const className = cn(
    'inline-flex size-11 items-center justify-center rounded-control border border-line bg-surface text-ink',
    page === null ? 'pointer-events-none opacity-40' : 'hover:border-ink/40',
  );
  if (page === null) {
    return (
      <span className={className} aria-disabled="true" aria-label={label}>
        {children}
      </span>
    );
  }
  return (
    <Link
      href={`${QUESTION_ROUTES.bank}${filtersQuery({ ...filters, page })}`}
      className={className}
      aria-label={label}
    >
      {children}
    </Link>
  );
}

/** "12 of 40 questions" and the page buttons. */
function Pagination({
  filters,
  shown,
  total,
}: {
  filters: QuestionFilters;
  shown: number;
  total: number;
}) {
  const t = strings.questions.list;
  const pages = pageCount(total);
  return (
    <div className="mt-4 flex items-center justify-between gap-4 text-text-muted type-body">
      <p className="tabular-nums">{t.count(shown, total)}</p>
      {pages > 1 ? (
        <div className="flex items-center gap-3">
          <span className="tabular-nums">{t.page(filters.page, pages)}</span>
          <PageLink
            page={filters.page > 1 ? filters.page - 1 : null}
            filters={filters}
            label={t.previous}
          >
            <ChevronLeft className="size-5" strokeWidth={1.5} aria-hidden />
          </PageLink>
          <PageLink
            page={filters.page < pages ? filters.page + 1 : null}
            filters={filters}
            label={t.next}
          >
            <ChevronRight className="size-5" strokeWidth={1.5} aria-hidden />
          </PageLink>
        </div>
      ) : null}
    </div>
  );
}

export { Pagination };
