import assert from 'node:assert/strict';
import { spec as changeSpec } from '../web-change-plan/logic.ts';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { advance, call, KID1_SESSION, setup, type TestEnv } from '../_shared/testing/fakes.ts';
import { addKids, buy, choiceOf, postWebhook } from '../_shared/testing/web_billing_flow.ts';
import { spec } from './logic.ts';

const DAY = 24 * 60 * 60 * 1000;

abuseTests({
  spec,
  body: {},
  goodToken: 'parent1:aal2',
  weakToken: 'parent1:aal1',
  wrongRoleTokens: [`kid1:session:${KID1_SESSION}`, 'teacher:aal2', 'editor:aal2', 'admin:aal2'],
});

async function subscribed(planCode = 'pro2.monthly'): Promise<TestEnv> {
  const env = setup({ webPayments: true });
  env.webBilling.activatePlans();
  await buy(env, 'parent1:aal2', planCode);
  return env;
}

Deno.test('web-cancel: answers not_configured while no provider is set up', async () => {
  const res = await call(spec, setup(), 'parent1:aal2', {});
  assert.equal(res.body.error?.code, 'not_configured');
});

Deno.test('web-cancel: stops the renewals; access runs to the end of the period', async () => {
  const env = await subscribed();
  const res = await call(spec, env, 'parent1:aal2', {});
  assert.deepEqual(res.body.data, {
    status: 'cancelled',
    access_ends_at: '2027-01-06T12:00:00.000Z',
    refunded_cents: 0,
  });
  const [sub] = env.webBilling.subs;
  assert.equal(sub.status, 'cancelled');
  assert.equal(sub.auto_renew, false);
  assert.ok(env.provider.cancelled.has(String(sub.provider_ref)));
  assert.equal(env.world.auditLog.at(-1)?.action, 'billing.web_cancel');
  const again = await call(spec, env, 'parent1:aal2', {});
  assert.equal(again.body.error?.code, 'conflict');
});

Deno.test(
  'web-cancel: a full refund within 14 days of a first payment ends access now',
  async () => {
    const env = await subscribed('pro2.monthly');
    advance(env, 3 * DAY);
    addKids(env, 1);
    const up = await call(
      changeSpec,
      env,
      'parent1:aal2',
      choiceOf(env, 'parent1:aal2', 'pro3.monthly'),
    );
    const charged = Number(up.body.data?.charged_cents);
    advance(env, 10 * DAY);
    const res = await call(spec, env, 'parent1:aal2', { refund: true });
    assert.deepEqual(res.body.data, {
      status: 'refunded',
      access_ends_at: null,
      refunded_cents: 100000 + charged,
    });
    assert.equal(env.webBilling.subs[0].status, 'refunded');
    assert.ok(env.webBilling.payments_.every((p) => p.refunded_at !== null));
    assert.ok([...env.provider.ledger.values()].every((t) => t.status === 'refunded'));
    // The provider's refund webhooks that follow change nothing.
    for (const p of env.webBilling.payments_) {
      assert.equal((await postWebhook(env, p.ref)).body.data?.result, 'duplicate');
    }
    const twice = await call(spec, env, 'parent1:aal2', { refund: true });
    assert.equal(twice.body.error?.code, 'not_found');
  },
);

Deno.test(
  'web-cancel: no refund after 14 days or for a monthly renewal; nothing changes',
  async () => {
    const env = await subscribed('pro2.monthly');
    advance(env, 15 * DAY);
    const late = await call(spec, env, 'parent1:aal2', { refund: true });
    assert.equal(late.body.error?.code, 'refund_closed');
    assert.equal(env.webBilling.subs[0].status, 'active');
    assert.equal(env.provider.cancelled.size, 0);
    const renewal = env.provider.renew(String(env.webBilling.subs[0].provider_ref), 100000);
    await postWebhook(env, renewal.ref);
    const monthly = await call(spec, env, 'parent1:aal2', { refund: true });
    assert.equal(monthly.body.error?.code, 'refund_closed');
  },
);

Deno.test('web-cancel: a yearly renewal may be refunded within 14 days', async () => {
  const env = await subscribed('pro2.yearly');
  advance(env, 365 * DAY);
  const renewal = env.provider.renew(String(env.webBilling.subs[0].provider_ref), 1000000);
  await postWebhook(env, renewal.ref);
  advance(env, 5 * DAY);
  const res = await call(spec, env, 'parent1:aal2', { refund: true });
  assert.equal(res.body.data?.refunded_cents, 1000000);
  const first = env.webBilling.payments_.find((p) => p.kind === 'first');
  assert.equal(first?.refunded_at, null);
});

Deno.test("web-cancel: another family's plan is out of reach", async () => {
  const env = await subscribed();
  const res = await call(spec, env, 'parent2:aal2', { refund: true });
  assert.equal(res.body.error?.code, 'not_found');
  assert.equal(env.webBilling.subs[0].status, 'active');
  env.webBilling.subs[0].provider = 'apple';
  const apple = await call(spec, env, 'parent1:aal2', {});
  assert.equal(apple.body.error?.code, 'plan_elsewhere');
});
