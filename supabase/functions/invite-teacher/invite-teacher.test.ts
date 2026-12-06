import assert from 'node:assert/strict';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { call, setup } from '../_shared/testing/fakes.ts';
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

Deno.test(
  'invite-teacher: an email with an account, or a repeated call, is a conflict',
  async () => {
    const env = setup();
    assert.equal(
      (await call(spec, env, 'admin:aal2', { ...body, email: 'parent2@example.com' })).body.error
        ?.code,
      'conflict',
    );
    assert.equal((await call(spec, env, 'admin:aal2', body)).status, 200);
    assert.equal((await call(spec, env, 'admin:aal2', body)).status, 409);
  },
);

Deno.test('invite-teacher: refuses a bad email', async () => {
  const env = setup();
  assert.equal(
    (await call(spec, env, 'admin:aal2', { ...body, email: 'nope' })).body.error?.code,
    'bad_request',
  );
});
