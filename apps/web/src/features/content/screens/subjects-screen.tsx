'use client';

import Link from 'next/link';
import * as React from 'react';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { EmptyState } from '@/ui/empty-state';
import { PageHeader } from '@/ui/page-header';
import { DeleteDialog } from '../components/delete-dialog';
import { RowMenu } from '../components/row-menu';
import { SortableList } from '../components/sortable-list';
import { StatusBadge } from '../components/status-badge';
import { TitleDialog, type TitleValues } from '../components/title-dialog';
import { useContentAction } from '../hooks/use-content-action';
import { contentPaths } from '../model/paths';
import type { ContentActions, SubjectSummary } from '../model/types';

const t = strings.content;

type DialogState =
  | { type: 'create' }
  | { type: 'edit'; subject: SubjectSummary }
  | { type: 'delete'; subject: SubjectSummary }
  | null;

interface SubjectsScreenProps {
  subjects: SubjectSummary[];
  actions: Pick<ContentActions, 'create' | 'rename' | 'setPublished' | 'reorder' | 'remove'>;
}

/** Every subject in the order students see them. */
function SubjectsScreen({ subjects, actions }: SubjectsScreenProps) {
  const [dialog, setDialog] = React.useState<DialogState>(null);
  const close = () => setDialog(null);

  const create = useContentAction(actions.create, {
    success: t.toasts.created(t.kinds.subject),
    exclusive: true,
  });
  const rename = useContentAction(actions.rename, { success: t.toasts.saved });
  const publish = useContentAction(actions.setPublished, { success: t.toasts.saved });
  const reorder = useContentAction(actions.reorder);
  const remove = useContentAction(actions.remove, { success: t.toasts.deleted });

  const addButton = <Button onClick={() => setDialog({ type: 'create' })}>{t.subjects.add}</Button>;

  return (
    <>
      <PageHeader title={t.title} description={t.description} actions={addButton} />
      {subjects.length === 0 ? (
        <EmptyState
          title={t.subjects.emptyTitle}
          body={t.subjects.emptyBody}
          action={
            <Button variant="secondary" onClick={() => setDialog({ type: 'create' })}>
              {t.subjects.add}
            </Button>
          }
        />
      ) : (
        <div className="rounded-card border border-line bg-surface">
          <SortableList
            items={subjects}
            getId={(s) => s.id}
            getLabel={(s) => s.title}
            label={t.subjects.listLabel}
            className="divide-y divide-line"
            onReorder={async (ids) => (await reorder.run({ kind: 'subject', ids }))?.ok ?? false}
            renderItem={(subject, handle) => (
              <div className="flex min-h-18 items-center gap-3 py-3 pr-3 pl-2 sm:gap-4">
                {handle}
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <Link
                    href={contentPaths.subject(subject.id)}
                    className="truncate font-medium text-ink type-body-lg hover:underline hover:underline-offset-4"
                  >
                    {subject.title}
                  </Link>
                  <span className="truncate text-text-muted type-caption">
                    {t.forms.year(subject.schoolYear)}, /{subject.slug}
                  </span>
                </div>
                <span className="hidden text-text-muted tabular-nums type-table sm:block">
                  {t.counts.sections(subject.sectionCount)}, {t.counts.lessons(subject.lessonCount)}
                </span>
                <StatusBadge status={subject.published ? 'published' : 'hidden'} />
                <RowMenu
                  label={t.section.actions(subject.title)}
                  items={[
                    { label: t.subject.edit, onSelect: () => setDialog({ type: 'edit', subject }) },
                    {
                      label: subject.published ? t.subject.hide : t.subject.publish,
                      onSelect: () =>
                        void publish.run({
                          kind: 'subject',
                          id: subject.id,
                          published: !subject.published,
                        }),
                    },
                    {
                      label: t.section.delete,
                      danger: true,
                      onSelect: () => setDialog({ type: 'delete', subject }),
                    },
                  ]}
                />
              </div>
            )}
          />
        </div>
      )}

      <TitleDialog
        kind="subject"
        open={dialog?.type === 'create'}
        onOpenChange={(open) => !open && close()}
        heading={t.dialogs.createSubject}
        description={t.dialogs.createSubjectBody}
        submitLabel={t.subjects.add}
        pending={create.pending}
        onSubmit={async ({ title, slug, schoolYear }: TitleValues) =>
          (await create.run({ kind: 'subject', title, slug: slug ?? '', schoolYear }))?.ok ?? false
        }
      />
      <TitleDialog
        kind="subject"
        open={dialog?.type === 'edit'}
        onOpenChange={(open) => !open && close()}
        heading={t.dialogs.editSubject}
        submitLabel={t.dialogs.save}
        pending={rename.pending}
        initial={
          dialog?.type === 'edit'
            ? {
                title: dialog.subject.title,
                slug: dialog.subject.slug,
                schoolYear: dialog.subject.schoolYear,
              }
            : undefined
        }
        onSubmit={async ({ title, slug, schoolYear }) =>
          dialog?.type === 'edit'
            ? ((
                await rename.run({
                  kind: 'subject',
                  id: dialog.subject.id,
                  title,
                  slug: slug ?? '',
                  schoolYear,
                })
              )?.ok ?? false)
            : false
        }
      />
      {dialog?.type === 'delete' ? (
        <DeleteDialog
          open
          onOpenChange={(open) => !open && close()}
          title={dialog.subject.title}
          body={t.dialogs.deleteSubject(
            t.counts.sections(dialog.subject.sectionCount),
            t.counts.lessons(dialog.subject.lessonCount),
          )}
          confirmLabel={t.dialogs.confirmDelete(t.kinds.subject)}
          pending={remove.pending}
          onConfirm={async () =>
            (await remove.run({ kind: 'subject', id: dialog.subject.id }))?.ok ?? false
          }
        />
      ) : null}
    </>
  );
}

export { SubjectsScreen };
