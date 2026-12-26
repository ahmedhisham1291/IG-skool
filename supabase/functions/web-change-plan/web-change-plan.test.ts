import assert from 'node:assert/strict';
import { prorateUpgrade } from '@ig-skool/shared';
import { abuseTests } from '../_shared/testing/abuse.ts';
import {
  advance,
  type Answer,
  call,
  IDS,
  KID1_SESSION,
  setup,
  type TestEnv,
} from '../_shared/testing/fakes.ts';
import { addKids, buy, postWebhook } from '../_shared/testing/web_billing_flow.ts';
import { spec } from './logic.ts';

const DAY = 24 * 60 * 60 * 1000;
const { kid1, kid2, kid3 } = IDS;

abuseTests({
  spec,
  body: { kid_ids: [kid1], billing_interval: 'month' },
  goodToken: 'parent1:aal2',
  weakToken: 'parent1:aal1',
  wrongRoleTokens: [`kid1:session:${KID1_SESSION}`, 'teacher:aal2', 'editor:aal2', 'admin:aal2'],
});

/** parent1 paying for kid1 and kid2, with a third and a fourth kid without Pro. */
async function subscribed(): Promise<{ env: TestEnv; more: string[] }> {
  const env = setup({ webPayments: true });
  env.webBilling.activatePlans();
  await buy(env, 'parent1:aal2', 'pro2.monthly');
  return { env, more: addKids(env, 2) };
}

const choose = (env: TestEnv, kids: string[], interval = 'month'): Promise<Answer> =>
  call(spec, env, 'parent1:aal2', { kid_ids: kids, billing_interval: interval });
const planId = (env: TestEnv, code: string) =>
  env.webBilling.plans.find((p) => p.code === code)?.id;
const renewsAt = (env: TestEnv) =>
  env.provider.renewsAt.get(String(env.webBilling.subs[0].provider_ref));

Deno.test('web-change-plan: answers not_configured while no provider is set up', async () => {
  assert.equal((await choose(setup(), [kid1])).body.error?.code, 'not_configured');
});

Deno.test('web-change-plan: one kid more is charged for the rest of the period, now', async () => {
  const { env, more } = await subscribed();
  advance(env, 10 * DAY);
  const res = await choose(env, [kid1, kid2, more[0]]);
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
  assert.deepEqual(env.world.proSeats, [kid1, kid2, more[0]]);
  const [sub] = env.webBilling.subs;
  assert.equal(sub.plan_id, planId(env, 'pro3.monthly'));
  assert.equal(sub.current_period_end, '2027-01-06T12:00:00.000Z');
  // The provider's later webhook about the same charge changes nothing.
  const upgrade = env.webBilling.payments_.at(-1);
  const hook = await postWebhook(env, String(upgrade?.ref));
  assert.equal(hook.body.data?.result, 'duplicate');
  assert.equal(env.world.auditLog.at(-1)?.action, 'billing.web_change');
});

Deno.test('web-change-plan: a declined charge changes nothing and can be tried again', async () => {
  const { env, more } = await subscribed();
  env.provider.declineNext = true;
  const res = await choose(env, [kid1, kid2, more[0]]);
  assert.equal(res.body.error?.code, 'conflict');
  assert.equal(env.webBilling.subs[0].plan_id, planId(env, 'pro2.monthly'));
  assert.deepEqual(env.world.proSeats, [kid1, kid2]);
  assert.equal((await choose(env, [kid1, kid2, more[0]])).body.data?.change, 'upgraded');
});

Deno.test('web-change-plan: a double tap charges once', async () => {
  const { env, more } = await subscribed();
  const target = [kid1, kid2, more[0]];
  const both = await Promise.all([choose(env, target), choose(env, target)]);
  assert.deepEqual(both.map((r) => r.status).sort(), [200, 409]);
  assert.equal(env.webBilling.payments_.filter((p) => p.kind === 'upgrade').length, 1);
  const charges = [...env.provider.ledger.values()].filter((t) => t.status === 'succeeded');
  assert.equal(charges.length, 2, 'the first payment and one upgrade');
});

