import type { Metadata } from 'next';
import { z } from 'zod';

import {
  ContentNotFound,
  LessonEditorScreen,
  getLesson,
  removeContent,
  saveLesson,
  signLessonImages,
  uploadLessonImage,
} from '@/features/content';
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

export const metadata: Metadata = { title: strings.content.editor.eyebrow };

const actions = { saveLesson, remove: removeContent, uploadLessonImage, signLessonImages };
const videoActions = {
  refresh: refreshVideo,
  startUpload,
  addCaptions,
  removeCaptions,
  playback: getPlayback,
};

export default async function LessonPage({
  params,
}: PageProps<'/admin/content/lessons/[lessonId]'>) {
  const { lessonId } = await params;
  const id = z.uuid().safeParse(lessonId);
  const lesson = id.success ? await getLesson(id.data) : null;
  if (!lesson) return <ContentNotFound />;
  const video = await getLessonVideo(lesson.id);
  return (
    <LessonEditorScreen
      lesson={lesson}
      actions={actions}
      videoPanel={<VideoPanel lessonId={lesson.id} initial={video} actions={videoActions} />}
    />
  );
}
