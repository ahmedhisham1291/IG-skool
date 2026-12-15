// The checks the parent's web payment functions share (adr 0085, stage P3): the route is set up,
// the plan is on sale, the family's Pro is not on the other route, and the family's size.
import { AppError } from '@ig-skool/shared';
import type { Ctx } from './handler.ts';
import type { PlanRow, SubscriptionRow } from './web_billing_ports.ts';
import type { WebPayments } from './web_payment.ts';

export type SellablePlan = PlanRow & { level: number };

/** The web route, or not_configured while WEB_PAYMENT_PROVIDER is not set up. */
export function webRoute(ctx: Ctx): WebPayments {
  if (!ctx.webPayments) throw new AppError('not_configured', 'Web payments are not set up.');
  return ctx.webPayments;
}

/** A Pro plan the web route may sell now: active, with a level, for any route or this one. */
export async function sellablePlan(
  ctx: Ctx,
  by: { code: string } | { id: string },
): Promise<SellablePlan> {
  const plan = await ctx.webBilling.plan(by);
  const provider = webRoute(ctx).provider.id;
  if (!plan || !plan.active || plan.level === null) {
    throw new AppError('feature_off', 'This plan is not on sale.');
  }
  if (plan.provider !== 'any' && plan.provider !== provider) {
    throw new AppError('feature_off', 'This plan is not on sale here.');
  }
  return { ...plan, level: plan.level };
}

/** Refuses when the family's Pro is held on another route (Apple): one Pro per family. */
export function refuseOtherRoute(ctx: Ctx, sub: SubscriptionRow | null): void {
  if (sub && sub.provider !== webRoute(ctx).provider.id) {
    throw new AppError('plan_elsewhere', "The family's plan is held on another route.");
  }
}

/** The number of the caller's kid profiles; the caller is a parent (the guard checked it). */
export async function familyKids(ctx: Ctx): Promise<number> {
  const facts = await ctx.billing.familyFacts(ctx.caller.id);
  if (!facts) throw new AppError('forbidden');
  return facts.kids.length;
}
