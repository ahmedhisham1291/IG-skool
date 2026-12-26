// billing-intent (adr 0085, design 8.5): a parent's intent to buy Pro for some of their kids, valid
// 30 minutes. The family comes from the session, the plan from the number of kids chosen and its
// amount from the database (adr 0127). A family whose Pro still runs (on any route) changes it
// instead. The Apple route answers not_configured until P5.
import { AppError, INTENT_MINUTES, planCodeFor } from '@ig-skool/shared';
import type { z } from 'zod';
import { audit } from '../_shared/audit.ts';
import type { FunctionSpec } from '../_shared/handler.ts';
import { familyOf, refuseOtherRoute, sellablePlan, webRoute } from '../_shared/web_route.ts';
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
    const code = planCodeFor(body.kid_ids.length, body.billing_interval);
    const plan = await sellablePlan(ctx, { code });
    await familyOf(ctx, body.kid_ids);
    const sub = await ctx.webBilling.coveringSubscription(ctx.caller.id);
    refuseOtherRoute(ctx, sub);
    if (sub) throw new AppError('conflict', 'The family already has Pro; change it instead.');

    const intent = await ctx.webBilling.createIntent({
      parent_id: ctx.caller.id,
      plan_id: plan.id,
      provider: route.provider.id,
      amount_cents: plan.price_cents,
      kid_ids: body.kid_ids,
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
