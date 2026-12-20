import type { Metadata } from 'next';

import { ContentNotFound, LessonHubScreen, LessonLabPanel } from '@/features/content';
import { strings } from '@/strings';
import { lessonHub } from '../_hub';

export const metadata: Metadata = { title: strings.content.hub.tabs.lab };

export default async function LessonLabPage({
  params,
}: PageProps<'/admin/content/lessons/[lessonId]/lab'>) {
  const hub = await lessonHub((await params).lessonId);
  if (!hub) return <ContentNotFound />;
  return (
    <LessonHubScreen lesson={hub.lesson} current="lab" files={hub.files} exam={hub.exam}>
      <LessonLabPanel lesson={hub.lesson} />
    </LessonHubScreen>
  );
}
