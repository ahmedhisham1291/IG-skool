'use client';

import { Menu } from 'lucide-react';
import { usePathname } from 'next/navigation';
import * as React from 'react';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/ui/sheet';
import { activeItem, type NavItem } from '../model/nav';
import { Sidebar } from './sidebar';
import { UserMenu, type PanelUser } from './user-menu';

interface HeaderProps {
  items: NavItem[];
  user: PanelUser;
  signOut: () => Promise<void>;
  activeHref?: string;
}

/** The bar over the content: the menu on narrow screens, where you are, and the account. */
function Header({ items, user, signOut, activeHref }: HeaderProps) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);
  const current = activeItem(items, activeHref ?? pathname);
  const t = strings.panel;

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-paper/95 px-4 sm:px-6 lg:px-10">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="lg:hidden" aria-label={t.openMenu}>
            <Menu strokeWidth={1.5} aria-hidden />
          </Button>
        </SheetTrigger>
        <SheetContent closeLabel={t.closeMenu}>
          <SheetTitle className="sr-only">{t.navLabel}</SheetTitle>
          <Sidebar
            items={items}
            activeHref={activeHref}
            onNavigate={() => setOpen(false)}
            className="rounded-r-[28px]"
          />
        </SheetContent>
      </Sheet>
      <nav aria-label={t.breadcrumb} className="min-w-0 flex-1">
        {current ? (
          <ol className="flex items-center gap-2 type-body">
            <li className="text-text-muted">{t.areas[current.area]}</li>
            <li aria-hidden className="text-line">
              /
            </li>
            <li aria-current="page" className="truncate font-medium text-ink">
              {current.label}
            </li>
          </ol>
        ) : null}
      </nav>
      <UserMenu user={user} signOut={signOut} />
    </header>
  );
}

export { Header };
