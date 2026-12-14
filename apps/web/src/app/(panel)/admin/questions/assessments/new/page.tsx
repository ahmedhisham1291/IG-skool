import type { Metadata } from 'next';

import {
  AssessmentEditorScreen,
  deleteAssessment,
  findQuestions,
  getContentTree,
  newAssessmentValues,
  saveAssessment,
} from '@/features/questions';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.questions.builder.newTitle };

/** A blank quiz or exam, or one for a lesson when the lesson page sends `?lesson=&kind=`. */
export default async function NewAssessmentPage({
  searchParams,
}: PageProps<'/admin/questions/assessments/new'>) {
  const [sections, initial] = await Promise.all([
    getContentTree(),
    searchParams.then(newAssessmentValues),
  ]);
  return (
    <AssessmentEditorScreen
      id={null}
      version={null}
      initial={initial}
      sections={sections}
      save={saveAssessment}
      remove={deleteAssessment}
      find={findQuestions}
    />
  );
}
