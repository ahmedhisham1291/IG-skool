import Link from 'next/link';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';
import { strings } from '@/strings';
import { BrandMark } from '@/ui/brand-mark';

/** The public pages every visitor can open; the sign-in pages and the parent area link to them. */
const LEGAL_LINKS = [
  { slug: 'privacy', href: '/privacy', label: strings.legal.privacy },
  { slug: 'terms', href: '/terms', label: strings.legal.terms },
  { slug: 'support', href: '/support', label: strings.legal.support },
] as const;

/** The frame of a public page of text: the brand, one readable column, the other public pages. */
function PublicPage({ current, children }: { current: string; children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-paper">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto max-w-[720px] px-6 py-5">
          <BrandMark name={strings.appName} onInk={false} />
        </div>
      </header>
      <main id="main" className="mx-auto flex max-w-[720px] flex-col gap-8 px-6 py-12">
        {children}
      </main>
      <footer className="border-t border-line">
        <nav
          aria-label={strings.legal.otherPages}
          className="mx-auto flex max-w-[720px] flex-wrap gap-x-6 gap-y-2 px-6 py-6 type-body"
        >
          {LEGAL_LINKS.map((link) => (
            <Link
              key={link.slug}
              href={link.href}
              aria-current={link.slug === current ? 'page' : undefined}
              className={cn(
                'underline-offset-4 hover:underline',
                link.slug === current ? 'text-ink' : 'text-sky-deep',
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </footer>
    </div>
  );
}

export { LEGAL_LINKS, PublicPage };
