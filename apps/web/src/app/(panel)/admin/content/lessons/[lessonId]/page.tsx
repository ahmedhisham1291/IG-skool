import type { Metadata } from 'next';
import { z } from 'zod';

import {
  ContentNotFound,
  LessonEditorScreen,
  VideoStatus,
  getLesson,
  removeContent,
  saveLesson,
} from '@/features/content';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.content.editor.eyebrow };

const actions = { saveLesson, remove: removeContent };

export default async function LessonPage({
  params,
}: PageProps<'/admin/content/lessons/[lessonId]'>) {
  const { lessonId } = await params;
  const id = z.uuid().safeParse(lessonId);
  const lesson = id.success ? await getLesson(id.data) : null;
  if (!lesson) return <ContentNotFound />;
  return (
    <LessonEditorScreen
      lesson={lesson}
      actions={actions}
      // W07 replaces this read-only status with its video upload panel.
      videoPanel={<VideoStatus video={lesson.video} />}
    />
  );
}
