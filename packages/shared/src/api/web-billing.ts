// Web payments (docs/adr/0085, stage P3): the rules of the web route in one place, for
// billing-intent, web-checkout, web-change-plan and web-cancel (and, later, the web panel).
// Pure: the server applies them, and amounts and plans always come from the database, never
// from a client.
import { z } from 'zod';
import { levelNeeded, MAX_PRO_LEVEL } from './billing.ts';

export const BILLING_INTERVALS = ['month', 'year'] as const;
export type BillingInterval = (typeof BILLING_INTERVALS)[number];

/** A purchase intent is valid this long for starting a checkout. */
export const INTENT_MINUTES = 30;
/** A web refund on request: within 14 days of a first payment or a yearly renewal (owner, 07:18). */
export const REFUND_WINDOW_DAYS = 14;

const DAY_MS = 24 * 60 * 60 * 1000;
const timestamp = z.string().min(1).max(64);
const level = z.number().int().min(1).max(MAX_PRO_LEVEL);

/** The six Pro plans: pro1.monthly ... pro3.yearly. */
export const planCode = z.string().regex(/^pro[1-3]\.(monthly|yearly)$/);

// Rules ------------------------------------------------------------------------------------------

export type PurchaseRefusal = 'too_many_kids' | 'level_too_low';

/** A level can be bought only when it covers every kid, and only by a family of at most 3. */
export function purchaseRefusal(kids: number, planLevel: number): PurchaseRefusal | null {
  const needed = levelNeeded(kids);
  if (needed === null) return 'too_many_kids';
  return planLevel < needed ? 'level_too_low' : null;
}

export interface PlanFacts {
  code: string;
  level: number;
  interval: BillingInterval;
}

export type PlanChange =
  | { kind: 'upgrade_now' }
  | { kind: 'at_renewal' }
  | { kind: 'clear_pending' }
  | { kind: 'refused'; code: PurchaseRefusal | 'conflict' };

/**
 * A change of the family's web plan (design 6.1): a higher level in the same period is
 * immediate; a lower level or another period waits for the renewal; choosing the current plan
 * again takes back a waiting change. The target must cover every kid.
 */
export function planChange(
  current: PlanFacts,
  pendingCode: string | null,
  target: PlanFacts,
  kids: number,
): PlanChange {
  const refusal = purchaseRefusal(kids, target.level);
  if (refusal) return { kind: 'refused', code: refusal };
  if (target.code === current.code) {
    return pendingCode ? { kind: 'clear_pending' } : { kind: 'refused', code: 'conflict' };
  }
  if (target.code === pendingCode) return { kind: 'refused', code: 'conflict' };
  if (target.interval === current.interval && target.level > current.level) {
    return { kind: 'upgrade_now' };
  }
  return { kind: 'at_renewal' };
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

/** `apple` is answered not_configured until the Apple stage (P5). */
export const billingIntentRequest = z.strictObject({
  plan_code: planCode,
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

export const webChangePlanRequest = z.strictObject({ plan_code: planCode });
export const webChangePlanResponse = z.object({
  change: z.enum(['upgraded', 'at_renewal', 'pending_cleared']),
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
