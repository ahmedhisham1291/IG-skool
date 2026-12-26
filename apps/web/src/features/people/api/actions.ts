'use server';

// Server actions of the people pages, for admins only. Each one parses its input again, checks
// the caller, and calls the SQL function or Edge Function that enforces the same rules and
// writes audit_log.

import {
  deleteFamilyResponse,
  inviteParentResponse,
  inviteTeacherResponse,
  resetTwoStepResponse,
} from '@ig-skool/shared';
import { revalidatePath } from 'next/cache';

import { staffClient } from '@/lib/data/staff-client';
import { env } from '@/lib/env';
import { failureOf, fromDbError, ok, type ActionResult } from '@/lib/results';
import { callFunction } from '@/lib/supabase/functions';
import { PEOPLE_PATH } from '../model/filters';
import {
  invitePersonSchema,
  personIdSchema,
  setDeactivatedSchema,
  type InvitePersonInput,
  type PersonIdInput,
  type SetDeactivatedInput,
} from '../model/schemas';
import { toPerson } from './queries';

const refresh = () => revalidatePath(PEOPLE_PATH, 'layout');
const badRequest = { ok: false as const, code: 'bad_request' as const };

/** Disable or enable an account; disabling signs the person, and a parent's children, out. */
export async function setDeactivated(input: SetDeactivatedInput): Promise<ActionResult> {
  const parsed = setDeactivatedSchema.safeParse(input);
  if (!parsed.success) return badRequest;
  try {
    const { supabase } = await staffClient(['admin']);
    const { error } = await supabase.rpc('admin_set_deactivated', {
      p_user: parsed.data.userId,
      p_deactivated: parsed.data.deactivated,
      ...(parsed.data.deactivated ? { p_reason: parsed.data.reason } : {}),
    });
    if (error) throw fromDbError('people: admin_set_deactivated', error);
    refresh();
    return ok(undefined);
  } catch (error) {
    return failureOf(error);
  }
}

/** Invite a teacher by email (review E-5). invite-teacher makes the account and sends the link. */
export async function inviteTeacher(
  input: InvitePersonInput,
): Promise<ActionResult<{ userId: string }>> {
  const parsed = invitePersonSchema.safeParse(input);
  if (!parsed.success) return badRequest;
  try {
    const { supabase } = await staffClient(['admin']);
    const answer = await callFunction(
      supabase,
      'invite-teacher',
      { email: parsed.data.email, display_name: parsed.data.displayName },
      inviteTeacherResponse,
    );
    refresh();
    return ok({ userId: answer.user_id });
  } catch (error) {
    return failureOf(error);
  }
}

/** Send the invite of a pending teacher or parent again. Auth re-sends the invite of a user who never signed in. */
export async function resendInvite(input: PersonIdInput): Promise<ActionResult> {
  const parsed = personIdSchema.safeParse(input);
  if (!parsed.success) return badRequest;
  try {
    const { supabase } = await staffClient(['admin']);
    const { data, error } = await supabase.rpc('admin_people', { p_id: parsed.data.userId });
    if (error) throw fromDbError('people: admin_people', error);
    const person = data?.[0] ? toPerson(data[0]) : null;
    const role = person?.role;
    if (!person?.email || !person.invitePending || (role !== 'teacher' && role !== 'parent')) {
      return { ok: false, code: 'conflict' };
    }
    if (role === 'parent' && !env.parentWeb) return { ok: false, code: 'feature_off' };
    const body = { email: person.email, display_name: person.displayName || person.email };
    if (role === 'parent')
      await callFunction(supabase, 'invite-parent', body, inviteParentResponse);
    else await callFunction(supabase, 'invite-teacher', body, inviteTeacherResponse);
    refresh();
    return ok(undefined);
  } catch (error) {
    return failureOf(error);
  }
}

/** Remove a user's second steps after an identity check; they enrol again at the next sign-in. */
export async function resetTwoStep(input: PersonIdInput): Promise<ActionResult> {
  const parsed = personIdSchema.safeParse(input);
  if (!parsed.success) return badRequest;
  try {
    const { supabase } = await staffClient(['admin']);
    await callFunction(
      supabase,
      'reset-two-step',
      { user_id: parsed.data.userId },
      resetTwoStepResponse,
    );
    refresh();
    return ok(undefined);
  } catch (error) {
    return failureOf(error);
  }
}

/** Delete the family of a disabled parent who asked for it by email (docs/adr/0129). */
export async function deleteFamily(input: PersonIdInput): Promise<ActionResult> {
  const parsed = personIdSchema.safeParse(input);
  if (!parsed.success) return badRequest;
  try {
    const { supabase } = await staffClient(['admin']);
    const body = { parent_id: parsed.data.userId, confirm: 'DELETE' };
    await callFunction(supabase, 'admin-delete-family', body, deleteFamilyResponse);
    refresh();
    return ok(undefined);
  } catch (error) {
    return failureOf(error);
  }
}
