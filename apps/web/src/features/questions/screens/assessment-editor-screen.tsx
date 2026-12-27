'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm, useWatch, type Resolver } from 'react-hook-form';
import type { Withdrawn } from '@ig-skool/shared';

import { beginSave } from '@/lib/begin-save';
import { shownFailure } from '@/lib/errors';
import { failureOfThrow } from '@/lib/results';
import { useEditorVersion } from '@/lib/use-editor-version';
import { useServerAction } from '@/lib/use-server-action';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { ErrorNotice } from '@/ui/error-notice';
import { FieldMessage, TextField } from '@/ui/field';
import { PageHeader } from '@/ui/page-header';
import { StaleNotice } from '@/ui/stale-notice';
import { useToast } from '@/ui/toast';
import { WithdrawnNotice } from '@/ui/withdrawn-notice';
import { BuilderItems } from '../components/builder-items';
import { ChoiceCards, FormSection } from '../components/controls';
import { DeleteDialog } from '../components/delete-dialog';
import { PlacementFields } from '../components/placement-fields';
import { QuestionPicker } from '../components/question-picker';
import { useNewItemRound } from '../hooks/use-new-item-round';
import {
  builderSize,
  checkAssessment,
  type AssessmentFormValues,
  type AssessmentKind,
  type BuilderField,
} from '../model/assessment-form';
import { QUESTION_ROUTES } from '../model/routes';
import { isStaleSave } from '../model/stale';
import type { ActionResult, QuestionListRow, SavedItem, SectionOption } from '../model/types';

const t = strings.questions.builder;

function resolverFor(id: string | null): Resolver<AssessmentFormValues> {
  return (values) => {
    const check = checkAssessment(values, id);
    if (check.ok) return { values, errors: {} };
    // A mark of the list has no field of its own: its message shows under the questions.
    const errors = Object.fromEntries(
      (Object.keys(check.errors) as BuilderField[]).map((field) => [
        field === 'marks' ? 'items' : field,
        { type: 'custom', message: t.errors[field] },
      ]),
    );
    return { values: {}, errors };
  };
}

export interface AssessmentEditorProps {
  id: string | null;
  /** The quiz's or exam's updated_at when the page was loaded; null for a new one. */
  version: string | null;
  initial: AssessmentFormValues;
  sections: SectionOption[];
  save: (input: unknown) => Promise<ActionResult<SavedItem>>;
  remove: (input: { id: string }) => Promise<ActionResult>;
  find: (input: { text: string }) => Promise<ActionResult<QuestionListRow[]>>;
  /** Gallery: results already in the picker. */
  initialResults?: QuestionListRow[];
  /** The lesson page's section for this quiz or exam, when it is attached to a lesson. */
  lessonHref?: string | null;
  /** A chapter exam its file withdrew (docs/adr/0129): shown, never saved or deleted here. */
  withdrawn?: Withdrawn | null;
}

/** Build a quiz or an exam: details, where it is attached, and its ordered questions. */
function AssessmentEditorScreen(props: AssessmentEditorProps) {
  const { round, markCreated } = useNewItemRound(props.id === null);
  return <AssessmentEditor key={round} {...props} onCreated={markCreated} />;
}

