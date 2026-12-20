// The kid's outline: the progress functions of W13 (docs/adr/0008) and the public free-period
// switch. RLS and the functions decide what the kid may see; this only reads it. While the free
// period is on, nothing else is asked; once it is off (payments, docs/adr/0085), billing-state
// says whether the kid's lessons are open or the kid should ask the parent. billing-state answers
// a parent or a kid only, so it is asked for the signed-in kid's own outline only; a teacher
// looking at a kid sees the lessons as open, and the server decides what they may read.
// Every list is counted and read whole (docs/adr/0079): the Data API answers at most 1,000 rows,
// and an outline with lessons missing, or a recap read as a lesson, fails instead.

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
import { db, parseResult, parseWholeList } from '@/lib/db';
import { callFunction } from '@/lib/functions';
import type { LessonFacts, RecapCover } from '../model/chapter';
import { buildOutline, type Outline } from '../model/outline';

const factsRow = z.object({
  id: z.string(),
  kind: z.enum(['lesson', 'recap']),
  lab_slug: z.string().nullable(),
});
const coverRow = z.object({ recap_id: z.string(), lesson_id: z.string() });

/** Each live lesson's kind and lab, and the recap covers (docs/adr/0112); RLS decides which. */
async function fetchLessonFacts(): Promise<{
  facts: Map<string, LessonFacts>;
  covers: RecapCover[];
}> {
  const client = db();
  const [lessons, covers] = await Promise.all([
    client.from('lessons').select('id, kind, lab_slug', { count: 'exact' }),
    client.from('lesson_recap_covers').select('recap_id, lesson_id', { count: 'exact' }),
  ]);
  const facts = parseWholeList(factsRow, lessons, 'lesson kinds');
  return {
    facts: new Map(facts.map((r) => [r.id, { kind: r.kind, labSlug: r.lab_slug }])),
    covers: parseWholeList(coverRow, covers, 'recap covers').map((r) => ({
      recapId: r.recap_id,
      lessonId: r.lesson_id,
    })),
  };
}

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
  const counted = { count: 'exact' } as const;
  const [subjects, sections, lessons, placements, unitTests, open, extra] = await Promise.all([
    client.rpc(PROGRESS_RPC.kidSubjects, { p_kid: kidId }, counted),
    client.rpc(PROGRESS_RPC.kidSections, { p_kid: kidId }, counted),
    client.rpc(PROGRESS_RPC.kidLessons, { p_kid: kidId }, counted),
    client.rpc(PROGRESS_RPC.kidPlacements, { p_kid: kidId }, counted),
    client.rpc(PROGRESS_RPC.kidUnitTests, { p_kid: kidId }, counted),
    own ? fetchLessonsOpen() : true,
    fetchLessonFacts(),
  ]);
  return buildOutline({
    subjects: parseWholeList(subjectProgressRow, subjects, 'subject progress'),
    sections: parseWholeList(sectionProgressRow, sections, 'section progress'),
    lessons: parseWholeList(lessonProgressRow, lessons, 'lesson progress'),
    placements: parseWholeList(lessonPlacementRow, placements, 'lesson placements'),
    unitTests: parseWholeList(unitTestProgressRow, unitTests, 'unit test progress'),
    open,
    facts: extra.facts,
    covers: extra.covers,
  });
}
