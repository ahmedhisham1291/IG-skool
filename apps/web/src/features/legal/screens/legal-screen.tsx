import Link from 'next/link';
import * as React from 'react';

import { cn } from '@/lib/utils';
import { strings } from '@/strings';
import { BrandMark } from '@/ui/brand-mark';
import { Notice } from '@/ui/notice';
import { splitPlaceholders, type LegalBlock, type LegalDocument } from '../model/document';

// A public legal page: no sign-in, readable on a phone, the draft notice first, then the
// document with a short table of contents. Placeholders the owner must fill in are marked.

const LINKS = [
  { slug: 'privacy', href: '/privacy', label: strings.legal.privacy },
  { slug: 'terms', href: '/terms', label: strings.legal.terms },
] as const;

function Text({ text }: { text: string }) {
  return splitPlaceholders(text).map((part, i) =>
    part.placeholder ? (
      <mark key={i} className="rounded-sm bg-brass/15 px-0.5 font-medium text-brass-deep">
        {part.text}
      </mark>
    ) : (
      <React.Fragment key={i}>{part.text}</React.Fragment>
    ),
  );
}

function Block({ block }: { block: LegalBlock }) {
  if (block.kind === 'list') {
    return (
      <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-text-muted">
        {block.items.map((item) => (
          <li key={item}>
            <Text text={item} />
          </li>
        ))}
      </ul>
    );
  }
  if (block.kind === 'review') {
    return (
      <aside className="flex flex-col gap-1 border-l border-brass pl-4 text-text-muted">
        <span className="text-ink type-label">{strings.legal.reviewLabel}</span>
        <span>
          <Text text={block.text} />
        </span>
      </aside>
    );
  }
  return (
    <p>
      <Text text={block.text} />
    </p>
  );
}

function LegalScreen({ document: doc }: { document: LegalDocument }) {
  const t = strings.legal;
  return (
    <div className="min-h-dvh bg-paper">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto max-w-[720px] px-6 py-5">
          <BrandMark name={strings.appName} onInk={false} />
        </div>
      </header>
      <main id="main" className="mx-auto flex max-w-[720px] flex-col gap-8 px-6 py-12">
        <Notice>
          <strong className="font-medium">{t.draftTitle}.</strong> {t.draftBody}
        </Notice>
        <div className="flex flex-col gap-2">
          <h1 className="text-ink type-title">{doc.title}</h1>
          <p className="text-text-muted type-body-lg">
            <Text text={doc.summary} />
          </p>
          <p className="text-text-muted type-caption">{t.version(doc.version)}</p>
        </div>
        <nav aria-labelledby="contents" className="flex flex-col gap-2 border-y border-line py-5">
          <h2 id="contents" className="text-ink type-label">
            {t.contents}
          </h2>
          <ol className="flex flex-col gap-1.5">
            {doc.sections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="text-sky-deep underline-offset-4 hover:underline"
                >
                  {section.heading}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        {doc.sections.map((section) => (
          <section
            key={section.id}
            id={section.id}
            aria-labelledby={`${section.id}-heading`}
            className="flex max-w-[65ch] scroll-mt-8 flex-col gap-3 text-ink type-body-lg"
          >
            <h2 id={`${section.id}-heading`} className="text-ink type-heading">
              {section.heading}
            </h2>
            {section.blocks.map((block, i) => (
              <Block key={i} block={block} />
            ))}
          </section>
        ))}
      </main>
      <footer className="border-t border-line">
        <nav
          aria-label={t.otherPages}
          className="mx-auto flex max-w-[720px] flex-wrap gap-x-6 gap-y-2 px-6 py-6 type-body"
        >
          {LINKS.map((link) => (
            <Link
              key={link.slug}
              href={link.href}
              aria-current={link.slug === doc.slug ? 'page' : undefined}
              className={cn(
                'underline-offset-4 hover:underline',
                link.slug === doc.slug ? 'text-ink' : 'text-sky-deep',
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

export { LegalScreen, LINKS as LEGAL_LINKS };
