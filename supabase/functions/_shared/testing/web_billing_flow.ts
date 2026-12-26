// The web payment route end to end in the Deno tests: buy a plan as a parent through
// billing-intent, web-checkout, the mock checkout and the signed webhook (adr 0085).
import assert from 'node:assert/strict';
import { spec as intentSpec } from '../../billing-intent/logic.ts';
import { spec as checkoutSpec } from '../../web-checkout/logic.ts';
import { createWebhookHandler } from '../../web-billing-webhook/logic.ts';
import type { ProviderTransaction } from '../web_payment.ts';
import { MOCK_SIGNATURE_HEADER } from '../web_payment_mock.ts';
import { type Answer, call, IDS, PANEL_ORIGIN, type TestEnv } from './fakes.ts';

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

/** The choice that leads to `planCode`: the first kids of the token's family, as many as it covers. */
export function choiceOf(env: TestEnv, token: string, planCode: string) {
  const parentId = token.startsWith('parent2') ? IDS.parent2 : IDS.parent1;
  const kids = [...env.world.profiles.values()].filter((p) => p.parent_id === parentId);
  const level = Number(/^pro(\d+)\./.exec(planCode)?.[1]);
  assert.ok(kids.length >= level, 'the test family has too few kids');
  return {
    kid_ids: kids.slice(0, level).map((k) => k.id),
    billing_interval: planCode.endsWith('.yearly') ? 'year' : 'month',
  };
}

/** Adds kids to parent1's family, for the bigger plans. */
export function addKids(env: TestEnv, count: number): string[] {
  return Array.from({ length: count }, (_, i) => {
    const id = `10000000-0000-4000-8000-0000000000a${i + 1}`;
    env.world.profiles.set(id, {
      id,
      role: 'kid',
      display_name: 'Extra',
      username: `extra_${i + 1}`,
      parent_id: IDS.parent1,
      deactivated_at: null,
      school_year: 7,
    });
    return id;
  });
}

/** An intent and its checkout for `planCode`; the intent id. */
export async function startCheckout(
  env: TestEnv,
  token: string,
  planCode: string,
): Promise<string> {
  const intent = await call(intentSpec, env, token, {
    ...choiceOf(env, token, planCode),
    provider: 'web',
  });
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
