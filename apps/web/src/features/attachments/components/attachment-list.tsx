import { FileText, Image as ImageIcon, Link2 } from 'lucide-react';

import { cn } from '@/lib/utils';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { LocalTime } from '@/ui/local-time';
import { ATTACHMENT_ROUTES } from '../model/routes';
import type { AttachmentItem } from '../model/types';

// The attachments of one lesson as rows with hairlines (docs/DESIGN.md: lists are rows, not a
// grid of cards). Opening goes through the panel's open route, which asks for a short link.

const t = strings.attachments;

function scopeLabel(item: AttachmentItem): string {
  if (item.scope.kind === 'kid') return t.scope.kid(item.scope.name);
  return item.scope.kind === 'class' ? t.scope.class : t.scope.everyone;
}

function KindIcon({ item }: { item: AttachmentItem }) {
  const Icon =
    item.kind === 'link' ? Link2 : /\.(png|jpe?g)$/i.test(item.name) ? ImageIcon : FileText;
  return <Icon className="size-6 shrink-0 text-text-muted" strokeWidth={1.5} aria-hidden />;
}

interface AttachmentListProps {
  classId: string;
  items: AttachmentItem[];
  caption: string;
  onRemove: (item: AttachmentItem) => void;
}

function AttachmentList({ classId, items, caption, onRemove }: AttachmentListProps) {
  return (
    <ul
      aria-label={caption}
      className="divide-y divide-line rounded-card border border-line bg-surface"
    >
      {items.map((item) => (
        <li key={item.id} className="flex items-start gap-4 px-6 py-4">
          <span className="pt-0.5">
            <KindIcon item={item} />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <a
              href={ATTACHMENT_ROUTES.open(classId, item.id)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.openLabel(item.name)}
              className="truncate text-ink type-body-lg underline-offset-4 hover:underline"
            >
              {item.name}
            </a>
            <p className="flex flex-wrap items-center gap-x-2 text-text-muted type-caption">
              <span
                className={cn(
                  'rounded-full border px-2 py-0.5',
                  item.scope.kind === 'everyone' ? 'border-line' : 'border-ink/20 text-ink',
                )}
              >
                {scopeLabel(item)}
              </span>
              <span>{item.kind === 'link' ? t.link : t.size(item.sizeBytes ?? 0)}</span>
              <span aria-hidden>·</span>
              <LocalTime iso={item.createdAt} />
              {item.mine ? (
                <>
                  <span aria-hidden>·</span>
                  <span>{t.byYou}</span>
                </>
              ) : null}
            </p>
            {item.note ? (
              <p className="max-w-[68ch] pt-1 text-ink type-body whitespace-pre-line">
                {item.note}
              </p>
            ) : null}
          </div>
          {item.removable ? (
            <Button
              variant="tertiary"
              aria-label={t.removeLabel(item.name)}
              onClick={() => onRemove(item)}
            >
              {t.remove}
            </Button>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

export { AttachmentList };
