// Reads for the teacher's pages: their classes, a class's progress, one kid, one attempt.
// Every read runs with the teacher's own session. The database decides what exists for them
// (RLS on classes and class_members, 42501 from the progress functions); a class or kid that
// is not theirs comes back as null, exactly like one that does not exist, so an id in the
// address reveals nothing.

import 'server-only';
import {
  AppError,
  PROGRESS_FORBIDDEN_SQLSTATE,
  PROGRESS_RPC,
  unitTestProgressRow,
  attemptHistoryRow,
  attemptReviewResponse,
  kidSummaryRow,
  lessonProgressRow,
  toAppError,
} from '@ig-skool/shared';
import { z } from 'zod';

import { readAllRows } from '@/lib/data/all-rows';
import { logger } from '@/lib/logger';
import { fromDbError } from '@/lib/results';
import { callFunction } from '@/lib/supabase/functions';
import type { ServerSupabase } from '@/lib/supabase/server';
import { average, isCompleteGrid } from '../model/grid';
import type {
  AttemptReview,
  ClassInfo,
  ClassProgress,
  KidDetail,
  Member,
  SectionInfo,
  TeacherClassCard,
} from '../model/types';
import { staffClient, type StaffClient } from '@/lib/data/staff-client';
import { TEACHING_ROLES } from './roles';

const uuid = z.uuid();
const HISTORY_LIMIT = 100;

type DbError = { code?: string | undefined };

/** An RPC answer as rows of the schema; "not allowed" becomes null. */
function rowsOf<S extends z.ZodType>(
  where: string,
  schema: S,
  result: { data: unknown; error: DbError | null },
): z.infer<S>[] | null {
  if (result.error) {
    if (result.error.code === PROGRESS_FORBIDDEN_SQLSTATE) return null;
    throw fromDbError(where, result.error);
  }
  return z.array(schema).parse(result.data ?? []);
}

/** The class if the caller may read it: a teacher only their own, an admin any. */
async function classInfo({ supabase, staff }: StaffClient, id: string): Promise<ClassInfo | null> {
  let query = supabase.from('classes').select('id, name, subject_id, subjects(title)').eq('id', id);
  if (staff.role === 'teacher') query = query.eq('teacher_id', staff.id);
  const { data, error } = await query.maybeSingle();
  if (error) throw fromDbError('classes.read', error);
  if (!data) return null;
  return {
    id: data.id,
    name: data.name,
    subjectId: data.subject_id,
    subjectTitle: data.subjects?.title ?? '',
  };
}

async function sectionsOf(supabase: ServerSupabase, subjectId: string): Promise<SectionInfo[]> {
  const { data, error } = await supabase
    .from('sections')
    .select('id, title')
    .eq('subject_id', subjectId)
    .order('position');
  if (error) throw fromDbError('classes.sections', error);
  return data;
}

async function memberOf(
  supabase: ServerSupabase,
  classId: string,
  kidId: string,
): Promise<Member | null> {
  const { data, error } = await supabase
    .from('class_members')
    .select('kid_id, profiles(username, display_name)')
    .eq('class_id', classId)
    .eq('kid_id', kidId)
    .maybeSingle();
  if (error) throw fromDbError('classes.member', error);
  if (!data?.profiles) return null;
  return {
    kidId: data.kid_id,
    username: data.profiles.username ?? '',
    displayName: data.profiles.display_name,
  };
}

function summaryOf(supabase: ServerSupabase, classId: string) {
  return supabase.rpc(PROGRESS_RPC.kidsSummary, { p_class: classId });
}

/** The teacher's classes with their averages, in name order. */
export async function listTeacherClasses(): Promise<TeacherClassCard[]> {
  const client = await staffClient(['teacher']);
  const { data, error } = await client.supabase
    .from('classes')
    .select('id, name, subject_id, subjects(title)')
    .eq('teacher_id', client.staff.id)
    .order('name');
  if (error) throw fromDbError('classes.list', error);
  return Promise.all(
    data.map(async (row): Promise<TeacherClassCard> => {
      const summary =
        rowsOf('classes.summary', kidSummaryRow, await summaryOf(client.supabase, row.id)) ?? [];
      return {
        id: row.id,
        name: row.name,
        subjectId: row.subject_id,
        subjectTitle: row.subjects?.title ?? '',
        kidCount: summary.length,
        avgCompletedPct: average(summary.map((k) => k.completed_pct)),
        avgGradePct: average(summary.map((k) => k.avg_best_exam_pct)),
      };
    }),
  );
}

