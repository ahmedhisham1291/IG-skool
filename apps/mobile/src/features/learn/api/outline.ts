// The kid's outline: the progress functions of W13 (docs/adr/0008) and the public free-period
// switch. RLS and the functions decide what the kid may see; this only reads it. While the free
// period is on, nothing else is asked; once it is off (payments, docs/adr/0085), billing-state
// says whether the kid's lessons are open or the kid should ask the parent. billing-state answers
// a parent or a kid only, so it is asked for the signed-in kid's own outline only; a teacher
// looking at a kid sees the lessons as open, and the server decides what they may read.
// Every list is counted and read whole in pages of 1,000 (docs/adr/0079): the Data API answers at
// most 1,000 rows per request. Each read orders by its function's own order with a unique key
// last, so the pages of one list never overlap or skip; a list that stays shorter than the server
// counted fails instead of an outline with lessons missing, or a recap read as a lesson.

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
import { db, parseResult, readWholeList } from '@/lib/db';
import { callFunction } from '@/lib/functions';
import type { LessonFacts, RecapCover } from '../model/chapter';
import { buildOutline, type Outline } from '../model/outline';

const factsRow = z.object({
  id: z.string(),
  kind: z.enum(['lesson', 'recap']),
  lab_slug: z.string().nullable(),
  /** The server's lesson_completable() as a computed field (docs/adr/0117). */
  completable: z.boolean(),
});
const coverRow = z.object({ recap_id: z.string(), lesson_id: z.string() });
/** Every list asks for the exact total, which `readWholeList` checks the rows against. */
const counted = { count: 'exact' } as const;

/**
 * Each live lesson's kind, lab and whether it has something to complete (docs/adr/0112, 0117),
 * and the recap covers; RLS decides which.
 */
async function fetchLessonFacts(): Promise<{
  facts: Map<string, LessonFacts>;
  covers: RecapCover[];
}> {
  const [facts, covers] = await Promise.all([
    readWholeList(factsRow, 'lesson kinds', (from, to) =>
      db()
        .from('lessons')
        .select('id, kind, lab_slug, completable', counted)
        .order('id')
        .range(from, to),
    ),
    readWholeList(coverRow, 'recap covers', (from, to) =>
      db()
        .from('lesson_recap_covers')
        .select('recap_id, lesson_id', counted)
        .order('recap_id')
        .order('lesson_id')
        .range(from, to),
    ),
  ]);
  return {
    facts: new Map(
      facts.map((r) => [r.id, { kind: r.kind, labSlug: r.lab_slug, completable: r.completable }]),
    ),
    covers: covers.map((r) => ({ recapId: r.recap_id, lessonId: r.lesson_id })),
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
  const kid = { p_kid: kidId };
  const [subjects, sections, lessons, placements, unitTests, open, extra] = await Promise.all([
    readWholeList(subjectProgressRow, 'subject progress', (from, to) =>
      db()
        .rpc(PROGRESS_RPC.kidSubjects, kid, counted)
        .order('subject_position')
        .order('subject_title')
        .order('subject_id')
        .range(from, to),
    ),
    readWholeList(sectionProgressRow, 'section progress', (from, to) =>
      db()
        .rpc(PROGRESS_RPC.kidSections, kid, counted)
        .order('section_position')
        .order('section_title')
        .order('section_id')
        .range(from, to),
    ),
    readWholeList(lessonProgressRow, 'lesson progress', (from, to) =>
      db()
        .rpc(PROGRESS_RPC.kidLessons, kid, counted)
        .order('subject_position')
        .order('section_position')
        .order('lesson_position')
        .order('lesson_title')
        .order('lesson_id')
        .range(from, to),
    ),
    // The function orders by the unit's position, which it does not answer; (lesson, unit) is
    // unique (lesson_placements_once), and the outline sorts a unit's lessons itself.
    readWholeList(lessonPlacementRow, 'lesson placements', (from, to) =>
      db()
        .rpc(PROGRESS_RPC.kidPlacements, kid, counted)
        .order('section_id')
        .order('position')
        .order('lesson_id')
        .range(from, to),
    ),
    readWholeList(unitTestProgressRow, 'unit test progress', (from, to) =>
      db()
        .rpc(PROGRESS_RPC.kidUnitTests, kid, counted)
        .order('subject_position')
        .order('section_position')
        .order('section_id')
        .order('assessment_id')
        .range(from, to),
    ),
    own ? fetchLessonsOpen() : true,
    fetchLessonFacts(),
  ]);
  return buildOutline({
    subjects,
    sections,
    lessons,
    placements,
    unitTests,
    open,
    facts: extra.facts,
    covers: extra.covers,
  });
}
