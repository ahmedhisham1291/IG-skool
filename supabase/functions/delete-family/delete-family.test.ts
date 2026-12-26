import assert from 'node:assert/strict';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { serviceClient, SupabaseAuthAdmin } from '../_shared/supabase_ports.ts';
import { call, IDS, setup } from '../_shared/testing/fakes.ts';
import { spec as adminCreateKid } from '../admin-create-kid/logic.ts';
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

Deno.test('delete-family: kids an administrator added go with the family', async () => {
  const env = setup();
  const added = await call(adminCreateKid, env, 'admin:aal2', {
    parent_id: IDS.parent1,
    first_name: 'Sara',
    username: 'sara_k',
    school_year: 8,
    consent_text_version: 'v1',
    parent_agreed: true,
  });
  const id = (added.body.data?.kid as { id: string }).id;
  assert.ok(env.world.profiles.has(id));
  assert.equal((await call(spec, env, 'parent1:aal2', { confirm: 'DELETE' })).status, 200);
  assert.equal(env.world.profiles.has(id), false);
  assert.ok(env.world.profiles.has(IDS.admin));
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

Deno.test('delete-family: a kid created while the family is deleted is deleted too', async () => {
  const env = setup();
  const late = crypto.randomUUID();
  const template = env.world.profiles.get(IDS.kid1)!;
  const list = env.world.listKids.bind(env.world);
  let listed = 0;
  // A create-kid from a second device lands right after the first listing.
  env.world.listKids = async (parentId) => {
    const kids = await list(parentId);
    if (++listed === 1) {
      env.world.profiles.set(late, { ...template, id: late, username: 'kid_late' });
    }
    return kids;
  };
  const deleted: string[] = [];
  const remove = env.world.deleteUser.bind(env.world);
  env.world.deleteUser = (id) => {
    deleted.push(id);
    return remove(id);
  };
  assert.deepEqual((await call(spec, env, 'parent1:aal2', { confirm: 'DELETE' })).body, {
    data: { ok: true },
  });
  assert.deepEqual(deleted, [IDS.kid1, IDS.kid2, late, IDS.parent1], 'the parent goes last');
  assert.deepEqual(
    env.world.purgedAuthAudit.sort(),
    [IDS.parent1, IDS.kid1, IDS.kid2, late].sort(),
  );
});

Deno.test(
  'delete-family: kids that keep appearing stop the deletion before the parent',
  async () => {
    const env = setup();
    const list = env.world.listKids.bind(env.world);
    const template = env.world.profiles.get(IDS.kid1)!;
    env.world.listKids = async (parentId) => {
      const id = crypto.randomUUID();
      env.world.profiles.set(id, { ...template, id, username: id });
      return await list(parentId);
    };
    const res = await call(spec, env, 'parent1:aal2', { confirm: 'DELETE' });
    assert.equal(res.body.error?.code, 'internal');
    assert.equal(env.world.profiles.has(IDS.parent1), true, 'the parent can try again');
    assert.equal(env.errors[0]?.event, 'delete-family.failed');
    assert.ok(env.world.purgedAuthAudit.length > 0, 'the kids deleted so far are purged');
  },
);

Deno.test('delete-family: a failed audit purge is logged and the deletion stands', async () => {
  const env = setup();
  env.world.purgeAuthAudit = () => Promise.reject(new Error('purge_auth_audit: down'));
  const res = await call(spec, env, 'parent1:aal2', { confirm: 'DELETE' });
  assert.deepEqual(res.body, { data: { ok: true } });
  assert.equal(env.world.profiles.has(IDS.parent1), false);
  assert.deepEqual(env.errors, [
    { event: 'delete-family.purge_failed', data: { name: 'Error', where: 'purge_auth_audit' } },
  ]);
});

Deno.test('delete-family: a failed purge does not hide why the deletion failed', async () => {
  const env = setup();
  const remove = env.world.deleteUser.bind(env.world);
  env.world.deleteUser = (id) =>
    id === IDS.kid2 ? Promise.reject(new Error('auth.deleteUser: down')) : remove(id);
  env.world.purgeAuthAudit = () => Promise.reject(new Error('purge_auth_audit: down'));
  const res = await call(spec, env, 'parent1:aal2', { confirm: 'DELETE' });
  assert.equal(res.body.error?.code, 'internal');
  assert.equal(env.world.profiles.has(IDS.parent1), true, 'the parent can try again');
  assert.deepEqual(
    env.errors.map((e) => [e.event, e.data?.where]),
    [
      ['delete-family.purge_failed', 'purge_auth_audit'],
      ['delete-family.failed', 'auth.deleteUser'],
    ],
  );
});

/** The real Auth port on a fake Auth: `users` are known, and a user in `answers` gets that status. */
function fakeAuth(users: Set<string>, answers: Record<string, [number, string]> = {}) {
  const fetchFn: typeof fetch = (input, init) => {
    const id = String(input).split('/').at(-1)!;
    const [status, code] = answers[id] ?? (users.has(id) ? [200, ''] : [404, 'user_not_found']);
    if (status === 200 && init?.method === 'DELETE') users.delete(id);
    const body = status === 200 ? { id } : { code: status, error_code: code, msg: 'refused' };
    return Promise.resolve(new Response(JSON.stringify(body), { status }));
  };
  return new SupabaseAuthAdmin(
    serviceClient('http://localhost:54321', 'a test service phrase', { fetchFn }),
  );
}

Deno.test('delete-family: a kid an earlier call already deleted does not stop it', async () => {
  const env = setup();
  const users = new Set<string>([IDS.kid2, IDS.parent1]);
  env.deps.auth = fakeAuth(users);
  // The first call's delete of kid1 lands after this call listed the kids.
  const list = env.world.listKids.bind(env.world);
  let listed = 0;
  env.world.listKids = async (parentId) => (++listed === 1 ? await list(parentId) : []);
  const res = await call(spec, env, 'parent1:aal2', { confirm: 'DELETE' });
  assert.deepEqual(res.body, { data: { ok: true } });
  assert.equal(users.size, 0, 'the other kid and the parent are deleted');
  assert.ok(env.world.purgedAuthAudit.includes(IDS.kid1), "the gone kid's trail is purged too");
});

Deno.test('delete-family: any other refusal of Auth still stops it before the parent', async () => {
  for (const answer of [
    [404, 'something_else'],
    [403, 'not_admin'],
    [500, 'unexpected_failure'],
  ] as [number, string][]) {
    const env = setup();
    const users = new Set<string>([IDS.kid1, IDS.kid2, IDS.parent1]);
    env.deps.auth = fakeAuth(users, { [IDS.kid1]: answer });
    const res = await call(spec, env, 'parent1:aal2', { confirm: 'DELETE' });
    assert.equal(res.body.error?.code, 'internal', String(answer));
    assert.ok(users.has(IDS.parent1) && users.has(IDS.kid2), 'nobody after the failure');
  }
});
