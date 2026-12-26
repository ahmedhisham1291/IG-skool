import assert from 'node:assert/strict';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { call, IDS, setup } from '../_shared/testing/fakes.ts';
import { spec } from './logic.ts';

abuseTests({
  spec,
  body: { user_id: IDS.teacher, role: 'editor' },
  goodToken: 'admin:aal2',
  weakToken: 'admin:aal1',
  wrongRoleTokens: ['editor:aal2', 'teacher:aal2', 'parent1:aal2', 'kid1:aal2'],
});

Deno.test('set-role: changes the profile and the app metadata', async () => {
  const env = setup();
  const res = await call(spec, env, 'admin:aal2', { user_id: IDS.teacher, role: 'editor' });
  assert.deepEqual(res.body, { data: { ok: true } });
  assert.equal(env.world.profiles.get(IDS.teacher)?.role, 'editor');
  assert.equal(env.world.appMetadata.get(IDS.teacher)?.role, 'editor');
  assert.deepEqual(env.world.auditLog[0]?.data, { from: 'teacher', to: 'editor' });
});

Deno.test('set-role: a repeated call changes nothing more', async () => {
  const env = setup();
  await call(spec, env, 'admin:aal2', { user_id: IDS.teacher, role: 'editor' });
  const again = await call(spec, env, 'admin:aal2', { user_id: IDS.teacher, role: 'editor' });
  assert.equal(again.status, 200);
  assert.equal(env.world.auditLog.length, 1);
});

Deno.test('set-role: refuses kids, the role kid, the caller and a parent with kids', async () => {
  const env = setup();
  assert.equal(
    (await call(spec, env, 'admin:aal2', { user_id: IDS.kid1, role: 'teacher' })).body.error?.code,
    'forbidden',
  );
  assert.equal(
    (await call(spec, env, 'admin:aal2', { user_id: IDS.teacher, role: 'kid' })).body.error?.code,
    'bad_request',
  );
  assert.equal(
    (await call(spec, env, 'admin:aal2', { user_id: IDS.admin, role: 'parent' })).body.error?.code,
    'forbidden',
  );
  assert.equal(
    (await call(spec, env, 'admin:aal2', { user_id: IDS.parent1, role: 'teacher' })).body.error
      ?.code,
    'conflict',
  );
  assert.equal(
    (await call(spec, env, 'admin:aal2', { user_id: crypto.randomUUID(), role: 'teacher' })).status,
    404,
  );
  assert.equal(env.world.auditLog.length, 0);
});

Deno.test('set-role: a kid made after the check still keeps the parent a parent', async () => {
  const env = setup();
  // The kid is inserted between the read of the kids and the role write: the database refuses.
  env.world.listKids = () => Promise.resolve([]);
  const res = await call(spec, env, 'admin:aal2', { user_id: IDS.parent1, role: 'teacher' });
  assert.equal(res.body.error?.code, 'conflict');
  assert.equal(res.body.error?.message, 'An account with kids keeps its role.');
  assert.equal(env.world.profiles.get(IDS.parent1)?.role, 'parent');
  assert.equal(env.world.appMetadata.get(IDS.parent1)?.role, undefined);
  assert.equal(env.world.auditLog.length, 0);
});

Deno.test('set-role: gives nobody the teacher role while teachers are switched off', async () => {
  const env = setup();
  const make = (role: string) => call(spec, env, 'admin:aal2', { user_id: IDS.editor, role });
  env.world.settings.set('feature.teachers', false);
  assert.equal((await make('teacher')).body.error?.code, 'feature_off');
  assert.equal(env.world.profiles.get(IDS.editor)?.role, 'editor');
  assert.equal(env.world.auditLog.length, 0);
  env.world.settings.set('feature.teachers', true);
  assert.deepEqual((await make('teacher')).body, { data: { ok: true } });
  // Taking the role away works with the switch off.
  env.world.settings.set('feature.teachers', false);
  assert.deepEqual((await make('admin')).body, { data: { ok: true } });
});
