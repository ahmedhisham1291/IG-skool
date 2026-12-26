import assert from 'node:assert/strict';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { call, IDS, KID1_SESSION, setup } from '../_shared/testing/fakes.ts';
import { spec } from './logic.ts';

const KID1 = `kid1:session:${KID1_SESSION}`;

abuseTests({
  spec,
  body: {},
  goodToken: 'parent1:aal2',
  weakToken: 'parent1:aal1',
  wrongRoleTokens: ['teacher:aal2', 'editor:aal2', 'admin:aal2'],
});

Deno.test('billing-state: while the free period is on, every kid is open', async () => {
  const env = setup();
  const parent = await call(spec, env, 'parent1:aal2', {});
  assert.equal(parent.status, 200);
  assert.equal(parent.body.data?.free_period, true);
  assert.equal(parent.body.data?.level, 0);
  assert.equal(parent.body.data?.level_needed, 2);
  assert.equal(parent.body.data?.free_weeks_left, 3);
  assert.equal(parent.body.data?.max_kids, 8);
  const kids = parent.body.data?.kids as { id: string; open: boolean }[];
  assert.deepEqual(
    kids.map((k) => [k.id, k.open]),
    [
      [IDS.kid1, true],
      [IDS.kid2, true],
    ],
  );
  const kid = await call(spec, env, KID1, {});
  assert.deepEqual(kid.body.data, { role: 'kid', access: 'open', ends_at: null });
});

Deno.test(
  'billing-state: with the free period off, a kid without access asks the parent',
  async () => {
    const env = setup();
    env.world.settings.set('free_period', false);
    const kid = await call(spec, env, KID1, {});
    assert.deepEqual(kid.body.data, { role: 'kid', access: 'ask_parent', ends_at: null });
    await env.billing.grantFreeWeek(IDS.parent1, IDS.kid1, []);
    const open = await call(spec, env, KID1, {});
    assert.equal(open.body.data?.access, 'open');
    assert.equal(typeof open.body.data?.ends_at, 'string');
    const parent = await call(spec, env, 'parent1:aal2', {});
    const kids = parent.body.data?.kids as { access: string; open: boolean }[];
    assert.deepEqual(
      kids.map((k) => [k.access, k.open]),
      [
        ['trial', true],
        ['none', false],
      ],
    );
    assert.equal(parent.body.data?.free_weeks_left, 2);
  },
);

Deno.test('billing-state: a kid answer carries no price, level, plan or sibling', async () => {
  const env = setup();
  env.world.settings.set('free_period', false);
  env.billing.subscriptions.set(IDS.parent1, {
    level: 2,
    provider: 'mock',
    periodEnd: '2027-01-01T00:00:00Z',
  });
  const kid = await call(spec, env, KID1, {});
  assert.deepEqual(Object.keys(kid.body.data ?? {}).sort(), ['access', 'ends_at', 'role']);
  assert.doesNotMatch(JSON.stringify(kid.body), /EGP|price|level|mock|Omar|kid_two/);
});

Deno.test('billing-state: a parent sees only the own family', async () => {
  const env = setup();
  const res = await call(spec, env, 'parent2:aal2', {});
  const kids = res.body.data?.kids as { id: string }[];
  assert.deepEqual(
    kids.map((k) => k.id),
    [IDS.kid3],
  );
  assert.doesNotMatch(JSON.stringify(res.body), new RegExp(`${IDS.kid1}|${IDS.kid2}`));
});

Deno.test('billing-state: refuses ids in the body and a kid on an old device', async () => {
  const env = setup();
  const res = await call(spec, env, 'parent2:aal2', { parent_id: IDS.parent1 });
  assert.equal(res.body.error?.code, 'bad_request');
  const stale = await call(spec, env, 'kid1:aal1', {});
  assert.equal(stale.body.error?.code, 'weak_session');
});

Deno.test('billing-state: a repeated call answers the same and writes nothing', async () => {
  const env = setup();
  const a = await call(spec, env, 'parent1:aal2', {});
  const b = await call(spec, env, 'parent1:aal2', {});
  assert.deepEqual(a.body, b.body);
  assert.equal(env.world.auditLog.length, 0);
  assert.equal(env.billing.trialsUsed.size, 0);
});

Deno.test(
  'billing-state: a parent learns whether the web can take a payment, a kid does not',
  async () => {
    const off = await call(spec, setup(), 'parent1:aal2', {});
    assert.equal(off.body.data?.web_payments, false);
    const env = setup({ webPayments: true });
    const on = await call(spec, env, 'parent1:aal2', {});
    assert.equal(on.body.data?.web_payments, true);
    const kid = await call(spec, env, KID1, {});
    assert.deepEqual(kid.body.data, { role: 'kid', access: 'open', ends_at: null });
  },
);
