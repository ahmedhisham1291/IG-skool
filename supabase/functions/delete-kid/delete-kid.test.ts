import assert from 'node:assert/strict';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { call, IDS, setup } from '../_shared/testing/fakes.ts';
import { spec } from './logic.ts';

abuseTests({
  spec,
  body: { kid_id: IDS.kid1 },
  goodToken: 'parent1:aal2',
  weakToken: 'parent1:aal1',
  wrongRoleTokens: ['admin:aal2', 'teacher:aal2', 'kid1:aal2'],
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
