// The kid's outline: the progress functions of W13 (docs/adr/0008) and the public free-period
// switch. RLS and the functions decide what the kid may see; this only reads it.

import {
  PROGRESS_RPC,
  accessFactsFrom,
  canOpenLesson,
  lessonProgressRow,
  sectionProgressRow,
  subjectProgressRow,
  unitTestProgressRow,
} from '@ig-skool/shared';
import { z } from 'zod';
import { db, parseResult } from '@/lib/db';
import { buildOutline, type Outline } from '../model/outline';

/**
 * Whether lessons show as open, through the one access helper of @ig-skool/shared: today the
 * public `free_period` key of app_settings (plans are unused).
 */
export async function fetchLessonsOpen(): Promise<boolean> {
  const result = await db()
    .from('app_settings')
    .select('value')
    .eq('key', 'free_period')
    .maybeSingle();
  const row = parseResult(z.object({ value: z.unknown() }).nullable(), result, 'free period');
  return canOpenLesson(accessFactsFrom(row?.value));
}

export async function fetchOutline(kidId: string): Promise<Outline> {
  const client = db();
  const [subjects, sections, lessons, unitTests, open] = await Promise.all([
    client.rpc(PROGRESS_RPC.kidSubjects, { p_kid: kidId }),
    client.rpc(PROGRESS_RPC.kidSections, { p_kid: kidId }),
    client.rpc(PROGRESS_RPC.kidLessons, { p_kid: kidId }),
    client.rpc(PROGRESS_RPC.kidUnitTests, { p_kid: kidId }),
    fetchLessonsOpen(),
  ]);
  return buildOutline({
    subjects: parseResult(z.array(subjectProgressRow), subjects, 'subject progress'),
    sections: parseResult(z.array(sectionProgressRow), sections, 'section progress'),
    lessons: parseResult(z.array(lessonProgressRow), lessons, 'lesson progress'),
    unitTests: parseResult(z.array(unitTestProgressRow), unitTests, 'unit test progress'),
    open,
  });
}
