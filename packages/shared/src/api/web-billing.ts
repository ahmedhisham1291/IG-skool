// Web payments (docs/adr/0085, stage P3): the rules of the web route in one place, for
// billing-intent, web-checkout, web-change-plan and web-cancel (and, later, the web panel).
// Pure: the server applies them, and amounts and plans always come from the database, never
// from a client.
import { z } from 'zod';
import { MAX_PRO_LEVEL } from './billing.ts';

export const BILLING_INTERVALS = ['month', 'year'] as const;
export type BillingInterval = (typeof BILLING_INTERVALS)[number];

/** A purchase intent is valid this long for starting a checkout. */
export const INTENT_MINUTES = 30;
/** A web refund on request: within 14 days of a first payment or a yearly renewal (owner, 07:18). */
export const REFUND_WINDOW_DAYS = 14;

const DAY_MS = 24 * 60 * 60 * 1000;
const timestamp = z.string().min(1).max(64);
const level = z.number().int().min(1).max(MAX_PRO_LEVEL);

/** The Pro plans: pro1.monthly ... pro10.yearly, one for each number of kids. */
export const planCode = z.string().regex(/^pro([1-9]|10)\.(monthly|yearly)$/);

/** The plan for a number of kids: the parent chooses kids and a period, never a level. */
export function planCodeFor(kids: number, interval: BillingInterval): string {
  return `pro${kids}.${interval === 'year' ? 'yearly' : 'monthly'}`;
}

// Rules ------------------------------------------------------------------------------------------

/** What the family has or chooses: the kids with Pro, and the period it pays for. */
export interface ProChoice {
  interval: BillingInterval;
  kids: readonly string[];
}

export type PlanChange =
  /** More kids than are paid for: charged now, for the rest of the period. */
  | { kind: 'upgrade_now' }
  /** Fewer kids or another period: from the renewal on. */
  | { kind: 'at_renewal' }
  /** Back to what the family has now: the waiting change is dropped. */
  | { kind: 'clear_pending' }
  /** Other kids inside the plan that is paid, at once; each kid taken off is a move. */
  | { kind: 'kids_now' }
  | { kind: 'refused' };

const sameKids = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((id) => b.includes(id));

/**
 * A change of the family's web Pro (docs/adr/0127). `current.seats` is what is paid, which can be
 * more than the kids who hold a seat. An upgrade only adds kids: taking one off at the same time
 * would hide a move in it.
 */
export function planChange(
  current: ProChoice & { seats: number },
  pending: ProChoice | null,
  target: ProChoice,
): PlanChange {
  const same = (c: ProChoice) => c.interval === target.interval && sameKids(c.kids, target.kids);
  if (target.kids.length === 0 || (pending && same(pending))) return { kind: 'refused' };
  if (same(current) && (pending || target.kids.length === current.seats)) {
    return { kind: pending ? 'clear_pending' : 'refused' };
  }
  if (target.interval !== current.interval) return { kind: 'at_renewal' };
  const added = target.kids.some((id) => !current.kids.includes(id));
  if (target.kids.length > current.seats) {
    const removed = current.kids.some((id) => !target.kids.includes(id));
    return { kind: removed ? 'refused' : 'upgrade_now' };
  }
  return { kind: added ? 'kids_now' : 'at_renewal' };
}

/** `at` moved by whole months or years in UTC, the last day of a shorter month kept (as SQL does). */
export function addInterval(at: Date, interval: BillingInterval, count: number): Date {
  const months = interval === 'year' ? 12 * count : count;
  const y = at.getUTCFullYear();
  const m = at.getUTCMonth() + months;
  const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const out = new Date(at.getTime());
  out.setUTCFullYear(y, m, Math.min(at.getUTCDate(), lastDay));
  return out;
}

/**
 * The charge of an immediate upgrade: the price difference for the unused part of the period,
 * in piasters, at least 1 while any time is left; 0 when the period is over or nothing is owed.
 */
