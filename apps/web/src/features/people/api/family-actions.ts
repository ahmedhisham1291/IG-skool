'use server';

// Server actions for the families an admin adds (docs/adr/0128). Each one parses its input again
// and calls the Edge Function that checks the caller, writes audit_log and tells the parent.

import {
  billingGrantResponse,
  createKidResponse,
  deleteKidResponse,
  deviceCodeResponse,
  inviteParentResponse,
  kidSignOutResponse,
} from '@ig-skool/shared';
import { revalidatePath } from 'next/cache';

import { staffClient } from '@/lib/data/staff-client';
import { env } from '@/lib/env';
import { failureOf, ok, type ActionResult } from '@/lib/results';
import { callFunction } from '@/lib/supabase/functions';
import type { ChildCode } from '../model/actions';
import { PEOPLE_PATH } from '../model/filters';
import {
  addChildSchema,
  childIdSchema,
  inviteParentSchema,
  setProSchema,
  type AddChildInput,
  type ChildIdInput,
  type InvitePersonInput,
  type SetProInput,
} from '../model/schemas';

const refresh = () => revalidatePath(PEOPLE_PATH, 'layout');
const badRequest = { ok: false as const, code: 'bad_request' as const };

/** Invite a parent by email. The link opens the website, so the parent area must be on. */
export async function inviteParent(
  input: InvitePersonInput,
): Promise<ActionResult<{ userId: string }>> {
  const parsed = inviteParentSchema.safeParse(input);
  if (!parsed.success) return badRequest;
  if (!env.parentWeb) return { ok: false, code: 'feature_off' };
  try {
    const { supabase } = await staffClient(['admin']);
    const answer = await callFunction(
      supabase,
      'invite-parent',
      { email: parsed.data.email, display_name: parsed.data.displayName },
      inviteParentResponse,
    );
    refresh();
    return ok({ userId: answer.user_id });
  } catch (error) {
    return failureOf(error);
  }
}

/** Add a child under a parent (`parentId`), or to the admin's own account. Active at once. */
export async function addChild(input: AddChildInput): Promise<ActionResult> {
  const parsed = addChildSchema.safeParse(input);
  if (!parsed.success) return badRequest;
  const { parentId, firstName, username, schoolYear, consentVersion } = parsed.data;
  const child = {
    first_name: firstName,
    username,
    school_year: schoolYear,
    consent_text_version: consentVersion,
  };
  try {
    const { supabase } = await staffClient(['admin']);
    if (parentId) {
      const body = { ...child, parent_id: parentId, parent_agreed: true };
      await callFunction(supabase, 'admin-create-kid', body, createKidResponse);
    } else {
      await callFunction(supabase, 'create-kid', child, createKidResponse);
    }
    refresh();
    return ok(undefined);
  } catch (error) {
    return failureOf(error);
  }
}

/** A one-time sign-in code for a child, shown once. The parent of another family's child is told. */
export async function makeChildCode(input: ChildIdInput): Promise<ActionResult<ChildCode>> {
  const parsed = childIdSchema.safeParse(input);
  if (!parsed.success) return badRequest;
  try {
    const { supabase } = await staffClient(['admin']);
    const body = { kid_id: parsed.data.childId };
    const answer = await callFunction(supabase, 'device-code', body, deviceCodeResponse);
    return ok({ code: answer.code, expiresAt: answer.expires_at });
  } catch (error) {
    return failureOf(error);
  }
}

/** Sign out the device of a child of the admin's own account. */
export async function signOutChild(input: ChildIdInput): Promise<ActionResult> {
  return onOwnChild(input, 'kid-sign-out', kidSignOutResponse);
}

/** Delete a child of the admin's own account with all its data. */
export async function deleteChild(input: ChildIdInput): Promise<ActionResult> {
  return onOwnChild(input, 'delete-kid', deleteKidResponse);
}

async function onOwnChild(
  input: ChildIdInput,
  name: 'kid-sign-out' | 'delete-kid',
  response: typeof kidSignOutResponse | typeof deleteKidResponse,
): Promise<ActionResult> {
  const parsed = childIdSchema.safeParse(input);
  if (!parsed.success) return badRequest;
  try {
    const { supabase } = await staffClient(['admin']);
    await callFunction(supabase, name, { kid_id: parsed.data.childId }, response);
    refresh();
    return ok(undefined);
  } catch (error) {
    return failureOf(error);
  }
}

/** Make a child Pro until a day or without an end, or take that back. A paid plan is untouched. */
export async function setPro(input: SetProInput): Promise<ActionResult> {
  const parsed = setProSchema.safeParse(input);
  if (!parsed.success) return badRequest;
  const { childId, pro, reason, endsAt } = parsed.data;
  try {
    const { supabase } = await staffClient(['admin']);
    const body = { kid_id: childId, pro, reason, ends_at: endsAt };
    await callFunction(supabase, 'billing-grant', body, billingGrantResponse);
    refresh();
    return ok(undefined);
  } catch (error) {
    return failureOf(error);
  }
}
