import type { Metadata } from 'next';

import { AssessmentsScreen, listAssessments, type AssessmentsState } from '@/features/questions';
import { shownCode } from '@/lib/errors';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.questions.tabs.assessments };

export default async function AssessmentsPage() {
  const state: AssessmentsState = await listAssessments().then(
    (rows): AssessmentsState => ({ kind: 'ready', rows }),
    (error): AssessmentsState => ({ kind: 'error', code: shownCode(error) }),
  );
  return <AssessmentsScreen state={state} />;
}
