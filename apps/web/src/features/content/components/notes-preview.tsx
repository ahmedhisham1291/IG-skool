'use client';

import { splitNotes } from '@ig-skool/shared';
import * as React from 'react';

import { cn } from '@/lib/utils';
import { strings } from '@/strings';
import { MathMarkdown } from '@/ui/math-markdown';

const t = strings.content.editor;

interface NotesPreviewProps {
  source: string;
  /** Signed links by picture name. */
  links: Readonly<Record<string, string>>;
  /** Names the server could not find. */
  missing?: ReadonlySet<string>;
  /** A picture failed to load: its link may have expired. */
  onBroken?: (name: string) => void;
  className?: string;
}

/**
 * Notes as a student sees them: text through MathMarkdown (untrusted, images off), and pictures
 * only from the lesson's own storage, by name, through signed links. Nothing else becomes an image.
 */
function NotesPreview({ source, links, missing, onBroken, className }: NotesPreviewProps) {
  const segments = React.useMemo(() => splitNotes(source), [source]);
  return (
    <div className={cn('flex flex-col gap-4', className)}>
      {segments.map((segment, i) => {
        if (segment.t === 'text') return <MathMarkdown key={i} source={segment.v} />;
        const url = links[segment.name];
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
