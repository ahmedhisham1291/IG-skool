// The teacher's reads: their classes, one class by kid and by lesson, and one kid's name. RLS
// and the progress functions (adr/0008) return only classes the teacher teaches and their kids.
import { PROGRESS_RPC, kidSummaryRow, lessonProgressRow } from '@ig-skool/shared';
import { z } from 'zod';
import { db, parseResult } from '@/lib/db';
import {
  buildClassDetail,
  buildClassList,
  type ClassDetail,
  type ClassList,
} from '../model/classes';

const classRow = z.object({ id: z.uuid(), name: z.string() });
const memberRow = z.object({ class_id: z.uuid(), kid_id: z.uuid() });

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
      .select('class_id, kid_id')
      .in(
        'class_id',
        classes.map((c) => c.id),
      ),
    client.rpc(PROGRESS_RPC.kidsSummary, {}),
  ]);
  return buildClassList(
    classes,
    parseResult(z.array(memberRow), members, 'class members'),
    parseResult(z.array(kidSummaryRow), kids, 'kids summary'),
    now,
  );
}

/** One class; null when the teacher may not see it. */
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
  const [kids, lessons] = await Promise.all([
    client.rpc(PROGRESS_RPC.kidsSummary, { p_class: classId }),
    client.rpc(PROGRESS_RPC.classLessons, { p_class: classId }),
  ]);
  return buildClassDetail(
    cls,
    parseResult(z.array(kidSummaryRow), kids, 'class kids'),
    parseResult(z.array(lessonProgressRow), lessons, 'class lessons'),
    now,
  );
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
