// What the parent's Plan page shows and what a choice of kids would do (docs/adr/0127). Pure. The
// rules are the shared ones; the server applies them again and has the last word on every amount.
import {
  planChange,
  planCodeFor,
  prorateUpgrade,
  type BillingInterval,
  type ParentBillingState,
  type PlanChange,
  type ProChoice,
} from '@ig-skool/shared';

/** The price of a plan on sale, by its code. */
export type Prices = Readonly<Record<string, number>>;

export interface PlanKid {
  id: string;
  name: string;
  seat: boolean;
  /** After the waiting change; null when none waits. */
  seatAfter: boolean | null;
  /** Pro given by an admin: this child needs no seat. */
  granted: boolean;
}

export type PlanPage =
  | { kind: 'free' }
  /** Nothing is on sale. */
  | { kind: 'closed' }
  | { kind: 'choose'; kids: PlanKid[]; prices: Prices }
  /** A cancelled plan that still runs; a new one can start after it. */
  | { kind: 'ending'; endsAt: string; names: string[] }
  | { kind: 'elsewhere' }
  | { kind: 'running'; kids: PlanKid[]; prices: Prices; plan: RunningPlan };

export interface RunningPlan {
  seats: number;
  interval: BillingInterval;
  renewsAt: string;
  /** A failed renewal: the provider tries again. */
  paymentFailed: boolean;
  movesLeft: number;
  pending: ProChoice | null;
}

const WEB_ROUTES = ['paymob', 'mock'];

export function planPageOf(state: ParentBillingState, prices: Prices): PlanPage {
  if (state.free_period) return { kind: 'free' };
  const kids = state.kids.map((k) => ({
    id: k.id,
    name: k.first_name ?? '',
    seat: k.seat,
    seatAfter: k.seat_after,
    granted: k.access === 'grant',
  }));
  if (state.level > 0 && state.billing_interval && state.renews_at) {
    if (!state.route || !WEB_ROUTES.includes(state.route)) return { kind: 'elsewhere' };
    const plan: RunningPlan = {
      seats: state.level,
      interval: state.billing_interval,
      renewsAt: state.renews_at,
      paymentFailed: state.status !== 'active',
      movesLeft: state.moves_left,
      pending: state.pending_interval
        ? {
            interval: state.pending_interval,
            kids: kids.filter((k) => k.seatAfter).map((k) => k.id),
          }
        : null,
    };
    return { kind: 'running', kids, prices, plan };
  }
  const paid = state.kids.filter((k) => k.access === 'pro');
  const endsAt = paid
    .flatMap((k) => k.access_ends_at ?? [])
    .sort()
    .at(-1);
  if (endsAt) return { kind: 'ending', endsAt, names: paid.map((k) => k.first_name ?? '') };
  return Object.keys(prices).length === 0 ? { kind: 'closed' } : { kind: 'choose', kids, prices };
}

/** The price of Pro for the chosen kids; null when that plan is not on sale. */
export function priceOf(choice: ProChoice, prices: Prices): number | null {
  if (choice.kids.length === 0) return null;
  return prices[planCodeFor(choice.kids.length, choice.interval)] ?? null;
}

export interface ChangePreview {
  kind: PlanChange['kind'];
  /** Charged at once for an upgrade: the server's own sum, to the minute. */
  nowCents: number;
  /** What each renewal costs after the change. */
  renewalCents: number | null;
  /** The kids who lose Pro at once: each counts as a move. */
  moves: number;
}

/** What saving `choice` would do to the plan that runs. */
export function previewChange(
  plan: RunningPlan,
  kids: readonly PlanKid[],
  choice: ProChoice,
  prices: Prices,
  now: Date,
): ChangePreview {
  const seated = kids.filter((k) => k.seat).map((k) => k.id);
  const { kind } = planChange(
    { interval: plan.interval, kids: seated, seats: plan.seats },
    plan.pending,
    choice,
  );
  const current = prices[planCodeFor(plan.seats, plan.interval)] ?? null;
  const target = priceOf(choice, prices);
  const keepsPlan = kind === 'kids_now' || kind === 'clear_pending' || kind === 'refused';
  const nowCents =
    kind === 'upgrade_now' && current !== null && target !== null
      ? prorateUpgrade({
          fromPriceCents: current,
          toPriceCents: target,
          interval: plan.interval,
          periodEnd: new Date(plan.renewsAt),
          now,
        })
      : 0;
  const moves = kind === 'kids_now' ? seated.filter((id) => !choice.kids.includes(id)).length : 0;
  return { kind, nowCents, renewalCents: keepsPlan ? current : target, moves };
}
