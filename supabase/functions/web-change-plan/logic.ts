// web-change-plan (adr 0085, 0127): the parent chooses again which kids have Pro, and the period.
// More kids than are paid for is charged now (the unused part of the period, computed here from
// the database's prices) and applied when the provider confirms the charge, keeping the renewal
// date. Fewer kids or another period waits for the renewal; the current choice takes a waiting
// change back. Other kids inside the plan is free and immediate, at most 2 moves in 30 days.
import {
  AppError,
  type FamilyBillingFacts,
  INTENT_MINUTES,
  planChange,
  planCodeFor,
  type ProChoice,
  prorateUpgrade,
} from '@ig-skool/shared';
import type { z } from 'zod';
import { audit } from '../_shared/audit.ts';
import type { Ctx, FunctionSpec } from '../_shared/handler.ts';
import type { SubscriptionRow } from '../_shared/web_billing_ports.ts';
import { providerTransaction } from '../_shared/web_payment.ts';
import {
  familyOf,
  refuseOtherRoute,
  type SellablePlan,
  sellablePlan,
  webRoute,
} from '../_shared/web_route.ts';
import { input, type output } from './schema.ts';

type Answer = z.infer<typeof output>;

async function upgradeNow(
  ctx: Ctx,
  sub: LiveSubscription,
  from: SellablePlan,
  to: SellablePlan,
  kidIds: string[],
): Promise<Answer> {
  if (sub.status !== 'active') {
    throw new AppError('conflict', 'Settle the last renewal before moving up.');
  }
  const route = webRoute(ctx);
  const amount = prorateUpgrade({
    fromPriceCents: from.price_cents,
    toPriceCents: to.price_cents,
    interval: from.billing_interval,
    periodEnd: new Date(sub.current_period_end),
    now: ctx.now(),
  });
  if (amount === 0)
    throw new AppError('conflict', 'The period is ending; change it after renewal.');
  const intent = await ctx.webBilling.openUpgrade({
    parent_id: ctx.caller.id,
    plan_id: to.id,
    provider: route.provider.id,
    amount_cents: amount,
    kid_ids: kidIds,
    subscription_id: sub.id,
    expires_at: new Date(ctx.now().getTime() + INTENT_MINUTES * 60_000).toISOString(),
  });
  if (!intent) throw new AppError('conflict', 'Another change is being charged.');
  const txn = providerTransaction.parse(
    await route.provider.chargeUpgrade({
      subscriptionRef: sub.provider_ref,
      reference: intent.id,
      planCode: to.code,
      amountCents: amount,
      currency: to.currency,
    }),
  );
  if (txn.status !== 'succeeded') {
    await ctx.webBilling.closeIntent(intent.id);
    throw new AppError('conflict', 'The charge did not go through.');
  }
  const result = await ctx.webBilling.apply(
    route.provider.id,
    `charge:${txn.ref}`,
    route.environment,
    txn,
  );
  if (result !== 'applied' && result !== 'duplicate') {
    // Paid and not applied (the plan changed or was cancelled meanwhile): the money goes back, and
    // a plan that still runs renews as it did.
    await route.provider.refund(txn.ref, amount);
    const now = await ctx.webBilling.coveringSubscription(ctx.caller.id);
    const plan = await ctx.webBilling.plan({ id: now?.pending_plan_id ?? now?.plan_id ?? from.id });
    if (now?.auto_renew && plan) {
      await route.provider.scheduleChange({
        subscriptionRef: sub.provider_ref,
        planCode: plan.code,
        amountCents: plan.price_cents,
        currency: plan.currency,
      });
    }
    throw new AppError('conflict', 'The charge could not be applied.');
  }
  return {
    change: 'upgraded',
    level: to.level,
    pending_level: null,
    renews_at: sub.current_period_end,
    charged_cents: amount,
  };
}

type LiveSubscription = SubscriptionRow & { provider_ref: string; current_period_end: string };

