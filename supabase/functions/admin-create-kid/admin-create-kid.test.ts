import assert from 'node:assert/strict';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { call, IDS, setup, type TestEnv } from '../_shared/testing/fakes.ts';
import { spec as createKid } from '../create-kid/logic.ts';
import { spec } from './logic.ts';

const body = {
  parent_id: IDS.parent2,
  first_name: 'Sara',
  username: 'sara_k',
  school_year: 8,
  consent_text_version: 'v1',
  parent_agreed: true,
};

abuseTests({
  spec,
  body,
  goodToken: 'admin:aal2',
  weakToken: 'admin:aal1',
  wrongRoleTokens: ['parent2:aal2', 'parent1:aal2', 'teacher:aal2', 'editor:aal2', 'kid1:aal2'],
});

const kidNamed = (env: TestEnv, username: string) =>
  [...env.world.profiles.values()].find((p) => p.username === username);

Deno.test('admin-create-kid: the kid is active under the parent at once', async () => {
  const env = setup();
  const res = await call(spec, env, 'admin:aal2', body);
  assert.equal(res.status, 200, JSON.stringify(res.body));
  const kid = kidNamed(env, 'sara_k');
  assert.equal(kid?.parent_id, IDS.parent2);
  assert.equal(kid?.school_year, 8);
  assert.equal(kid?.deactivated_at, null);
  assert.deepEqual(res.body.data?.kid, { id: kid?.id, username: 'sara_k', first_name: 'Sara' });
});

Deno.test(
  'admin-create-kid: the consent names the parent and says an admin recorded it',
  async () => {
    const env = setup();
    await call(spec, env, 'admin:aal2', body);
    const kid = kidNamed(env, 'sara_k');
    const [consent] = env.world.consents;
    assert.equal(env.world.consents.length, 1);
    assert.equal(consent?.parent_id, IDS.parent2);
    assert.equal(consent?.kid_id, kid?.id);
    assert.equal(consent?.text_version, 'v1');
    assert.equal(consent?.method, 'admin');
    assert.equal(consent?.recorded_by, IDS.admin);
    const entry = env.world.auditLog.at(-1);
    assert.equal(entry?.action, 'kid.create_for_parent');
    assert.equal(entry?.actor_id, IDS.admin);
    assert.equal(entry?.data?.parent_id, IDS.parent2);
  },
);

Deno.test('admin-create-kid: the parent is told by notification and email', async () => {
  const env = setup();
  await call(spec, env, 'admin:aal2', body);
  const kid = kidNamed(env, 'sara_k');
  assert.deepEqual(env.world.events, [{ kind: 'kid_added', entity_id: kid?.id }]);
  assert.equal(env.email.sent.length, 1);
  assert.equal(env.email.sent[0]?.to, 'parent2@example.com');
  assert.match(env.email.sent[0]?.subject ?? '', /added Sara to your account/);
  assert.doesNotMatch(env.email.sent[0]?.text ?? '', /sara_k/);
});

Deno.test('admin-create-kid: no kid when neither an email nor a notification can go', async () => {
  const env = setup();
  env.deps.email = null;
  env.world.settings.set('feature.notifications', false);
  const res = await call(spec, env, 'admin:aal2', body);
  assert.equal(res.body.error?.code, 'not_configured');
  assert.equal(env.world.created.length, 0);
  env.world.settings.set('feature.notifications', true);
  assert.equal((await call(spec, env, 'admin:aal2', body)).status, 200);
});

Deno.test(
  'admin-create-kid: a failed email is logged without its detail and undoes nothing',
  async () => {
    const env = setup();
    env.email.send = () => Promise.reject(new Error('refused parent2@example.com'));
    assert.equal((await call(spec, env, 'admin:aal2', body)).status, 200);
    assert.ok(kidNamed(env, 'sara_k'));
    assert.equal(env.errors[0]?.event, 'parent_mail.failed');
    assert.doesNotMatch(JSON.stringify(env.errors), /parent2@example/);
  },
);

Deno.test(
  'admin-create-kid: without the statement that the parent agreed, no kid is made',
  async () => {
    const { parent_agreed: _agreed, ...without } = body;
    for (const request of [without, { ...body, parent_agreed: false }]) {
      const env = setup();
      const res = await call(spec, env, 'admin:aal2', request);
      assert.equal(res.body.error?.code, 'bad_request');
      assert.equal(env.world.created.length, 0);
    }
  },
);

Deno.test('admin-create-kid: only the current consent version counts', async () => {
  for (const [version, code] of [
    ['', 'consent_required'],
    ['v0', 'consent_outdated'],
  ]) {
    const env = setup();
    const res = await call(spec, env, 'admin:aal2', { ...body, consent_text_version: version });
    assert.equal(res.body.error?.code, code);
    assert.equal(env.world.created.length, 0);
  }
});

Deno.test('admin-create-kid: only under a parent, and not a disabled one', async () => {
  for (const parent_id of [
    IDS.kid1,
    IDS.teacher,
    IDS.admin,
    '10000000-0000-4000-8000-0000000000ff',
  ]) {
    const env = setup();
    const res = await call(spec, env, 'admin:aal2', { ...body, parent_id });
    assert.equal(res.body.error?.code, 'not_found', parent_id);
    assert.equal(env.world.created.length, 0);
  }
  const env = setup();
  env.world.profiles.get(IDS.parent2)!.deactivated_at = '2026-12-01T00:00:00Z';
  assert.equal((await call(spec, env, 'admin:aal2', body)).body.error?.code, 'conflict');
});

Deno.test(
  "admin-create-kid: the family's limit holds, and a repeat makes no second kid",
  async () => {
    const env = setup();
    env.world.settings.set('family.max_kids', 2);
    const first = await call(spec, env, 'admin:aal2', body);
    assert.equal(first.status, 200);
    const again = await call(spec, env, 'admin:aal2', body);
    assert.deepEqual([again.status, again.body], [200, first.body]);
    const other = { ...body, first_name: 'Salma' };
    assert.equal((await call(spec, env, 'admin:aal2', other)).body.error?.code, 'conflict');
    env.world.settings.set('family.max_kids', 3);
    assert.equal((await call(spec, env, 'admin:aal2', other)).body.error?.code, 'username_taken');
    assert.equal(env.world.consents.length, 1);
  },
);

Deno.test('admin-create-kid: a kid whose consent cannot be stored is not left behind', async () => {
  const env = setup();
  env.world.recordNewKid = () => Promise.reject(new Error('db down'));
  assert.equal((await call(spec, env, 'admin:aal2', body)).status, 500);
  assert.equal(kidNamed(env, 'sara_k'), undefined);
  assert.equal(env.email.sent.length, 0);
});

Deno.test('create-kid: nobody can send the marks of an admin-recorded consent', async () => {
  const { parent_id: _parent, parent_agreed: _agreed, ...own } = body;
  for (const extra of [
    { parent_agreed: true },
    { parent_id: IDS.parent1 },
    { method: 'admin' },
    { recorded_by: IDS.admin },
  ]) {
    const env = setup();
    const res = await call(createKid, env, 'parent2:aal2', { ...own, ...extra });
    assert.equal(res.body.error?.code, 'bad_request');
    assert.equal(env.world.consents.length, 0);
  }
  const env = setup();
  assert.equal((await call(createKid, env, 'parent2:aal2', own)).status, 200);
  assert.equal(env.world.consents[0]?.method, 'parent');
  assert.equal(env.world.consents[0]?.recorded_by, null);
});
