import Link from 'next/link';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { EmptyState } from '@/ui/empty-state';
import { Skeleton } from '@/ui/skeleton';
import { CLASS_ROUTES } from '../model/routes';

const t = strings.classes;

/** Loading: the header, the summary and table rows in the shape of the class pages. */
function ClassSkeleton() {
  return (
    <div role="status" aria-label={t.loading}>
      <div className="flex flex-col gap-3 pb-8">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-5 w-40" />
      </div>
      <div className="mb-8 flex gap-12 rounded-card border border-line bg-surface px-6 py-5">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="flex items-center gap-4">
            <Skeleton className="size-12 rounded-full" />
            <div className="flex flex-col gap-2">
              <Skeleton className="h-6 w-14" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
        ))}
      </div>
      <div className="divide-y divide-line rounded-card border border-line bg-surface">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="flex h-11 items-center gap-8 px-6">
            <Skeleton className="h-3 w-40" />
            <Skeleton className="h-3 w-12" />
            <Skeleton className="h-3 w-12" />
            <Skeleton className="h-3 w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}

type Missing = 'class' | 'kid' | 'attempt';

const COPY: Record<Missing, { title: string; body: string }> = {
  class: { title: t.notFoundTitle, body: t.notFoundBody },
  kid: { title: t.kidNotFoundTitle, body: t.kidNotFoundBody },
  attempt: { title: t.attemptNotFoundTitle, body: t.attemptNotFoundBody },
};

/**
 * Not found, or not the caller's: the same words for both, so an id in the address tells
 * nothing. Leads back to where the user can go.
 */
function ClassNotFound({ what, backHref }: { what: Missing; backHref: string }) {
  const copy = COPY[what];
  const back =
    backHref === CLASS_ROUTES.teacher || backHref === CLASS_ROUTES.admin
      ? t.backToClasses
      : t.backToClass;
  return (
    <EmptyState
      title={copy.title}
      body={copy.body}
      action={
        <Button asChild variant="secondary">
          <Link href={backHref}>{back}</Link>
        </Button>
      }
    />
  );
}

export { ClassNotFound, ClassSkeleton };
