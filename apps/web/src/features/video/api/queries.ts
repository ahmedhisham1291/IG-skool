// The lesson_videos row of a lesson, read with the editor's session (RLS: editors and admins
// read every row). Null when the lesson has no video yet.

import 'server-only';
import { LESSON_VIDEO_COLUMNS, lessonVideoRow, type LessonVideoRow } from '@ig-skool/shared';

import { fromDbError } from '@/lib/results';
import type { ServerSupabase } from '@/lib/supabase/server';
import { staffClient } from '@/lib/data/staff-client';

export async function readLessonVideo(
  supabase: ServerSupabase,
  lessonId: string,
): Promise<LessonVideoRow | null> {
  const { data, error } = await supabase
    .from('lesson_videos')
    .select(LESSON_VIDEO_COLUMNS)
    .eq('lesson_id', lessonId)
    .maybeSingle();
  if (error) throw fromDbError('video: read', error);
  if (!data) return null;
  const parsed = lessonVideoRow.safeParse(data);
  if (!parsed.success) throw fromDbError('video: parse', { code: 'unexpected_row' });
  return parsed.data;
}

export async function getLessonVideo(lessonId: string): Promise<LessonVideoRow | null> {
  const { supabase } = await staffClient(['editor', 'admin']);
  return readLessonVideo(supabase, lessonId);
}
