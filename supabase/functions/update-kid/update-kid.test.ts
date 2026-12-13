import assert from 'node:assert/strict';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { call, IDS, setup } from '../_shared/testing/fakes.ts';
import { spec } from './logic.ts';

abuseTests({
  spec,
  body: { kid_id: IDS.kid1, first_name: 'Mariam' },
  goodToken: 'parent1:aal2',
  weakToken: 'parent1:aal1',
  wrongRoleTokens: ['admin:aal2', 'teacher:aal2', 'editor:aal2', 'kid1:aal2'],
});

Deno.test('update-kid: renames a kid', async () => {
  const env = setup();
  const res = await call(spec, env, 'parent1:aal2', { kid_id: IDS.kid1, first_name: 'Mariam' });
  assert.deepEqual(res.body, { data: { ok: true } });
  assert.equal(env.world.profiles.get(IDS.kid1)?.display_name, 'Mariam');
  assert.equal(env.world.auditLog[0]?.action, 'kid.update');
  assert.equal(env.world.revoked.length, 0);
});

Deno.test('update-kid: changes the school year alone, and leaves the name', async () => {
  const env = setup();
  const res = await call(spec, env, 'parent1:aal2', { kid_id: IDS.kid1, school_year: 9 });
  assert.deepEqual(res.body, { data: { ok: true } });
  const kid = env.world.profiles.get(IDS.kid1);
  assert.equal(kid?.school_year, 9);
  assert.equal(kid?.display_name, 'Laila');
  assert.deepEqual(env.world.auditLog[0]?.data, { fields: ['school_year'], school_year: 9 });
});

Deno.test('update-kid: refuses a school year outside 7 to 12', async () => {
  const env = setup();
  for (const school_year of [6, 13, 8.5, '8', null]) {
    const res = await call(spec, env, 'parent1:aal2', { kid_id: IDS.kid1, school_year });
    assert.equal(res.body.error?.code, 'bad_request');
  }
  assert.equal(env.world.profiles.get(IDS.kid1)?.school_year, undefined);
});

Deno.test("update-kid: another family's kid keeps their school year", async () => {
  const env = setup();
  const res = await call(spec, env, 'parent1:aal2', { kid_id: IDS.kid3, school_year: 12 });
  assert.equal(res.body.error?.code, 'not_found');
  assert.equal(env.world.profiles.get(IDS.kid3)?.school_year, undefined);
});

Deno.test('update-kid: no password can be set for a kid', async () => {
  const env = setup();
  for (const body of [
    { kid_id: IDS.kid1, password: 'harbour lights nine' },
    { kid_id: IDS.kid1, first_name: 'Mariam', password: 'harbour lights nine' },
    { kid_id: IDS.kid1 },
  ]) {
    assert.equal((await call(spec, env, 'parent1:aal2', body)).body.error?.code, 'bad_request');
  }
  assert.equal(env.world.profiles.get(IDS.kid1)?.display_name, 'Laila');
});

Deno.test("update-kid: another family's kid and unknown ids answer not_found", async () => {
  const env = setup();
  for (const kid_id of [IDS.kid3, IDS.parent1, crypto.randomUUID()]) {
    const res = await call(spec, env, 'parent1:aal2', { kid_id, first_name: 'Mariam' });
    assert.equal(res.body.error?.code, 'not_found');
  }
  assert.equal(env.world.profiles.get(IDS.kid3)?.display_name, 'Nour');
});