Deno.test('web-change-plan: a charge that cannot be applied is refunded', async () => {
  const { env, more } = await subscribed();
  const apply = env.webBilling.apply.bind(env.webBilling);
  env.webBilling.apply = () => Promise.resolve('mismatch');
  const res = await choose(env, [kid1, kid2, more[0]]);
  env.webBilling.apply = apply;
  assert.equal(res.body.error?.code, 'conflict');
  assert.equal([...env.provider.ledger.values()].at(-1)?.status, 'refunded');
  assert.equal(renewsAt(env), 'pro2.monthly');
  assert.deepEqual(env.world.proSeats, [kid1, kid2]);
});

Deno.test('web-change-plan: fewer kids waits for the renewal and names who stays', async () => {
  const { env } = await subscribed();
  const down = await choose(env, [kid2]);
  assert.equal(down.body.data?.change, 'at_renewal');
  assert.equal(down.body.data?.level, 2);
  assert.equal(down.body.data?.pending_level, 1);
  assert.equal(down.body.data?.charged_cents, 0);
  assert.deepEqual(env.world.proSeats, [kid1, kid2]);
  assert.equal(renewsAt(env), 'pro1.monthly');
  assert.equal((await choose(env, [kid2])).body.error?.code, 'conflict');
  const renewal = env.provider.renew(String(env.webBilling.subs[0].provider_ref), 50000);
  assert.equal((await postWebhook(env, renewal.ref)).body.data?.result, 'applied');
  assert.equal(env.webBilling.subs[0].plan_id, planId(env, 'pro1.monthly'));
  assert.deepEqual(env.world.proSeats, [kid2]);
});

Deno.test('web-change-plan: a waiting change is taken back; another period waits', async () => {
  const { env } = await subscribed();
  assert.equal((await choose(env, [kid1, kid2], 'year')).body.data?.change, 'at_renewal');
  assert.equal(renewsAt(env), 'pro2.yearly');
  assert.equal((await choose(env, [kid1, kid2])).body.data?.change, 'pending_cleared');
  assert.equal(env.webBilling.subs[0].pending_plan_id, null);
  assert.equal(renewsAt(env), 'pro2.monthly');
  assert.equal((await choose(env, [kid1, kid2])).body.error?.code, 'conflict');
});

Deno.test(
  'web-change-plan: another kid inside the plan is free, and moves are limited',
  async () => {
    const { env, more } = await subscribed();
    await choose(env, [kid1]);
    const moved = await choose(env, [kid1, more[0]]);
    assert.equal(moved.body.data?.change, 'kids_changed');
    assert.equal(moved.body.data?.charged_cents, 0);
    assert.deepEqual(env.world.proSeats, [kid1, more[0]]);
    // The new choice took the place of the one that waited.
    assert.equal(env.webBilling.subs[0].pending_plan_id, null);
    assert.equal(renewsAt(env), 'pro2.monthly');
    env.webBilling.movesUsed = true;
    const third = await choose(env, [kid1, more[1]]);
    assert.equal(third.body.error?.code, 'seat_moves_used');
    assert.deepEqual(env.world.proSeats, [kid1, more[0]]);
  },
);

Deno.test('web-change-plan: an upgrade cannot hide a move', async () => {
  const { env, more } = await subscribed();
  const res = await choose(env, [kid1, ...more]);
  assert.equal(res.body.error?.code, 'conflict');
  assert.equal(env.webBilling.payments_.length, 1);
});

Deno.test("web-change-plan: only the own family's web plan and kids", async () => {
  const { env } = await subscribed();
  const body = { kid_ids: [kid3], billing_interval: 'month' };
  const other = await call(spec, env, 'parent2:aal2', body);
  assert.equal(other.body.error?.code, 'not_found');
  assert.equal((await choose(env, [kid1, kid3])).body.error?.code, 'not_found');
  assert.deepEqual(env.world.proSeats, [kid1, kid2]);
  env.webBilling.subs[0].provider = 'apple';
  assert.equal((await choose(env, [kid1])).body.error?.code, 'plan_elsewhere');
  env.webBilling.subs[0].provider = 'mock';
  env.webBilling.subs[0].status = 'cancelled';
  env.webBilling.subs[0].auto_renew = false;
  assert.equal((await choose(env, [kid1])).body.error?.code, 'conflict');
});
