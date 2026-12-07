import type { Metadata } from 'next';
import { z } from 'zod';

import {
  ContentNotFound,
  LessonPreviewScreen,
  getLesson,
  signLessonImages,
} from '@/features/content';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.content.preview.title };

export default async function LessonPreviewPage({
  params,
}: PageProps<'/admin/content/lessons/[lessonId]/preview'>) {
  const { lessonId } = await params;
  const id = z.uuid().safeParse(lessonId);
  const lesson = id.success ? await getLesson(id.data) : null;
  if (!lesson) return <ContentNotFound />;
  return <LessonPreviewScreen lesson={lesson} signPictures={signLessonImages} />;
}
