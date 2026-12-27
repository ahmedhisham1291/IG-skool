import { strings } from '@/strings';
import { EmptyState } from '@/ui/empty-state';
import { PageHeader } from '@/ui/page-header';
import { Pager } from '@/ui/pager';
import { RetryError } from '@/ui/retry-error';
import { AuditFiltersBar } from '../components/audit-filters';
import { AuditTable } from '../components/audit-table';
import { ReportsTabs } from '../components/reports-tabs';
import { auditHref, auditPageCount, type AuditFilters } from '../model/audit-filters';
import type { AuditState } from '../model/types';

const t = strings.reports;

/** Every privileged change, newest first, with filters by area, person, record and dates. */
function AuditScreen({
  state,
  filters,
  actorName,
}: {
  state: AuditState;
  filters: AuditFilters;
  actorName: string | null;
}) {
  const pages = state.kind === 'ready' ? auditPageCount(state.page.total) : 1;
  return (
    <>
      <PageHeader title={t.title} description={t.description} />
      <ReportsTabs current="audit" />
      <AuditFiltersBar filters={filters} actorName={actorName} />
      {state.kind === 'error' ? (
        <RetryError title={t.audit.errorTitle} body={t.audit.errorBody} code={state.code} />
      ) : (
        <>
          <AuditTable
            rows={state.kind === 'ready' ? state.page.rows : []}
            loading={state.kind === 'loading'}
            empty={<EmptyState title={t.audit.emptyTitle} body={t.audit.emptyBody} />}
          />
          {state.kind === 'ready' && state.page.total > 0 ? (
            <Pager
              summary={t.audit.count(state.page.rows.length, state.page.total)}
              page={filters.page}
              pages={pages}
              pageLabel={t.audit.page(filters.page, pages)}
              previousLabel={t.audit.previous}
              nextLabel={t.audit.next}
              hrefFor={(page) => auditHref({ ...filters, page })}
            />
          ) : null}
        </>
      )}
    </>
  );
}

export { AuditScreen };
