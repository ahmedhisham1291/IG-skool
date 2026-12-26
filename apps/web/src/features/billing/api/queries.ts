// The read behind the parent's Plan page: billing-state, with the parent's own session.
import 'server-only';
import { AppError, billingStateResponse } from '@ig-skool/shared';

import { parentClient } from '@/lib/data/parent-client';
import { callFunction } from '@/lib/supabase/functions';

/** Whether everything is free for every family now (`app_settings.free_period`). */
export async function isFreeNow(): Promise<boolean> {
  const { supabase } = await parentClient();
  const state = await callFunction(supabase, 'billing-state', {}, billingStateResponse);
  if (state.role !== 'parent') throw new AppError('forbidden');
  return state.free_period;
}
