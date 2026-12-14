import assert from 'node:assert/strict';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { IDS, call, setup } from '../_shared/testing/fakes.ts';
import { spec } from './logic.ts';

const body = { email: 'New.Teacher@Example.com', display_name: 'Ms Hana' };

abuseTests({
  spec,
  body,
  goodToken: 'admin:aal2',
  weakToken: 'admin:aal1',
  wrongRoleTokens: ['editor:aal2', 'teacher:aal2', 'parent1:aal2', 'kid1:aal2'],
});

Deno.test('invite-teacher: invites and makes the profile a teacher', async () => {
  const env = setup();
  const res = await call(spec, env, 'admin:aal2', body);
  assert.equal(res.status, 200);
  const userId = res.body.data?.user_id as string;
  assert.equal(res.body.data?.ok, true);
  assert.deepEqual(env.world.invited, ['new.teacher@example.com']);
  assert.equal(env.world.profiles.get(userId)?.role, 'teacher');
  assert.equal(env.world.appMetadata.get(userId)?.role, 'teacher');
  assert.equal(env.world.auditLog[0]?.action, 'teacher.invite');
});

Deno.test('invite-teacher: a confirmed account is a conflict and stays as it was', async () => {
  const env = setup();
  const res = await call(spec, env, 'admin:aal2', { ...body, email: 'parent2@example.com' });
  assert.equal(res.body.error?.code, 'conflict');
  assert.equal(env.world.profiles.get(IDS.parent2)?.role, 'parent');
  assert.deepEqual(env.world.invited, []);
});

Deno.test('invite-teacher: a pending teacher is invited again (Resend invite)', async () => {
  const env = setup();
  const first = await call(spec, env, 'admin:aal2', body);
  assert.equal(first.status, 200);
  const again = await call(spec, env, 'admin:aal2', body);
  assert.equal(again.status, 200);
  assert.equal(again.body.data?.user_id, first.body.data?.user_id);
  assert.deepEqual(env.world.invited, ['new.teacher@example.com', 'new.teacher@example.com']);
  assert.equal(env.world.profiles.get(first.body.data?.user_id as string)?.role, 'teacher');
});

for (const role of ['parent', 'editor', 'admin'] as const) {
  Deno.test(`invite-teacher: an unconfirmed ${role} is refused and keeps the role`, async () => {
    const env = setup();
    const email = `pending.${role}@example.com`;
    const id = env.world.addUnconfirmed(email, role);
    const res = await call(spec, env, 'admin:aal2', { ...body, email });
    assert.equal(res.status, 409);
    assert.equal(res.body.error?.code, 'conflict');
    assert.equal(env.world.profiles.get(id)?.role, role);
    assert.equal(env.world.appMetadata.get(id)?.role, role);
    assert.deepEqual(env.world.invited, [], 'no invite email is sent');
    assert.equal(env.world.auditLog.length, 0);
  });
}

Deno.test('invite-teacher: refuses a bad email', async () => {
  const env = setup();
  assert.equal(
    (await call(spec, env, 'admin:aal2', { ...body, email: 'nope' })).body.error?.code,
    'bad_request',
  );
});
