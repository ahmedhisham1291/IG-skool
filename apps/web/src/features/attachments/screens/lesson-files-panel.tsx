'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as React from 'react';

import type { ActionResult } from '@/lib/results';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { EmptyState } from '@/ui/empty-state';
import { RetryError } from '@/ui/retry-error';
import { AddAttachmentDialog, type AddAttachmentValues } from '../components/add-attachment-dialog';
import { AdminAttachmentTable } from '../components/admin-attachment-table';
import { lessonAddActions } from '../model/add';
import { adminAttachmentsOf, type AdminAttachmentsState } from '../model/admin';
import type { LessonFileActions } from '../model/types';

const t = strings.attachments.lessonFiles;

interface LessonFilesPanelProps {
  lesson: { id: string; title: string };
  /** The admins' list, filtered to this lesson (getAdminAttachments). */
  state: AdminAttachmentsState;
  remove: (input: { attachmentId: string }) => Promise<ActionResult>;
  /** Adds a file or a link for everyone on the lesson. */
  add: LessonFileActions;
  /** Gallery and tests: open the add dialog with these values. */
  initialDialog?: Partial<AddAttachmentValues> & {
    errors?: Partial<Record<'file' | 'url' | 'note', string>>;
  };
}

/** A lesson's files and links on the lesson page, for admins: Add file, who each is for, Remove. */
function LessonFilesPanel({ lesson, state, remove, add, initialDialog }: LessonFilesPanelProps) {
  const router = useRouter();
  const [adding, setAdding] = React.useState(initialDialog !== undefined);
  const actions = React.useMemo(() => lessonAddActions(add, lesson.id), [add, lesson.id]);

  if (state.kind === 'error') {
    return (
      <RetryError
        title={strings.attachments.errorTitle}
        body={strings.attachments.errorBody}
        code={state.code}
      />
    );
  }
  const { rows, more } = state.page;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <p className="max-w-[640px] text-text-muted type-body">{t.description}</p>
        <Button onClick={() => setAdding(true)}>{t.add}</Button>
      </div>
      <AdminAttachmentTable
        rows={rows}
        caption={t.caption}
        remove={remove}
        empty={<EmptyState title={t.emptyTitle} body={t.emptyBody} />}
      />
      {more ? <p className="text-text-muted type-body">{t.more(rows.length)}</p> : null}
      <div>
        <Button asChild variant="tertiary">
          <Link href={adminAttachmentsOf(lesson.id)}>{t.openAll}</Link>
        </Button>
      </div>
      <AddAttachmentDialog
        open={adding}
        onOpenChange={(open) => {
          setAdding(open);
          if (!open) router.refresh();
        }}
        labels={{ title: t.addTitle, body: t.addBody(lesson.title), submit: t.addSubmit }}
        actions={actions}
        initial={initialDialog}
        initialErrors={initialDialog?.errors}
      />
    </div>
  );
}

export { LessonFilesPanel };
