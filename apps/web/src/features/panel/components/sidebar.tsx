'use client';

import {
  BookOpen,
  ChartColumn,
  ListChecks,
  Paperclip,
  School,
  Settings,
  Users,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { cn } from '@/lib/utils';
import { strings } from '@/strings';
import { BrandMark } from '@/ui/brand-mark';
import { activeItem, type NavArea, type NavIcon, type NavItem } from '../model/nav';

const ICONS: Record<NavIcon, LucideIcon> = {
  content: BookOpen,
  questions: ListChecks,
  people: Users,
  reports: ChartColumn,
  settings: Settings,
  classes: School,
  attachments: Paperclip,
};

const AREA_ORDER: NavArea[] = ['admin', 'teacher'];

interface SidebarProps {
  items: NavItem[];
  /** The gallery passes a path; the app reads the current one. */
  activeHref?: string;
  onNavigate?: () => void;
  className?: string;
}

/** The ink sidebar, 248 wide. Brass marks only the active item. */
function Sidebar({ items, activeHref, onNavigate, className }: SidebarProps) {
  const pathname = usePathname();
  const active = activeItem(items, activeHref ?? pathname);
  const areas = AREA_ORDER.filter((area) => items.some((item) => item.area === area));
  const t = strings.panel;

  return (
    <div className={cn('flex h-full flex-col bg-ink text-on-ink', className)}>
      <div className="px-6 pt-7 pb-8">
        <BrandMark name={t.brand} caption={t.brandCaption} />
      </div>
      <nav aria-label={t.navLabel} className="flex-1 overflow-y-auto px-3 pb-6">
        {areas.map((area) => (
          <div key={area} className="mb-6 last:mb-0">
            {areas.length > 1 ? (
              <p className="px-3 pb-2 text-on-ink-muted type-caption">{t.areas[area]}</p>
            ) : null}
            <ul className="flex flex-col gap-1">
              {items
                .filter((item) => item.area === area)
                .map((item) => {
                  const Icon = ICONS[item.icon];
                  const current = active?.href === item.href;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={onNavigate}
                        aria-current={current ? 'page' : undefined}
                        className={cn(
                          'relative flex h-11 items-center gap-3 rounded-[10px] px-3 type-body',
                          'transition-colors duration-(--duration-press) ease-(--ease-out)',
                          'focus-visible:outline-on-ink',
                          current
                            ? 'bg-on-ink-fill font-medium text-on-ink'
                            : 'text-on-ink-muted hover:bg-on-ink-fill hover:text-on-ink',
                        )}
                      >
                        {current ? (
                          <span
                            aria-hidden
                            className="absolute top-1/2 -left-3 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-brass"
                          />
                        ) : null}
                        <Icon className="size-5 shrink-0" strokeWidth={1.5} aria-hidden />
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  );
}

export { Sidebar };
