import Link from 'next/link';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { Chip } from '@/ui/chip';
import { EmptyState } from '@/ui/empty-state';
import { Notice } from '@/ui/notice';
import { RetryError } from '@/ui/retry-error';
import { ItemText } from '../components/item-text';
import {
  builderSize,
  builderSlots,
  type AssessmentKind,
  type BuilderItem,
} from '../model/assessment-form';
import { QUESTION_ROUTES } from '../model/routes';
import type { AssessmentDetail, LessonAssessmentState } from '../model/types';

const t = strings.questions.lessonPanel;
const list = strings.questions.assessments;

interface LessonAssessmentPanelProps {
  lessonId: string;
  kind: AssessmentKind;
  state: LessonAssessmentState;
}

/**
 * A lesson's quiz or exam on the lesson page: its state, size and limits, its questions in order,
 * and one next step: edit it in the builder, or create the quiz for this lesson. A one-topic
 * lesson has no exam (docs/adr/0112): one made before is shown so that it can be deleted, and
 * none is offered.
 */
function LessonAssessmentPanel({ lessonId, kind, state }: LessonAssessmentPanelProps) {
  if (state.kind === 'error')
    return <RetryError title={t.errorTitle[kind]} body={t.errorBody} code={state.code} />;
  if (!state.assessment) {
    return (
      <EmptyState
        title={t.emptyTitle[kind]}
        body={t.emptyBody[kind]}
        action={
          kind === 'quiz' ? (
            <Button asChild>
              <Link href={QUESTION_ROUTES.newLessonAssessment(lessonId, kind)}>{t.createQuiz}</Link>
            </Button>
          ) : undefined
        }
      />
    );
  }
  return <AssessmentSummary kind={kind} assessment={state.assessment} />;
}

function AssessmentSummary({
  kind,
  assessment,
}: {
  kind: AssessmentKind;
  assessment: AssessmentDetail;
}) {
  const { values } = assessment;
  const size = builderSize(values.items);
  const count = strings.questions.builder.questionsCount(
    size.questions,
    size.marks,
    size.alternatives,
  );
  return (
    <div className="flex flex-col gap-6">
      {kind === 'exam' ? <Notice>{t.oldExam}</Notice> : null}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-2">
          <h2 className="text-ink type-heading">{values.title}</h2>
          <p className="flex flex-wrap items-center gap-3 text-text-muted type-body">
            <Chip tone={values.published ? 'success' : 'quiet'}>
              {values.published ? list.published : list.draft}
            </Chip>
            <span>{count}</span>
            {kind === 'exam' ? (
              <span>{t.limits(Number(values.timeLimitMin), Number(values.maxAttempts))}</span>
            ) : null}
          </p>
        </div>
        <Button asChild>
          <Link href={QUESTION_ROUTES.assessment(assessment.id)}>{t.edit[kind]}</Link>
        </Button>
      </div>
      {values.items.length === 0 ? (
        <p className="text-text-muted type-body">{t.noQuestions}</p>
      ) : (
        <ol
          aria-label={t.listLabel(values.title)}
          className="divide-y divide-line rounded-card border border-line bg-surface"
        >
          {builderSlots(values.items).map((slot, index) => (
            <SlotRow key={slot[0]?.questionId ?? index} slot={slot} position={index + 1} />
          ))}
        </ol>
      )}
    </div>
  );
}

/** One question as kids meet it: a question, or the alternatives of a slot (docs/adr/0115). */
function SlotRow({ slot, position }: { slot: BuilderItem[]; position: number }) {
  const [first] = slot;
  if (!first) return null;
  const pooled = slot.length > 1;
  return (
    <li className="flex flex-col gap-2 px-4 py-3">
      <div className="flex min-h-11 items-center gap-3">
        <span className="w-6 shrink-0 text-text-muted tabular-nums type-label">{position}</span>
        {pooled ? (
          <span className="min-w-0 flex-1 text-text-muted type-caption">
            {strings.questions.builder.slotHeading(slot.length)}
          </span>
        ) : (
          <ItemText item={first} />
        )}
        <span className="shrink-0 text-text-muted tabular-nums type-table">
          {t.marks(Number(first.marks))}
        </span>
      </div>
      {pooled ? (
        <ul className="ml-9 flex flex-col gap-2 border-l border-line pl-3">
          {slot.map((item) => (
            <li key={item.questionId} className="flex">
              <ItemText item={item} />
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}

export { LessonAssessmentPanel };
