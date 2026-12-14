'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm, useWatch, type Resolver } from 'react-hook-form';

import { useServerAction } from '@/lib/use-server-action';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { Field, FieldMessage, TextField } from '@/ui/field';
import { Notice } from '@/ui/notice';
import { PageHeader } from '@/ui/page-header';
import { useToast } from '@/ui/toast';
import { BuilderItems } from '../components/builder-items';
import { CheckRow, ChoiceCards, FormSection, Select } from '../components/controls';
import { DeleteDialog } from '../components/delete-dialog';
import { QuestionPicker } from '../components/question-picker';
import { useNewItemRound } from '../hooks/use-new-item-round';
import {
  checkAssessment,
  totalMarks,
  type AssessmentFormValues,
  type AssessmentKind,
  type BuilderField,
  type Placement,
} from '../model/assessment-form';
import { QUESTION_ROUTES } from '../model/routes';
import type { ActionResult, QuestionListRow, SavedItem, SectionOption } from '../model/types';

const t = strings.questions.builder;
const networkFailure = (): ActionResult<never> => ({ ok: false, code: 'network' });

function resolverFor(id: string | null): Resolver<AssessmentFormValues> {
  return (values) => {
    const check = checkAssessment(values, id);
    if (check.ok) return { values, errors: {} };
    const errors = Object.fromEntries(
      (Object.keys(check.errors) as BuilderField[]).map((field) => [
        field,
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
  // Each save goes over the version it last saw; a conflict keeps the form as typed.
  const [version, setVersion] = React.useState(props.version);
  const saving = useServerAction(props.save, networkFailure, { exclusive: true });
  const deleting = useServerAction(props.remove, networkFailure);
  const failed =
    saving.result?.ok === false
      ? saving.result
      : deleting.result?.ok === false
        ? deleting.result
        : null;
  const chosen = React.useMemo(
    () => new Set(values.items.map((i) => i.questionId)),
    [values.items],
  );
  const itemsError = (errors.items as { message?: string } | undefined)?.message;
  const err = (name: Exclude<BuilderField, 'items' | 'marks'>) =>
    errors[name] ? t.errors[name] : undefined;

  const onSubmit = form.handleSubmit(async (submitted) => {
    const check = checkAssessment(submitted, id, id ? version : null);
    if (!check.ok) return;
    const result = await saving.run(check.input);
    if (!result?.ok) return;
    toast({ title: t.saved, tone: 'success' });
    setVersion(result.data.updatedAt);
    if (id) {
      router.refresh();
    } else {
      onCreated();
      router.replace(QUESTION_ROUTES.assessment(result.data.id));
    }
  });

  const onDelete = async () => {
    if (!id) return;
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

  const failure =
    failed?.field === 'lessonTaken'
      ? t.errors.lessonTaken
      : failed?.field === 'keyRevealed'
        ? t.errors.keyRevealed
        : failed?.code === 'conflict' && deleting.result?.ok === false
          ? t.deleteHasAttempts
          : failed
            ? strings.errors[failed.code]
            : null;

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
      <form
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

        <FormSection title={t.place}>
          <ChoiceCards
            legend={t.place}
            hideLegend
            name="placement"
            value={values.placement}
            options={[
              { value: 'none' as Placement, label: t.placeNone, hint: '' },
              { value: 'lesson' as Placement, label: t.placeLesson, hint: '' },
              { value: 'section' as Placement, label: t.placeSection, hint: '' },
            ]}
            onChange={(placement) => form.setValue('placement', placement, { shouldDirty: true })}
          />
          {values.placement === 'lesson' ? (
            <Field label={t.lesson} error={err('lessonId')}>
              {(control) => (
                <Select {...control} {...form.register('lessonId')}>
                  <option value="">{t.choose}</option>
                  {sections.map((section) => (
                    <optgroup key={section.id} label={section.title}>
                      {section.lessons.map((lesson) => (
                        <option key={lesson.id} value={lesson.id}>
                          {lesson.title}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </Select>
              )}
            </Field>
          ) : null}
          {values.placement === 'section' ? (
            <Field label={t.section} error={err('sectionId')}>
              {(control) => (
                <Select {...control} {...form.register('sectionId')}>
                  <option value="">{t.choose}</option>
                  {sections.map((section) => (
                    <option key={section.id} value={section.id}>
                      {section.title}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
          ) : null}
          <CheckRow label={t.published} {...form.register('published')} />
        </FormSection>

        <FormSection
          id="questions"
          title={t.questions}
          description={t.questionsCount(values.items.length, totalMarks(values.items))}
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

        {failure ? <Notice tone="error">{failure}</Notice> : null}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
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
