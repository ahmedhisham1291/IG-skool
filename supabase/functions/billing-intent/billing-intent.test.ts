import assert from 'node:assert/strict';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { call, IDS, KID1_SESSION, setup, type TestEnv } from '../_shared/testing/fakes.ts';
import { addKids } from '../_shared/testing/web_billing_flow.ts';
import { spec } from './logic.ts';

const BODY = { kid_ids: [IDS.kid1, IDS.kid2], billing_interval: 'month', provider: 'web' };
const PARENT2 = { kid_ids: [IDS.kid3], billing_interval: 'month', provider: 'web' };
const KID1 = `kid1:session:${KID1_SESSION}`;

abuseTests({
  spec,
  body: BODY,
  goodToken: 'parent1:aal2',
  weakToken: 'parent1:aal1',
  wrongRoleTokens: [KID1, 'teacher:aal2', 'editor:aal2', 'admin:aal2'],
});

function onSale(): TestEnv {
  const env = setup({ webPayments: true });
  env.webBilling.activatePlans();
  return env;
}

Deno.test('billing-intent: today nothing is on sale and nothing is written', async () => {
  // As on the hosted projects: no web provider set up, the plans inactive.
  const off = setup();
  const a = await call(spec, off, 'parent1:aal2', BODY);
  assert.equal(a.body.error?.code, 'not_configured');
  const inactive = setup({ webPayments: true });
  const b = await call(spec, inactive, 'parent1:aal2', BODY);
  assert.equal(b.body.error?.code, 'feature_off');
  const apple = await call(spec, onSale(), 'parent1:aal2', { ...BODY, provider: 'apple' });
  assert.equal(apple.body.error?.code, 'not_configured');
  for (const env of [off, inactive]) {
    assert.equal(env.webBilling.intents.size, 0);
    assert.equal(env.world.auditLog.length, 0);
  }
});

Deno.test(
  'billing-intent: the amount comes from the plan, the family from the session',
  async () => {
    const env = onSale();
    const res = await call(spec, env, 'parent1:aal2', BODY);
    assert.equal(res.status, 200);
    assert.equal(res.body.data?.amount_cents, 100000);
    assert.equal(res.body.data?.currency, 'EGP');
    assert.equal(res.body.data?.level, 2);
    const intent = env.webBilling.intents.get(String(res.body.data?.intent_id));
    assert.equal(intent?.parent_id, IDS.parent1);
    assert.equal(intent?.amount_cents, 100000);
    assert.equal(intent?.provider, 'mock');
    assert.equal(Date.parse(String(intent?.expires_at)) - env.world.clock.getTime(), 30 * 60_000);
    assert.deepEqual(
      env.world.auditLog.map((e) => [e.action, e.actor_id]),
      [['billing.intent', IDS.parent1]],
    );
  },
);

Deno.test('billing-intent: the number of kids chosen is the plan, up to 10', async () => {
  const env = onSale();
  const one = { ...BODY, kid_ids: [IDS.kid2], billing_interval: 'year' };
  const res = await call(spec, env, 'parent1:aal2', one);
  assert.equal(res.body.data?.plan_code, 'pro1.yearly');
  assert.equal(res.body.data?.amount_cents, 500000);
  const intent = env.webBilling.intents.get(String(res.body.data?.intent_id));
  assert.deepEqual(intent?.kid_ids, [IDS.kid2]);
  const all = [IDS.kid1, IDS.kid2, ...addKids(env, 8)];
  const ten = await call(spec, env, 'parent1:aal2', { ...BODY, kid_ids: all });
  assert.equal(ten.body.data?.plan_code, 'pro10.monthly');
  assert.equal(ten.body.data?.amount_cents, 500000);
});

Deno.test('billing-intent: only own kids, each once, and never a plan or a price', async () => {
  const env = onSale();
  const other = await call(spec, env, 'parent1:aal2', {
    ...BODY,
    kid_ids: [IDS.kid1, IDS.kid3],
  });
  assert.equal(other.body.error?.code, 'not_found');
  for (const body of [
    { ...BODY, kid_ids: [] },
    { ...BODY, kid_ids: [IDS.kid1, IDS.kid1] },
    { ...BODY, kid_ids: Array.from({ length: 11 }, () => crypto.randomUUID()) },
    { ...BODY, plan_code: 'pro1.monthly' },
    { ...BODY, amount_cents: 1 },
  ]) {
    assert.equal((await call(spec, env, 'parent1:aal2', body)).body.error?.code, 'bad_request');
  }
  assert.equal(env.webBilling.intents.size, 0);
});

Deno.test('billing-intent: one Pro per family, on one route', async () => {
  const env = onSale();
  const sub = {
    id: '30000000-0000-4000-8000-0000000000f1',
    parent_id: IDS.parent1,
    plan_id: env.webBilling.plans[2].id,
    pending_plan_id: null,
    provider_ref: 'an apple original transaction',
    status: 'active',
    auto_renew: true,
    current_period_end: '2027-01-06T12:00:00Z',
    created: 0,
  };
  env.webBilling.subs.push({ ...sub, provider: 'apple' });
  const apple = await call(spec, env, 'parent1:aal2', BODY);
  assert.equal(apple.body.error?.code, 'plan_elsewhere');
  env.webBilling.subs = [{ ...sub, provider: 'mock' }];
  const twice = await call(spec, env, 'parent1:aal2', BODY);
  assert.equal(twice.body.error?.code, 'conflict');
  env.webBilling.subs[0].status = 'cancelled';
  const stillRunning = await call(spec, env, 'parent1:aal2', BODY);
  assert.equal(stillRunning.body.error?.code, 'conflict');
  const otherFamily = await call(spec, env, 'parent2:aal2', PARENT2);
  assert.equal(otherFamily.status, 200);
});

Deno.test(
  'billing-intent: a repeated call makes a new intent and counts against the limit',
  async () => {
    const env = onSale();
    const a = await call(spec, env, 'parent1:aal2', BODY);
    const b = await call(spec, env, 'parent1:aal2', BODY);
    assert.notEqual(a.body.data?.intent_id, b.body.data?.intent_id);
    assert.equal(await env.world.rateLimitCount(`fn:billing-intent:${IDS.parent1}:3600`), 2);
  },
);
