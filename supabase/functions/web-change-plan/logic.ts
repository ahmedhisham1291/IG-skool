// web-change-plan (adr 0085, design 6.1 and 8.5): a change of the family's web Pro. A higher
// level in the same period is charged now (the unused part of the period, computed here from the
// database's prices) and applied when the provider confirms the charge, keeping the renewal date.
// A lower level or another period waits for the renewal; choosing the current plan takes a
// waiting change back. The target must cover every kid.
import { AppError, planChange, prorateUpgrade, INTENT_MINUTES } from '@ig-skool/shared';
import type { z } from 'zod';
import { audit } from '../_shared/audit.ts';
import type { Ctx, FunctionSpec } from '../_shared/handler.ts';
import type { SubscriptionRow } from '../_shared/web_billing_ports.ts';
import { providerTransaction } from '../_shared/web_payment.ts';
import {
  familyKids,
  refuseOtherRoute,
  type SellablePlan,
  sellablePlan,
  webRoute,
} from '../_shared/web_route.ts';
import { input, type output } from './schema.ts';

type Answer = z.infer<typeof output>;

async function upgradeNow(
  ctx: Ctx,
  sub: SubscriptionRow & { provider_ref: string; current_period_end: string },
  from: SellablePlan,
  to: SellablePlan,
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
  const intent = await ctx.webBilling.createIntent({
    parent_id: ctx.caller.id,
    plan_id: to.id,
    provider: route.provider.id,
    kind: 'upgrade',
    amount_cents: amount,
    subscription_id: sub.id,
    expires_at: new Date(ctx.now().getTime() + INTENT_MINUTES * 60_000).toISOString(),
  });
  const txn = providerTransaction.parse(
    await route.provider.chargeUpgrade({
      subscriptionRef: sub.provider_ref,
      reference: intent.id,
      planCode: to.code,
      amountCents: amount,
      currency: to.currency,
    }),
  );
  if (txn.status !== 'succeeded') throw new AppError('conflict', 'The charge did not go through.');
  const result = await ctx.webBilling.apply(
    route.provider.id,
    `charge:${txn.ref}`,
    route.environment,
    txn,
  );
  if (result !== 'applied' && result !== 'duplicate') {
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

export const spec: FunctionSpec<typeof input, Answer> = {
  name: 'web-change-plan',
  guard: { roles: ['parent'] },
  input,
  rateLimit: [{ max: 10, windowS: 3600 }],
  async run(ctx, body) {
    const route = webRoute(ctx);
    const sub = await ctx.webBilling.coveringSubscription(ctx.caller.id);
    if (!sub) throw new AppError('not_found', 'The family has no plan to change.');
    refuseOtherRoute(ctx, sub);
    if (!['active', 'in_grace', 'billing_retry'].includes(sub.status) || !sub.auto_renew) {
      throw new AppError('conflict', 'A cancelled plan cannot be changed.');
    }
    if (!sub.provider_ref || !sub.current_period_end) throw new AppError('conflict');
    const live = {
      ...sub,
      provider_ref: sub.provider_ref,
      current_period_end: sub.current_period_end,
    };
    const current = await ctx.webBilling.plan({ id: sub.plan_id });
    const pending = sub.pending_plan_id
      ? await ctx.webBilling.plan({ id: sub.pending_plan_id })
      : null;
    if (!current || current.level === null) throw new AppError('conflict');
    const from: SellablePlan = { ...current, level: current.level };
    const to = await sellablePlan(ctx, { code: body.plan_code });
    const decision = planChange(
      { code: from.code, level: from.level, interval: from.billing_interval },
      pending?.code ?? null,
      { code: to.code, level: to.level, interval: to.billing_interval },
      await familyKids(ctx),
    );
    if (decision.kind === 'refused') throw new AppError(decision.code);

    let answer: Answer;
    if (decision.kind === 'upgrade_now') {
      answer = await upgradeNow(ctx, live, from, to);
    } else {
      const renewAt = decision.kind === 'clear_pending' ? from : to;
      await route.provider.scheduleChange({
        subscriptionRef: live.provider_ref,
        planCode: renewAt.code,
        amountCents: renewAt.price_cents,
        currency: renewAt.currency,
      });
      const done = await ctx.webBilling.schedule(ctx.caller.id, sub.id, {
        action: 'pending',
        planId: renewAt.id,
      });
      if (done !== 'applied') throw new AppError('conflict');
      answer = {
        change: decision.kind === 'clear_pending' ? 'pending_cleared' : 'at_renewal',
        level: from.level,
        pending_level: decision.kind === 'clear_pending' ? null : to.level,
        renews_at: live.current_period_end,
        charged_cents: 0,
      };
    }
    await audit(ctx.store, ctx.caller, 'billing.web_change', 'subscriptions', sub.id, {
      from: from.code,
      to: to.code,
      change: answer.change,
      charged_cents: answer.charged_cents,
    });
    return answer;
  },
};
