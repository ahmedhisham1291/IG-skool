'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { IMAGE_MAX_BYTES, LAB_SLUGS } from '@ig-skool/shared';

import { beginSave } from '@/lib/begin-save';
import { useEditorVersion } from '@/lib/use-editor-version';
import { cn } from '@/lib/utils';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { controlClass, Field, TextField } from '@/ui/field';
import { Notice } from '@/ui/notice';
import { Select } from '@/ui/controls';
import { PageHeader } from '@/ui/page-header';
import { StaleNotice } from '@/ui/stale-notice';
import { useToast } from '@/ui/toast';
import { AccessMenu } from '../components/access-menu';
import { DeleteDialog } from '../components/delete-dialog';
import { LocalTime } from '@/ui/local-time';
import { LessonEyebrow } from '../components/lesson-eyebrow';
import { NotesEditor } from '../components/notes-editor';
import { NotesPreview } from '../components/notes-preview';
import { useLessonPictures } from '../hooks/use-lesson-pictures';
import { appendPicture } from '../model/pictures';
import { StatusBadge } from '../components/status-badge';
import { useContentAction } from '../hooks/use-content-action';
import { useSetLessonsFree } from '../hooks/use-set-lessons-free';
import { contentPaths } from '../model/paths';
import { unitList, visibleUnits } from '../model/units';
import { hiddenNote } from '../model/visibility';
import { lessonFormSchema, type LessonForm } from '../model/schemas';
import type { ContentActions, LessonAccess, LessonDetail, LessonStatus } from '../model/types';
import { WithdrawnLessonScreen } from './withdrawn-lesson-screen';

const t = strings.content;
const FORM_ID = 'lesson-form';

/** The form's fields as the page handed them over. */
const fieldsOf = (lesson: LessonDetail): LessonForm => ({
  title: lesson.title,
  summary: lesson.summary,
  notesMd: lesson.notesMd,
  labSlug: lesson.labSlug ?? '',
});

/** "Publish" ends in "Published"; moving back ends in "Moved back to draft". */
function savedToast(from: LessonStatus, to: LessonStatus): string {
  if (from === to) return t.toasts.saved;
  return to === 'published' ? t.toasts.published : t.toasts.unpublished;
}

interface LessonEditorScreenProps {
  lesson: LessonDetail;
  actions: Pick<ContentActions, 'saveLesson' | 'remove' | 'uploadLessonImage' | 'signLessonImages'>;
  /** The sections of the lesson page (LessonTabs); the editor is its overview. */
  tabs: React.ReactNode;
  access: LessonAccess;
}

/** The lesson's overview: its editor, or for a withdrawn lesson the reason (docs/adr/0129). */
function LessonEditorScreen(props: LessonEditorScreenProps) {
  const { lesson, actions, tabs } = props;
  return lesson.withdrawn ? (
    <WithdrawnLessonScreen
      lesson={lesson}
      withdrawn={lesson.withdrawn}
      signPictures={actions.signLessonImages}
      tabs={tabs}
    />
  ) : (
    <LessonEditor {...props} />
  );
}

