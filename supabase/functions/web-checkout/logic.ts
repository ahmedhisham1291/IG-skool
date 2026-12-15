// web-checkout (adr 0085, design 8.5): the provider's hosted checkout for the parent's own
// unused, unexpired intent. The amount and plan come from the intent and the plans table, never
// from the request; the return address must be on the web panel's origin. The rules of
// billing-intent are checked again, because the family may have changed since.
import { AppError, purchaseRefusal } from '@ig-skool/shared';
import type { z } from 'zod';
import { audit } from '../_shared/audit.ts';
import type { FunctionSpec } from '../_shared/handler.ts';
import { familyKids, refuseOtherRoute, sellablePlan, webRoute } from '../_shared/web_route.ts';
import { input, type output } from './schema.ts';

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'web-checkout',
  guard: { roles: ['parent'] },
  input,
  rateLimit: [{ max: 20, windowS: 3600 }],
  async run(ctx, body) {
    const route = webRoute(ctx);
    let returnUrl: URL;
    try {
      returnUrl = new URL(body.return_url);
    } catch {
      throw new AppError('bad_request', 'Check these fields: return_url.');
    }
    if (returnUrl.origin !== route.returnOrigin) {
      throw new AppError('bad_request', 'Check these fields: return_url.');
    }
    const intent = await ctx.webBilling.intent(body.intent_id);
    // Another family's intent is answered as a missing one.
    if (!intent || intent.parent_id !== ctx.caller.id || intent.kind !== 'new') {
      throw new AppError('not_found');
    }
    if (intent.provider !== route.provider.id || intent.amount_cents === null) {
      throw new AppError('not_found');
    }
    if (intent.used_at || Date.parse(intent.expires_at) <= ctx.now().getTime()) {
      throw new AppError('conflict', 'This intent is used or expired; start again.');
    }
    const plan = await sellablePlan(ctx, { id: intent.plan_id });
    if (plan.price_cents !== intent.amount_cents) {
      throw new AppError('conflict', 'The price has changed; start again.');
    }
    const refusal = purchaseRefusal(await familyKids(ctx), plan.level);
    if (refusal) throw new AppError(refusal);
    const sub = await ctx.webBilling.coveringSubscription(ctx.caller.id);
    refuseOtherRoute(ctx, sub);
    if (sub) throw new AppError('conflict', 'The family already has Pro; change it instead.');

    const checkout = await route.provider.createCheckout({
      reference: intent.id,
      planCode: plan.code,
      interval: plan.billing_interval,
      amountCents: intent.amount_cents,
      currency: plan.currency,
      returnUrl: returnUrl.toString(),
    });
    await audit(ctx.store, ctx.caller, 'billing.web_checkout', 'billing_intents', intent.id, {
      plan: plan.code,
      provider: route.provider.id,
    });
    return { checkout_url: checkout.url };
  },
};