/** The family's own web subscription that can still be changed. */
async function liveSubscription(ctx: Ctx): Promise<LiveSubscription> {
  const sub = await ctx.webBilling.coveringSubscription(ctx.caller.id);
  if (!sub) throw new AppError('not_found', 'The family has no plan to change.');
  refuseOtherRoute(ctx, sub);
  if (!['active', 'in_grace', 'billing_retry'].includes(sub.status) || !sub.auto_renew) {
    throw new AppError('conflict', 'A cancelled plan cannot be changed.');
  }
  if (!sub.provider_ref || !sub.current_period_end) throw new AppError('conflict');
  return { ...sub, provider_ref: sub.provider_ref, current_period_end: sub.current_period_end };
}

/** The change that waits for the renewal, when one does. */
function pendingChoice(facts: FamilyBillingFacts): ProChoice | null {
  const sub = facts.subscription;
  if (!sub?.pending_interval) return null;
  return { interval: sub.pending_interval, kids: sub.pending_kid_ids ?? [] };
}

/** Tells the provider and our record what is charged from the renewal on. */
async function fromRenewal(
  ctx: Ctx,
  sub: LiveSubscription,
  plan: SellablePlan,
  kidIds: string[],
): Promise<void> {
  await webRoute(ctx).provider.scheduleChange({
    subscriptionRef: sub.provider_ref,
    planCode: plan.code,
    amountCents: plan.price_cents,
    currency: plan.currency,
  });
  const done = await ctx.webBilling.schedule(ctx.caller.id, sub.id, {
    action: 'pending',
    planId: plan.id,
    kidIds,
  });
  if (done !== 'applied') throw new AppError('conflict');
}

export const spec: FunctionSpec<typeof input, Answer> = {
  name: 'web-change-plan',
  guard: { roles: ['parent'] },
  input,
  rateLimit: [{ max: 10, windowS: 3600 }],
  async run(ctx, body) {
    webRoute(ctx);
    const sub = await liveSubscription(ctx);
    const facts = await familyOf(ctx, body.kid_ids);
    const current = await ctx.webBilling.plan({ id: sub.plan_id });
    if (!current || current.level === null) throw new AppError('conflict');
    const from: SellablePlan = { ...current, level: current.level };
    const seated = facts.kids.filter((k) => k.seat).map((k) => k.id);
    const pending = sub.pending_plan_id ? pendingChoice(facts) : null;
    const decision = planChange(
      { interval: from.billing_interval, kids: seated, seats: from.level },
      pending,
      { interval: body.billing_interval, kids: body.kid_ids },
    );
    if (decision.kind === 'refused') throw new AppError('conflict');

    const stays: Answer = {
      change: 'pending_cleared',
      level: from.level,
      pending_level: null,
      renews_at: sub.current_period_end,
      charged_cents: 0,
    };
    let answer = stays;
    if (decision.kind === 'kids_now') {
      const done = await ctx.webBilling.setSeats(ctx.caller.id, body.kid_ids);
      if (done === 'moves_used') throw new AppError('seat_moves_used');
      if (done !== 'applied') throw new AppError('conflict');
      // The new choice takes the place of one that waited.
      if (pending) await fromRenewal(ctx, sub, from, seated);
      answer = { ...stays, change: 'kids_changed' };
    } else if (decision.kind === 'clear_pending') {
      await fromRenewal(ctx, sub, from, seated);
    } else {
      const code = planCodeFor(body.kid_ids.length, body.billing_interval);
      const to = await sellablePlan(ctx, { code });
      if (decision.kind === 'upgrade_now') {
        answer = await upgradeNow(ctx, sub, from, to, body.kid_ids);
      } else {
        await fromRenewal(ctx, sub, to, body.kid_ids);
        answer = { ...stays, change: 'at_renewal', pending_level: to.level };
      }
    }
    await audit(ctx.store, ctx.caller, 'billing.web_change', 'subscriptions', sub.id, {
      from: from.code,
      kids: body.kid_ids.length,
      interval: body.billing_interval,
      change: answer.change,
      charged_cents: answer.charged_cents,
    });
    return answer;
  },
};
