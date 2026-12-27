// Shared by the section pages of the lesson hub (docs/adr/0053): the lesson from the address, and
// whether the Files and Exam sections are shown. Each page then composes its section's panel.

import 'server-only';
import { z } from 'zod';

import { shownCode } from '@/lib/errors';
import { canManageAllAttachments } from '@/features/attachments';
import { getLesson, type LessonDetail } from '@/features/content';
import {
  LessonAssessmentPanel,
  getLessonAssessment,
  lessonHasExam,
  type LessonAssessmentState,
} from '@/features/questions';

export interface LessonHub {
  lesson: LessonDetail;
  files: boolean;
  /** A lesson exam made before docs/adr/0112, shown so that it can be deleted. */
  exam: boolean;
}

/** The lesson named by the address, or null when the id is malformed or the lesson is gone. */
export async function lessonHub(lessonId: string): Promise<LessonHub | null> {
  const id = z.uuid().safeParse(lessonId);
  if (!id.success) return null;
  const [lesson, files, exam] = await Promise.all([
    getLesson(id.data),
    canManageAllAttachments(),
    lessonHasExam(id.data),
  ]);
  return lesson ? { lesson, files, exam } : null;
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
    (error): LessonAssessmentState => ({ kind: 'error', code: shownCode(error) }),
  );
  return <LessonAssessmentPanel lessonId={lessonId} kind={kind} state={state} />;
}
