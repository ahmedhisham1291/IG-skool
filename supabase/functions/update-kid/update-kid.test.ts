import assert from 'node:assert/strict';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { call, IDS, setup } from '../_shared/testing/fakes.ts';
import { spec } from './logic.ts';

abuseTests({
  spec,
  body: { kid_id: IDS.kid1, first_name: 'Layla' },
  goodToken: 'parent1:aal2',
  weakToken: 'parent1:aal1',
  wrongRoleTokens: ['teacher:aal2', 'editor:aal2', 'kid1:aal2'],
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
  assert.ok(!env.world.passwords.has(IDS.parent1));
});

Deno.test('update-kid: needs something to change', async () => {
  const env = setup();
  assert.equal(
    (await call(spec, env, 'parent1:aal2', { kid_id: IDS.kid1 })).body.error?.code,
    'bad_request',
  );
});

Deno.test("update-kid: an admin resets any kid's password", async () => {
  const env = setup();
  const res = await call(spec, env, 'admin:aal2', {
    kid_id: IDS.kid3,
    password: 'harbour lights 9',
  });
  assert.deepEqual(res.body, { data: { ok: true } });
  assert.equal(env.world.passwords.get(IDS.kid3), 'harbour lights 9');
  assert.deepEqual(env.world.revoked, [{ userId: IDS.kid3, keep: null }]);
  assert.equal(env.world.auditLog[0]?.action, 'kid.reset_password');
  assert.ok(!JSON.stringify(env.world.auditLog).includes('harbour'));
});

Deno.test('update-kid: an admin may not rename a kid or reset an adult', async () => {
  const env = setup();
  const rename = await call(spec, env, 'admin:aal2', { kid_id: IDS.kid1, first_name: 'Layla' });
  assert.equal(rename.body.error?.code, 'forbidden');
  for (const kid_id of [IDS.parent1, crypto.randomUUID()]) {
    const res = await call(spec, env, 'admin:aal2', { kid_id, password: 'harbour lights 9' });
    assert.equal(res.body.error?.code, 'not_found');
  }
  assert.ok(!env.world.passwords.has(IDS.parent1));
});

Deno.test('update-kid: an admin with a weak session is refused', async () => {
  const env = setup();
  const res = await call(spec, env, 'admin:aal1', {
    kid_id: IDS.kid1,
    password: 'harbour lights 9',
  });
  assert.equal(res.body.error?.code, 'weak_session');
});
