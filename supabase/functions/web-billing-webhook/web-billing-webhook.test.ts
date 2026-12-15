import assert from 'node:assert/strict';
import { IDS, setup, type TestEnv } from '../_shared/testing/fakes.ts';
import { buy, postWebhook, startCheckout } from '../_shared/testing/web_billing_flow.ts';
import { createWebhookHandler } from './logic.ts';
import { MAX_WEBHOOK_BYTES } from './schema.ts';
import { CHUNK_BYTES, countedStream, streamedPost } from '../_shared/testing/streams.ts';

const HOUR = 60 * 60 * 1000;

function onSale(): TestEnv {
  const env = setup({ webPayments: true });
  env.webBilling.activatePlans();
  return env;
}

Deno.test('web-billing-webhook: a paid checkout starts the family subscription', async () => {
  const env = onSale();
  const txn = await buy(env, 'parent1:aal2', 'pro2.monthly');
  const [sub] = env.webBilling.subs;
  assert.equal(sub.parent_id, IDS.parent1);
  assert.equal(sub.status, 'active');
  assert.equal(sub.provider_ref, txn.subscription_ref);
  assert.equal(sub.plan_id, env.webBilling.plans.find((p) => p.code === 'pro2.monthly')?.id);
  assert.equal(sub.current_period_end, '2027-01-06T12:00:00.000Z');
  assert.deepEqual(
    env.webBilling.payments_.map((p) => [p.ref, p.kind, p.amount_cents]),
    [[txn.ref, 'first', 100000]],
  );
});

Deno.test('web-billing-webhook: today it answers not_configured and reads nothing', async () => {
  const env = setup();
  const res = await postWebhook(env, 'mock-txn-1');
  assert.equal(res.status, 503);
  assert.equal(res.body.error?.code, 'not_configured');
  assert.equal(env.webBilling.events.size, 0);
});

Deno.test('web-billing-webhook: a forged or missing signature changes nothing', async () => {
  const env = onSale();
  const intentId = await startCheckout(env, 'parent1:aal2', 'pro2.monthly');
  const txn = env.provider.pay(intentId);
  const forged = await postWebhook(env, txn.ref, { signature: 'ab'.repeat(64) });
  assert.equal(forged.status, 401);
  const missing = await postWebhook(env, txn.ref, { signature: null });
  assert.equal(missing.status, 401);
  // A valid signature of another body does not cover this one.
  const other = await env.provider.webhook({
    event_id: 'another event',
    transaction_ref: 'mock-txn-999',
    created_at: env.world.clock.toISOString(),
  });
  const swapped = await postWebhook(env, txn.ref, { signature: other.signature });
  assert.equal(swapped.status, 401);
  const garbage = await postWebhook(env, txn.ref, { raw: 'not json at all' });
  assert.equal(garbage.status, 401);
  assert.equal(env.webBilling.events.size, 0);
  assert.equal(env.webBilling.subs.length, 0);
});

Deno.test('web-billing-webhook: a stale or future signed time is refused', async () => {
  const env = onSale();
  const intentId = await startCheckout(env, 'parent1:aal2', 'pro2.monthly');
  const txn = env.provider.pay(intentId);
  const now = env.world.clock.getTime();
  const stale = await postWebhook(env, txn.ref, { createdAt: new Date(now - 25 * HOUR) });
  assert.equal(stale.status, 401);
  const future = await postWebhook(env, txn.ref, { createdAt: new Date(now + 10 * 60_000) });
  assert.equal(future.status, 401);
  assert.equal(env.webBilling.subs.length, 0);
  const late = await postWebhook(env, txn.ref, { createdAt: new Date(now - 23 * HOUR) });
  assert.equal(late.body.data?.result, 'applied');
});

