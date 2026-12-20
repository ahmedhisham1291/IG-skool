import type { Metadata } from 'next';

import { ContentNotFound, LessonHubScreen } from '@/features/content';
import {
  VideoPanel,
  addCaptions,
  getLessonVideo,
  getPlayback,
  refreshVideo,
  removeCaptions,
  startUpload,
} from '@/features/video';
import { strings } from '@/strings';
import { lessonHub } from '../_hub';

export const metadata: Metadata = { title: strings.content.hub.tabs.video };

const videoActions = {
  refresh: refreshVideo,
  startUpload,
  addCaptions,
  removeCaptions,
  playback: getPlayback,
};

export default async function LessonVideoPage({
  params,
}: PageProps<'/admin/content/lessons/[lessonId]/video'>) {
  const hub = await lessonHub((await params).lessonId);
  if (!hub) return <ContentNotFound />;
  const video = await getLessonVideo(hub.lesson.id);
  return (
    <LessonHubScreen lesson={hub.lesson} current="video" files={hub.files} exam={hub.exam}>
      <VideoPanel lessonId={hub.lesson.id} initial={video} actions={videoActions} />
    </LessonHubScreen>
  );
}