export function prorateUpgrade(p: {
  fromPriceCents: number;
  toPriceCents: number;
  interval: BillingInterval;
  periodEnd: Date;
  now: Date;
}): number {
  const diff = p.toPriceCents - p.fromPriceCents;
  const start = addInterval(p.periodEnd, p.interval, -1).getTime();
  const total = p.periodEnd.getTime() - start;
  const left = Math.min(total, p.periodEnd.getTime() - p.now.getTime());
  if (diff <= 0 || left <= 0) return 0;
  return Math.max(1, Math.round((diff * left) / total));
}

export interface WebPaymentFacts {
  ref: string;
  kind: 'first' | 'renewal' | 'upgrade';
  /** The period of the plan the payment was for. */
  interval: BillingInterval;
  paid_at: string;
  refunded_at: string | null;
  amount_cents: number;
}

/**
 * The payments a refund on request gives back in full: the latest first payment or yearly
 * renewal when it is at most 14 days old, with the upgrades paid after it. Empty when no refund
 * is due (a monthly renewal, an older payment, or one already refunded).
 */
export function refundablePayments(payments: WebPaymentFacts[], now: Date): WebPaymentFacts[] {
  const sorted = [...payments].sort((a, b) => Date.parse(a.paid_at) - Date.parse(b.paid_at));
  const anchor = sorted.filter((p) => p.kind !== 'upgrade').at(-1);
  if (!anchor || anchor.refunded_at !== null) return [];
  if (anchor.kind === 'renewal' && anchor.interval !== 'year') return [];
  const age = now.getTime() - Date.parse(anchor.paid_at);
  if (age < 0 || age > REFUND_WINDOW_DAYS * DAY_MS) return [];
  const later = sorted.filter(
    (p) =>
      p.kind === 'upgrade' &&
      p.refunded_at === null &&
      Date.parse(p.paid_at) >= Date.parse(anchor.paid_at),
  );
  return [anchor, ...later];
}

// Requests and answers ---------------------------------------------------------------------------

const proKids = z
  .array(z.uuid())
  .min(1)
  .max(MAX_PRO_LEVEL)
  .refine((ids) => new Set(ids).size === ids.length);
/** The kids who get Pro and the period; the plan follows from their number (docs/adr/0127). */
const proChoice = { kid_ids: proKids, billing_interval: z.enum(BILLING_INTERVALS) };

/** `apple` is answered not_configured until the Apple stage (P5). */
export const billingIntentRequest = z.strictObject({
  ...proChoice,
  provider: z.enum(['web', 'apple']),
});
export const billingIntentResponse = z.object({
  intent_id: z.uuid(),
  expires_at: timestamp,
  plan_code: planCode,
  level,
  billing_interval: z.enum(BILLING_INTERVALS),
  amount_cents: z.number().int().positive(),
  currency: z.string().length(3),
});
export type BillingIntentResponse = z.infer<typeof billingIntentResponse>;

export const webCheckoutRequest = z.strictObject({
  intent_id: z.uuid(),
  return_url: z.url().max(2048),
});
export const webCheckoutResponse = z.object({ checkout_url: z.url() });
export type WebCheckoutResponse = z.infer<typeof webCheckoutResponse>;

export const webChangePlanRequest = z.strictObject(proChoice);
export const webChangePlanResponse = z.object({
  change: z.enum(['upgraded', 'at_renewal', 'pending_cleared', 'kids_changed']),
  level,
  pending_level: level.nullable(),
  renews_at: timestamp.nullable(),
  charged_cents: z.number().int().min(0),
});
export type WebChangePlanResponse = z.infer<typeof webChangePlanResponse>;

export const webCancelRequest = z.strictObject({ refund: z.boolean().optional() });
export const webCancelResponse = z.object({
  status: z.enum(['cancelled', 'refunded']),
  /** Access to the end of the paid period after a cancel; null after a refund (it ends now). */
  access_ends_at: timestamp.nullable(),
  refunded_cents: z.number().int().min(0),
});
export type WebCancelResponse = z.infer<typeof webCancelResponse>;
