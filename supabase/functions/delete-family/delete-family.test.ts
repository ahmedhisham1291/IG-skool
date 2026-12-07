import assert from 'node:assert/strict';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { call, IDS, setup } from '../_shared/testing/fakes.ts';
import { spec } from './logic.ts';

abuseTests({
  spec,
  body: { confirm: 'DELETE' },
  goodToken: 'parent1:aal2',
  weakToken: 'parent1:aal1',
  wrongRoleTokens: ['admin:aal2', 'teacher:aal2', 'editor:aal2', 'kid1:aal2'],
});

Deno.test('delete-family: deletes every kid and then the parent, and nobody else', async () => {
  const env = setup();
  const res = await call(spec, env, 'parent1:aal2', { confirm: 'DELETE' });
  assert.deepEqual(res.body, { data: { ok: true } });
  for (const id of [IDS.parent1, IDS.kid1, IDS.kid2])
    assert.equal(env.world.profiles.has(id), false);
  for (const id of [IDS.parent2, IDS.kid3, IDS.admin])
    assert.equal(env.world.profiles.has(id), true);
  assert.deepEqual(env.world.auditLog[0]?.data, { kid_ids: [IDS.kid1, IDS.kid2] });
});

Deno.test('delete-family: needs the exact confirm word', async () => {
  const env = setup();
  for (const confirm of ['delete', 'yes', true]) {
    assert.equal(
      (await call(spec, env, 'parent1:aal2', { confirm })).body.error?.code,
      'bad_request',
    );
  }
  assert.equal(env.world.profiles.has(IDS.parent1), true);
});

Deno.test('delete-family: a repeated call finds no account', async () => {
  const env = setup();
  assert.equal((await call(spec, env, 'parent1:aal2', { confirm: 'DELETE' })).status, 200);
  assert.equal((await call(spec, env, 'parent1:aal2', { confirm: 'DELETE' })).status, 401);
});

Deno.test("delete-family: removes the family's entries from Auth's audit trail", async () => {
  const env = setup();
  await call(spec, env, 'parent1:aal2', { confirm: 'DELETE' });
  assert.deepEqual(env.world.purgedAuthAudit.sort(), [IDS.parent1, IDS.kid1, IDS.kid2].sort());
});
