'use client';

import {
  cardParts,
  isStyledCard,
  plainMarkdown,
  splitNotes,
  type CardKind,
} from '@ig-skool/shared';
import * as React from 'react';

import { cn } from '@/lib/utils';
import { strings } from '@/strings';
import { MathMarkdown } from '@/ui/math-markdown';

const t = strings.content.editor;

interface NotesTextProps {
  source: string;
  /** Signed links by picture name. */
  links: ReadonlyMap<string, string>;
  /** Names the server could not find. */
  missing?: ReadonlySet<string>;
  /** A picture failed to load: its link may have expired. */
  onBroken?: (name: string) => void;
  className?: string;
}

interface NotesPreviewProps extends NotesTextProps {
  /** The lesson's kind: a recap's card draws its Remember plain (docs/adr/0112). */
  kind: CardKind;
}

/**
 * Notes as a student sees them: text through MathMarkdown (untrusted, images off), and pictures
 * only from the lesson's own storage, by name, through signed links. Nothing else becomes an image.
 */
function NotesPreview({ source, kind, links, missing, onBroken, className }: NotesPreviewProps) {
  const parts = React.useMemo(() => cardParts(source, kind), [source, kind]);
  if (!isStyledCard(parts))
    return (
      <NotesText
        source={source}
        links={links}
        missing={missing}
        onBroken={onBroken}
        className={className}
      />
    );
  // A revision card: its formula box and its "Watch out" card (docs/adr/0112), by the one rule
  // of packages/shared; each part's text renders as any notes do.
  return (
    <div className={cn('flex flex-col gap-4', className)}>
      {parts.map((part, i) => {
        if (part.look === 'plain')
          return (
            <NotesText
              key={i}
              source={plainMarkdown(part)}
              links={links}
              missing={missing}
              onBroken={onBroken}
            />
          );
        const warning = part.look === 'warning';
        return (
          <section
            key={i}
            aria-label={warning ? t.watchOut : t.formulaBox(part.heading ?? '')}
            data-card-part={part.look}
            className={cn(
              'flex max-w-[68ch] flex-col gap-2 rounded-control p-4',
              warning
                ? 'border-l-[3px] border-danger bg-danger-soft'
                : 'border border-brass bg-brass-soft',
            )}
          >
            <h3 className={cn('type-label', warning ? 'text-danger' : 'text-ink')}>
              {part.heading}
            </h3>
            <NotesText source={part.md} links={links} missing={missing} onBroken={onBroken} />
          </section>
        );
      })}
    </div>
  );
}

/** Notes text and the lesson's own pictures, as a student sees them. */
function NotesText({ source, links, missing, onBroken, className }: NotesTextProps) {
  const segments = React.useMemo(() => splitNotes(source), [source]);
  return (
    <div className={cn('flex flex-col gap-4', className)}>
      {segments.map((segment, i) => {
        if (segment.t === 'text') return <MathMarkdown key={i} source={segment.v} />;
        const url = links.get(segment.name);
        if (!url) {
          return missing?.has(segment.name) ? (
            <p
              key={i}
              className="rounded-control border border-line px-4 py-3 text-text-muted type-body"
            >
              {t.pictureMissing(segment.alt)}
            </p>
          ) : (
            <div
              key={i}
              role="img"
              aria-label={segment.alt || t.previewLabel}
              className="h-40 max-w-[68ch] rounded-control bg-fill"
            />
          );
        }
        return (
          <figure key={i} className="max-w-[68ch]">
            {/* eslint-disable-next-line @next/next/no-img-element -- a signed, short-lived link: next/image would cache it */}
            <img
              src={url}
              alt={segment.alt}
              className="h-auto max-w-full rounded-control border border-line bg-surface"
              onError={() => onBroken?.(segment.name)}
            />
          </figure>
        );
      })}
    </div>
  );
}

export { NotesPreview };
