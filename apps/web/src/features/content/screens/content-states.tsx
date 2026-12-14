import Link from 'next/link';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { EmptyState } from '@/ui/empty-state';
import { Skeleton } from '@/ui/skeleton';
import { contentPaths } from '../model/paths';

const t = strings.content.states;

/** Loading: the page header and rows in the shape of the content list. */
function ContentSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div role="status" aria-label={t.loading}>
      <div className="flex flex-col gap-3 pb-8">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-5 w-96 max-w-full" />
      </div>
      <div className="divide-y divide-line rounded-card border border-line bg-surface">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex min-h-18 items-center gap-4 px-4 py-3">
            <Skeleton className="size-6" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-3 w-1/5" />
            </div>
            <Skeleton className="hidden h-4 w-32 sm:block" />
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Loading a lesson section: its header, the section links, then rows in a card. */
function LessonHubSkeleton() {
  return (
    <div role="status" aria-label={t.loading}>
      <div className="flex flex-col gap-3 pb-8">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-9 w-72 max-w-full" />
        <Skeleton className="h-6 w-24 rounded-full" />
      </div>
      <div className="mb-8 flex gap-6 border-b border-line pb-3">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-5 w-16" />
        ))}
      </div>
      <div className="flex max-w-[880px] flex-col divide-y divide-line rounded-card border border-line bg-surface">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="flex min-h-11 items-center gap-4 px-4 py-3">
            <Skeleton className="h-4 w-6" />
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-4 w-16" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** The subject or lesson is gone: say so, and lead back to the list. */
function ContentNotFound() {
  return (
    <EmptyState
      title={t.notFoundTitle}
      body={t.notFoundBody}
      action={
        <Button asChild variant="secondary">
          <Link href={contentPaths.root}>{t.backToContent}</Link>
        </Button>
      }
    />
  );
}

export { ContentNotFound, ContentSkeleton, LessonHubSkeleton };
