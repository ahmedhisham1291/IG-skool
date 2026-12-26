import Link from 'next/link';
import type * as React from 'react';

import { strings } from '@/strings';
import { subjectName, subjectRows } from '../model/books';
import type { SubjectSummary } from '../model/types';
import { RowMenu } from './row-menu';
import { StatusBadge } from './status-badge';

const t = strings.content;

interface SubjectItemProps {
  subject: SubjectSummary;
  handle: React.ReactNode;
  onEdit: () => void;
  onTogglePublished: () => void;
  onDelete: () => void;
}

/** The menu's words: with books, they name the whole subject, since the row shows only a book. */
function menuLabels(subject: SubjectSummary) {
  if (subject.books.length === 0) {
    return {
      edit: t.subject.edit,
      toggle: subject.published ? t.subject.hide : t.subject.publish,
      remove: t.section.delete,
    };
  }
  const name = subjectName(subject);
  return {
    edit: t.subjects.editWhole(name),
    toggle: subject.published ? t.subjects.hideWhole(name) : t.subjects.publishWhole(name),
    remove: t.subjects.deleteWhole(name),
  };
}

/** A subject in the content list, one row per book. It moves as one: its first row has the handle. */
function SubjectItem({ subject, handle, onEdit, onTogglePublished, onDelete }: SubjectItemProps) {
  const labels = menuLabels(subject);
  const items = [
    { label: labels.edit, onSelect: onEdit },
    { label: labels.toggle, onSelect: onTogglePublished },
    { label: labels.remove, danger: true, onSelect: onDelete },
  ];
  return (
    <div className="divide-y divide-line">
      {subjectRows(subject).map((row, index) => (
        <div key={row.key} className="flex min-h-18 items-center gap-3 py-3 pr-3 pl-2 sm:gap-4">
          {index === 0 ? handle : <span className="size-11 shrink-0" aria-hidden />}
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <Link
              href={row.href}
              className="truncate font-medium text-ink type-body-lg hover:underline hover:underline-offset-4"
            >
              {row.title}
            </Link>
            <span className="text-text-muted tabular-nums type-caption">{row.line}</span>
          </div>
          <span className="hidden text-text-muted tabular-nums type-table sm:block">
            {row.counts}
          </span>
          <StatusBadge status={subject.published ? 'published' : 'hidden'} />
          <RowMenu label={t.section.actions(row.title)} items={items} />
        </div>
      ))}
    </div>
  );
}

export { SubjectItem };
