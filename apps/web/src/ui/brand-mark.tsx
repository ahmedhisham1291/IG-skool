import { BRAND_MARK } from '@ig-skool/shared';

import { cn } from '@/lib/utils';

// The brand mark (docs/DESIGN.md, "The mark"): the cut integral sign with its pearl in orbit, and
// the same with the name set in Jost.

/** The mark alone. It only decorates: the name beside it, or the page's title, is what is read. */
function BrandSymbol({
  size = 40,
  onInk = true,
  className,
}: {
  size?: number;
  onInk?: boolean;
  className?: string;
}) {
  const deep = onInk ? 'fill-brass' : 'fill-brass-deep';
  return (
    <svg
      width={size}
      height={size}
      viewBox={BRAND_MARK.viewBox}
      aria-hidden
      className={cn('block shrink-0', className)}
    >
      <path d={BRAND_MARK.blade} className={deep} />
      <path d={BRAND_MARK.facet} className={onInk ? 'fill-brass-soft' : 'fill-brass'} />
      <path d={BRAND_MARK.orbit} className={deep} />
      <circle {...BRAND_MARK.pearl} className={onInk ? 'fill-on-ink' : 'fill-ink'} />
    </svg>
  );
}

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
      <BrandSymbol onInk={onInk} />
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

export { BrandMark, BrandSymbol };