Deno.test('web-billing-webhook: a replayed or repeated event is applied once', async () => {
  const env = onSale();
  const intentId = await startCheckout(env, 'parent1:aal2', 'pro2.monthly');
  const txn = env.provider.pay(intentId);
  const first = await postWebhook(env, txn.ref, { eventId: 'event one' });
  const replay = await postWebhook(env, txn.ref, { eventId: 'event one' });
  const again = await postWebhook(env, txn.ref, { eventId: 'event two' });
  assert.deepEqual(
    [first, replay, again].map((r) => r.body.data?.result),
    ['applied', 'duplicate', 'duplicate'],
  );
  assert.equal(env.webBilling.subs.length, 1);
  assert.equal(env.webBilling.payments_.length, 1);
});

Deno.test("web-billing-webhook: the provider's API is the truth, not the webhook", async () => {
  const env = onSale();
  const unknown = await postWebhook(env, 'mock-txn-404');
  assert.deepEqual(unknown.body.data, { handled: false, result: 'unknown' });
  const intentId = await startCheckout(env, 'parent1:aal2', 'pro2.monthly');
  const cheap = env.provider.pay(intentId, { amount_cents: 100 });
  const res = await postWebhook(env, cheap.ref);
  assert.equal(res.body.data?.result, 'mismatch');
  assert.equal(env.webBilling.subs.length, 0);
});

Deno.test('web-billing-webhook: a sandbox payment is refused in production', async () => {
  const env = onSale();
  const intentId = await startCheckout(env, 'parent1:aal2', 'pro2.monthly');
  const txn = env.provider.pay(intentId);
  if (env.deps.webPayments) env.deps.webPayments.environment = 'production';
  const res = await postWebhook(env, txn.ref);
  assert.equal(res.body.data?.result, 'ignored');
  assert.equal(env.webBilling.subs.length, 0);
});

Deno.test('web-billing-webhook: renewals, a failed renewal and a refund', async () => {
  const env = onSale();
  const txn = await buy(env, 'parent1:aal2', 'pro2.monthly');
  const subRef = String(txn.subscription_ref);
  const failed = env.provider.renew(subRef, 100000, false);
  assert.equal((await postWebhook(env, failed.ref)).body.data?.result, 'applied');
  assert.equal(env.webBilling.subs[0].status, 'in_grace');
  const renewed = env.provider.renew(subRef, 100000);
  assert.equal((await postWebhook(env, renewed.ref)).body.data?.result, 'applied');
  assert.equal(env.webBilling.subs[0].status, 'active');
  assert.equal(env.webBilling.subs[0].current_period_end, '2027-02-06T12:00:00.000Z');
  const wrong = env.provider.renew(subRef, 50000);
  assert.equal((await postWebhook(env, wrong.ref)).body.data?.result, 'mismatch');
  await env.provider.refund(renewed.ref, 100000);
  assert.equal((await postWebhook(env, renewed.ref)).body.data?.result, 'applied');
  assert.equal(env.webBilling.subs[0].status, 'refunded');
});

Deno.test('web-billing-webhook: bad method, oversized body and the rate limit', async () => {
  const env = onSale();
  const handler = createWebhookHandler(() => ({
    webPayments: env.deps.webPayments,
    webBilling: env.deps.webBilling,
    store: env.deps.store,
    now: env.deps.now,
    log: env.deps.log,
  }));
  const get = await handler(new Request('http://localhost/fn', { method: 'GET' }));
  assert.equal(get.status, 400);
  const huge = await handler(
    new Request('http://localhost/fn', { method: 'POST', body: 'x'.repeat(MAX_WEBHOOK_BYTES + 1) }),
  );
  assert.equal(huge.status, 400);
  const streamed = countedStream(MAX_WEBHOOK_BYTES * 8);
  assert.equal((await handler(streamedPost(streamed.body))).status, 400);
  assert.ok(
    streamed.pulled() <= MAX_WEBHOOK_BYTES + 2 * CHUNK_BYTES,
    `pulled ${streamed.pulled()}`,
  );
  env.world.rateLimitsExhausted = true;
  const limited = await postWebhook(env, 'mock-txn-1');
  assert.equal(limited.status, 429);
  assert.equal(env.webBilling.events.size, 0);
});
