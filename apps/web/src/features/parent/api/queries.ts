// Reads for the parent area (docs/adr/0122). Every read runs with the parent's own session and
// row-level security decides which rows exist. A child that is not theirs comes back as null,
// exactly like one that does not exist, so an id in the address reveals nothing.

import 'server-only';
import {
  KID_CONSENT_RPC,
  NOTIFICATIONS_RPC,
  PROGRESS_RPC,
  attemptHistoryRow,
  kidConsentRow,
  lessonPlacementRow,
  lessonProgressRow,
  notificationPrefsRow,
  sectionProgressRow,
  subjectProgressRow,
  type GuardianConsent,
} from '@ig-skool/shared';
import { z } from 'zod';

import { readAllRows, type AllRows } from '@/lib/data/all-rows';
import { readGuardianConsent } from '@/lib/data/guardian-consent';
import { parentClient, type ParentClient } from '@/lib/data/parent-client';
import { featureOn } from '@/lib/feature-switches';
import { fromDbError } from '@/lib/results';
import type { ServerSupabase } from '@/lib/supabase/server';
import { childBooks } from '../model/progress';
import type {
  AttemptPage,
  Book,
  Child,
  ChildDetail,
  ChildSummary,
  ChildTab,
  ParentSettingsState,
  SubjectSummary,
} from '../model/types';

export const ATTEMPTS_PER_PAGE = 25;
const uuid = z.uuid();
const counted = { count: 'exact' } as const;
/** PostgREST's answer for a page past the end of a list. */
const RANGE_PAST_END = 'PGRST103';

function rowsOf<S extends z.ZodType>(
  where: string,
  schema: S,
  result: Pick<AllRows<unknown>, 'data' | 'error'>,
): z.infer<S>[] {
  if (result.error) throw fromDbError(where, result.error);
  return z.array(schema).parse(result.data ?? []);
}

/** The parent's active children, oldest account first; `id` narrows it to one of them. */
async function childrenOf({ supabase, parent }: ParentClient, id?: string): Promise<Child[]> {
  let query = supabase
    .from('profiles')
    .select('id, display_name, username, school_year')
    .eq('parent_id', parent.id)
    .eq('role', 'kid')
    .is('deactivated_at', null);
  if (id) query = query.eq('id', id);
  const { data, error } = await query.order('created_at').order('id');
  if (error) throw fromDbError('parent.children', error);
  return data.map((row) => ({
    id: row.id,
    name: row.display_name?.trim() || (row.username ?? ''),
    username: row.username ?? '',
    schoolYear: row.school_year,
  }));
}

/** The subjects with something to complete, for the given children. */
async function subjectsOf(supabase: ServerSupabase, ids: string[]): Promise<SubjectSummary[]> {
  const [result, years] = await Promise.all([
    readAllRows('parent.subjects', (from, to) =>
      supabase
        .from('v_subject_progress')
        .select('*', counted)
        .in('kid_id', ids)
        .order('subject_position')
        .order('subject_title')
        .order('subject_id')
        .order('kid_id')
        .range(from, to),
    ),
    supabase.from('subjects').select('id, school_year'),
  ]);
  if (years.error) throw fromDbError('parent.subject_years', years.error);
  const yearOf = new Map(years.data.map((row) => [row.id, row.school_year]));
  return rowsOf('parent.subjects', subjectProgressRow, result)
    .filter((s) => s.lessons_total > 0)
    .map((s) => ({ ...s, school_year: yearOf.get(s.subject_id) ?? null }));
}

async function withSubjects(client: ParentClient, children: Child[]): Promise<ChildSummary[]> {
  if (children.length === 0) return [];
  const ids = children.map((child) => child.id);
  const subjects = await subjectsOf(client.supabase, ids);
  return children.map((child) => ({
    ...child,
    subjects: subjects.filter((s) => s.kid_id === child.id),
  }));
}

/** The parent's children with their numbers in each subject. */
export async function listChildren(): Promise<ChildSummary[]> {
  const client = await parentClient();
  return withSubjects(client, await childrenOf(client));
}

