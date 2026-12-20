import type { Metadata } from 'next';

import { ContentNotFound, LessonHubScreen } from '@/features/content';
import { strings } from '@/strings';
import { AssessmentSection, lessonHub } from '../_hub';

export const metadata: Metadata = { title: strings.content.hub.tabs.quiz };

export default async function LessonQuizPage({
  params,
}: PageProps<'/admin/content/lessons/[lessonId]/quiz'>) {
  const hub = await lessonHub((await params).lessonId);
  if (!hub) return <ContentNotFound />;
  return (
    <LessonHubScreen lesson={hub.lesson} current="quiz" files={hub.files} exam={hub.exam}>
      <AssessmentSection lessonId={hub.lesson.id} kind="quiz" />
    </LessonHubScreen>
  );
}
