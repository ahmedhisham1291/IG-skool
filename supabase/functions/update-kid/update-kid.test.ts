import assert from 'node:assert/strict';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { call, IDS, setup } from '../_shared/testing/fakes.ts';
import { spec } from './logic.ts';

abuseTests({
  spec,
  body: { kid_id: IDS.kid1, first_name: 'Layla' },
  goodToken: 'parent1:aal2',
  weakToken: 'parent1:aal1',
  wrongRoleTokens: ['admin:aal2', 'teacher:aal2', 'kid1:aal2'],
});

Deno.test('update-kid: renames a kid', async () => {
  const env = setup();
  const res = await call(spec, env, 'parent1:aal2', { kid_id: IDS.kid1, first_name: 'Layla' });
  assert.deepEqual(res.body, { data: { ok: true } });
  assert.equal(env.world.profiles.get(IDS.kid1)?.display_name, 'Layla');
  assert.equal(env.world.revoked.length, 0);
  assert.deepEqual(env.world.auditLog[0]?.data, { fields: ['first_name'] });
});

Deno.test('update-kid: a new password signs the kid out everywhere', async () => {
  const env = setup();
  const res = await call(spec, env, 'parent1:aal2', {
    kid_id: IDS.kid1,
    password: 'harbour lights 9',
  });
  assert.equal(res.status, 200);
  assert.equal(env.world.passwords.get(IDS.kid1), 'harbour lights 9');
  assert.deepEqual(env.world.revoked, [{ userId: IDS.kid1, keep: null }]);
  assert.ok(env.world.kidSessions.has(IDS.kid1), 'the registered device stays registered');
  assert.ok(!JSON.stringify(env.world.auditLog).includes('harbour'));
});

Deno.test('update-kid: checks the password against the kid and the new name', async () => {
  const env = setup();
  const own = await call(spec, env, 'parent1:aal2', {
    kid_id: IDS.kid1,
    password: 'laila-loves-maths',
  });
  assert.equal(own.body.error?.code, 'password_weak');
  const renamed = await call(spec, env, 'parent1:aal2', {
    kid_id: IDS.kid1,
    first_name: 'Mariam',
    password: 'mariam-at-school',
  });
  assert.equal(renamed.body.error?.code, 'password_weak');
  assert.equal(
    env.world.profiles.get(IDS.kid1)?.display_name,
    'Laila',
    'nothing changes on a refused password',
  );
});

Deno.test("update-kid: another family's kid and unknown ids answer not_found", async () => {
  const env = setup();
  for (const kid_id of [IDS.kid3, IDS.parent2, crypto.randomUUID()]) {
    const res = await call(spec, env, 'parent1:aal2', { kid_id, password: 'harbour lights 9' });
    assert.equal(res.status, 404);
    assert.equal(res.body.error?.code, 'not_found');
  }
  assert.equal(env.world.passwords.size, 0);
});

Deno.test('update-kid: needs something to change', async () => {
  const env = setup();
  assert.equal(
    (await call(spec, env, 'parent1:aal2', { kid_id: IDS.kid1 })).body.error?.code,
    'bad_request',
  );
});
