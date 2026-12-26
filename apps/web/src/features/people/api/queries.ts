// Reads of the admin's people pages, through admin_people() (SQL refuses everyone but an admin
// with a strong session). Throws an AppError when a read fails.

import 'server-only';
import { SETTING_KEYS, guardianConsentSchema, type Database } from '@ig-skool/shared';

import { staffClient } from '@/lib/data/staff-client';
import { fromDbError } from '@/lib/results';
import type { ServerSupabase } from '@/lib/supabase/server';
import { PEOPLE_PAGE_SIZE, type PeopleFilters } from '../model/filters';
import type {
  Family,
  GuardianConsentText,
  PeoplePage,
  Person,
  PersonDetail,
  SecondStep,
} from '../model/types';

type Row = Database['public']['Functions']['admin_people']['Returns'][number];
type Args = Database['public']['Functions']['admin_people']['Args'];

const isStep = (value: string): value is SecondStep => value === 'totp' || value === 'phone';

export function toPerson(row: Row): Person {
  return {
    id: row.id,
    role: row.role,
    displayName: row.display_name ?? '',
    username: row.username,
    parentId: row.parent_id,
    parentName: row.parent_name,
    deactivatedAt: row.deactivated_at,
    createdAt: row.created_at,
    email: row.email,
    lastSignInAt: row.last_sign_in_at,
    invitePending: row.invite_pending,
    secondSteps: (row.second_steps ?? []).filter(isStep),
    kidCount: row.kid_count,
  };
}

async function people(supabase: ServerSupabase, args: Args): Promise<{ rows: Row[] }> {
  const { data, error } = await supabase.rpc('admin_people', args);
  if (error) throw fromDbError('people: admin_people', error);
  return { rows: data ?? [] };
}

export async function listPeople(filters: PeopleFilters): Promise<PeoplePage> {
  const { supabase } = await staffClient(['admin']);
  const { rows } = await people(supabase, {
    ...(filters.q ? { p_search: filters.q } : {}),
    ...(filters.role ? { p_role: filters.role } : {}),
    p_limit: PEOPLE_PAGE_SIZE,
    p_offset: (filters.page - 1) * PEOPLE_PAGE_SIZE,
  });
  return { rows: rows.map(toPerson), total: rows[0]?.total_count ?? 0 };
}

async function familyOf(supabase: ServerSupabase, person: Person): Promise<Family | null> {
  // An admin has a family page once they have added a child to their own account (adr 0130).
  const owner = person.role === 'parent' || person.role === 'admin';
  const parentId = owner ? person.id : person.parentId;
  if (!parentId) return null;
  const [parent, kids] = await Promise.all([
    owner
      ? Promise.resolve(person)
      : people(supabase, { p_id: parentId }).then(({ rows }) =>
          rows[0] ? toPerson(rows[0]) : null,
        ),
    people(supabase, { p_parent: parentId, p_limit: 100 }).then(({ rows }) => rows.map(toPerson)),
  ]);
  return { parent, kids };
}

/** One person with their family, or null when there is no such user. */
export async function getPerson(id: string): Promise<PersonDetail | null> {
  const { supabase } = await staffClient(['admin']);
  const { rows } = await people(supabase, { p_id: id });
  const row = rows[0];
  if (!row) return null;
  const person = toPerson(row);
  return { person, family: await familyOf(supabase, person) };
}

/** The consent text a new child needs, or null when none is published. */
export async function getGuardianConsent(): Promise<GuardianConsentText | null> {
  const { supabase } = await staffClient(['admin']);
  const { data, error } = await supabase
    .from('app_settings')
    .select('value')
    .eq('key', SETTING_KEYS.guardianConsent)
    .maybeSingle();
  if (error) throw fromDbError('people: consent', error);
  return guardianConsentSchema.safeParse(data?.value).data ?? null;
}
