import { strings } from '@/strings';
import { Skeleton } from '@/ui/skeleton';

/** Loading: the title and the one card of the Settings page. */
function SettingsSkeleton() {
  return (
    <div role="status" aria-label={strings.parent.settings.loading}>
      <div className="flex flex-col gap-3 pb-8">
        <Skeleton className="h-9 w-40" />
        <Skeleton className="h-5 w-72 max-w-full" />
      </div>
      <div className="flex flex-col gap-6 rounded-card border border-line bg-surface p-6 sm:p-8">
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-11 w-80 max-w-full" />
      </div>
    </div>
  );
}

export { SettingsSkeleton };
