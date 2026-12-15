import assert from 'node:assert/strict';
import { prorateUpgrade } from '@ig-skool/shared';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { advance, call, IDS, KID1_SESSION, setup, type TestEnv } from '../_shared/testing/fakes.ts';
import { buy, postWebhook } from '../_shared/testing/web_billing_flow.ts';
import { spec } from './logic.ts';

const DAY = 24 * 60 * 60 * 1000;

abuseTests({
  spec,
  body: { plan_code: 'pro3.monthly' },
  goodToken: 'parent1:aal2',
  weakToken: 'parent1:aal1',
  wrongRoleTokens: [`kid1:session:${KID1_SESSION}`, 'teacher:aal2', 'editor:aal2', 'admin:aal2'],
});

async function subscribed(planCode: string): Promise<TestEnv> {
  const env = setup({ webPayments: true });
  env.webBilling.activatePlans();
  await buy(env, 'parent1:aal2', planCode);
  return env;
}

const planId = (env: TestEnv, code: string) =>
  env.webBilling.plans.find((p) => p.code === code)?.id;

Deno.test('web-change-plan: answers not_configured while no provider is set up', async () => {
  const env = setup();
  const res = await call(spec, env, 'parent1:aal2', { plan_code: 'pro3.monthly' });
  assert.equal(res.body.error?.code, 'not_configured');
});

Deno.test('web-change-plan: moving up is charged for the rest of the period, now', async () => {
  const env = await subscribed('pro2.monthly');
  advance(env, 10 * DAY);
  const res = await call(spec, env, 'parent1:aal2', { plan_code: 'pro3.monthly' });
  assert.equal(res.status, 200, JSON.stringify(res.body));
  const expected = prorateUpgrade({
    fromPriceCents: 100000,
    toPriceCents: 150000,
    interval: 'month',
    periodEnd: new Date('2027-01-06T12:00:00Z'),
    now: env.world.clock,
  });
  assert.equal(res.body.data?.charged_cents, expected);
  assert.equal(res.body.data?.change, 'upgraded');
  assert.equal(res.body.data?.level, 3);
  const [sub] = env.webBilling.subs;
  assert.equal(sub.plan_id, planId(env, 'pro3.monthly'));
  assert.equal(sub.current_period_end, '2027-01-06T12:00:00.000Z');
  const upgrade = env.webBilling.payments_.at(-1);
  assert.equal(upgrade?.kind, 'upgrade');
  assert.equal(upgrade?.amount_cents, expected);
  // The provider's later webhook about the same charge changes nothing.
  const hook = await postWebhook(env, String(upgrade?.ref));
  assert.equal(hook.body.data?.result, 'duplicate');
  assert.equal(env.world.auditLog.at(-1)?.action, 'billing.web_change');
});

Deno.test('web-change-plan: a declined charge changes nothing', async () => {
  const env = await subscribed('pro2.monthly');
  env.provider.declineNext = true;
  const res = await call(spec, env, 'parent1:aal2', { plan_code: 'pro3.monthly' });
  assert.equal(res.body.error?.code, 'conflict');
  assert.equal(env.webBilling.subs[0].plan_id, planId(env, 'pro2.monthly'));
});

Deno.test(
  'web-change-plan: moving down needs a kid deleted, and waits for the renewal',
  async () => {
    const env = await subscribed('pro2.monthly');
    const low = await call(spec, env, 'parent1:aal2', { plan_code: 'pro1.monthly' });
    assert.equal(low.body.error?.code, 'level_too_low');
    env.world.profiles.delete(IDS.kid2);
    const down = await call(spec, env, 'parent1:aal2', { plan_code: 'pro1.monthly' });
    assert.equal(down.body.data?.change, 'at_renewal');
    assert.equal(down.body.data?.level, 2);
    assert.equal(down.body.data?.pending_level, 1);
    assert.equal(down.body.data?.charged_cents, 0);
    const [sub] = env.webBilling.subs;
    assert.equal(sub.plan_id, planId(env, 'pro2.monthly'));
    assert.equal(sub.pending_plan_id, planId(env, 'pro1.monthly'));
    assert.equal(env.provider.renewsAt.get(String(sub.provider_ref)), 'pro1.monthly');
    // At the renewal the provider charges the lower price and the lower level starts.
    const renewal = env.provider.renew(String(sub.provider_ref), 50000);
    assert.equal((await postWebhook(env, renewal.ref)).body.data?.result, 'applied');
    assert.equal(env.webBilling.subs[0].plan_id, planId(env, 'pro1.monthly'));
    assert.equal(env.webBilling.subs[0].pending_plan_id, null);
  },
);

Deno.test(
  'web-change-plan: a waiting change can be taken back; a period change waits',
  async () => {
    const env = await subscribed('pro2.monthly');
    const yearly = await call(spec, env, 'parent1:aal2', { plan_code: 'pro2.yearly' });
    assert.equal(yearly.body.data?.change, 'at_renewal');
    const back = await call(spec, env, 'parent1:aal2', { plan_code: 'pro2.monthly' });
    assert.equal(back.body.data?.change, 'pending_cleared');
    assert.equal(env.webBilling.subs[0].pending_plan_id, null);
    assert.equal(
      env.provider.renewsAt.get(String(env.webBilling.subs[0].provider_ref)),
      'pro2.monthly',
    );
    const same = await call(spec, env, 'parent1:aal2', { plan_code: 'pro2.monthly' });
    assert.equal(same.body.error?.code, 'conflict');
  },
);

Deno.test("web-change-plan: only the own family's web plan", async () => {
  const env = await subscribed('pro2.monthly');
  const other = await call(spec, env, 'parent2:aal2', { plan_code: 'pro3.monthly' });
  assert.equal(other.body.error?.code, 'not_found');
  assert.equal(env.webBilling.subs[0].plan_id, planId(env, 'pro2.monthly'));
  env.webBilling.subs[0].provider = 'apple';
  const apple = await call(spec, env, 'parent1:aal2', { plan_code: 'pro3.monthly' });
  assert.equal(apple.body.error?.code, 'plan_elsewhere');
  env.webBilling.subs[0].provider = 'mock';
  env.webBilling.subs[0].status = 'cancelled';
  env.webBilling.subs[0].auto_renew = false;
  const cancelled = await call(spec, env, 'parent1:aal2', { plan_code: 'pro3.monthly' });
  assert.equal(cancelled.body.error?.code, 'conflict');
});
