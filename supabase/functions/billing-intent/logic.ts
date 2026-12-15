// billing-intent (adr 0085, design 8.5): a parent's intent to buy a Pro plan, valid 30 minutes.
// The family comes from the session; the plan from its code, its amount from the database. The
// level must cover every kid, a family of more than 3 kids buys nothing, and a family whose Pro
// still runs (on any route) changes it instead. The Apple route answers not_configured until P5.
import { AppError, INTENT_MINUTES, purchaseRefusal } from '@ig-skool/shared';
import type { z } from 'zod';
import { audit } from '../_shared/audit.ts';
import type { FunctionSpec } from '../_shared/handler.ts';
import { familyKids, refuseOtherRoute, sellablePlan, webRoute } from '../_shared/web_route.ts';
import { input, type output } from './schema.ts';

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'billing-intent',
  guard: { roles: ['parent'] },
  input,
  rateLimit: [{ max: 20, windowS: 3600 }],
  async run(ctx, body) {
    if (body.provider === 'apple') {
      throw new AppError('not_configured', 'Apple purchases are not set up.');
    }
    const route = webRoute(ctx);
    const plan = await sellablePlan(ctx, { code: body.plan_code });
    const refusal = purchaseRefusal(await familyKids(ctx), plan.level);
    if (refusal) throw new AppError(refusal);
    const sub = await ctx.webBilling.coveringSubscription(ctx.caller.id);
    refuseOtherRoute(ctx, sub);
    if (sub) throw new AppError('conflict', 'The family already has Pro; change it instead.');

    const intent = await ctx.webBilling.createIntent({
      parent_id: ctx.caller.id,
      plan_id: plan.id,
      provider: route.provider.id,
      kind: 'new',
      amount_cents: plan.price_cents,
      subscription_id: null,
      expires_at: new Date(ctx.now().getTime() + INTENT_MINUTES * 60_000).toISOString(),
    });
    await audit(ctx.store, ctx.caller, 'billing.intent', 'billing_intents', intent.id, {
      plan: plan.code,
      provider: route.provider.id,
    });
    return {
      intent_id: intent.id,
      expires_at: intent.expires_at,
      plan_code: plan.code,
      level: plan.level,
      billing_interval: plan.billing_interval,
      amount_cents: plan.price_cents,
      currency: plan.currency,
    };
  },
};
