'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as React from 'react';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { DataTable, dataTableColumns } from '@/ui/data-table';
import { EmptyState } from '@/ui/empty-state';
import { PageHeader } from '@/ui/page-header';
import { RetryError } from '@/ui/retry-error';
import { useAction } from '@/ui/use-action';
import { ClassDialog } from '../components/class-dialog';
import { CLASS_ROUTES } from '../model/routes';
import type { ClassAdminActions, ClassListItem, Option } from '../model/types';

const t = strings.classes;
const column = dataTableColumns<ClassListItem>();

const columns = column.columns([
  column.accessor('name', {
    header: t.colName,
    cell: (info) => (
      <Link
        href={CLASS_ROUTES.adminClass(info.row.original.id)}
        aria-label={t.open(info.getValue())}
        className="-my-2 block py-2 font-medium text-ink underline-offset-4 hover:underline"
      >
        {info.getValue()}
      </Link>
    ),
  }),
  column.accessor('subjectTitle', { header: t.colSubject }),
  column.accessor((row) => row.teacherName ?? '', {
    id: 'teacher',
    header: t.colTeacher,
    cell: (info) => info.getValue() || <span className="text-text-muted">{t.noTeacher}</span>,
  }),
  column.accessor('kidCount', { header: t.colStudents, meta: { numeric: true, shrink: true } }),
]);

export type AdminClassesState =
  | { kind: 'ready'; classes: ClassListItem[]; subjects: Option[]; teachers: Option[] }
  | { kind: 'loading' }
  | { kind: 'error'; code?: string };

interface AdminClassesScreenProps {
  state: AdminClassesState;
  actions: Pick<ClassAdminActions, 'create'>;
}

/** Every class, with its subject, teacher and size; the admin adds classes here. */
function AdminClassesScreen({ state, actions }: AdminClassesScreenProps) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const create = useAction(actions.create, {
    success: t.toasts.created,
    failure: t.toasts.failed,
    exclusive: true,
  });
  const ready = state.kind === 'ready';

  const addButton = (
    <Button onClick={() => setOpen(true)} disabled={!ready}>
      {t.add}
    </Button>
  );

  return (
    <>
      <PageHeader title={t.title} description={t.adminDescription} actions={addButton} />
      {state.kind === 'error' ? (
        <RetryError title={t.errorTitle} body={t.errorBody} code={state.code} />
      ) : (
        <DataTable
          columns={columns}
          data={ready ? state.classes : []}
          caption={t.caption}
          getRowId={(row) => row.id}
          loading={state.kind === 'loading'}
          empty={
            <EmptyState
              title={t.emptyTitle}
              body={t.emptyBody}
              action={
                <Button variant="secondary" onClick={() => setOpen(true)}>
                  {t.add}
                </Button>
              }
            />
          }
        />
      )}
      {ready ? (
        <ClassDialog
          mode="create"
          open={open}
          onOpenChange={setOpen}
          subjects={state.subjects}
          teachers={state.teachers}
          pending={create.pending}
          onSubmit={async (values) => {
            const result = await create.run({
              name: values.name,
              subjectId: values.subjectId,
              teacherId: values.teacherId || null,
            });
            if (result?.ok) router.push(CLASS_ROUTES.adminClass(result.data.id));
            return result?.ok ?? false;
          }}
        />
      ) : null}
    </>
  );
}

export { AdminClassesScreen };
