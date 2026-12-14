// Shared by the section pages of the lesson hub (docs/adr/0053): the lesson from the address, and
// whether the Files section is shown. Each page then composes its section's panel.

import 'server-only';
import { z } from 'zod';

import { canManageAllAttachments } from '@/features/attachments';
import { getLesson, type LessonDetail } from '@/features/content';
import {
  LessonAssessmentPanel,
  getLessonAssessment,
  type LessonAssessmentState,
} from '@/features/questions';

export interface LessonHub {
  lesson: LessonDetail;
  files: boolean;
}

/** The lesson named by the address, or null when the id is malformed or the lesson is gone. */
export async function lessonHub(lessonId: string): Promise<LessonHub | null> {
  const id = z.uuid().safeParse(lessonId);
  if (!id.success) return null;
  const [lesson, files] = await Promise.all([getLesson(id.data), canManageAllAttachments()]);
  return lesson ? { lesson, files } : null;
}

/** The lesson's quiz or exam panel, with its own error state. */
export async function AssessmentSection({
  lessonId,
  kind,
}: {
  lessonId: string;
  kind: 'quiz' | 'exam';
}) {
  const state = await getLessonAssessment(lessonId, kind).then(
    (assessment): LessonAssessmentState => ({ kind: 'ready', assessment }),
    (): LessonAssessmentState => ({ kind: 'error' }),
  );
  return <LessonAssessmentPanel lessonId={lessonId} kind={kind} state={state} />;
}
