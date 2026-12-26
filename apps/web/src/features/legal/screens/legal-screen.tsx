import * as React from 'react';

import { strings } from '@/strings';
import { PublicPage } from '../components/public-page';
import {
  publicBlocks,
  splitPlaceholders,
  type LegalBlock,
  type LegalDocument,
} from '../model/document';

// A public legal page: no sign-in, readable on a phone, the document with a short table of
// contents. The internal review notes are never shown. A placeholder still to fill in is marked.

function Text({ text }: { text: string }) {
  return splitPlaceholders(text).map((part, i) =>
    part.placeholder ? (
      <mark key={i} className="rounded-sm bg-brass/15 px-0.5 font-medium text-ink">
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
  return (
    <p>
      <Text text={block.text} />
    </p>
  );
}

function LegalScreen({ document: doc }: { document: LegalDocument }) {
  const t = strings.legal;
  return (
    <PublicPage current={doc.slug}>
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
          {publicBlocks(section).map((block, i) => (
            <Block key={i} block={block} />
          ))}
        </section>
      ))}
    </PublicPage>
  );
}

export { LegalScreen };
