'use client';

import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as React from 'react';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { ConfirmDialog } from '@/ui/confirm-dialog';
import { DataTable, dataTableColumns } from '@/ui/data-table';
import { EmptyState } from '@/ui/empty-state';
import { PageHeader } from '@/ui/page-header';
import { useAction } from '@/ui/use-action';
import { ClassDialog } from '../components/class-dialog';
import { KidSearch } from '../components/kid-search';
import { kidLabel } from '../model/names';
import { CLASS_ROUTES } from '../model/routes';
import type { AdminClassDetail, ClassAdminActions, KidMatch, Member, Option } from '../model/types';

const t = strings.classes;
const a = t.admin;

type MemberRow = Member & { name: string };
const column = dataTableColumns<MemberRow>();

interface AdminClassScreenProps {
  detail: AdminClassDetail;
  teachers: Option[];
  actions: Omit<ClassAdminActions, 'create'>;
  /** Gallery and tests: start the search with these results. */
  initialSearch?: { query: string; matches: KidMatch[] };
}

/** One class: its name and teacher, its students, and the search to add more. */
function AdminClassScreen({ detail, teachers, actions, initialSearch }: AdminClassScreenProps) {
  const router = useRouter();
  const [dialog, setDialog] = React.useState<'edit' | 'delete' | null>(null);
  const [removing, setRemoving] = React.useState<MemberRow | null>(null);
  const [addingId, setAddingId] = React.useState<string | null>(null);

  const update = useAction(actions.update, { success: t.toasts.saved, failure: t.toasts.failed });
  const remove = useAction(actions.remove, { success: t.toasts.deleted, failure: t.toasts.failed });
  const add = useAction(actions.addMember, { failure: t.toasts.failed });
  const drop = useAction(actions.removeMember, { failure: t.toasts.failed });

  const teacherName = teachers.find((x) => x.id === detail.teacherId)?.label ?? null;
  const rows: MemberRow[] = detail.members.map((m) => ({ ...m, name: kidLabel(m) }));
  const memberIds = new Set(detail.members.map((m) => m.kidId));

  const columns = React.useMemo(
    () =>
      column.columns([
        column.accessor('name', { header: a.colStudent }),
        column.accessor('username', {
          header: a.colUsername,
          cell: (info) => <span className="text-text-muted">@{info.getValue()}</span>,
        }),
        column.display({
          id: 'remove',
          header: () => <span className="sr-only">{a.remove}</span>,
          meta: { shrink: true },
          cell: (info) => (
            <Button
              variant="tertiary"
              aria-label={a.removeLabel(info.row.original.name)}
              onClick={() => setRemoving(info.row.original)}
            >
              {a.remove}
            </Button>
          ),
        }),
      ]),
    [],
  );

  async function addKid(kid: KidMatch) {
    setAddingId(kid.kidId);
    const result = await add.run({ classId: detail.id, kidId: kid.kidId });
    setAddingId(null);
    if (result?.ok) router.refresh();
  }

  return (
    <>
      <PageHeader
        eyebrow={
          <Link href={CLASS_ROUTES.admin} className="inline-flex items-center gap-1 hover:text-ink">
            <ChevronLeft className="size-4" strokeWidth={1.5} aria-hidden />
            {t.backToClasses}
          </Link>
        }
        title={detail.name}
        description={`${detail.subjectTitle}, ${teacherName ? a.teacherLine(teacherName) : a.noTeacherLine}`}
        actions={
          <>
            <Button variant="tertiary" className="text-danger" onClick={() => setDialog('delete')}>
              {a.delete}
            </Button>
            <Button variant="secondary" onClick={() => setDialog('edit')}>
              {a.edit}
            </Button>
          </>
        }
      />

      <section aria-labelledby="members" className="mb-8 flex flex-col gap-4">
        <h2 id="members" className="text-ink type-heading">
          {a.membersHeading}
          <span className="ml-3 text-text-muted tabular-nums type-body">
            {t.students(rows.length)}
          </span>
        </h2>
        <DataTable
          columns={columns}
          data={rows}
          caption={a.membersCaption}
          getRowId={(row) => row.kidId}
          empty={<EmptyState title={a.membersEmptyTitle} body={a.membersEmptyBody} />}
        />
      </section>

      <KidSearch
        memberIds={memberIds}
        find={actions.findKids}
        onAdd={addKid}
        addingId={addingId}
        initial={initialSearch}
      />

      <ClassDialog
        mode="edit"
        open={dialog === 'edit'}
        onOpenChange={(open) => !open && setDialog(null)}
        subjects={[]}
        teachers={teachers}
        subjectTitle={detail.subjectTitle}
        initial={{
          name: detail.name,
          subjectId: detail.subjectId,
          teacherId: detail.teacherId ?? '',
        }}
        pending={update.pending}
        onSubmit={async (values) => {
          const result = await update.run({
            id: detail.id,
            name: values.name,
            teacherId: values.teacherId || null,
          });
          if (result?.ok) router.refresh();
          return result?.ok ?? false;
        }}
      />
      <ConfirmDialog
        open={dialog === 'delete'}
        onOpenChange={(open) => !open && setDialog(null)}
        title={a.deleteTitle(detail.name)}
        body={a.deleteBody}
        confirmLabel={a.delete}
        cancelLabel={t.form.cancel}
        pending={remove.pending}
        onConfirm={async () => {
          const result = await remove.run({ id: detail.id });
          if (result?.ok) router.push(CLASS_ROUTES.admin);
          return result?.ok ?? false;
        }}
      />
      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={a.removeTitle(removing?.name ?? '')}
        body={a.removeBody}
        confirmLabel={a.remove}
        cancelLabel={t.form.cancel}
        pending={drop.pending}
        onConfirm={async () => {
          if (!removing) return false;
          const result = await drop.run({ classId: detail.id, kidId: removing.kidId });
          if (result?.ok) router.refresh();
          return result?.ok ?? false;
        }}
      />
    </>
  );
}

export { AdminClassScreen };
