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

for (const write of ['updateUser', 'updateProfile'] as const) {
  Deno.test(`invite-teacher: a new account is removed when ${write} fails`, async () => {
    const env = setup();
    env.world.failing.add(write);
    const failed = await call(spec, env, 'admin:aal2', body);
    assert.equal(failed.status, 500);
    assert.equal(failed.body.error?.code, 'internal');
    assert.equal(await env.world.inviteTarget(body.email), null, 'no parent account is left');
    assert.equal(env.world.auditLog.length, 0);

    env.world.failing.delete(write);
    const again = await call(spec, env, 'admin:aal2', body);
    assert.equal(again.status, 200, 'the admin can invite the address again');
    const userId = again.body.data?.user_id as string;
    assert.equal(env.world.profiles.get(userId)?.role, 'teacher');
    assert.equal(env.world.appMetadata.get(userId)?.role, 'teacher');
  });
}

Deno.test('invite-teacher: a pending teacher is never removed when a write fails', async () => {
  const env = setup();
  const email = 'pending.teacher@example.com';
  const id = env.world.addUnconfirmed(email, 'teacher');
  env.world.failing.add('updateProfile');
  const res = await call(spec, env, 'admin:aal2', { ...body, email });
  assert.equal(res.body.error?.code, 'internal');
  assert.equal(env.world.profiles.get(id)?.role, 'teacher', 'the account is kept');
  assert.equal((await env.world.inviteTarget(email))?.id, id);
});

Deno.test('invite-teacher: a removal that fails too is logged without details', async () => {
  const env = setup();
  env.world.failing.add('updateUser');
  env.world.failing.add('deleteUser');
  const res = await call(spec, env, 'admin:aal2', body);
  assert.equal(res.body.error?.code, 'internal', 'the caller gets the first failure');
  assert.deepEqual(
    env.errors.map((e) => e.event),
    ['invite-teacher.undo_failed', 'invite-teacher.failed'],
  );
  assert.ok(!JSON.stringify(env.errors).includes('auth.deleteUser'), 'no raw error is logged');
});

Deno.test(
  'invite-teacher: refuses while teachers are switched off, and invites nobody',
  async () => {
    const env = setup();
    env.world.settings.set('feature.teachers', false);
    const res = await call(spec, env, 'admin:aal2', body);
    assert.equal(res.body.error?.code, 'feature_off');
    assert.deepEqual(env.world.invited, []);
    assert.equal(env.world.auditLog.length, 0);
  },
);
