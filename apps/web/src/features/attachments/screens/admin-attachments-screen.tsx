'use client';

import type { ActionResult } from '@/lib/results';
import { strings } from '@/strings';
import { EmptyState } from '@/ui/empty-state';
import { PageHeader } from '@/ui/page-header';
import { RetryError } from '@/ui/retry-error';
import { AdminAttachmentFilters } from '../components/admin-filters';
import { AdminAttachmentTable } from '../components/admin-attachment-table';
import { hasAdminFilters, type AdminAttachmentsState } from '../model/admin';

const t = strings.attachments.admin;

interface AdminAttachmentsScreenProps {
  state: AdminAttachmentsState;
  /** `feature.teachers`: offer the class filter. */
  teachersOn?: boolean;
  remove: (input: { attachmentId: string }) => Promise<ActionResult>;
}

/** Every attachment for admins: filter by lesson, class and student, and remove. */
function AdminAttachmentsScreen({
  state,
  teachersOn = false,
  remove,
}: AdminAttachmentsScreenProps) {
  const filters = state.kind === 'ready' ? state.page.filters : state.filters;
  const filtered = hasAdminFilters(filters);

  return (
    <>
      <PageHeader title={t.title} description={t.description} />
      <AdminAttachmentFilters
        filters={filters}
        classes={teachersOn}
        options={state.kind === 'ready' ? state.page : null}
      />
      {state.kind === 'error' ? (
        <RetryError title={t.errorTitle} body={t.errorBody} code={state.code} />
      ) : (
        <div className="flex flex-col gap-4">
          <AdminAttachmentTable
            rows={state.page.rows}
            caption={t.caption}
            remove={remove}
            empty={
              <EmptyState
                title={filtered ? t.emptyFilteredTitle : t.emptyTitle}
                body={filtered ? t.emptyFilteredBody : t.emptyBody}
              />
            }
          />
          {state.page.more ? (
            <p className="text-text-muted type-body">{t.more(state.page.rows.length)}</p>
          ) : null}
        </div>
      )}
    </>
  );
}

export { AdminAttachmentsScreen };
