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

Deno.test('delete-family: keeps the free weeks used under keyed hashes, no raw value', async () => {
  const env = setup({ trialMemory: true });
  env.billing.trialsUsed.set(IDS.parent1, 2);
  env.world.identities.set(IDS.parent1, [{ provider: 'apple', subject: 'apple subject one' }]);
  assert.equal((await call(spec, env, 'parent1:aal2', { confirm: 'DELETE' })).status, 200);
  const stored = [...env.billing.memory];
  // The email, the Apple subject and the verified WhatsApp number.
  assert.equal(stored.length, 3);
  for (const [hash, row] of stored) {
    assert.match(hash, /^[0-9a-f]{64}$/);
    assert.equal(row.used, 2);
  }
  assert.doesNotMatch(JSON.stringify(stored), /parent1|example|apple subject|1001234821/);
});

Deno.test('delete-family: without TRIAL_MEMORY_KEY nothing is remembered', async () => {
  const env = setup();
  env.billing.trialsUsed.set(IDS.parent1, 2);
  assert.equal((await call(spec, env, 'parent1:aal2', { confirm: 'DELETE' })).status, 200);
  assert.equal(env.billing.memory.size, 0);
});
