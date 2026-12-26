// Reads for the parent's Plan page: the family's state from billing-state and the plans on sale
// from the database. No price or plan is written in the code.
import 'server-only';
import {
  AppError,
  BILLING_INTERVALS,
  billingStateResponse,
  isFeatureOn,
  type ParentBillingState,
} from '@ig-skool/shared';
import { z } from 'zod';

import { parentClient } from '@/lib/data/parent-client';
import { getFeatureSwitches } from '@/lib/feature-switches';
import { fromDbError } from '@/lib/results';
import { callFunction } from '@/lib/supabase/functions';
import { planView, type PlanView } from '../model/offer';

const planRow = z
  .object({
    code: z.string(),
    level: z.number().int(),
    billing_interval: z.enum(BILLING_INTERVALS),
    price_cents: z.number().int(),
    currency: z.string(),
  })
  .transform((row) => ({
    code: row.code,
    level: row.level,
    interval: row.billing_interval,
    priceCents: row.price_cents,
    currency: row.currency,
  }));

export interface PlanPage {
  state: ParentBillingState;
  view: PlanView;
}

export async function getPlanPage(): Promise<PlanPage> {
  const { supabase } = await parentClient();
  const [state, switches, plans] = await Promise.all([
    callFunction(supabase, 'billing-state', {}, billingStateResponse),
    getFeatureSwitches(supabase),
    supabase
      .from('plans')
      .select('code, level, billing_interval, price_cents, currency')
      .eq('active', true)
      .not('level', 'is', null)
      .order('level')
      .order('billing_interval'),
  ]);
  if (state.role !== 'parent') throw new AppError('forbidden');
  if (plans.error) throw fromDbError('billing.plans', plans.error);
  const onSale = z.array(planRow).parse(plans.data);
  return { state, view: planView(state, onSale, isFeatureOn(switches, 'payments')) };
}
