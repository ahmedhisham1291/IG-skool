import * as React from 'react';

import { strings } from '@/strings';
import type { NavItem } from '../model/nav';
import { Header } from './header';
import { Sidebar } from './sidebar';
import type { PanelUser } from './user-menu';

interface PanelShellProps {
  items: NavItem[];
  user: PanelUser;
  signOut: () => Promise<void>;
  /** For the gallery: the path to mark as current. */
  activeHref?: string;
  children: React.ReactNode;
}

/** The layout of every panel page: the ink sidebar, the header and the content on paper. */
function PanelShell({ items, user, signOut, activeHref, children }: PanelShellProps) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[70] focus:rounded-control focus:bg-surface focus:px-4 focus:py-3 focus:text-ink focus:shadow-float"
      >
        {strings.panel.skipToContent}
      </a>
      {/* The aside runs the full height of the page in ink; the sidebar inside stays in view. */}
      <aside className="hidden bg-ink lg:block">
        <div className="sticky top-0 h-dvh">
          <Sidebar items={items} activeHref={activeHref} />
        </div>
      </aside>
      <div className="flex min-w-0 flex-col">
        <Header items={items} user={user} signOut={signOut} activeHref={activeHref} />
        <main
          id="main"
          tabIndex={-1}
          className="flex-1 px-6 py-8 outline-none sm:px-8 lg:px-10 lg:py-10"
        >
          <div className="mx-auto w-full max-w-[1200px]">{children}</div>
        </main>
      </div>
    </div>
  );
}

export { PanelShell };
