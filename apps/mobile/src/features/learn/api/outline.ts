// The kid's outline: the progress functions of W13 (docs/adr/0008) and the public free-period
// switch. RLS and the functions decide what the kid may see; this only reads it. While the free
// period is on, nothing else is asked; once it is off (payments, docs/adr/0085), billing-state
// says whether the kid's lessons are open or the kid should ask the parent. billing-state answers
// a parent or a kid only, so it is asked for the signed-in kid's own outline only; a teacher
// looking at a kid sees the lessons as open, and the server decides what they may read.

import {
  type KidBillingState,
  PROGRESS_RPC,
  accessFactsFrom,
  billingStateResponse,
  canOpenLesson,
  lessonPlacementRow,
  lessonProgressRow,
  sectionProgressRow,
  subjectProgressRow,
  unitTestProgressRow,
} from '@ig-skool/shared';
import { z } from 'zod';
import { db, parseResult } from '@/lib/db';
import { callFunction } from '@/lib/functions';
import { buildOutline, type Outline } from '../model/outline';

/** The kid's own answer of billing-state; null for any other role. */
async function fetchKidBilling(): Promise<KidBillingState | null> {
  const state = await callFunction(
    'billing-state',
    {},
    { parse: (data) => billingStateResponse.parse(data) },
  );
  return state.role === 'kid' ? state : null;
}

/**
 * Whether lessons show as open, through the one access helper of @ig-skool/shared: the public
 * `free_period` key of app_settings, and only when it is off the kid's billing-state.
 */
export async function fetchLessonsOpen(): Promise<boolean> {
  const result = await db()
    .from('app_settings')
    .select('value')
    .eq('key', 'free_period')
    .maybeSingle();
  const row = parseResult(z.object({ value: z.unknown() }).nullable(), result, 'free period');
  if (canOpenLesson(accessFactsFrom(row?.value))) return true;
  return canOpenLesson(accessFactsFrom(row?.value, await fetchKidBilling()));
}

/** `own` is true when `kidId` is the signed-in user, the kid reading their own outline. */
export async function fetchOutline(kidId: string, own: boolean): Promise<Outline> {
  const client = db();
  const [subjects, sections, lessons, placements, unitTests, open] = await Promise.all([
    client.rpc(PROGRESS_RPC.kidSubjects, { p_kid: kidId }),
    client.rpc(PROGRESS_RPC.kidSections, { p_kid: kidId }),
    client.rpc(PROGRESS_RPC.kidLessons, { p_kid: kidId }),
    client.rpc(PROGRESS_RPC.kidPlacements, { p_kid: kidId }),
    client.rpc(PROGRESS_RPC.kidUnitTests, { p_kid: kidId }),
    own ? fetchLessonsOpen() : true,
  ]);
  return buildOutline({
    subjects: parseResult(z.array(subjectProgressRow), subjects, 'subject progress'),
    sections: parseResult(z.array(sectionProgressRow), sections, 'section progress'),
    lessons: parseResult(z.array(lessonProgressRow), lessons, 'lesson progress'),
    placements: parseResult(z.array(lessonPlacementRow), placements, 'lesson placements'),
    unitTests: parseResult(z.array(unitTestProgressRow), unitTests, 'unit test progress'),
    open,
  });
}
