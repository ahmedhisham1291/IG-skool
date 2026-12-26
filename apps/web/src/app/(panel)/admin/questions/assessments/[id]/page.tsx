import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { contentPaths } from '@/features/content';
import {
  AssessmentEditorScreen,
  deleteAssessment,
  findQuestions,
  getAssessment,
  getContentTree,
  saveAssessment,
} from '@/features/questions';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.questions.builder.editTitle };

export default async function EditAssessmentPage({
  params,
}: PageProps<'/admin/questions/assessments/[id]'>) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [assessment, sections] = await Promise.all([getAssessment(id), getContentTree()]);
  if (!assessment) notFound();
  const { placement, lessonId, kind } = assessment.values;
  return (
    <AssessmentEditorScreen
      key={assessment.id}
      id={assessment.id}
      version={assessment.updatedAt}
      withdrawn={assessment.withdrawn}
      initial={assessment.values}
      sections={sections}
      save={saveAssessment}
      remove={deleteAssessment}
      find={findQuestions}
      lessonHref={placement === 'lesson' ? contentPaths.lessonSection(lessonId, kind) : null}
    />
  );
}
