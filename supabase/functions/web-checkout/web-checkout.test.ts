import assert from 'node:assert/strict';
import { spec as intentSpec } from '../billing-intent/logic.ts';
import { abuseTests } from '../_shared/testing/abuse.ts';
import {
  advance,
  call,
  IDS,
  KID1_SESSION,
  PANEL_ORIGIN,
  setup,
  type TestEnv,
} from '../_shared/testing/fakes.ts';
import { spec } from './logic.ts';

const INTENT = '30000000-0000-4000-8000-000000000001';
const RETURN = `${PANEL_ORIGIN}/plans/done`;

abuseTests({
  spec,
  body: { intent_id: INTENT, return_url: RETURN },
  goodToken: 'parent1:aal2',
  weakToken: 'parent1:aal1',
  wrongRoleTokens: [`kid1:session:${KID1_SESSION}`, 'teacher:aal2', 'editor:aal2', 'admin:aal2'],
});

async function withIntent(planCode = 'pro2.monthly'): Promise<{ env: TestEnv; intentId: string }> {
  const env = setup({ webPayments: true });
  env.webBilling.activatePlans();
  const res = await call(intentSpec, env, 'parent1:aal2', { plan_code: planCode, provider: 'web' });
  return { env, intentId: String(res.body.data?.intent_id) };
}

Deno.test('web-checkout: answers not_configured while no provider is set up', async () => {
  const env = setup();
  const res = await call(spec, env, 'parent1:aal2', { intent_id: INTENT, return_url: RETURN });
  assert.equal(res.body.error?.code, 'not_configured');
  assert.equal(env.world.auditLog.length, 0);
});

Deno.test('web-checkout: a checkout for the own intent, at the amount of the plan', async () => {
  const { env, intentId } = await withIntent();
  const res = await call(spec, env, 'parent1:aal2', { intent_id: intentId, return_url: RETURN });
  assert.equal(res.status, 200);
  const url = new URL(String(res.body.data?.checkout_url));
  assert.equal(url.origin, PANEL_ORIGIN);
  assert.equal(url.searchParams.get('mock_checkout'), intentId);
  const checkout = env.provider.checkouts.get(intentId);
  assert.equal(checkout?.amountCents, 100000);
  assert.equal(checkout?.planCode, 'pro2.monthly');
  assert.deepEqual(
    env.world.auditLog.map((e) => e.action),
    ['billing.intent', 'billing.web_checkout'],
  );
});

Deno.test("web-checkout: another family's intent is not found", async () => {
  const { env, intentId } = await withIntent();
  const res = await call(spec, env, 'parent2:aal2', { intent_id: intentId, return_url: RETURN });
  assert.equal(res.body.error?.code, 'not_found');
  assert.equal(env.provider.checkouts.size, 0);
});

Deno.test('web-checkout: returns only to the web panel', async () => {
  const { env, intentId } = await withIntent();
  for (const url of [
    'https://elsewhere.example.test/plans',
    'http://panel.example.test/plans',
    'javascript:alert(1)',
  ]) {
    const res = await call(spec, env, 'parent1:aal2', { intent_id: intentId, return_url: url });
    assert.equal(res.body.error?.code, 'bad_request', url);
  }
  assert.equal(env.provider.checkouts.size, 0);
});

Deno.test('web-checkout: an expired or used intent is refused', async () => {
  const { env, intentId } = await withIntent();
  advance(env, 31 * 60_000);
  const late = await call(spec, env, 'parent1:aal2', { intent_id: intentId, return_url: RETURN });
  assert.equal(late.body.error?.code, 'conflict');
  const fresh = await withIntent();
  const row = fresh.env.webBilling.intents.get(fresh.intentId);
  if (row) row.used_at = fresh.env.world.clock.toISOString();
  const used = await call(spec, fresh.env, 'parent1:aal2', {
    intent_id: fresh.intentId,
    return_url: RETURN,
  });
  assert.equal(used.body.error?.code, 'conflict');
});

Deno.test('web-checkout: the family rules are checked again', async () => {
  const { env, intentId } = await withIntent();
  env.world.profiles.set('10000000-0000-4000-8000-0000000000a1', {
    id: '10000000-0000-4000-8000-0000000000a1',
    role: 'kid',
    display_name: 'Third',
    username: 'third_kid',
    parent_id: IDS.parent1,
    deactivated_at: null,
    school_year: 7,
  });
  const res = await call(spec, env, 'parent1:aal2', { intent_id: intentId, return_url: RETURN });
  assert.equal(res.body.error?.code, 'level_too_low');
  const off = await withIntent();
  const offPlan = off.env.webBilling.plans.find((p) => p.code === 'pro2.monthly');
  if (offPlan) offPlan.active = false;
  const withdrawn = await call(spec, off.env, 'parent1:aal2', {
    intent_id: off.intentId,
    return_url: RETURN,
  });
  assert.equal(withdrawn.body.error?.code, 'feature_off');
});

Deno.test('web-checkout: a repeated call gives the same checkout and is counted', async () => {
  const { env, intentId } = await withIntent();
  const body = { intent_id: intentId, return_url: RETURN };
  const a = await call(spec, env, 'parent1:aal2', body);
  const b = await call(spec, env, 'parent1:aal2', body);
  assert.equal(a.body.data?.checkout_url, b.body.data?.checkout_url);
  assert.equal(env.provider.checkouts.size, 1);
  assert.equal(await env.world.rateLimitCount(`fn:web-checkout:${IDS.parent1}:3600`), 2);
});
