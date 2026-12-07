import type { Metadata } from 'next';

import { AssessmentsScreen, listAssessments, type AssessmentsState } from '@/features/questions';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.questions.tabs.assessments };

export default async function AssessmentsPage() {
  const state: AssessmentsState = await listAssessments().then(
    (rows): AssessmentsState => ({ kind: 'ready', rows }),
    (): AssessmentsState => ({ kind: 'error' }),
  );
  return <AssessmentsScreen state={state} />;
}
