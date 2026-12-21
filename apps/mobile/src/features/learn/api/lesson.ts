// One lesson: its content (live lessons only, by RLS), video status, quiz and exam, and the
// kid's saved progress. Answer keys and questions never come this way (start-attempt does that).

import { AppError, lessonMistakesSchema } from '@ig-skool/shared';
import { z } from 'zod';
import { db, parseResult } from '@/lib/db';
import type { AssessmentInfo, LessonDetail } from '../model/lesson';

const lessonRow = z.object({
  id: z.string(),
  title: z.string(),
  summary: z.string(),
  notes_md: z.string(),
  section_id: z.string(),
  lab_slug: z.string().nullable(),
  kind: z.enum(['lesson', 'recap']),
  mistakes: lessonMistakesSchema.catch([]),
  /** The server's lesson_completable() of this one lesson (docs/adr/0117). */
  completable: z.boolean(),
});
const coverRow = z.object({
  recap_id: z.string(),
  lesson_id: z.string(),
  recap: z.object({ title: z.string() }).nullable(),
  lesson: z.object({ title: z.string(), position: z.number() }).nullable(),
});
const videoRow = z.object({
  status: z.enum(['uploading', 'ready', 'errored']),
  duration_s: z.coerce.number().nullable(),
});
const assessmentRow = z.object({
  id: z.string(),
  kind: z.enum(['quiz', 'exam']),
  title: z.string(),
  time_limit_s: z.number().nullable(),
  max_attempts: z.number().nullable(),
});
const progressRow = z.object({
  watched_s: z.coerce.number(),
  watched_pct: z.coerce.number(),
  last_position_s: z.coerce.number(),
  completed_at: z.string().nullable(),
});

function toAssessment(row: z.infer<typeof assessmentRow> | undefined): AssessmentInfo | null {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    timeLimitS: row.time_limit_s,
    maxAttempts: row.max_attempts,
  };
}

export async function fetchLesson(kidId: string, lessonId: string): Promise<LessonDetail> {
  // The id goes into a filter below: anything but a uuid is no lesson.
  if (!z.string().uuid().safeParse(lessonId).success)
    throw new AppError('not_found', 'lesson not found');
  const client = db();
  const [lesson, video, assessments, progress, covers] = await Promise.all([
    client
      .from('lessons')
      .select('id, title, summary, notes_md, section_id, lab_slug, kind, mistakes, completable')
      .eq('id', lessonId)
      .maybeSingle(),
    client
      .from('lesson_videos')
      .select('status, duration_s')
      .eq('lesson_id', lessonId)
      .maybeSingle(),
    client
      .from('assessments')
      .select('id, kind, title, time_limit_s, max_attempts')
      .eq('lesson_id', lessonId)
      .eq('published', true),
    client
      .from('lesson_progress')
      .select('watched_s, watched_pct, last_position_s, completed_at')
      .eq('kid_id', kidId)
      .eq('lesson_id', lessonId)
      .maybeSingle(),
    // The recap that covers this lesson, or the lessons this recap covers (docs/adr/0112).
    client
      .from('lesson_recap_covers')
      .select(
        'recap_id, lesson_id, recap:lessons!lesson_recap_covers_recap_id_fkey(title), lesson:lessons!lesson_recap_covers_lesson_id_fkey(title, position)',
      )
      .or(`recap_id.eq.${lessonId},lesson_id.eq.${lessonId}`),
  ]);
  const row = parseResult(lessonRow.nullable(), lesson, 'lesson');
  if (!row) throw new AppError('not_found', 'lesson not found');
  const v = parseResult(videoRow.nullable(), video, 'lesson video');
  const list = parseResult(z.array(assessmentRow), assessments, 'lesson assessments');
  const p = parseResult(progressRow.nullable(), progress, 'lesson progress');
  const links = parseResult(z.array(coverRow), covers, 'recap covers');
  const recap = links.find((c) => c.lesson_id === lessonId && c.recap);
  return {
    id: row.id,
    title: row.title,
    summary: row.summary,
    notesMd: row.notes_md,
    sectionId: row.section_id,
    labSlug: row.lab_slug,
    video: v ? { status: v.status, durationS: v.duration_s } : null,
    quiz: row.kind === 'lesson' ? toAssessment(list.find((a) => a.kind === 'quiz')) : null,
    kind: row.kind,
    completable: row.completable,
    mistakes: row.kind === 'lesson' ? row.mistakes : [],
    recap: recap?.recap ? { id: recap.recap_id, title: recap.recap.title } : null,
    covers: links
      .filter((c) => c.recap_id === lessonId && c.lesson)
      .sort((a, b) => (a.lesson?.position ?? 0) - (b.lesson?.position ?? 0))
      .map((c) => ({ id: c.lesson_id, title: c.lesson?.title ?? '' })),
    watchedS: p?.watched_s ?? 0,
    watchedPct: p?.watched_pct ?? 0,
    lastPositionS: p?.last_position_s ?? 0,
    completedAt: p?.completed_at ?? null,
  };
}
