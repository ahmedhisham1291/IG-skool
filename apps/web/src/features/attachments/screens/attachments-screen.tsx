'use client';

import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as React from 'react';

import { pathText } from '@/lib/utils';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { ConfirmDialog } from '@/ui/confirm-dialog';
import { EmptyState } from '@/ui/empty-state';
import { Field, controlClass } from '@/ui/field';
import { PageHeader } from '@/ui/page-header';
import { useAction } from '@/ui/use-action';
import { AddAttachmentDialog, type AddAttachmentValues } from '../components/add-attachment-dialog';
import { AttachmentList } from '../components/attachment-list';
import { CLASS_TARGET, classAddActions } from '../model/add';
import { ATTACHMENT_ROUTES } from '../model/routes';
import type { AttachmentActions, AttachmentItem, AttachmentsPage } from '../model/types';

const t = strings.attachments;

interface AttachmentsScreenProps {
  page: AttachmentsPage;
  /** The class page, for the way back. */
  classHref: string;
  actions: AttachmentActions;
  /** Gallery and tests: open the add dialog with these values. */
  initialDialog?: Partial<AddAttachmentValues> & {
    errors?: Partial<Record<'file' | 'url' | 'note', string>>;
  };
}

/** The attachments of one lesson for a class: choose the lesson, see the list, add or remove. */
function AttachmentsScreen({ page, classHref, actions, initialDialog }: AttachmentsScreenProps) {
  const router = useRouter();
  const [adding, setAdding] = React.useState(initialDialog !== undefined);
  const [removing, setRemoving] = React.useState<AttachmentItem | null>(null);
  const remove = useAction(actions.remove, { success: t.toasts.removed, failure: t.toasts.failed });

  const { info, lessons, lessonId, items } = page;
  const lesson = lessons.find((l) => l.id === lessonId) ?? null;

  const targets = React.useMemo(
    () => [
      { value: CLASS_TARGET, label: t.form.forClass },
      ...page.kids.map((kid) => ({ value: kid.id, label: kid.name })),
    ],
    [page.kids],
  );

  const addButton = lesson ? <Button onClick={() => setAdding(true)}>{t.add}</Button> : null;

  return (
    <>
      <PageHeader
        eyebrow={
          <Link href={classHref} className="inline-flex items-center gap-1 hover:text-ink">
            <ChevronLeft className="size-4" strokeWidth={1.5} aria-hidden />
            {info.name}
          </Link>
        }
        title={t.title}
        description={t.description}
        actions={addButton}
      />

      {!lesson ? (
        <EmptyState title={t.noLessonsTitle} body={t.noLessonsBody} />
      ) : (
        <>
          <Field label={t.lesson} className="mb-6 max-w-[640px]">
            {(control) => (
              <select
                className={controlClass}
                {...control}
                value={lesson.id}
                onChange={(e) => router.push(ATTACHMENT_ROUTES.list(info.id, e.target.value))}
              >
                {lessons.map((l) => (
                  <option key={l.id} value={l.id}>
                    {pathText(l.sectionTitle, l.title)}
                  </option>
                ))}
              </select>
            )}
          </Field>
          {items.length === 0 ? (
            <EmptyState
              title={t.emptyTitle}
              body={t.emptyBody}
              action={
                <Button variant="secondary" onClick={() => setAdding(true)}>
                  {t.add}
                </Button>
              }
            />
          ) : (
            <AttachmentList
              classId={info.id}
              items={items}
              caption={t.listCaption(lesson.title)}
              onRemove={setRemoving}
            />
          )}
          <AddAttachmentDialog
            open={adding}
            onOpenChange={(open) => {
              setAdding(open);
              if (!open) router.refresh();
            }}
            labels={{ title: t.form.title, body: t.form.body(lesson.title), submit: t.form.submit }}
            targets={targets}
            actions={classAddActions(actions, info.id, lesson.id)}
            initial={initialDialog}
            initialErrors={initialDialog?.errors}
          />
        </>
      )}

      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={t.removeTitle(removing?.name ?? '')}
        body={t.removeBody}
        confirmLabel={t.remove}
        cancelLabel={t.cancel}
        pending={remove.pending}
        onConfirm={async () => {
          if (!removing) return false;
          const result = await remove.run({ classId: info.id, attachmentId: removing.id });
          if (result?.ok) router.refresh();
          return result?.ok ?? false;
        }}
      />
    </>
  );
}

export { AttachmentsScreen };
