import Link from 'next/link';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { EmptyState } from '@/ui/empty-state';
import { PageHeader } from '@/ui/page-header';
import { AssessmentTable } from '../components/assessment-table';
import { QuestionsTabs } from '../components/questions-tabs';
import { RetryError } from '../components/retry-error';
import { QUESTION_ROUTES } from '../model/routes';
import type { AssessmentListRow } from '../model/types';

export type AssessmentsState =
  | { kind: 'ready'; rows: AssessmentListRow[] }
  | { kind: 'loading' }
  | { kind: 'error'; code?: string };

/** Every quiz and exam, with where it is attached and whether it is published. */
function AssessmentsScreen({ state }: { state: AssessmentsState }) {
  const t = strings.questions.assessments;
  const add = (
    <Button asChild>
      <Link href={QUESTION_ROUTES.newAssessment}>{t.add}</Link>
    </Button>
  );
  return (
    <>
      <PageHeader
        title={strings.questions.title}
        description={strings.questions.description}
        actions={add}
      />
      <QuestionsTabs current="assessments" />
      {state.kind === 'error' ? (
        <RetryError title={t.errorTitle} body={t.errorBody} code={state.code} />
      ) : (
        <AssessmentTable
          rows={state.kind === 'ready' ? state.rows : []}
          loading={state.kind === 'loading'}
          empty={<EmptyState title={t.emptyTitle} body={t.emptyBody} action={add} />}
        />
      )}
    </>
  );
}

export { AssessmentsScreen };
