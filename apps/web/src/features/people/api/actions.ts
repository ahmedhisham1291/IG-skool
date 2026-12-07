'use server';

// Server actions of the people pages, for admins only. Each one parses its input again, checks
// the caller, and calls the SQL function or Edge Function that enforces the same rules and
// writes audit_log.

import { inviteTeacherResponse, resetTwoStepResponse, updateKidResponse } from '@ig-skool/shared';
import { revalidatePath } from 'next/cache';

import { staffClient } from '@/features/access';
import { failWith, succeed, type ActionResult } from '@/lib/action-result';
import { dbError } from '@/lib/db-errors';
import { invokeFunction } from '@/lib/supabase/functions';
import { PEOPLE_PATH } from '../model/filters';
import {
  personIdSchema,
  resetPasswordSchema,
  setDeactivatedSchema,
  type PersonIdInput,
  type ResetPasswordInput,
  type SetDeactivatedInput,
} from '../model/schemas';
import { toPerson } from './queries';

const refresh = () => revalidatePath(PEOPLE_PATH, 'layout');
const badRequest = { ok: false as const, code: 'bad_request' as const };

/** Deactivate or reactivate a user; deactivating signs them out everywhere. */
export async function setDeactivated(input: SetDeactivatedInput): Promise<ActionResult> {
  const parsed = setDeactivatedSchema.safeParse(input);
  if (!parsed.success) return badRequest;
  try {
    const { supabase } = await staffClient(['admin']);
    const { error } = await supabase.rpc('admin_set_deactivated', {
      p_user: parsed.data.userId,
      p_deactivated: parsed.data.deactivated,
    });
    if (error) throw dbError('people: admin_set_deactivated', error);
    refresh();
    return succeed(undefined);
  } catch (error) {
    return failWith(error, 'people: setDeactivated');
  }
}

/** Send a pending teacher's invite again. Auth re-sends the invite of a user who never signed in. */
export async function resendInvite(input: PersonIdInput): Promise<ActionResult> {
  const parsed = personIdSchema.safeParse(input);
  if (!parsed.success) return badRequest;
  try {
    const { supabase } = await staffClient(['admin']);
    const { data, error } = await supabase.rpc('admin_people', { p_id: parsed.data.userId });
    if (error) throw dbError('people: admin_people', error);
    const person = data?.[0] ? toPerson(data[0]) : null;
    if (!person?.email || person.role !== 'teacher' || !person.invitePending) {
      return { ok: false, code: 'conflict' };
    }
    await invokeFunction(
      supabase,
      'invite-teacher',
      { email: person.email, display_name: person.displayName || person.email },
      inviteTeacherResponse,
    );
    refresh();
    return succeed(undefined);
  } catch (error) {
    return failWith(error, 'people: resendInvite');
  }
}

/** Set a new password for a kid; the kid is signed out everywhere. */
export async function resetKidPassword(input: ResetPasswordInput): Promise<ActionResult> {
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) return badRequest;
  try {
    const { supabase } = await staffClient(['admin']);
    await invokeFunction(
      supabase,
      'update-kid',
      { kid_id: parsed.data.kidId, password: parsed.data.password },
      updateKidResponse,
    );
    return succeed(undefined);
  } catch (error) {
    return failWith(error, 'people: resetKidPassword');
  }
}

/** Remove a user's second steps after an identity check; they enrol again at the next sign-in. */
export async function resetTwoStep(input: PersonIdInput): Promise<ActionResult> {
  const parsed = personIdSchema.safeParse(input);
  if (!parsed.success) return badRequest;
  try {
    const { supabase } = await staffClient(['admin']);
    await invokeFunction(
      supabase,
      'reset-two-step',
      { user_id: parsed.data.userId },
      resetTwoStepResponse,
    );
    refresh();
    return succeed(undefined);
  } catch (error) {
    return failWith(error, 'people: resetTwoStep');
  }
}
