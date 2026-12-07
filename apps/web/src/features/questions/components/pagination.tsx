import { strings } from '@/strings';
import { Pager } from '@/ui/pager';
import { filtersQuery, pageCount, type QuestionFilters } from '../model/filters';
import { QUESTION_ROUTES } from '../model/routes';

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
    <Pager
      summary={t.count(shown, total)}
      page={filters.page}
      pages={pages}
      pageLabel={t.page(filters.page, pages)}
      previousLabel={t.previous}
      nextLabel={t.next}
      hrefFor={(page) => `${QUESTION_ROUTES.bank}${filtersQuery({ ...filters, page })}`}
    />
  );
}

export { Pagination };
