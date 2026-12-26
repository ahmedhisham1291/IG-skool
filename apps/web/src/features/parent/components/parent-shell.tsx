import Link from 'next/link';
import type { ReactNode } from 'react';

import { SignOutButton } from '@/features/auth';
import { LEGAL_LINKS } from '@/features/legal';
import { strings } from '@/strings';
import { BrandMark } from '@/ui/brand-mark';
import { PARENT_ROUTES } from '../model/routes';
import { ParentNav } from './parent-nav';

interface ParentShellProps {
  /** Who is signed in: the name, or the email while there is none. */
  user: string;
  signOut: () => Promise<void>;
  /** For the gallery: the path to mark as current. */
  activeHref?: string;
  children: ReactNode;
}

/** The frame of the parent area: the ink header, one column of content, the public pages below. */
function ParentShell({ user, signOut, activeHref, children }: ParentShellProps) {
  const t = strings.parent;
  return (
    <div className="flex min-h-dvh flex-col bg-paper">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[70] focus:rounded-control focus:bg-surface focus:px-4 focus:py-3 focus:text-ink focus:shadow-float"
      >
        {strings.panel.skipToContent}
      </a>
      <header className="bg-ink text-on-ink">
        <div className="mx-auto flex w-full max-w-[880px] items-center justify-between gap-4 px-6 py-3">
          <Link
            href={PARENT_ROUTES.home}
            aria-label={t.homeLink}
            className="inline-flex min-h-11 items-center"
          >
            <BrandMark name={strings.appName} />
          </Link>
          <div className="flex min-w-0 items-center gap-4">
            <span className="hidden truncate text-on-ink-muted type-body sm:inline">{user}</span>
            <SignOutButton action={signOut} label={t.signOut} variant="ghostOnInk" />
          </div>
        </div>
        <ParentNav activeHref={activeHref} />
      </header>
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-[880px] flex-1 px-6 py-8 outline-none sm:py-12"
      >
        {children}
      </main>
      <footer className="border-t border-line">
        <nav
          aria-label={strings.legal.otherPages}
          className="mx-auto flex w-full max-w-[880px] flex-wrap gap-x-6 px-6 py-3 type-body"
        >
          {LEGAL_LINKS.map((link) => (
            <Link
              key={link.slug}
              href={link.href}
              className="inline-flex min-h-11 items-center text-sky-deep underline-offset-4 hover:underline"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </footer>
    </div>
  );
}

export { ParentShell };
