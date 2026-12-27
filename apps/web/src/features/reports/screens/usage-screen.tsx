import { Download } from 'lucide-react';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { EmptyState } from '@/ui/empty-state';
import { PageHeader } from '@/ui/page-header';
import { RetryError } from '@/ui/retry-error';
import { Skeleton } from '@/ui/skeleton';
import { MissesTable } from '../components/misses-table';
import { REPORTS_PATH, ReportsTabs } from '../components/reports-tabs';
import { SectionsTable } from '../components/sections-table';
import { UsageSummaryCard } from '../components/usage-summary';
import type { CsvReport, UsageState } from '../model/types';

const t = strings.reports;

/** A plain link to the CSV route: the browser downloads the file. */
function DownloadLink({ report, name }: { report: CsvReport; name: string }) {
  return (
    <Button asChild variant="secondary">
      <a
        href={`${REPORTS_PATH}/export/${report}`}
        download
        aria-label={t.usage.downloadLabel(name)}
      >
        <Download strokeWidth={1.5} aria-hidden />
        {t.usage.download}
      </a>
    </Button>
  );
}

function SectionHeading({
  id,
  title,
  note,
  download,
}: {
  id: string;
  title: string;
  note: string;
  download: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-1">
        <h2 id={id} className="text-ink type-heading">
          {title}
        </h2>
        <p className="text-text-muted type-body">{note}</p>
      </div>
      {download}
    </div>
  );
}

/** Usage at a glance, then the sections with their completions and grades. */
function UsageScreen({ state }: { state: UsageState }) {
  return (
    <>
      <PageHeader title={t.title} description={t.description} />
      <ReportsTabs current="usage" />
      {state.kind === 'error' ? (
        <RetryError title={t.usage.errorTitle} body={t.usage.errorBody} code={state.code} />
      ) : (
        <div className="flex flex-col gap-8">
          {state.kind === 'ready' ? (
            <UsageSummaryCard summary={state.usage.summary} />
          ) : (
            <Skeleton className="h-[118px] rounded-card" />
          )}
          <section aria-labelledby="sections-heading" className="flex flex-col gap-4">
            <SectionHeading
              id="sections-heading"
              title={t.usage.sectionsTitle}
              note={t.usage.activeNote}
              download={
                state.kind === 'ready' ? (
                  <DownloadLink report="usage" name={t.usage.sectionsTitle} />
                ) : null
              }
            />
            <SectionsTable
              rows={state.kind === 'ready' ? state.usage.sections : []}
              loading={state.kind === 'loading'}
              empty={<EmptyState title={t.usage.emptyTitle} body={t.usage.emptyBody} />}
            />
          </section>
          <section aria-labelledby="misses-heading" className="flex flex-col gap-4">
            <SectionHeading
              id="misses-heading"
              title={t.usage.missesTitle}
              note={t.usage.missesNote}
              download={
                state.kind === 'ready' && state.usage.misses.length > 0 ? (
                  <DownloadLink report="questions" name={t.usage.missesTitle} />
                ) : null
              }
            />
            <MissesTable
              rows={state.kind === 'ready' ? state.usage.misses : []}
              loading={state.kind === 'loading'}
              empty={<EmptyState title={t.usage.missesEmptyTitle} body={t.usage.missesEmptyBody} />}
            />
          </section>
        </div>
      )}
    </>
  );
}

export { UsageScreen };
