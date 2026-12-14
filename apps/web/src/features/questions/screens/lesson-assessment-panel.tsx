import Link from 'next/link';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { Chip } from '@/ui/chip';
import { EmptyState } from '@/ui/empty-state';
import { MathMarkdown } from '@/ui/math-markdown';
import { RetryError } from '@/ui/retry-error';
import { totalMarks, type AssessmentKind } from '../model/assessment-form';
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
 * and one next step: edit it in the builder, or create it for this lesson.
 */
function LessonAssessmentPanel({ lessonId, kind, state }: LessonAssessmentPanelProps) {
  if (state.kind === 'error') return <RetryError title={t.errorTitle[kind]} body={t.errorBody} />;
  if (!state.assessment) {
    return (
      <EmptyState
        title={t.emptyTitle[kind]}
        body={t.emptyBody[kind]}
        action={
          <Button asChild>
            <Link href={QUESTION_ROUTES.newLessonAssessment(lessonId, kind)}>{t.create[kind]}</Link>
          </Button>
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
  const count = strings.questions.builder.questionsCount(
    values.items.length,
    totalMarks(values.items),
  );
  return (
    <div className="flex flex-col gap-6">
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
          {values.items.map((item, index) => (
            <li key={item.questionId} className="flex min-h-11 items-center gap-3 px-4 py-3">
              <span className="w-6 shrink-0 text-text-muted tabular-nums type-label">
                {index + 1}
              </span>
              <span className="min-w-0 flex-1">
                <MathMarkdown
                  source={item.stem}
                  inline
                  className="block truncate text-ink type-table"
                />
                <span className="text-text-muted type-caption">
                  {strings.questions.types[item.type]}
                </span>
              </span>
              <span className="shrink-0 text-text-muted tabular-nums type-table">
                {t.marks(Number(item.marks))}
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export { LessonAssessmentPanel };
