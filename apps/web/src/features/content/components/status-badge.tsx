import { cn } from '@/lib/utils';
import { strings } from '@/strings';

type Status = 'published' | 'hidden' | 'draft' | 'withdrawn';

/** A small round chip: published in the success colour, the others quiet. */
function StatusBadge({ status, className }: { status: Status; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2.5 type-caption font-medium',
        status === 'published' ? 'bg-success-soft text-success' : 'bg-fill text-text-muted',
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          'size-1.5 shrink-0 rounded-full',
          status === 'published' ? 'bg-success' : 'border border-text-muted',
        )}
      />
      {strings.content.status[status]}
    </span>
  );
}

export { StatusBadge };
