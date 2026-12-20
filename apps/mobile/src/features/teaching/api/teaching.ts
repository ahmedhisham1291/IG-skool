// The teacher's reads: their classes, one class by kid and by lesson, and one kid's name. RLS
// and the progress functions (adr/0008) return only classes the teacher teaches and their kids.
import { PROGRESS_RPC, classKidLessonsRow, isCompleteGrid, kidSummaryRow } from '@ig-skool/shared';
import { z } from 'zod';
import { db, incompleteRead, parseResult, parseWholeList } from '@/lib/db';
import {
  buildClassDetail,
  buildClassList,
  type ClassDetail,
  type ClassList,
} from '../model/classes';

const classRow = z.object({ id: z.uuid(), name: z.string() });
const memberRow = z.object({ class_id: z.uuid(), kid_id: z.uuid() });

/** The teacher's classes; the members and the kids are counted and read whole (docs/adr/0079). */
export async function fetchClassList(teacherId: string, now = new Date()): Promise<ClassList> {
  const client = db();
  const classes = parseResult(
    z.array(classRow),
    await client.from('classes').select('id, name').eq('teacher_id', teacherId),
    'classes',
  );
  if (classes.length === 0) return buildClassList([], [], [], now);
  const [members, kids] = await Promise.all([
    client
      .from('class_members')
      .select('class_id, kid_id', { count: 'exact' })
      .in(
        'class_id',
        classes.map((c) => c.id),
      ),
    client.rpc(PROGRESS_RPC.kidsSummary, {}, { count: 'exact' }),
  ]);
  return buildClassList(
    classes,
    parseWholeList(memberRow, members, 'class members'),
    parseWholeList(kidSummaryRow, kids, 'kids summary'),
    now,
  );
}

/**
 * One class; null when the teacher may not see it. The lessons come one row per kid, so any real
 * class is one counted request, and the grid is checked whole before it is drawn: a cut answer
 * fails (the screen's error and retry) instead of showing kids as not started (docs/adr/0079).
 */
export async function fetchClassDetail(
  classId: string,
  now = new Date(),
): Promise<ClassDetail | null> {
  const client = db();
  const cls = parseResult(
    classRow.nullable(),
    await client.from('classes').select('id, name').eq('id', classId).maybeSingle(),
    'class',
  );
  if (!cls) return null;
  const [kids, byKid] = await Promise.all([
    client.rpc(PROGRESS_RPC.kidsSummary, { p_class: classId }, { count: 'exact' }),
    client.rpc(PROGRESS_RPC.classLessonsByKid, { p_class: classId }, { count: 'exact' }),
  ]);
  const summary = parseWholeList(kidSummaryRow, kids, 'class kids');
  const lessons = parseWholeList(classKidLessonsRow, byKid, 'class lessons').flatMap(
    (kid) => kid.lessons,
  );
  if (!isCompleteGrid(summary, lessons)) incompleteRead('class lessons', 'incomplete_grid');
  return buildClassDetail(cls, summary, lessons, now);
}

const kidProfile = z.object({
  id: z.uuid(),
  username: z.string(),
  display_name: z.string().nullable(),
});
export type KidProfile = z.infer<typeof kidProfile>;

/** A kid in the teacher's classes; null for anyone else. */
export async function fetchKidProfile(kidId: string): Promise<KidProfile | null> {
  const result = await db()
    .from('profiles')
    .select('id, username, display_name')
    .eq('id', kidId)
    .eq('role', 'kid')
    .maybeSingle();
  return parseResult(kidProfile.nullable(), result, 'kid profile');
}
