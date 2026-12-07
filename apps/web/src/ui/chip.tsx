import { cn } from '@/lib/utils';

export type ChipTone = 'success' | 'danger' | 'quiet' | 'info';

const TONES: Record<ChipTone, { box: string; dot: string }> = {
  success: { box: 'bg-success-soft text-success', dot: 'bg-success' },
  danger: { box: 'bg-danger-soft text-danger', dot: 'bg-danger' },
  quiet: { box: 'bg-fill text-text-muted', dot: 'border border-text-muted' },
  info: { box: 'bg-fill text-sky-deep', dot: 'bg-sky-deep' },
};

/** A small round status chip with a dot. The state colours carry meaning, never decoration. */
function Chip({
  tone,
  children,
  className,
}: {
  tone: ChipTone;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2.5 whitespace-nowrap type-caption font-medium',
        TONES[tone].box,
        className,
      )}
    >
      <span aria-hidden className={cn('size-1.5 rounded-full', TONES[tone].dot)} />
      {children}
    </span>
  );
}

export { Chip };
