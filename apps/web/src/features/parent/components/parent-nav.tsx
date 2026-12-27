'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { ROUTES } from '@/lib/access/routes';
import { cn } from '@/lib/utils';
import { strings } from '@/strings';

const t = strings.parent.nav;

/** The parts of a parent's account; brass marks the one that is open. */
function ParentNav({ activeHref }: { activeHref?: string }) {
  const path = usePathname();
  const here = activeHref ?? path;
  // A child's page belongs to the children.
  const onOther = here === ROUTES.plan || here === ROUTES.parentSettings;
  const items = [
    { href: ROUTES.family, label: t.children, active: !onOther },
    { href: ROUTES.plan, label: t.plan, active: here === ROUTES.plan },
    { href: ROUTES.parentSettings, label: t.settings, active: here === ROUTES.parentSettings },
  ];
  return (
    <nav aria-label={t.label} className="mx-auto w-full max-w-[880px] px-6">
      <ul className="flex gap-6">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={item.active ? 'page' : undefined}
              className={cn(
                'inline-flex min-h-11 items-center border-b-2 type-body',
                item.active
                  ? 'border-brass font-medium text-on-ink'
                  : 'border-transparent text-on-ink-muted hover:text-on-ink',
              )}
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export { ParentNav };