/** Title, summary, lab and notes with a live preview; draft and published. */
function LessonEditor({ lesson, actions, tabs, access }: LessonEditorScreenProps) {
  const router = useRouter();
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const [status, setStatus] = React.useState<LessonStatus>(lesson.status);
  // A save refused because the lesson changed elsewhere; the form keeps what was typed.
  const [stale, setStale] = React.useState(false);

  const form = useForm<LessonForm>({
    resolver: zodResolver(lessonFormSchema),
    mode: 'onTouched',
    defaultValues: fieldsOf(lesson),
  });
  const notes = useWatch({ control: form.control, name: 'notesMd' }) ?? '';
  const dirty = form.formState.isDirty;
  const { version, saved, reload } = useEditorVersion({
    loaded: lesson.updatedAt,
    dirty,
    adopt: () => {
      form.reset(fieldsOf(lesson));
      setStatus(lesson.status);
      setStale(false);
    },
  });
  const errors = form.formState.errors;

  const save = useContentAction(actions.saveLesson);
  const setFree = useSetLessonsFree(access);
  const remove = useContentAction(actions.remove, { success: t.toasts.deleted });
  const [target, setTarget] = React.useState<LessonStatus>(status);
  const toast = useToast();
  const pictures = useLessonPictures(lesson.id, notes, actions.signLessonImages);
  const [addingPicture, setAddingPicture] = React.useState(false);
  const [pictureMessage, setPictureMessage] = React.useState<{
    text: string;
    error: boolean;
  } | null>(null);

  const addPicture = async (file: File) => {
    if (file.size > IMAGE_MAX_BYTES) {
      setPictureMessage({ text: t.editor.pictureFailed, error: true });
      return;
    }
    setAddingPicture(true);
    const body = new FormData();
    body.set('lessonId', lesson.id);
    body.set('file', file);
    const result = await actions.uploadLessonImage(body).catch(() => null);
    setAddingPicture(false);
    if (!result?.ok) {
      setPictureMessage({ text: t.editor.pictureFailed, error: true });
      return;
    }
    pictures.add(result.data.name, result.data.url);
    form.setValue('notesMd', appendPicture(form.getValues('notesMd'), result.data.name), {
      shouldDirty: true,
    });
    setPictureMessage({ text: t.editor.pictureAdded, error: false });
  };

  // Typed notes are not lost by closing the tab.
  React.useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const submit = (next: LessonStatus) =>
    form.handleSubmit(async (values) => {
      setTarget(next);
      const settle = beginSave(form);
      const result = await save.run({
        id: lesson.id,
        status: next,
        ...values,
        expectedUpdatedAt: version ?? lesson.updatedAt,
      });
      setStale(result?.ok === false && result.failure === 'conflict');
      if (!result?.ok) return;
      toast({ title: savedToast(status, next), tone: 'success' });
      setStatus(next);
      saved(result.data.updatedAt);
      settle(values);
    });

  const published = status === 'published';
  // The other units that show this lesson lose it too when it is drafted or deleted; kids see it
  // there only while it is live and that unit is published (adr 0108, 0137).
  const hidden = hiddenNote(lesson);
  const placed = lesson.alsoIn.length > 0 ? unitList(lesson.alsoIn) : null;
  const seenIn = visibleUnits(lesson.alsoIn, published && hidden === null);
  const seen = seenIn.length > 0 ? unitList(seenIn) : null;

  return (
    <>
      <PageHeader
        eyebrow={<LessonEyebrow lesson={lesson} />}
        title={lesson.title}
        description={
          <span className="flex flex-wrap items-center gap-3">
            <StatusBadge status={status} />
            {/* Changing it saves the lesson's row, so typed text is saved first. */}
            <AccessMenu
              title={lesson.title}
              free={lesson.free === true}
              disabled={dirty || setFree.pending}
              onChange={
                setFree.allowed
                  ? (free) => void setFree.run({ kind: 'lesson', id: lesson.id, free })
                  : undefined
              }
            />
            <span className="text-text-muted type-body">
              <LocalTime iso={version ?? lesson.updatedAt} format={t.editor.lastSaved} />
            </span>
          </span>
        }
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <Button asChild variant="tertiary">
              <Link href={contentPaths.preview(lesson.id)}>{t.editor.preview_}</Link>
            </Button>
            <Button
              type="button"
              variant="secondary"
              loading={save.pending && target !== 'published'}
              disabled={save.pending}
              onClick={submit('draft')}
            >
              {published ? t.editor.unpublish : t.editor.saveDraft}
            </Button>
            <Button
              type="button"
              loading={save.pending && target === 'published'}
              disabled={save.pending}
              onClick={submit('published')}
            >
              {published ? t.editor.save : t.editor.publish}
            </Button>
          </div>
        }
      />

      {tabs}
      {access.openToAll ? (
        <Notice className="mb-6 max-w-[640px]">{t.access.openToAll}</Notice>
      ) : null}

      <div className="flex flex-col gap-8">
        <form
          id={FORM_ID}
          noValidate
          className="flex max-w-[640px] flex-col gap-6"
          onSubmit={submit(status)}
        >
          {stale ? <StaleNotice onReload={reload} /> : null}
          <Notice tone={published && hidden === null ? 'success' : 'info'}>
            {published ? (hidden ?? t.editor.liveNote) : t.editor.draftNote}
            {seen ? ` ${t.editor.alsoShown(seen)}` : placed ? ` ${t.editor.alsoIn(placed)}` : null}
          </Notice>
          <TextField
            label={t.forms.title}
            autoComplete="off"
            error={errors.title?.message}
            {...form.register('title')}
          />
          <Field label={t.forms.summary} hint={t.forms.summaryHint} error={errors.summary?.message}>
            {(control) => (
              <textarea
                rows={3}
                className={cn(controlClass, 'h-auto resize-y py-3')}
                {...control}
                {...form.register('summary')}
              />
            )}
          </Field>
          <Field label={t.forms.lab} hint={t.forms.labHint} error={errors.labSlug?.message}>
            {(control) => (
              <Select {...control} {...form.register('labSlug')}>
                <option value="">{t.forms.labNone}</option>
                {lesson.labSlug && !LAB_SLUGS.includes(lesson.labSlug) ? (
                  <option value={lesson.labSlug}>{t.forms.labMissing(lesson.labSlug)}</option>
                ) : null}
                {LAB_SLUGS.map((slug) => (
                  <option key={slug} value={slug}>
                    {slug}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          {dirty ? <p className="text-text-muted type-caption">{t.editor.unsaved}</p> : null}
        </form>
        <div>
          <NotesEditor
            value={notes}
            error={errors.notesMd?.message}
            onAddPicture={(file) => void addPicture(file)}
            addingPicture={addingPicture}
            pictureMessage={pictureMessage}
            renderPreview={(source) => (
              <NotesPreview
                source={source}
                kind={lesson.kind}
                links={pictures.links}
                missing={pictures.missing}
                onBroken={pictures.refresh}
              />
            )}
            form={FORM_ID}
            {...form.register('notesMd')}
          />
          <div className="mt-10 border-t border-line pt-6">
            <Button
              type="button"
              variant="tertiary"
              className="text-danger"
              onClick={() => setConfirmDelete(true)}
            >
              {t.editor.delete}
            </Button>
          </div>
        </div>
      </div>

      <DeleteDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={lesson.title}
        body={t.dialogs.deleteLesson}
        note={
          placed
            ? `${t.dialogs.deleteLessonPlaced(placed)}${seen ? ` ${t.dialogs.lessonSeenIn(seen)}` : ''}`
            : undefined
        }
        confirmLabel={t.dialogs.confirmDelete(t.kinds.lesson)}
        pending={remove.pending}
        onConfirm={async () => {
          const result = await remove.run({ kind: 'lesson', id: lesson.id });
          if (result?.ok) {
            router.push(contentPaths.subject(lesson.subject.id, lesson.section.book));
          }
          return result?.ok ?? false;
        }}
      />
    </>
  );
}

export { LessonEditorScreen };
