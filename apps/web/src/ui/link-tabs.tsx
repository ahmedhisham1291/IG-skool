import Link from 'next/link';

import { cn } from '@/lib/utils';

export interface LinkTab {
  id: string;
  href: string;
  label: string;
}

/** The parts of a page as links under its title; the current one is underlined in ink. */
function LinkTabs({
  tabs,
  current,
  label,
}: {
  tabs: readonly LinkTab[];
  current: string;
  label: string;
}) {
  return (
    <nav aria-label={label} className="mb-8 border-b border-line">
      <ul className="-mb-px flex gap-6 overflow-x-auto">
        {tabs.map((tab) => (
          <li key={tab.id}>
            <Link
              href={tab.href}
              aria-current={tab.id === current ? 'page' : undefined}
              className={cn(
                'inline-flex min-h-11 items-center border-b-2 pb-1 whitespace-nowrap type-body transition-colors',
                tab.id === current
                  ? 'border-ink font-medium text-ink'
                  : 'border-transparent text-text-muted hover:text-ink',
              )}
            >
              {tab.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export { LinkTabs };
