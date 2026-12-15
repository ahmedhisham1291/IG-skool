// The web payment route end to end in the Deno tests: buy a plan as a parent through
// billing-intent, web-checkout, the mock checkout and the signed webhook (adr 0085).
import assert from 'node:assert/strict';
import { spec as intentSpec } from '../../billing-intent/logic.ts';
import { spec as checkoutSpec } from '../../web-checkout/logic.ts';
import { createWebhookHandler } from '../../web-billing-webhook/logic.ts';
import type { ProviderTransaction } from '../web_payment.ts';
import { MOCK_SIGNATURE_HEADER } from '../web_payment_mock.ts';
import { type Answer, call, PANEL_ORIGIN, type TestEnv } from './fakes.ts';

let eventSeq = 0;

/** Posts a webhook to web-billing-webhook, signed by the mock provider unless `signature` is given. */
export async function postWebhook(
  env: TestEnv,
  transactionRef: string,
  init: { eventId?: string; createdAt?: Date; signature?: string | null; raw?: string } = {},
): Promise<Answer> {
  eventSeq += 1;
  const signed = await env.provider.webhook({
    event_id: init.eventId ?? `mock-event-${eventSeq}`,
    transaction_ref: transactionRef,
    created_at: (init.createdAt ?? env.world.clock).toISOString(),
  });
  const raw = init.raw ?? signed.raw;
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  const signature = init.signature === undefined ? signed.signature : init.signature;
  if (signature !== null) headers[MOCK_SIGNATURE_HEADER] = signature;
  const handler = createWebhookHandler(() => ({
    webPayments: env.deps.webPayments,
    webBilling: env.deps.webBilling,
    store: env.deps.store,
    now: env.deps.now,
    log: env.deps.log,
  }));
  const res = await handler(
    new Request('http://localhost/fn', { method: 'POST', headers, body: raw }),
  );
  return { status: res.status, body: await res.json() };
}

/** An intent and its checkout for `planCode`; the intent id. */
export async function startCheckout(
  env: TestEnv,
  token: string,
  planCode: string,
): Promise<string> {
  const intent = await call(intentSpec, env, token, { plan_code: planCode, provider: 'web' });
  assert.equal(intent.status, 200, JSON.stringify(intent.body));
  const intentId = String(intent.body.data?.intent_id);
  const checkout = await call(checkoutSpec, env, token, {
    intent_id: intentId,
    return_url: `${PANEL_ORIGIN}/plans/done`,
  });
  assert.equal(checkout.status, 200, JSON.stringify(checkout.body));
  return intentId;
}

/** Buys `planCode` for the token's family and delivers the provider's webhook; the payment. */
export async function buy(
  env: TestEnv,
  token: string,
  planCode: string,
): Promise<ProviderTransaction> {
  const intentId = await startCheckout(env, token, planCode);
  const txn = env.provider.pay(intentId);
  const hook = await postWebhook(env, txn.ref);
  assert.equal(hook.body.data?.result, 'applied', JSON.stringify(hook.body));
  return txn;
}
