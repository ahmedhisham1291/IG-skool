import { strings } from '@/strings';
import { Skeleton } from '@/ui/skeleton';

/** Loading: the title and two children in the shape of the page. */
function ParentSkeleton() {
  return (
    <div role="status" aria-label={strings.parent.loading}>
      <div className="flex flex-col gap-3 pb-8">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-5 w-72 max-w-full" />
      </div>
      <div className="flex flex-col gap-6">
        {[0, 1].map((i) => (
          <div
            key={i}
            className="flex flex-col gap-6 rounded-card border border-line bg-surface p-5 sm:p-6"
          >
            <Skeleton className="h-6 w-32" />
            <div className="flex items-center gap-4">
              <Skeleton className="size-14 rounded-full" />
              <div className="flex flex-col gap-2">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export { ParentSkeleton };
