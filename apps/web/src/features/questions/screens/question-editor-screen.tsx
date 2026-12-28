'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm, useWatch, type Resolver } from 'react-hook-form';
import { displayCode, QUESTION_TYPES, type QuestionType } from '@ig-skool/shared';

import { beginSave } from '@/lib/begin-save';
import { shownFailure } from '@/lib/errors';
import { failureOfThrow } from '@/lib/results';
import { useEditorVersion } from '@/lib/use-editor-version';
import { useServerAction } from '@/lib/use-server-action';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { ErrorNotice } from '@/ui/error-notice';
import { Field, TextField } from '@/ui/field';
import { PageHeader } from '@/ui/page-header';
import { StaleNotice } from '@/ui/stale-notice';
import { useToast } from '@/ui/toast';
import { CheckRow, ChoiceCards, FormSection, TextArea } from '../components/controls';
import { DeleteDialog } from '../components/delete-dialog';
import { ImageField, useObjectUrl, type ImageChoice } from '../components/image-field';
import { KeyFields } from '../components/key-fields';
import { useNewItemRound } from '../hooks/use-new-item-round';
import { QuestionPreview, type QuestionFigures } from '../components/question-preview';
import { TryItPanel } from '../components/try-it-panel';
import {
  checkQuestion,
  hiddenError,
  type QuestionField,
  type QuestionFormValues,
} from '../model/question-form';
import { QUESTION_ROUTES } from '../model/routes';
import { isStaleSave } from '../model/stale';
import type { ActionResult, SavedItem } from '../model/types';

const t = strings.questions.form;

const resolver: Resolver<QuestionFormValues> = (values) => {
  const check = checkQuestion(values);
  if (check.ok) return { values, errors: {} };
  const errors = Object.fromEntries(
    (Object.keys(check.errors) as QuestionField[]).map((field) => {
      const own = check.errors[field];
      return [field, { type: 'custom', message: t.errors[own === 'bearing' ? own : field] }];
    }),
  );
  return { values: {}, errors };
};

/** Why the values cannot be saved, when no drawn field says it. */
function hiddenReason(values: QuestionFormValues): string | null {
  const check = checkQuestion(values);
  const field = check.ok ? null : hiddenError(check.errors, values);
  return field && t.notSaved(t.errors[field]);
}

export interface QuestionEditorProps {
  id: string | null;
  /** The question's updated_at when the page was loaded; null for a new question. */
  version: string | null;
  initial: QuestionFormValues;
  image: { url: string | null; stored: boolean };
  /** The stored figures of the question, for the preview. */
  figures?: QuestionFigures;
  usedIn: number;
  save: (form: FormData) => Promise<ActionResult<SavedItem>>;
  remove: (input: { id: string }) => Promise<ActionResult>;
  /** Gallery: show the try-it result for this answer. */
  initialAnswer?: string;
  /** Gallery: show the field errors at once. */
  validateOnMount?: boolean;
}

/** Create or edit one question: the form, a live preview and the try-it panel. */
function QuestionEditorScreen(props: QuestionEditorProps) {
  const { round, markCreated } = useNewItemRound(props.id === null);
  return <QuestionEditor key={round} {...props} onCreated={markCreated} />;
}

