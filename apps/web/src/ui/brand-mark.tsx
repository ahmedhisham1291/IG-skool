import { cn } from '@/lib/utils';
import { Arc } from './arc';

// The brand mark: the arc at three quarters, with the name set in Jost.

function BrandMark({
  name,
  caption,
  onInk = true,
  className,
}: {
  name: string;
  caption?: string;
  onInk?: boolean;
  className?: string;
}) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <Arc value={0.75} size={32} onInk={onInk} decorative />
      <div className="flex flex-col">
        <span className={cn('type-heading', onInk ? 'text-on-ink' : 'text-ink')}>{name}</span>
        {caption ? (
          <span className={cn('type-caption', onInk ? 'text-on-ink-muted' : 'text-text-muted')}>
            {caption}
          </span>
        ) : null}
      </div>
    </div>
  );
}

export { BrandMark };
