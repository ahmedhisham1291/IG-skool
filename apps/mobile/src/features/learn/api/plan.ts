// The kid's weekly goal (docs/adr/0163) and school exam (docs/adr/0174).
import { z } from 'zod';
import { db, dbError, parseResult } from '@/lib/db';
import type { ExamDate } from '../model/examPlan';
import { DEFAULT_GOAL } from '../model/goal';

export async function fetchWeeklyGoal(kidId: string): Promise<number> {
  const result = await db()
    .from('study_plans')
    .select('weekly_goal')
    .eq('kid_id', kidId)
    .maybeSingle();
  const row = parseResult(z.object({ weekly_goal: z.number() }).nullable(), result, 'weekly goal');
  return row?.weekly_goal ?? DEFAULT_GOAL;
}

export async function saveWeeklyGoal(goal: number): Promise<void> {
  const { error } = await db().rpc('set_weekly_goal', { p_goal: goal });
  if (error) throw dbError(error, 'weekly goal');
}

const examRow = z.object({ exam_on: z.string().nullable(), exam_book: z.string().nullable() });

export async function fetchExam(kidId: string): Promise<ExamDate | null> {
  const result = await db()
    .from('study_plans')
    .select('exam_on, exam_book')
    .eq('kid_id', kidId)
    .maybeSingle();
  const row = parseResult(examRow.nullable(), result, 'exam plan');
  return row?.exam_on && row.exam_book ? { on: row.exam_on, book: row.exam_book } : null;
}

/** Null takes the exam away. */
export async function saveExam(exam: ExamDate | null): Promise<void> {
  const { error } = await db().rpc('set_exam_plan', {
    // The generated types know no null argument; the function takes two nulls.
    p_date: (exam?.on ?? null) as string,
    p_book: (exam?.book ?? null) as string,
  });
  if (error) throw dbError(error, 'exam plan');
}
