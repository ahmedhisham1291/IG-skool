// What the Plan page may offer (docs/adr/0085): a plan is sold on the web only when every lock is
// open. The server checks each of them again; this only decides what is shown.
import { purchaseRefusal, type BillingInterval, type ParentBillingState } from '@ig-skool/shared';

export interface Plan {
  code: string;
  level: number;
  interval: BillingInterval;
  priceCents: number;
  currency: string;
}

export interface PlanOption extends Plan {
  /** Null when the family may buy it. */
  refusal: 'too_many_kids' | 'level_too_low' | null;
}

/**
 * `free`: nothing to pay. `current`: a plan that renews. `ending`: a cancelled plan that still
 * runs. `offer`: plans on sale. `closed`: not free any more, and nothing can be bought here yet.
 */
export type PlanView =
  | { kind: 'free' }
  | { kind: 'current' }
  | { kind: 'ending'; until: string | null }
  | { kind: 'offer'; options: PlanOption[] }
  | { kind: 'closed' };

/** The end of a cancelled plan: billing-state names no level then, but the kids stay covered. */
function endingAt(state: ParentBillingState): string | null | undefined {
  return state.kids.find((kid) => kid.access === 'pro')?.access_ends_at;
}

export function planView(
  state: ParentBillingState,
  plans: readonly Plan[],
  switchOn: boolean,
): PlanView {
  if (state.level > 0) return { kind: 'current' };
  const until = endingAt(state);
  if (until !== undefined) return { kind: 'ending', until };
  if (state.free_period) return { kind: 'free' };
  if (!switchOn || state.web_payments !== true || plans.length === 0) return { kind: 'closed' };
  return {
    kind: 'offer',
    options: plans.map((plan) => ({
      ...plan,
      refusal: purchaseRefusal(state.kids.length, plan.level),
    })),
  };
}

/** 50000 piasters as "EGP 500", with the decimals only when there are any. */
export function formatPrice(cents: number, currency: string): string {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency,
    currencyDisplay: 'code',
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  })
    .format(cents / 100)
    .replace(/\u00a0/g, ' ');
}
