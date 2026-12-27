'use server';

// Writes of the parent area (docs/adr/0143). Whose family it is comes from the session, never from
// the input, and the server's own checks decide: create-kid and set_notification_prefs().

import { NOTIFICATIONS_RPC, createKidResponse, setNotificationPrefsArgs } from '@ig-skool/shared';
import { revalidatePath } from 'next/cache';

import { childSchema, toKidFields, type ChildInput } from '@/features/add-child';
import { ROUTES } from '@/lib/access/routes';
import { parentClient } from '@/lib/data/parent-client';
import { failureOf, fromDbError, ok, type ActionResult } from '@/lib/results';
import { callFunction } from '@/lib/supabase/functions';
import { weeklyEmailSchema, type WeeklyEmailInput } from '../model/schemas';

const badRequest = { ok: false as const, code: 'bad_request' as const };

/** Add a child to the signed-in parent's own family, through the app's own function. */
export async function addMyChild(input: ChildInput): Promise<ActionResult> {
  const parsed = childSchema.safeParse(input);
  if (!parsed.success) return badRequest;
  try {
    const { supabase } = await parentClient();
    await callFunction(supabase, 'create-kid', toKidFields(parsed.data), createKidResponse);
    revalidatePath(ROUTES.family, 'layout');
    return ok(undefined);
  } catch (error) {
    return failureOf(error);
  }
}

/** Turn the parent's own weekly email on or off; the push preference is left as it is. */
export async function setWeeklyEmail(input: WeeklyEmailInput): Promise<ActionResult> {
  const parsed = weeklyEmailSchema.safeParse(input);
  if (!parsed.success) return badRequest;
  try {
    const { supabase } = await parentClient();
    const { error } = await supabase.rpc(
      NOTIFICATIONS_RPC.setPrefs,
      setNotificationPrefsArgs.parse({ p_weekly_email: parsed.data.on }),
    );
    if (error) throw fromDbError('parent.weekly_email', error);
    revalidatePath(ROUTES.parentSettings);
    return ok(undefined);
  } catch (error) {
    return failureOf(error);
  }
}
