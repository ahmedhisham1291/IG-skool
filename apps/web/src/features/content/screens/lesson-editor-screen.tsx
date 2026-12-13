'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { IMAGE_MAX_BYTES, LAB_SLUGS } from '@ig-skool/shared';

import { cn, pathText } from '@/lib/utils';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { controlClass, Field, TextField } from '@/ui/field';
import { Notice } from '@/ui/notice';
import { Select } from '@/ui/controls';
import { PageHeader } from '@/ui/page-header';
import { useToast } from '@/ui/toast';
import { DeleteDialog } from '../components/delete-dialog';
import { LocalTime } from '@/ui/local-time';
import { NotesEditor } from '../components/notes-editor';
import { NotesPreview } from '../components/notes-preview';
import { useLessonPictures } from '../hooks/use-lesson-pictures';
import { appendPicture } from '../model/pictures';
import { StatusBadge } from '../components/status-badge';
import { useContentAction } from '../hooks/use-content-action';
import { contentPaths } from '../model/paths';
import { lessonFormSchema, type LessonForm } from '../model/schemas';
import type { ContentActions, LessonDetail, LessonStatus } from '../model/types';

const t = strings.content;
const FORM_ID = 'lesson-form';

/** "Publish" ends in "Published"; moving back ends in "Moved back to draft". */
function savedToast(from: LessonStatus, to: LessonStatus): string {
  if (from === to) return t.toasts.saved;
  return to === 'published' ? t.toasts.published : t.toasts.unpublished;
}

interface LessonEditorScreenProps {
  lesson: LessonDetail;
  actions: Pick<ContentActions, 'saveLesson' | 'remove' | 'uploadLessonImage' | 'signLessonImages'>;
  /**
   * The video panel. W07 passes its upload panel here; until then the route passes the
   * read-only VideoStatus.
   */
  videoPanel: React.ReactNode;
}

/** Title, summary and notes with a live preview; draft and published; the video beside them. */
function LessonEditorScreen({ lesson, actions, videoPanel }: LessonEditorScreenProps) {
  const router = useRouter();
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const [status, setStatus] = React.useState<LessonStatus>(lesson.status);
  const [savedAt, setSavedAt] = React.useState(lesson.updatedAt);

  const form = useForm<LessonForm>({
    resolver: zodResolver(lessonFormSchema),
    mode: 'onTouched',
    defaultValues: {
      title: lesson.title,
      summary: lesson.summary,
      notesMd: lesson.notesMd,
      labSlug: lesson.labSlug ?? '',
    },
  });
  const notes = useWatch({ control: form.control, name: 'notesMd' }) ?? '';
  const dirty = form.formState.isDirty;
  const errors = form.formState.errors;

  const save = useContentAction(actions.saveLesson);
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
      const result = await save.run({ id: lesson.id, status: next, ...values });
      if (!result?.ok) return;
      toast({ title: savedToast(status, next), tone: 'success' });
      setStatus(next);
      setSavedAt(result.data.updatedAt);
      form.reset(values);
    });

  const published = status === 'published';

  return (
    <>
      <PageHeader
        eyebrow={
          <Link
            href={contentPaths.subject(lesson.subject.id)}
            className="inline-flex min-h-11 items-center gap-1 text-sky-deep hover:underline hover:underline-offset-4"
          >
            <ChevronLeft className="size-4" strokeWidth={1.5} aria-hidden />
            {pathText(lesson.subject.title, lesson.section.title)}
          </Link>
        }
        title={lesson.title}
        description={
          <span className="flex flex-wrap items-center gap-3">
            <StatusBadge status={status} />
            <span className="text-text-muted type-body">
              <LocalTime iso={savedAt} format={t.editor.lastSaved} />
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

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <form
          id={FORM_ID}
          noValidate
          className="flex max-w-[640px] flex-col gap-6"
          onSubmit={submit(status)}
        >
          <Notice tone={published && lesson.parentsPublished ? 'success' : 'info'}>
            {published
              ? lesson.parentsPublished
                ? t.editor.liveNote
                : t.editor.hiddenParentNote
              : t.editor.draftNote}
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
        {/* W07: the video panel slot. */}
        <aside className="flex flex-col gap-4 lg:row-span-2">{videoPanel}</aside>
        <div className="lg:col-start-1">
          <NotesEditor
            value={notes}
            error={errors.notesMd?.message}
            onAddPicture={(file) => void addPicture(file)}
            addingPicture={addingPicture}
            pictureMessage={pictureMessage}
            renderPreview={(source) => (
              <NotesPreview
                source={source}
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
        confirmLabel={t.dialogs.confirmDelete(t.kinds.lesson)}
        pending={remove.pending}
        onConfirm={async () => {
          const result = await remove.run({ kind: 'lesson', id: lesson.id });
          if (result?.ok) router.push(contentPaths.subject(lesson.subject.id));
          return result?.ok ?? false;
        }}
      />
    </>
  );
}

export { LessonEditorScreen };
