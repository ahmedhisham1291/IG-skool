// web-cancel (adr 0085, owner's web refund rule of 15 Dec 07:18): stops the renewals of the
// family's web Pro; access continues to the end of the paid period. With `refund`, and only
// within 14 days of a first payment or a yearly renewal, the payments of that period are refunded
// in full and access ends at once. No partial refunds; nothing is refunded after the window.
import { AppError, refundablePayments, type WebPaymentFacts } from '@ig-skool/shared';
import type { z } from 'zod';
import { audit } from '../_shared/audit.ts';
import type { Ctx, FunctionSpec } from '../_shared/handler.ts';
import { providerTransaction } from '../_shared/web_payment.ts';
import { refuseOtherRoute, webRoute } from '../_shared/web_route.ts';
import { input, type output } from './schema.ts';

type Answer = z.infer<typeof output>;

/** Refunds each payment due; one already refunded is not due again, so a retry is safe. */
async function refund(ctx: Ctx, due: WebPaymentFacts[]): Promise<number> {
  const route = webRoute(ctx);
  let refunded = 0;
  for (const payment of due) {
    const txn = providerTransaction.parse(
      await route.provider.refund(payment.ref, payment.amount_cents),
    );
    if (txn.status !== 'refunded') throw new AppError('conflict', 'The refund did not go through.');
    await ctx.webBilling.apply(route.provider.id, `refund:${txn.ref}`, route.environment, txn);
    refunded += payment.amount_cents;
  }
  return refunded;
}

export const spec: FunctionSpec<typeof input, Answer> = {
  name: 'web-cancel',
  guard: { roles: ['parent'] },
  input,
  rateLimit: [{ max: 10, windowS: 3600 }],
  async run(ctx, body) {
    const route = webRoute(ctx);
    const sub = await ctx.webBilling.coveringSubscription(ctx.caller.id);
    if (!sub) throw new AppError('not_found', 'The family has no plan to cancel.');
    refuseOtherRoute(ctx, sub);
    if (!sub.provider_ref) throw new AppError('conflict');
    const wasRenewing = sub.auto_renew && sub.status !== 'cancelled';
    if (!wasRenewing && !body.refund) {
      throw new AppError('conflict', 'The plan is already cancelled.');
    }
    // The refund window is checked before anything changes.
    const due = body.refund
      ? refundablePayments(await ctx.webBilling.payments(sub.id), ctx.now())
      : [];
    if (body.refund && due.length === 0) throw new AppError('refund_closed');
    if (wasRenewing) {
      await route.provider.cancel(sub.provider_ref);
      const done = await ctx.webBilling.schedule(ctx.caller.id, sub.id, { action: 'cancel' });
      if (done !== 'applied') throw new AppError('conflict');
    }
    const refundedCents = body.refund ? await refund(ctx, due) : 0;
    await audit(ctx.store, ctx.caller, 'billing.web_cancel', 'subscriptions', sub.id, {
      refund: body.refund === true,
      refunded_cents: refundedCents,
    });
    return body.refund
      ? { status: 'refunded', access_ends_at: null, refunded_cents: refundedCents }
      : { status: 'cancelled', access_ends_at: sub.current_period_end, refunded_cents: 0 };
  },
};
