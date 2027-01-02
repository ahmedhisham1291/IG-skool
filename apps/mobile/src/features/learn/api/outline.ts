// The kid's outline: one answer of kid_outline (docs/adr/0153), which holds the rows of the progress
// functions of W13 (docs/adr/0008), the labs, the recap covers and the public free-period switch. RLS
// and the functions decide what the kid may see; this only reads it. While the free period is on,
// nothing else is asked; once it is off (payments, docs/adr/0085), billing-state says whether every
// lesson is open for the kid; if not, the free lessons (`lessons.is_free`, docs/adr/0127) are, and
// the rest are shown as not included. billing-state answers a parent or a kid only, so it is asked
// for the signed-in kid's own outline only; a teacher looking at a kid sees the lessons as open, and
// the server decides what they may read.
// The answer is one JSON value, so the Data API never cuts a list in it at 1,000 rows
// (docs/adr/0079).

import {
  type KidBillingState,
  type KidOutlineAnswer,
  PROGRESS_RPC,
  accessFactsFrom,
  billingStateResponse,
  canOpenLesson,
  kidOutlineAnswer,
} from '@ig-skool/shared';
import { db, parseResult } from '@/lib/db';
import { callFunction } from '@/lib/functions';
import { buildOutline, type Outline } from '../model/outline';
import { keepOutline } from './keptOutline';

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
 * Whether every lesson shows as open, through the one access helper of @ig-skool/shared: the public
 * `free_period` setting, and only when it is off the kid's billing-state.
 */
export async function lessonsOpen(freePeriod: unknown): Promise<boolean> {
  if (canOpenLesson(accessFactsFrom(freePeriod))) return true;
  return canOpenLesson(accessFactsFrom(freePeriod, await fetchKidBilling()));
}

export function outlineFrom(answer: KidOutlineAnswer, open: boolean): Outline {
  return buildOutline({
    subjects: answer.subjects,
    sections: answer.sections,
    lessons: answer.lessons,
    placements: answer.placements,
    unitTests: answer.unit_tests,
    open,
    free: open ? undefined : new Set(answer.free_lessons),
    labs: new Map(answer.labs.map((r) => [r.id, r.lab_slug])),
    chapterLabs: answer.chapter_labs?.map((r) => ({
      sectionId: r.section_id,
      title: r.title,
      slug: r.lab_slug,
    })),
    schoolYear: answer.school_year,
    covers: answer.covers.map((r) => ({ recapId: r.recap_id, lessonId: r.lesson_id })),
  });
}

/** `own` is true when `kidId` is the signed-in user, the kid reading their own outline. */
export async function fetchOutline(kidId: string, own: boolean): Promise<Outline> {
  const result = await db().rpc(PROGRESS_RPC.kidOutline, { p_kid: kidId });
  const answer = parseResult(kidOutlineAnswer, result, 'kid outline');
  const open = own ? await lessonsOpen(answer.free_period) : true;
  if (own) keepOutline(kidId, answer, open);
  return outlineFrom(answer, open);
}
