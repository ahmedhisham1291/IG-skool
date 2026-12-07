import type { Metadata } from 'next';

import {
  AssessmentEditorScreen,
  deleteAssessment,
  emptyAssessmentValues,
  findQuestions,
  getContentTree,
  saveAssessment,
} from '@/features/questions';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.questions.builder.newTitle };

export default async function NewAssessmentPage() {
  const sections = await getContentTree();
  return (
    <AssessmentEditorScreen
      id={null}
      initial={emptyAssessmentValues()}
      sections={sections}
      save={saveAssessment}
      remove={deleteAssessment}
      find={findQuestions}
    />
  );
}
