// The read behind the parent's Plan page: billing-state and the plans on sale, with the parent's
// own session. A parent reads active plans only (RLS), so with none on sale nothing can be bought.
import 'server-only';
import { AppError, billingStateResponse } from '@ig-skool/shared';

import { parentClient } from '@/lib/data/parent-client';
import { fromDbError } from '@/lib/results';
import { callFunction } from '@/lib/supabase/functions';
import { planPageOf, type PlanPage } from '../model/plan';

export async function getPlanPage(): Promise<PlanPage> {
  const { supabase } = await parentClient();
  const state = await callFunction(supabase, 'billing-state', {}, billingStateResponse);
  if (state.role !== 'parent') throw new AppError('forbidden');
  if (state.free_period) return { kind: 'free' };
  const { data, error } = await supabase
    .from('plans')
    .select('code, price_cents')
    .eq('active', true)
    .not('level', 'is', null);
  if (error) throw fromDbError('plans', error);
  return planPageOf(state, Object.fromEntries(data.map((p) => [p.code, p.price_cents])));
}