/** The guardian consent text a new child needs; null when none is published. */
export async function getMyConsentText(): Promise<GuardianConsent | null> {
  const { supabase } = await parentClient();
  return readGuardianConsent(supabase);
}

/** The parent's own preferences, from the same SQL function as the phone app. */
export async function getMySettings(): Promise<ParentSettingsState> {
  const { supabase } = await parentClient();
  if (!(await featureOn('weekly_email'))) return { kind: 'off' };
  const { data, error } = await supabase.rpc(NOTIFICATIONS_RPC.getPrefs);
  const [prefs] = rowsOf('parent.settings', notificationPrefsRow, { data, error });
  // The email is on until the parent turns it off.
  return { kind: 'ready', weeklyEmail: prefs?.weekly_email ?? true };
}

async function booksFor(supabase: ServerSupabase, kidId: string): Promise<Book[]> {
  const [sections, lessons, placements] = await Promise.all([
    readAllRows('parent.sections', (from, to) =>
      supabase
        .rpc(PROGRESS_RPC.kidSections, { p_kid: kidId }, counted)
        .order('section_position')
        .order('section_title')
        .order('section_id')
        .range(from, to),
    ),
    readAllRows('parent.lessons', (from, to) =>
      supabase
        .from('v_lesson_progress')
        .select('*', counted)
        .eq('kid_id', kidId)
        .order('section_position')
        .order('lesson_position')
        .order('lesson_id')
        .range(from, to),
    ),
    readAllRows('parent.placements', (from, to) =>
      supabase
        .rpc(PROGRESS_RPC.kidPlacements, { p_kid: kidId }, counted)
        .order('section_id')
        .order('position')
        .order('lesson_id')
        .range(from, to),
    ),
  ]);
  return childBooks(
    rowsOf('parent.sections', sectionProgressRow, sections),
    rowsOf('parent.lessons', lessonProgressRow, lessons),
    rowsOf('parent.placements', lessonPlacementRow, placements),
  );
}

/** One page of a child's quiz and exam tries, newest first. */
async function attemptsFor(
  supabase: ServerSupabase,
  kidId: string,
  page: number,
): Promise<AttemptPage> {
  const from = (page - 1) * ATTEMPTS_PER_PAGE;
  const { data, error, count } = await supabase
    .from('v_attempt_history')
    .select('*', counted)
    .eq('kid_id', kidId)
    .order('started_at', { ascending: false })
    .order('attempt_id')
    .range(from, from + ATTEMPTS_PER_PAGE - 1);
  if (error?.code === RANGE_PAST_END && page > 1) return attemptsFor(supabase, kidId, 1);
  const rows = rowsOf('parent.attempts', attemptHistoryRow, { data, error });
  const total = count ?? rows.length;
  return { rows, total, page, pages: Math.max(1, Math.ceil(total / ATTEMPTS_PER_PAGE)) };
}

/** What the parent agreed to for this child, and who recorded it (docs/adr/0130). */
async function consentFor(supabase: ServerSupabase, kidId: string) {
  const { data, error } = await supabase.rpc(KID_CONSENT_RPC, { p_kid: kidId });
  return rowsOf('parent.consent', kidConsentRow, { data, error })[0] ?? null;
}

/** One child with the part of their page that was asked for; null when not the caller's. */
export async function getChildDetail(
  kidId: string,
  { tab, page }: { tab: ChildTab; page: number },
): Promise<ChildDetail | null> {
  const client = await parentClient();
  if (!uuid.safeParse(kidId).success) return null;
  const [found] = await childrenOf(client, kidId);
  if (!found) return null;
  const { supabase } = client;
  const [children, consent, view] = await Promise.all([
    withSubjects(client, [found]),
    consentFor(supabase, kidId),
    tab === 'attempts'
      ? attemptsFor(supabase, kidId, page).then((attempts) => ({ tab, attempts }) as const)
      : booksFor(supabase, kidId).then((books) => ({ tab, books }) as const),
  ]);
  const child = children[0];
  return child ? { child, consent, view } : null;
}
