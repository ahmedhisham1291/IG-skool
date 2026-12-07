import Link from 'next/link';
import * as React from 'react';

import { LEGAL_LINKS } from '@/features/legal';
import { strings } from '@/strings';
import { Arc } from '@/ui/arc';
import { BrandMark } from '@/ui/brand-mark';
import { ConstructionLines } from '@/ui/construction-lines';

// The frame of every sign-in page: an ink panel with construction lines that leads the screen,
// and the form on paper. On narrow screens the ink panel becomes a header band.

function AuthFrame({ children }: { children: React.ReactNode }) {
  const t = strings.auth.frame;
  return (
    <div className="flex min-h-dvh flex-col lg:grid lg:grid-cols-[minmax(420px,5fr)_7fr]">
      <aside className="relative isolate flex flex-col overflow-hidden bg-ink px-6 py-8 text-on-ink sm:px-10 lg:px-14 lg:py-14">
        <ConstructionLines className="-z-10" />
        <BrandMark name={t.brand} />
        <div className="mt-10 hidden flex-col gap-8 lg:mt-auto lg:flex">
          <Arc value={0.62} size={96} onInk decorative className="self-start" />
          <div className="flex max-w-[380px] flex-col gap-3">
            <p className="type-display text-on-ink">{t.tagline}</p>
            <p className="text-on-ink-muted type-body-lg">{t.footnote}</p>
          </div>
        </div>
        <p className="mt-3 text-on-ink-muted type-body lg:hidden">{t.tagline}</p>
      </aside>
      <main
        id="main"
        className="flex flex-1 items-start justify-center px-6 py-12 sm:items-center sm:px-10 lg:px-16"
      >
        <div className="w-full max-w-[400px]">
          {children}
          <nav aria-label={strings.legal.otherPages} className="mt-10 flex gap-6 type-caption">
            {LEGAL_LINKS.map((link) => (
              <Link
                key={link.slug}
                href={link.href}
                className="text-sky-deep underline-offset-4 hover:underline"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </main>
    </div>
  );
}

function AuthHeading({ title, body }: { title: string; body?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-2">
      <h1 className="text-ink type-title">{title}</h1>
      {body ? <p className="text-text-muted type-body-lg">{body}</p> : null}
    </div>
  );
}

export { AuthFrame, AuthHeading };
