import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { cn } from '@/lib/utils';

interface PagerProps {
  /** "12 of 40 people". */
  summary: string;
  page: number;
  pages: number;
  /** "Page 2 of 3". */
  pageLabel: string;
  previousLabel: string;
  nextLabel: string;
  hrefFor: (page: number) => string;
}

function PageLink({
  href,
  label,
  children,
}: {
  href: string | null;
  label: string;
  children: React.ReactNode;
}) {
  const className = cn(
    'inline-flex size-11 items-center justify-center rounded-control border border-line bg-surface text-ink',
    href === null ? 'pointer-events-none opacity-40' : 'hover:border-ink/40',
  );
  if (href === null) {
    return (
      <span className={className} role="link" aria-disabled="true" aria-label={label}>
        {children}
      </span>
    );
  }
  return (
    <Link href={href} className={className} aria-label={label}>
      {children}
    </Link>
  );
}

/** The count under a table and, when there is more than one page, the page buttons. */
function Pager({ summary, page, pages, pageLabel, previousLabel, nextLabel, hrefFor }: PagerProps) {
  return (
    <div className="mt-4 flex items-center justify-between gap-4 text-text-muted type-body">
      <p className="tabular-nums">{summary}</p>
      {pages > 1 ? (
        <div className="flex items-center gap-3">
          <span className="tabular-nums">{pageLabel}</span>
          <PageLink href={page > 1 ? hrefFor(page - 1) : null} label={previousLabel}>
            <ChevronLeft className="size-5" strokeWidth={1.5} aria-hidden />
          </PageLink>
          <PageLink href={page < pages ? hrefFor(page + 1) : null} label={nextLabel}>
            <ChevronRight className="size-5" strokeWidth={1.5} aria-hidden />
          </PageLink>
        </div>
      ) : null}
    </div>
  );
}

export { Pager };
