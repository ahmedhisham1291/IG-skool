import { z } from 'zod';
import { db, dbError, parseResult } from '@/lib/db';
import { NO_REMINDER, type Reminder } from '../model/reminder';

const row = z.object({ reminder_days: z.array(z.number()), reminder_minute: z.number() });

export async function fetchReminder(kidId: string): Promise<Reminder> {
  const result = await db()
    .from('study_plans')
    .select('reminder_days, reminder_minute')
    .eq('kid_id', kidId)
    .maybeSingle();
  const plan = parseResult(row.nullable(), result, 'study reminder');
  return plan ? { days: plan.reminder_days, minute: plan.reminder_minute } : NO_REMINDER;
}

export async function saveReminder(kidId: string, reminder: Reminder): Promise<void> {
  const { error } = await db().rpc('set_study_reminder', {
    p_kid: kidId,
    p_days: [...reminder.days],
    p_minute: reminder.minute,
  });
  if (error) throw dbError(error, 'study reminder');
}