function AssessmentEditor(props: AssessmentEditorProps & { onCreated: () => void }) {
  const { id, sections, onCreated } = props;
  const router = useRouter();
  const toast = useToast();
  const resolver = React.useMemo(() => resolverFor(id), [id]);
  const form = useForm<AssessmentFormValues>({
    defaultValues: props.initial,
    resolver,
    mode: 'onTouched',
  });
  const values = useWatch({ control: form.control }) as typeof props.initial;
  const errors = form.formState.errors;
  const saving = useServerAction(props.save, failureOfThrow, { exclusive: true });
  // A new item opens on its own page once it is created: nothing typed until then would come along.
  const creating = !id && (saving.pending || saving.result?.ok === true);
  const deleting = useServerAction(props.remove, failureOfThrow);
  // Only the last action's failure shows: saving and deleting each clear the other's result.
  const failed =
    saving.result?.ok === false
      ? saving.result
      : deleting.result?.ok === false
        ? deleting.result
        : null;
  // Each save goes over the version it last saw; a conflict keeps the form as typed.
  const { version, saved, reload } = useEditorVersion({
    loaded: props.version,
    dirty: form.formState.isDirty,
    adopt: () => {
      form.reset(props.initial);
      saving.reset();
    },
  });
  const chosen = React.useMemo(
    () => new Set(values.items.map((i) => i.questionId)),
    [values.items],
  );
  // Under the questions: a published quiz without any, a mark that is not a whole number, or the
  // question rules the database refused (a slot's equal marks, quizzes apart from exams).
  const itemsError =
    (errors.items as { message?: string } | undefined)?.message ??
    (failed?.field === 'itemRules' ? t.errors.itemRules : undefined);
  const size = builderSize(values.items);
  const err = (name: 'title' | 'timeLimitMin' | 'maxAttempts') =>
    errors[name] ? t.errors[name] : undefined;

  const onSubmit = form.handleSubmit(async (submitted) => {
    const check = checkAssessment(submitted, id, id ? version : null);
    if (!check.ok) return;
    deleting.reset();
    const settle = beginSave(form);
    const result = await saving.run(check.input);
    if (!result?.ok) return;
    toast({ title: t.saved, tone: 'success' });
    saved(result.data.updatedAt);
    settle(submitted);
    if (id) {
      router.refresh();
    } else {
      onCreated();
      router.replace(QUESTION_ROUTES.assessment(result.data.id));
    }
  });

  const onDelete = async () => {
    if (!id) return;
    saving.reset();
    const result = await deleting.run({ id });
    if (!result?.ok) return;
    toast({ title: t.deleted, tone: 'success' });
    router.replace(QUESTION_ROUTES.assessments);
  };

  const onAdd = (row: QuestionListRow) =>
    form.setValue(
      'items',
      [
        ...values.items,
        { questionId: row.id, stem: row.stem, type: row.type, marks: String(row.marks) },
      ],
      { shouldDirty: true },
    );

  const ownWords =
    failed?.field === 'lessonTaken'
      ? t.errors.lessonTaken
      : failed?.field === 'unitTaken'
        ? t.errors.unitTaken
        : failed?.field === 'keyRevealed'
          ? t.errors.keyRevealed
          : failed?.code === 'conflict' && deleting.result?.ok === false
            ? t.deleteHasAttempts
            : undefined;
  const failure =
    failed && (ownWords || failed.field !== 'itemRules') ? shownFailure(failed, ownWords) : null;

  return (
    <>
      <PageHeader
        eyebrow={
          <Link href={QUESTION_ROUTES.assessments} className="hover:text-ink">
            {t.back}
          </Link>
        }
        title={id ? t.editTitle : t.newTitle}
        description={t.description}
        actions={
          props.lessonHref ? (
            <Button asChild variant="tertiary">
              <Link href={props.lessonHref}>{t.openLesson}</Link>
            </Button>
          ) : undefined
        }
      />
      {props.withdrawn ? (
        <WithdrawnNotice withdrawn={props.withdrawn} note={strings.content.withdrawn.testNote} />
      ) : null}
      <form
        inert={creating || Boolean(props.withdrawn)}
        onSubmit={onSubmit}
        noValidate
        className="flex max-w-[880px] flex-col gap-6"
        aria-label={id ? t.editTitle : t.newTitle}
      >
        <FormSection title={t.details}>
          <ChoiceCards
            legend={t.kind}
            name="kind"
            value={values.kind}
            options={[
              {
                value: 'quiz' as AssessmentKind,
                label: strings.questions.assessments.kinds.quiz,
                hint: t.quizHint,
              },
              {
                value: 'exam' as AssessmentKind,
                label: strings.questions.assessments.kinds.exam,
                hint: t.examHint,
              },
            ]}
            onChange={(kind) => form.setValue('kind', kind, { shouldDirty: true })}
          />
          <TextField
            label={t.title}
            error={err('title')}
            maxLength={160}
            {...form.register('title')}
          />
          {values.kind === 'exam' ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                label={t.timeLimit}
                inputMode="numeric"
                hint={t.limitDefault}
                error={err('timeLimitMin')}
                {...form.register('timeLimitMin')}
              />
              <TextField
                label={t.maxAttempts}
                inputMode="numeric"
                hint={t.limitDefault}
                error={err('maxAttempts')}
                {...form.register('maxAttempts')}
              />
            </div>
          ) : null}
        </FormSection>

        <PlacementFields form={form} sections={sections} />

        <FormSection
          id="questions"
          title={t.questions}
          description={t.questionsCount(size.questions, size.marks, size.alternatives)}
        >
          <BuilderItems form={form} />
          {itemsError ? <FieldMessage error>{itemsError}</FieldMessage> : null}
          <div className="border-t border-line pt-6">
            <h3 className="mb-4 text-ink type-label">{t.pickerTitle}</h3>
            <QuestionPicker
              find={props.find}
              chosen={chosen}
              onAdd={onAdd}
              initialResults={props.initialResults}
            />
          </div>
        </FormSection>

        {isStaleSave(saving.result) ? (
          <StaleNotice onReload={reload} />
        ) : failure ? (
          <ErrorNotice error={failure} />
        ) : null}

        <div
          hidden={Boolean(props.withdrawn)}
          className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between [&[hidden]]:hidden"
        >
          {id ? (
            <DeleteDialog
              trigger={t.delete}
              title={t.deleteTitle(values.title)}
              body={t.deleteBody}
              confirm={t.delete}
              pending={deleting.pending}
              onConfirm={onDelete}
            />
          ) : (
            <span />
          )}
          <Button type="submit" size="lg" loading={saving.pending}>
            {t.save}
          </Button>
        </div>
      </form>
    </>
  );
}

export { AssessmentEditorScreen };
