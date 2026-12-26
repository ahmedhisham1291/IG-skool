import assert from 'node:assert/strict';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { call, IDS, setup } from '../_shared/testing/fakes.ts';
import { spec } from './logic.ts';

const body = { parent_id: IDS.parent1, confirm: 'DELETE' };

abuseTests({
  spec,
  body,
  goodToken: 'admin:aal2',
  weakToken: 'admin:aal1',
  wrongRoleTokens: ['parent1:aal2', 'editor:aal2', 'teacher:aal2', 'kid1:aal2'],
});

Deno.test("admin-delete-family: deletes a disabled parent's family, audited", async () => {
  const env = setup();
  env.world.profiles.get(IDS.parent1)!.deactivated_at = '2026-12-01T00:00:00Z';
  assert.equal((await call(spec, env, 'admin:aal2', body)).status, 200);
  for (const id of [IDS.parent1, IDS.kid1, IDS.kid2])
    assert.equal(env.world.profiles.has(id), false);
  assert.equal(env.world.profiles.has(IDS.kid3), true, 'another family is untouched');
  const entry = env.world.auditLog[0];
  assert.equal(entry?.action, 'family.delete_for_parent');
  assert.equal(entry?.actor_id, IDS.admin);
  assert.equal((await call(spec, env, 'admin:aal2', body)).body.error?.code, 'not_found');
});

Deno.test('admin-delete-family: refuses a parent who can sign in, and anyone else', async () => {
  const env = setup();
  assert.equal((await call(spec, env, 'admin:aal2', body)).body.error?.code, 'conflict');
  for (const parent_id of [IDS.kid1, IDS.editor, IDS.admin]) {
    env.world.profiles.get(parent_id)!.deactivated_at =
      parent_id === IDS.admin ? null : '2026-12-01T00:00:00Z';
    const res = await call(spec, env, 'admin:aal2', { ...body, parent_id });
    assert.equal(res.body.error?.code, 'not_found');
  }
  const unsure = await call(spec, env, 'admin:aal2', { ...body, confirm: 'delete' });
  assert.equal(unsure.body.error?.code, 'bad_request');
  assert.equal(env.world.profiles.size, 8);
});
