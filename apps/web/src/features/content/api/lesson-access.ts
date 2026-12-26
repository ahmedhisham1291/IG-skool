'use server';

// Which lessons are free (docs/adr/0127): an admin's choice, made by admin_set_lessons_free(),
// which checks the admin again, does a chapter in one step and writes the audit log.

import { revalidatePath } from 'next/cache';

import { done, failed, failureFrom, type ContentResult } from '../model/result';
import { lessonsFreeSchema, type LessonsFreeInput } from '../model/schemas';
import { adminSession } from './session';

/** Make one lesson, or every lesson of a chapter, Free or Pro. Answers how many changed. */
export async function setLessonsFree(
  input: LessonsFreeInput,
): Promise<ContentResult<{ changed: number }>> {
  const parsed = lessonsFreeSchema.safeParse(input);
  if (!parsed.success) return failed('bad_request');
  const session = await adminSession();
  if (!session.ok) return session;
  const { kind, id, free } = parsed.data;
  const { data, error } = await session.supabase.rpc('admin_set_lessons_free', {
    p_free: free,
    ...(kind === 'lesson' ? { p_lesson: id } : { p_section: id }),
  });
  if (error) return failed(failureFrom(error));
  revalidatePath('/admin/content', 'layout');
  return done({ changed: data });
}
