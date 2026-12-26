import assert from 'node:assert/strict';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { call, IDS, setup } from '../_shared/testing/fakes.ts';
import { spec as adminCreateKid } from '../admin-create-kid/logic.ts';
import { spec } from './logic.ts';

const body = { email: 'New.Parent@Example.com', display_name: 'Mona' };

abuseTests({
  spec,
  body,
  goodToken: 'admin:aal2',
  weakToken: 'admin:aal1',
  wrongRoleTokens: ['parent1:aal2', 'editor:aal2', 'teacher:aal2', 'kid1:aal2'],
});

Deno.test('invite-parent: the account exists at once, and the answer holds no secret', async () => {
  const env = setup();
  const res = await call(spec, env, 'admin:aal2', body);
  assert.equal(res.status, 200);
  assert.deepEqual(Object.keys(res.body.data ?? {}).sort(), ['ok', 'user_id']);
  const id = res.body.data?.user_id as string;
  assert.deepEqual(env.world.invited, ['new.parent@example.com']);
  assert.equal(env.world.profiles.get(id)?.role, 'parent');
  assert.equal(env.world.auditLog.at(-1)?.action, 'parent.invite');
  assert.doesNotMatch(JSON.stringify(env.world.auditLog), /example/i);
  const kid = await call(adminCreateKid, env, 'admin:aal2', {
    parent_id: id,
    first_name: 'Sara',
    username: 'sara_k',
    school_year: 8,
    consent_text_version: 'v1',
    parent_agreed: true,
  });
  assert.equal(kid.status, 200, 'a kid can be added before the parent has signed in');
});

Deno.test('invite-parent: a password or a role in the request is refused', async () => {
  for (const extra of [{ password: 'some words here' }, { role: 'admin' }]) {
    const env = setup();
    const res = await call(spec, env, 'admin:aal2', { ...body, ...extra });
    assert.equal(res.body.error?.code, 'bad_request');
    assert.deepEqual(env.world.invited, []);
  }
});

Deno.test('invite-parent: the link goes again to a parent who has not opened it', async () => {
  const env = setup();
  const first = await call(spec, env, 'admin:aal2', body);
  const again = await call(spec, env, 'admin:aal2', body);
  assert.equal(again.status, 200);
  assert.equal(again.body.data?.user_id, first.body.data?.user_id);
  assert.equal(env.world.auditLog.at(-1)?.data?.again, true);
});

Deno.test('invite-parent: an existing account is a conflict and gets no email', async () => {
  const env = setup();
  const res = await call(spec, env, 'admin:aal2', { ...body, email: 'parent2@example.com' });
  assert.equal(res.body.error?.code, 'conflict');
  assert.equal(env.world.profiles.get(IDS.parent2)?.display_name, 'parent2');
  assert.deepEqual(env.world.invited, []);
});

Deno.test('invite-parent: a sign-up that is not confirmed yet is never invited', async () => {
  for (const role of ['parent', 'teacher', 'editor', 'admin'] as const) {
    const env = setup();
    const email = `pending.${role}@example.com`;
    const id = env.world.addUnconfirmed(email, role);
    const res = await call(spec, env, 'admin:aal2', { ...body, email });
    assert.equal(res.body.error?.code, 'conflict', role);
    assert.equal(env.world.profiles.get(id)?.role, role);
    assert.deepEqual(env.world.invited, []);
  }
});

Deno.test('invite-parent: nobody is invited while parent invitations are off', async () => {
  const env = setup();
  env.world.settings.set('feature.parent_invites', false);
  const res = await call(spec, env, 'admin:aal2', body);
  assert.equal(res.body.error?.code, 'feature_off');
  assert.deepEqual(env.world.invited, []);
  assert.equal(env.world.auditLog.length, 0);
});
