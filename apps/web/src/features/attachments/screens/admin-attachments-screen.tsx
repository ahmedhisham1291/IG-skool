'use client';

import { useRouter } from 'next/navigation';
import * as React from 'react';

import type { ActionResult } from '@/lib/results';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { ConfirmDialog } from '@/ui/confirm-dialog';
import { dataTableColumns, DataTable } from '@/ui/data-table';
import { EmptyState } from '@/ui/empty-state';
import { LocalTime } from '@/ui/local-time';
import { PageHeader } from '@/ui/page-header';
import { RetryError } from '@/ui/retry-error';
import { useAction } from '@/ui/use-action';
import { AdminAttachmentFilters } from '../components/admin-filters';
import {
  hasAdminFilters,
  type AdminAttachmentRow,
  type AdminAttachmentsState,
} from '../model/admin';

const t = strings.attachments.admin;
const a = strings.attachments;
const col = dataTableColumns<AdminAttachmentRow>();

function forWhom(row: AdminAttachmentRow): string {
  if (row.forWhom.kind === 'kid') return t.onlyKid(row.forWhom.name);
  return row.forWhom.kind === 'class' ? row.forWhom.name : t.everyone;
}

function columnsWith(onRemove: (row: AdminAttachmentRow) => void) {
  return col.columns([
    col.accessor('name', {
      header: t.name,
      enableSorting: false,
      cell: ({ row }) => (
        <span className="flex min-w-0 flex-col gap-1">
          <span className="truncate text-ink">{row.original.name}</span>
          <span className="text-text-muted type-caption">{row.original.lesson}</span>
        </span>
      ),
    }),
    col.accessor(forWhom, { id: 'for', header: t.for, enableSorting: false }),
    col.accessor('createdAt', {
      header: t.added,
      meta: { shrink: true },
      cell: ({ row }) => (
        <span className="flex flex-col gap-1">
          <LocalTime iso={row.original.createdAt} />
          <span className="text-text-muted type-caption">
            {row.original.kind === 'link' ? a.link : a.size(row.original.sizeBytes ?? 0)},{' '}
            {t.by(row.original.author)}
          </span>
        </span>
      ),
    }),
    col.display({
      id: 'remove',
      header: '',
      meta: { shrink: true },
      cell: ({ row }) => (
        <Button
          variant="tertiary"
          aria-label={a.removeLabel(row.original.name)}
          onClick={() => onRemove(row.original)}
        >
          {a.remove}
        </Button>
      ),
    }),
  ]);
}

interface AdminAttachmentsScreenProps {
  state: AdminAttachmentsState;
  remove: (input: { attachmentId: string }) => Promise<ActionResult>;
}

/** Every attachment for admins: filter by lesson, class and student, and remove. */
function AdminAttachmentsScreen({ state, remove }: AdminAttachmentsScreenProps) {
  const router = useRouter();
  const [removing, setRemoving] = React.useState<AdminAttachmentRow | null>(null);
  const action = useAction(remove, { success: a.toasts.removed, failure: a.toasts.failed });
  const columns = React.useMemo(() => columnsWith(setRemoving), []);
  const filters = state.kind === 'ready' ? state.page.filters : state.filters;
  const filtered = hasAdminFilters(filters);

  return (
    <>
      <PageHeader title={t.title} description={t.description} />
      <AdminAttachmentFilters
        filters={filters}
        options={state.kind === 'ready' ? state.page : null}
      />
      {state.kind === 'error' ? (
        <RetryError title={t.errorTitle} body={t.errorBody} />
      ) : (
        <div className="flex flex-col gap-4">
          <DataTable
            columns={columns}
            data={state.page.rows}
            caption={t.caption}
            getRowId={(r) => r.id}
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
      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={a.removeTitle(removing?.name ?? '')}
        body={a.removeBody}
        confirmLabel={a.remove}
        cancelLabel={a.cancel}
        pending={action.pending}
        onConfirm={async () => {
          if (!removing) return false;
          const result = await action.run({ attachmentId: removing.id });
          if (result?.ok) router.refresh();
          return result?.ok ?? false;
        }}
      />
    </>
  );
}

export { AdminAttachmentsScreen };
