// The kid's weekly goal (docs/adr/0163).
import { z } from 'zod';
import { db, dbError, parseResult } from '@/lib/db';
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
