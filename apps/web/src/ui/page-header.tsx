import * as React from 'react';

import { cn } from '@/lib/utils';

// The top of every panel page (docs/DESIGN.md, "Layout"): a large title at the top left, a short
// line under it, and the page's one primary action on the right.

interface PageHeaderProps {
  title: string;
  description?: React.ReactNode;
  /** The page's actions: at most one primary, placed last. */
  actions?: React.ReactNode;
  /** A small line above the title, such as the area or a parent page. */
  eyebrow?: React.ReactNode;
  className?: string;
}

function PageHeader({ title, description, actions, eyebrow, className }: PageHeaderProps) {
  return (
    <header
      className={cn(
        'flex flex-col gap-4 pb-8 sm:flex-row sm:items-end sm:justify-between',
        className,
      )}
    >
      <div className="flex max-w-[640px] flex-col gap-2">
        {eyebrow ? <div className="text-text-muted type-label">{eyebrow}</div> : null}
        <h1 className="text-ink type-title">{title}</h1>
        {description ? <p className="text-text-muted type-body-lg">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-3">{actions}</div> : null}
    </header>
  );
}

export { PageHeader };
