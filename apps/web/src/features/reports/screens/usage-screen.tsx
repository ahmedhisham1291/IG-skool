import { strings } from '@/strings';
import { EmptyState } from '@/ui/empty-state';
import { PageHeader } from '@/ui/page-header';
import { RetryError } from '@/ui/retry-error';
import { Skeleton } from '@/ui/skeleton';
import { ReportsTabs } from '../components/reports-tabs';
import { SectionsTable } from '../components/sections-table';
import { UsageSummaryCard } from '../components/usage-summary';
import type { UsageState } from '../model/types';

const t = strings.reports;

/** Usage at a glance, then the sections with their completions and grades. */
function UsageScreen({ state }: { state: UsageState }) {
  return (
    <>
      <PageHeader title={t.title} description={t.description} />
      <ReportsTabs current="usage" />
      {state.kind === 'error' ? (
        <RetryError title={t.usage.errorTitle} body={t.usage.errorBody} />
      ) : (
        <div className="flex flex-col gap-8">
          {state.kind === 'ready' ? (
            <UsageSummaryCard summary={state.usage.summary} />
          ) : (
            <Skeleton className="h-[118px] rounded-card" />
          )}
          <section aria-labelledby="sections-heading" className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <h2 id="sections-heading" className="text-ink type-heading">
                {t.usage.sectionsTitle}
              </h2>
              <p className="text-text-muted type-body">{t.usage.activeNote}</p>
            </div>
            <SectionsTable
              rows={state.kind === 'ready' ? state.usage.sections : []}
              loading={state.kind === 'loading'}
              empty={<EmptyState title={t.usage.emptyTitle} body={t.usage.emptyBody} />}
            />
          </section>
        </div>
      )}
    </>
  );
}

export { UsageScreen };
