// The kid's outline: the progress functions of W13 (docs/adr/0008) and the public free-period
// switch. RLS and the functions decide what the kid may see; this only reads it. While the free
// period is on, nothing else is asked; once it is off (payments, docs/adr/0085), billing-state
// says whether every lesson is open for the kid; if not, the free lessons (`lessons.is_free`,
// docs/adr/0127) are, and the rest are shown as not included. billing-state answers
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
import type { RecapCover } from '../model/chapter';
import { buildOutline, type Outline } from '../model/outline';

const labRow = z.object({ id: z.string(), lab_slug: z.string() });
const coverRow = z.object({ recap_id: z.string(), lesson_id: z.string() });
/** Every list asks for the exact total, which `readWholeList` checks the rows against. */
const counted = { count: 'exact' } as const;

/**
 * The lessons that name a lab of their own, and the recap covers; RLS decides which. A lesson's
 * kind and whether it is coming soon come with its progress row (docs/adr/0117): no request asks
 * for the computed field `completable`, which the Data API would compute once per lesson.
 */
async function fetchLessonExtras(): Promise<{
  labs: Map<string, string>;
  covers: RecapCover[];
}> {
  const [labs, covers] = await Promise.all([
    readWholeList(labRow, 'lesson labs', (from, to) =>
      db()
        .from('lessons')
        .select('id, lab_slug', counted)
        .not('lab_slug', 'is', null)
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
    labs: new Map(labs.map((r) => [r.id, r.lab_slug])),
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

const freeRow = z.object({ id: z.string() });

/** The lessons that are open to every kid, asked for only when not all of them are. */
async function fetchFreeLessons(): Promise<ReadonlySet<string>> {
  const rows = await readWholeList(freeRow, 'free lessons', (from, to) =>
    db().from('lessons').select('id', counted).eq('is_free', true).order('id').range(from, to),
  );
  return new Set(rows.map((r) => r.id));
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
    fetchLessonExtras(),
  ]);
  return buildOutline({
    subjects,
    sections,
    lessons,
    placements,
    unitTests,
    open,
    free: open ? undefined : await fetchFreeLessons(),
    labs: extra.labs,
    covers: extra.covers,
  });
}
