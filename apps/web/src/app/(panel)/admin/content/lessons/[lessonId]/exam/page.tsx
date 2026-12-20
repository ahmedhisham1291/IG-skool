import type { Metadata } from 'next';

import { ContentNotFound, LessonHubScreen } from '@/features/content';
import { strings } from '@/strings';
import { AssessmentSection, lessonHub } from '../_hub';

export const metadata: Metadata = { title: strings.content.hub.tabs.exam };

export default async function LessonExamPage({
  params,
}: PageProps<'/admin/content/lessons/[lessonId]/exam'>) {
  const hub = await lessonHub((await params).lessonId);
  if (!hub) return <ContentNotFound />;
  return (
    <LessonHubScreen lesson={hub.lesson} current="exam" files={hub.files} exam>
      <AssessmentSection lessonId={hub.lesson.id} kind="exam" />
    </LessonHubScreen>
  );
}