function QuestionEditor(props: QuestionEditorProps & { onCreated: () => void }) {
  const { id, initial, image, usedIn, onCreated } = props;
  const router = useRouter();
  const toast = useToast();
  const form = useForm<QuestionFormValues>({ defaultValues: initial, resolver, mode: 'onTouched' });
  const values = useWatch({ control: form.control }) as typeof props.initial;
  const [imageChoice, setImageChoice] = React.useState<ImageChoice>({ file: null, remove: false });
  const localUrl = useObjectUrl(imageChoice.file);
  const previewUrl = localUrl ?? (imageChoice.remove ? null : image.url);
  const saving = useServerAction(props.save, failureOfThrow, { exclusive: true });
  // A new question opens on its own page once it is created: nothing typed until then would come along.
  const creating = !id && (saving.pending || saving.result?.ok === true);
  const deleting = useServerAction(props.remove, failureOfThrow);
  // Only the last action's failure shows: saving and deleting each clear the other's result.
  const failed =
    saving.result?.ok === false
      ? saving.result
      : deleting.result?.ok === false
        ? deleting.result
        : null;
  // Set by a save that was refused with nothing to see on the form's own fields.
  const [unsaved, setUnsaved] = React.useState(
    props.validateOnMount ? hiddenReason(initial) : null,
  );
  // Each save goes over the version it last saw; a conflict keeps the form as typed.
  const { version, saved, reload } = useEditorVersion({
    loaded: props.version,
    dirty: form.formState.isDirty || imageChoice.file !== null || imageChoice.remove,
    adopt: () => {
      form.reset(initial);
      setUnsaved(null);
      setImageChoice({ file: null, remove: false });
      saving.reset();
    },
  });
  const { trigger } = form;
  const { validateOnMount } = props;

  React.useEffect(() => {
    if (validateOnMount) void trigger();
  }, [validateOnMount, trigger]);

  const save = async (submitted: QuestionFormValues) => {
    setUnsaved(null);
    const check = checkQuestion(submitted);
    if (!check.ok) return;
    const data = new FormData();
    if (id) data.set('id', id);
    if (id && version) data.set('version', version);
    data.set('question', JSON.stringify(check.question));
    if (imageChoice.file) data.set('image', imageChoice.file);
    if (imageChoice.remove) data.set('removeImage', '1');
    deleting.reset();
    const settle = beginSave(form);
    const result = await saving.run(data);
    if (!result?.ok) return;
    toast({ title: t.saved, tone: 'success' });
    saved(result.data.updatedAt);
    settle(submitted);
    // A picture chosen while this one was sent stays chosen.
    setImageChoice((now) => (now === imageChoice ? { file: null, remove: false } : now));
    if (id) {
      router.refresh();
    } else {
      onCreated();
      router.replace(QUESTION_ROUTES.question(result.data.id));
    }
  };
  const onSubmit = form.handleSubmit(save, () => setUnsaved(hiddenReason(form.getValues())));

  const onDelete = async () => {
    if (!id) return;
    saving.reset();
    const result = await deleting.run({ id });
    if (!result?.ok) return;
    toast({ title: t.deleted, tone: 'success' });
    router.replace(QUESTION_ROUTES.bank);
  };

  const typeOptions = QUESTION_TYPES.map((type) => ({
    value: type,
    label: strings.questions.types[type],
    hint: strings.questions.typeHints[type],
  }));
  const imageError = failed?.field === 'image';

  return (
    <>
      <PageHeader
        eyebrow={
          <Link href={QUESTION_ROUTES.bank} className="hover:text-ink">
            {t.back}
          </Link>
        }
        title={id ? t.editTitle : t.newTitle}
        description={t.description}
      />
      <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,640px)_minmax(0,1fr)]">
        <form
          inert={creating}
          onSubmit={onSubmit}
          noValidate
          className="flex flex-col gap-6"
          aria-label={id ? t.editTitle : t.newTitle}
        >
          <FormSection title={t.questionSection}>
            <ChoiceCards
              legend={t.type}
              name="type"
              value={values.type}
              options={typeOptions}
              onChange={(type: QuestionType) => form.setValue('type', type, { shouldDirty: true })}
            />
            <Field
              label={t.stem}
              hint={t.stemHint}
              error={form.formState.errors.stem_md ? t.errors.stem_md : undefined}
            >
              {(control) => <TextArea {...control} rows={5} {...form.register('stem_md')} />}
            </Field>
            <ImageField
              hasStored={image.stored}
              value={imageChoice}
              onChange={setImageChoice}
              error={imageError}
            />
          </FormSection>

          <FormSection title={t.answerSection}>
            <KeyFields form={form} />
            <Field
              label={t.solution}
              hint={t.solutionHint}
              error={form.formState.errors.solution_md ? t.errors.solution_md : undefined}
            >
              {(control) => <TextArea {...control} rows={5} {...form.register('solution_md')} />}
            </Field>
          </FormSection>

          <FormSection title={t.detailsSection}>
            <div className="grid gap-4 sm:grid-cols-[160px_minmax(0,1fr)]">
              <TextField
                label={t.marks}
                inputMode="numeric"
                error={form.formState.errors.marks ? t.errors.marks : undefined}
                {...form.register('marks')}
              />
              <TextField
                label={t.tags}
                hint={t.tagsHint}
                error={form.formState.errors.tags ? t.errors.tags : undefined}
                {...form.register('tags')}
              />
            </div>
            <CheckRow label={t.calculator} {...form.register('calculator')} />
          </FormSection>

          {unsaved ? (
            <ErrorNotice error={{ message: unsaved, code: displayCode('bad_request') }} />
          ) : null}
          {isStaleSave(saving.result) ? (
            <StaleNotice onReload={reload} />
          ) : failed && !imageError ? (
            <ErrorNotice
              error={
                failed.field === 'figureKey'
                  ? { message: t.errors.figureKey, code: displayCode('figure_key') }
                  : shownFailure(
                      failed,
                      id && failed.code === 'conflict' && deleting.result?.ok === false
                        ? t.deleteInUse(usedIn)
                        : undefined,
                    )
              }
            />
          ) : null}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            {id ? (
              usedIn > 0 ? (
                <p className="max-w-[360px] text-text-muted type-caption">
                  {t.deleteInUse(usedIn)}
                </p>
              ) : (
                <DeleteDialog
                  trigger={t.delete}
                  title={t.deleteTitle(values.stem_md.slice(0, 60))}
                  body={t.deleteBody}
                  confirm={t.delete}
                  pending={deleting.pending}
                  onConfirm={onDelete}
                />
              )
            ) : (
              <span />
            )}
            <Button type="submit" size="lg" loading={saving.pending}>
              {t.save}
            </Button>
          </div>
        </form>

        <aside className="flex flex-col gap-6 xl:sticky xl:top-8" aria-label={t.preview}>
          <FormSection title={t.preview}>
            <QuestionPreview values={values} imageUrl={previewUrl} figures={props.figures} />
          </FormSection>
          <FormSection
            title={strings.questions.tryIt.title}
            description={strings.questions.tryIt.description}
          >
            <TryItPanel values={values} initialAnswer={props.initialAnswer} />
          </FormSection>
        </aside>
      </div>
    </>
  );
}

export { QuestionEditorScreen };
