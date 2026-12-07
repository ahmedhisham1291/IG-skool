import Link from 'next/link';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { EmptyState } from '@/ui/empty-state';
import { PageHeader } from '@/ui/page-header';
import { Pager } from '@/ui/pager';
import { RetryError } from '@/ui/retry-error';
import { PeopleFiltersBar } from '../components/people-filters';
import { PeopleTable } from '../components/people-table';
import { PEOPLE_PATH, peopleHref, peoplePageCount, type PeopleFilters } from '../model/filters';
import type { PeopleState } from '../model/types';

const t = strings.people;

/** Everyone with an account: role tabs, search, the table and its pages, in each state. */
function PeopleScreen({ state, filters }: { state: PeopleState; filters: PeopleFilters }) {
  const filtered = Boolean(filters.q || filters.role);
  const empty = filtered ? (
    <EmptyState
      title={t.noMatchTitle}
      body={t.noMatchBody}
      action={
        <Button asChild variant="secondary">
          <Link href={PEOPLE_PATH}>{t.clearSearch}</Link>
        </Button>
      }
    />
  ) : (
    <EmptyState title={t.emptyTitle} body={t.emptyBody} />
  );
  const pages = state.kind === 'ready' ? peoplePageCount(state.page.total) : 1;

  return (
    <>
      <PageHeader title={t.title} description={t.description} />
      <PeopleFiltersBar filters={filters} />
      {state.kind === 'error' ? (
        <RetryError title={t.errorTitle} body={t.errorBody} />
      ) : (
        <>
          <PeopleTable
            rows={state.kind === 'ready' ? state.page.rows : []}
            loading={state.kind === 'loading'}
            empty={empty}
          />
          {state.kind === 'ready' && state.page.total > 0 ? (
            <Pager
              summary={t.count(state.page.rows.length, state.page.total)}
              page={filters.page}
              pages={pages}
              pageLabel={t.page(filters.page, pages)}
              previousLabel={t.previous}
              nextLabel={t.next}
              hrefFor={(page) => peopleHref({ ...filters, page })}
            />
          ) : null}
        </>
      )}
    </>
  );
}

export { PeopleScreen };
