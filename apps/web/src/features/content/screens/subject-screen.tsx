'use client';

import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as React from 'react';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { EmptyState } from '@/ui/empty-state';
import { Notice } from '@/ui/notice';
import { PageHeader } from '@/ui/page-header';
import { ChapterAccessDialog } from '../components/chapter-access-dialog';
import { BookTabs } from '../components/book-tabs';
import { DeleteDialog } from '../components/delete-dialog';
import { SectionCard } from '../components/section-card';
import { SortableList } from '../components/sortable-list';
import { TitleDialog } from '../components/title-dialog';
import { useContentAction } from '../hooks/use-content-action';
import { useSetLessonsFree } from '../hooks/use-set-lessons-free';
import { orderWithin } from '../model/books';
import { contentPaths } from '../model/paths';
import type { ContentActions, LessonAccess, SectionWithLessons, SubjectTree } from '../model/types';
import { placedCount, seenElsewhere, unitList, unitName, unitsShowing } from '../model/units';

const t = strings.content;

type DialogState =
  | { type: 'edit-subject' }
  | { type: 'add-section' }
  | { type: 'add-lesson'; section: SectionWithLessons }
  | { type: 'rename-section'; section: SectionWithLessons }
  | { type: 'delete-section'; section: SectionWithLessons }
  | { type: 'chapter-access'; section: SectionWithLessons; free: boolean }
  | null;

interface SubjectScreenProps {
  subject: SubjectTree;
  /** Show only this book of the subject, one of its own (knownBook); null shows it whole. */
  book?: string | null;
  actions: Pick<ContentActions, 'create' | 'rename' | 'setPublished' | 'reorder' | 'remove'>;
  access: LessonAccess;
}