/** A class's kids and their progress in every live lesson; null when it is not the caller's. */
export async function getClassProgress(classId: string): Promise<ClassProgress | null> {
  if (!uuid.safeParse(classId).success) return null;
  const client = await staffClient(TEACHING_ROLES);
  const info = await classInfo(client, classId);
  if (!info) return null;
  const { supabase } = client;
  const [sections, summary, lessons] = await Promise.all([
    sectionsOf(supabase, info.subjectId),
    summaryOf(supabase, classId),
    // One row per kid and live lesson: 40 kids and 100 lessons are 4,000 rows, so in pages.
    readAllRows('classes.grid', (from, to) =>
      supabase
        .rpc(PROGRESS_RPC.classLessons, { p_class: classId }, { count: 'exact' })
        .order('kid_id')
        .order('lesson_id')
        .range(from, to),
    ),
  ]);
  const summaryRows = rowsOf('classes.summary', kidSummaryRow, summary);
  const lessonRows = rowsOf('classes.grid', lessonProgressRow, lessons);
  if (!summaryRows || !lessonRows) return null;
  if (!isCompleteGrid(summaryRows, lessonRows)) {
    logger.error('The class grid came back incomplete', {
      where: 'classes.grid',
      reason: 'incomplete_grid',
    });
    throw new AppError('internal', 'classes.grid: incomplete');
  }
  return { info, sections, summary: summaryRows, lessons: lessonRows };
}

/** One kid of the class with their lessons and attempts in the class's subject. */
export async function getKidDetail(classId: string, kidId: string): Promise<KidDetail | null> {
  if (!uuid.safeParse(classId).success || !uuid.safeParse(kidId).success) return null;
  const client = await staffClient(TEACHING_ROLES);
  const info = await classInfo(client, classId);
  if (!info) return null;
  const { supabase } = client;
  const kid = await memberOf(supabase, classId, kidId);
  if (!kid) return null;
  const [sections, summary, lessons, attempts, unitTests] = await Promise.all([
    sectionsOf(supabase, info.subjectId),
    summaryOf(supabase, classId),
    supabase.rpc(PROGRESS_RPC.kidLessons, { p_kid: kidId, p_subject: info.subjectId }),
    supabase.rpc(PROGRESS_RPC.kidAttempts, { p_kid: kidId, p_limit: HISTORY_LIMIT }),
    supabase.rpc(PROGRESS_RPC.kidUnitTests, { p_kid: kidId, p_subject: info.subjectId }),
  ]);
  const summaryRows = rowsOf('classes.summary', kidSummaryRow, summary);
  const lessonRows = rowsOf('classes.kid_lessons', lessonProgressRow, lessons);
  const attemptRows = rowsOf('classes.kid_attempts', attemptHistoryRow, attempts);
  const unitTestRows = rowsOf('classes.kid_unit_tests', unitTestProgressRow, unitTests);
  if (!summaryRows || !lessonRows || !attemptRows || !unitTestRows) return null;
  return {
    info,
    kid,
    summary: summaryRows.find((row) => row.kid_id === kidId) ?? null,
    sections,
    lessons: lessonRows,
    unitTests: unitTestRows,
    // Only this class's subject: the teacher sees what they teach.
    attempts: attemptRows.filter((row) => row.subject_id === info.subjectId),
  };
}

/** One closed attempt of a kid in the class, with every answer and solution. */
export async function getAttemptReview(
  classId: string,
  kidId: string,
  attemptId: string,
): Promise<AttemptReview | null> {
  if (![classId, kidId, attemptId].every((id) => uuid.safeParse(id).success)) return null;
  const client = await staffClient(TEACHING_ROLES);
  const info = await classInfo(client, classId);
  if (!info) return null;
  const kid = await memberOf(client.supabase, classId, kidId);
  if (!kid) return null;
  try {
    const review = await callFunction(
      client.supabase,
      'get-attempt-review',
      { attempt_id: attemptId },
      attemptReviewResponse,
    );
    // The function checks the teacher may see the attempt's kid; the page also needs it to be
    // this kid's, so another kid's attempt id cannot be shown under this kid's name.
    return review.kid_id === kidId ? { info, kid, review } : null;
  } catch (error) {
    const code = toAppError(error).code;
    if (code === 'not_found' || code === 'forbidden' || code === 'conflict') return null;
    throw error;
  }
}

/** The class and its kids, for pages that act on a class (attachments). Null when not the caller's. */
export async function getClassRoster(
  classId: string,
): Promise<{ client: StaffClient; info: ClassInfo; members: Member[] } | null> {
  if (!uuid.safeParse(classId).success) return null;
  const client = await staffClient(TEACHING_ROLES);
  const info = await classInfo(client, classId);
  if (!info) return null;
  const { data, error } = await client.supabase
    .from('class_members')
    .select('kid_id, profiles(username, display_name)')
    .eq('class_id', classId);
  if (error) throw fromDbError('classes.roster', error);
  const members = data
    .flatMap((m) =>
      m.profiles
        ? [
            {
              kidId: m.kid_id,
              username: m.profiles.username ?? '',
              displayName: m.profiles.display_name,
            },
          ]
        : [],
    )
    .sort((a, b) => a.username.localeCompare(b.username));
  return { client, info, members };
}
