import assert from 'node:assert/strict';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { call, IDS, setup } from '../_shared/testing/fakes.ts';
import { spec } from './logic.ts';

abuseTests({
  spec,
  body: { kid_id: IDS.kid1 },
  goodToken: 'parent1:aal2',
  weakToken: 'parent1:aal1',
  wrongRoleTokens: ['teacher:aal2', 'kid1:aal2'],
});

Deno.test('delete-kid: deletes the kid and keeps the family', async () => {
  const env = setup();
  const res = await call(spec, env, 'parent1:aal2', { kid_id: IDS.kid1 });
  assert.deepEqual(res.body, { data: { ok: true } });
  assert.equal(env.world.profiles.has(IDS.kid1), false);
  assert.equal(env.world.profiles.has(IDS.kid2), true);
  assert.equal(env.world.profiles.has(IDS.parent1), true);
  assert.equal(env.world.auditLog[0]?.action, 'kid.delete');
});

Deno.test(
  "delete-kid: another family's kid, a parent id and a repeated call answer not_found",
  async () => {
    const env = setup();
    assert.equal((await call(spec, env, 'parent1:aal2', { kid_id: IDS.kid3 })).status, 404);
    assert.equal((await call(spec, env, 'parent1:aal2', { kid_id: IDS.parent2 })).status, 404);
    assert.equal(env.world.profiles.has(IDS.kid3), true);
    assert.equal((await call(spec, env, 'parent1:aal2', { kid_id: IDS.kid1 })).status, 200);
    assert.equal((await call(spec, env, 'parent1:aal2', { kid_id: IDS.kid1 })).status, 404);
  },
);

Deno.test("delete-kid: removes the kid's entries from Auth's audit trail", async () => {
  const env = setup();
  await call(spec, env, 'parent1:aal2', { kid_id: IDS.kid2 });
  assert.deepEqual(env.world.purgedAuthAudit, [IDS.kid2]);
});

Deno.test(
  'delete-kid: a deleted kid leaves an empty seat, which nobody gets by itself',
  async () => {
    const env = setup();
    env.billing.subscriptions.set(IDS.parent1, {
      level: 1,
      provider: 'mock',
      periodEnd: '2027-01-01T00:00:00Z',
    });
    env.world.proSeats = [IDS.kid1];
    await env.billing.recomputeFamily(IDS.parent1);
    const pro = () => env.billing.entitlements.filter((e) => e.kind === 'pro').map((e) => e.kidId);
    assert.deepEqual(pro(), [IDS.kid1]);
    assert.equal((await call(spec, env, 'parent1:aal2', { kid_id: IDS.kid1 })).status, 200);
    assert.deepEqual(pro(), []);
  },
);

Deno.test('delete-kid: a failed recompute is logged and the deletion stands', async () => {
  const env = setup();
  env.billing.recomputeFamily = () => Promise.reject(new Error('recompute_family_access: down'));
  const res = await call(spec, env, 'parent1:aal2', { kid_id: IDS.kid1 });
  assert.deepEqual(res.body, { data: { ok: true } });
  assert.equal(env.world.profiles.has(IDS.kid1), false);
  assert.deepEqual(env.errors, [
    {
      event: 'delete-kid.recompute_failed',
      data: { name: 'Error', where: 'recompute_family_access' },
    },
  ]);
});

Deno.test('delete-kid: a failed audit purge is logged and the recompute still runs', async () => {
  const env = setup();
  env.world.purgeAuthAudit = () => Promise.reject(new Error('purge_auth_audit: down'));
  const recomputed: string[] = [];
  const recompute = env.billing.recomputeFamily.bind(env.billing);
  env.billing.recomputeFamily = (parentId) => {
    recomputed.push(parentId);
    return recompute(parentId);
  };
  const res = await call(spec, env, 'parent1:aal2', { kid_id: IDS.kid1 });
  assert.deepEqual(res.body, { data: { ok: true } });
  assert.equal(env.world.profiles.has(IDS.kid1), false);
  assert.deepEqual(recomputed, [IDS.parent1]);
  assert.deepEqual(env.errors, [
    { event: 'delete-kid.purge_failed', data: { name: 'Error', where: 'purge_auth_audit' } },
  ]);
});