/** One subject, or one book of it: its sections in order, each with its lessons in order. */
function SubjectScreen({ subject, book = null, actions, access }: SubjectScreenProps) {
  const router = useRouter();
  const [dialog, setDialog] = React.useState<DialogState>(null);
  const close = () => setDialog(null);

  const create = useContentAction(actions.create, { exclusive: true });
  const rename = useContentAction(actions.rename, { success: t.toasts.saved });
  const publish = useContentAction(actions.setPublished, { success: t.toasts.saved });
  const reorder = useContentAction(actions.reorder);
  const remove = useContentAction(actions.remove, { success: t.toasts.deleted });

  const setFree = useSetLessonsFree(access);

  // Kept between renders: the list holds a new order for as long as its items are the same.
  const sections = React.useMemo(
    () => (book === null ? subject.sections : subject.sections.filter((s) => s.book === book)),
    [subject.sections, book],
  );
  const { books } = subject;
  // Only a part of the subject is on screen: the actions of the whole subject are kept off it.
  const partial = sections.length < subject.sections.length;
  const year = t.forms.year(subject.schoolYear);
  const lessonCount = sections.reduce(
    (sum, s) => sum + s.lessons.filter((l) => !l.withdrawn).length,
    0,
  );
  const openAddSection = () => setDialog({ type: 'add-section' });

  return (
    <>
      <PageHeader
        eyebrow={
          <Link
            href={contentPaths.root}
            className="inline-flex min-h-11 items-center gap-1 text-sky-deep hover:underline hover:underline-offset-4"
          >
            <ChevronLeft className="size-4" strokeWidth={1.5} aria-hidden />
            {t.crumb}
          </Link>
        }
        title={book ?? subject.title}
        description={
          book === null
            ? t.counts.subjectLine(
                year,
                t.counts.sections(sections.length),
                t.counts.lessons(lessonCount),
                subject.slug,
              )
            : t.subjects.bookLine(subject.title, year, t.counts.chapters(sections.length))
        }
        actions={
          <div className="flex flex-wrap items-center gap-3">
            {partial ? null : (
              <>
                <Button variant="secondary" onClick={() => setDialog({ type: 'edit-subject' })}>
                  {t.subject.edit}
                </Button>
                <Button
                  variant="secondary"
                  loading={publish.pending}
                  onClick={() =>
                    void publish.run({
                      kind: 'subject',
                      id: subject.id,
                      published: !subject.published,
                    })
                  }
                >
                  {subject.published ? t.subject.hide : t.subject.publish}
                </Button>
              </>
            )}
            <Button onClick={openAddSection}>{t.subject.addSection}</Button>
          </div>
        }
      />
      {partial || books.length > 1 ? (
        <BookTabs subjectId={subject.id} books={books} current={book} />
      ) : null}
      {subject.published ? null : <Notice className="mb-6">{t.subject.hiddenNote}</Notice>}
      {access.openToAll ? <Notice className="mb-6">{t.access.openToAll}</Notice> : null}

      {sections.length === 0 ? (
        <EmptyState
          title={t.subject.emptyTitle}
          body={t.subject.emptyBody}
          action={
            <Button variant="secondary" onClick={openAddSection}>
              {t.subject.addSection}
            </Button>
          }
        />
      ) : (
        <SortableList
          items={sections}
          getId={(s) => s.id}
          getLabel={unitName}
          label={t.subject.sectionsLabel}
          className="flex flex-col gap-4"
          onReorder={async (ids) =>
            (
              await reorder.run({
                kind: 'section',
                parentId: subject.id,
                ids: orderWithin(subject.sections, book, ids),
              })
            )?.ok ?? false
          }
          renderItem={(section, handle) => (
            <SectionCard
              section={section}
              subjectPublished={subject.published}
              handle={handle}
              onAddLesson={() => setDialog({ type: 'add-lesson', section })}
              onRename={() => setDialog({ type: 'rename-section', section })}
              onDelete={() => setDialog({ type: 'delete-section', section })}
              onTogglePublished={() =>
                void publish.run({ kind: 'section', id: section.id, published: !section.published })
              }
              onSetLessonFree={
                setFree.allowed
                  ? (id, free) => void setFree.run({ kind: 'lesson', id, free })
                  : undefined
              }
              onSetAllFree={
                setFree.allowed
                  ? (free) => setDialog({ type: 'chapter-access', section, free })
                  : undefined
              }
              onReorderLessons={async (ids) =>
                (await reorder.run({ kind: 'lesson', parentId: section.id, ids }))?.ok ?? false
              }
            />
          )}
        />
      )}

      <TitleDialog
        kind="subject"
        open={dialog?.type === 'edit-subject'}
        onOpenChange={(open) => !open && close()}
        heading={t.dialogs.editSubject}
        submitLabel={t.dialogs.save}
        pending={rename.pending}
        initial={{ title: subject.title, slug: subject.slug, schoolYear: subject.schoolYear }}
        onSubmit={async ({ title, slug, schoolYear }) =>
          (
            await rename.run({
              kind: 'subject',
              id: subject.id,
              title,
              slug: slug ?? '',
              schoolYear,
            })
          )?.ok ?? false
        }
      />
      <TitleDialog
        kind="section"
        open={dialog?.type === 'add-section'}
        onOpenChange={(open) => !open && close()}
        heading={t.dialogs.createSection}
        description={books.length > 0 ? t.dialogs.createSectionNoBook : t.dialogs.createSectionBody}
        submitLabel={t.subject.addSection}
        pending={create.pending}
        onSubmit={async ({ title }) => {
          const result = await create.run({ kind: 'section', parentId: subject.id, title });
          // The new section has no book yet, so a book's screen does not list it.
          if (result?.ok && book !== null) router.push(contentPaths.subject(subject.id));
          return result?.ok ?? false;
        }}
      />
      <TitleDialog
        kind="lesson"
        open={dialog?.type === 'add-lesson'}
        onOpenChange={(open) => !open && close()}
        heading={t.dialogs.createLesson}
        description={
          dialog?.type === 'add-lesson'
            ? t.dialogs.createLessonIn(unitName(dialog.section))
            : undefined
        }
        submitLabel={t.section.addLesson}
        pending={create.pending}
        onSubmit={async ({ title }) => {
          if (dialog?.type !== 'add-lesson') return false;
          const result = await create.run({ kind: 'lesson', parentId: dialog.section.id, title });
          // A new lesson opens in the editor: its notes are the next thing to write.
          if (result?.ok) router.push(contentPaths.lesson(result.data.id));
          return result?.ok ?? false;
        }}
      />
      <TitleDialog
        kind="section"
        open={dialog?.type === 'rename-section'}
        onOpenChange={(open) => !open && close()}
        heading={t.dialogs.renameSection}
        submitLabel={t.dialogs.save}
        pending={rename.pending}
        initial={dialog?.type === 'rename-section' ? { title: dialog.section.title } : undefined}
        onSubmit={async ({ title }) =>
          dialog?.type === 'rename-section'
            ? ((await rename.run({ kind: 'section', id: dialog.section.id, title }))?.ok ?? false)
            : false
        }
      />
      {dialog?.type === 'chapter-access' ? (
        <ChapterAccessDialog
          onClose={close}
          chapter={unitName(dialog.section)}
          free={dialog.free}
          lessons={dialog.section.lessons.length}
          changes={dialog.section.lessons.filter((l) => (l.free === true) !== dialog.free).length}
          pending={setFree.pending}
          onConfirm={async () =>
            (await setFree.run({ kind: 'section', id: dialog.section.id, free: dialog.free }))
              ?.ok ?? false
          }
        />
      ) : null}
      {dialog?.type === 'delete-section' ? (
        <DeleteDialog
          open
          onOpenChange={(open) => !open && close()}
          title={unitName(dialog.section)}
          body={t.dialogs.deleteSection(t.counts.lessons(dialog.section.lessons.length))}
          note={placedNote(dialog.section, subject.published)}
          confirmLabel={t.dialogs.confirmDelete(t.kinds.section)}
          pending={remove.pending}
          onConfirm={async () =>
            (await remove.run({ kind: 'section', id: dialog.section.id }))?.ok ?? false
          }
        />
      ) : null}
    </>
  );
}

/**
 * The lessons of a unit that other units show too go from there with it: one lesson, never a copy.
 * Students are named only for those they see there today (adr 0108).
 */
function placedNote(section: SectionWithLessons, subjectPublished: boolean): string | undefined {
  const placed = placedCount(section.lessons);
  if (placed === 0) return undefined;
  const note = t.dialogs.deleteSectionPlaced(placed, unitList(unitsShowing(section.lessons)));
  const seen = seenElsewhere(section.lessons, section.published && subjectPublished).length;
  return seen > 0 ? `${note} ${t.dialogs.placedSeen(seen, placed)}` : note;
}

export { SubjectScreen };
