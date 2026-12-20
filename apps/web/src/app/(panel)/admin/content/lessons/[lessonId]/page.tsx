import type { Metadata } from 'next';

import {
  ContentNotFound,
  LessonEditorScreen,
  LessonTabs,
  removeContent,
  saveLesson,
  signLessonImages,
  uploadLessonImage,
} from '@/features/content';
import { strings } from '@/strings';
import { lessonHub } from './_hub';

export const metadata: Metadata = { title: strings.content.editor.eyebrow };

const actions = { saveLesson, remove: removeContent, uploadLessonImage, signLessonImages };

/** The lesson page's overview: title, summary, lab and notes (docs/adr/0053). */
export default async function LessonPage({
  params,
}: PageProps<'/admin/content/lessons/[lessonId]'>) {
  const hub = await lessonHub((await params).lessonId);
  if (!hub) return <ContentNotFound />;
  const { lesson, files, exam } = hub;
  return (
    <LessonEditorScreen
      lesson={lesson}
      actions={actions}
      tabs={<LessonTabs lessonId={lesson.id} current="overview" files={files} exam={exam} />}
    />
  );
}
