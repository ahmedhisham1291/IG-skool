import assert from 'node:assert/strict';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { call, IDS, setup } from '../_shared/testing/fakes.ts';
import { spec } from './logic.ts';

const body = { kid_id: IDS.kid1, pro: true, reason: 'Won the maths week' };
const END = '2027-06-30T21:00:00Z';

abuseTests({
  spec,
  body,
  goodToken: 'admin:aal2',
  weakToken: 'admin:aal1',
  wrongRoleTokens: ['parent1:aal2', 'editor:aal2', 'teacher:aal2', 'kid1:aal2'],
});

Deno.test('billing-grant: makes a kid Pro, with or without an end', async () => {
  for (const ends_at of [undefined, null, END]) {
    const env = setup();
    const res = await call(spec, env, 'admin:aal2', { ...body, ends_at });
    assert.deepEqual(res.body.data, { ok: true, changed: true });
    const facts = await env.billing.familyFacts(IDS.parent1);
    const kid = facts?.kids.find((k) => k.id === IDS.kid1);
    assert.equal(kid?.access, 'grant');
    assert.equal(kid?.access_ends_at, ends_at ?? null);
    assert.equal(facts?.kids.find((k) => k.id === IDS.kid2)?.access, 'none', 'one kid only');
    const entry = env.world.auditLog.at(-1);
    assert.equal(entry?.action, 'kid.grant_pro');
    assert.equal(entry?.actor_id, IDS.admin);
    assert.equal(entry?.data?.reason, 'Won the maths week');
  }
});

Deno.test('billing-grant: removing it leaves a paid place alone', async () => {
  const env = setup();
  env.billing.subscriptions.set(IDS.parent1, { level: 1, provider: 'mock', periodEnd: END });
  await env.billing.recomputeFamily(IDS.parent1);
  await call(spec, env, 'admin:aal2', body);
  const res = await call(spec, env, 'admin:aal2', { ...body, pro: false, reason: 'Mistake' });
  assert.deepEqual(res.body.data, { ok: true, changed: true });
  assert.deepEqual(
    env.billing.entitlements.map((e) => [e.kidId, e.kind]),
    [[IDS.kid1, 'pro']],
  );
  assert.equal(env.billing.subscriptions.size, 1);
  assert.equal(env.world.auditLog.at(-1)?.action, 'kid.remove_pro');
});

Deno.test('billing-grant: repeats keep one grant, and removing none changes nothing', async () => {
  const env = setup();
  await call(spec, env, 'admin:aal2', body);
  await call(spec, env, 'admin:aal2', { ...body, ends_at: END });
  assert.equal(env.billing.entitlements.length, 1);
  assert.equal(env.billing.entitlements[0]?.endsAt, END);
  await call(spec, env, 'admin:aal2', { ...body, pro: false });
  const audits = env.world.auditLog.length;
  const again = await call(spec, env, 'admin:aal2', { ...body, pro: false });
  assert.deepEqual(again.body.data, { ok: true, changed: false });
  assert.equal(env.world.auditLog.length, audits);
});

Deno.test('billing-grant: needs a reason, a future end and a kid', async () => {
  const env = setup();
  for (const wrong of [
    { reason: '  ' },
    { reason: 'x'.repeat(301) },
    { ends_at: '2020-01-01T00:00:00Z' },
    { ends_at: 'tomorrow' },
    { pro: 'yes' },
  ]) {
    const res = await call(spec, env, 'admin:aal2', { ...body, ...wrong });
    assert.equal(res.body.error?.code, 'bad_request', JSON.stringify(wrong));
  }
  for (const kid_id of [IDS.parent1, IDS.admin, '10000000-0000-4000-8000-0000000000ff']) {
    const res = await call(spec, env, 'admin:aal2', { ...body, kid_id });
    assert.equal(res.body.error?.code, 'not_found');
  }
  assert.equal(env.billing.entitlements.length, 0);
  assert.equal(env.world.auditLog.length, 0);
});
