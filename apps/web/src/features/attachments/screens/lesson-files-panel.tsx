'use client';

import Link from 'next/link';

import type { ActionResult } from '@/lib/results';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { EmptyState } from '@/ui/empty-state';
import { RetryError } from '@/ui/retry-error';
import { AdminAttachmentTable } from '../components/admin-attachment-table';
import { adminAttachmentsOf, type AdminAttachmentsState } from '../model/admin';

const t = strings.attachments.lessonFiles;

interface LessonFilesPanelProps {
  lessonId: string;
  /** The admins' list, filtered to this lesson (getAdminAttachments). */
  state: AdminAttachmentsState;
  remove: (input: { attachmentId: string }) => Promise<ActionResult>;
}

/** A lesson's files and links on the lesson page, for admins: who they are for, and Remove. */
function LessonFilesPanel({ lessonId, state, remove }: LessonFilesPanelProps) {
  if (state.kind === 'error') {
    return (
      <RetryError title={strings.attachments.errorTitle} body={strings.attachments.errorBody} />
    );
  }
  const { rows, more } = state.page;
  return (
    <div className="flex flex-col gap-4">
      <p className="max-w-[640px] text-text-muted type-body">{t.description}</p>
      <AdminAttachmentTable
        rows={rows}
        caption={t.caption}
        remove={remove}
        empty={<EmptyState title={t.emptyTitle} body={t.emptyBody} />}
      />
      {more ? <p className="text-text-muted type-body">{t.more(rows.length)}</p> : null}
      <div>
        <Button asChild variant="tertiary">
          <Link href={adminAttachmentsOf(lessonId)}>{t.openAll}</Link>
        </Button>
      </div>
    </div>
  );
}

export { LessonFilesPanel };
