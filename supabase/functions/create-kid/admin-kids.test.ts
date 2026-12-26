// The kids of an admin's own account (adr 0130): made, coded, changed and deleted by the same
// functions as a parent's, and only by the admin who owns them.
import assert from 'node:assert/strict';
import { callPublic } from '../_shared/testing/fake_sessions.ts';
import { call, IDS, setup, type TestEnv } from '../_shared/testing/fakes.ts';
import { spec as deleteKid } from '../delete-kid/logic.ts';
import { spec as deviceCode } from '../device-code/logic.ts';
import { spec as kidSignIn } from '../kid-sign-in/logic.ts';
import { spec as kidSignOut } from '../kid-sign-out/logic.ts';
import { spec as updateKid } from '../update-kid/logic.ts';
import { spec } from './logic.ts';

const DEVICE = 'device-for-the-admin-tests-01';

async function ownKid(env: TestEnv, username = 'sara_k'): Promise<string> {
  const res = await call(spec, env, 'admin:aal2', {
    first_name: 'Sara',
    username,
    school_year: 8,
    consent_text_version: 'v1',
  });
  assert.equal(res.status, 200, JSON.stringify(res.body));
  return (res.body.data?.kid as { id: string }).id;
}

Deno.test("create-kid: an admin's kid belongs to the admin, who accepts the consent", async () => {
  const env = setup();
  const id = await ownKid(env);
  assert.equal(env.world.profiles.get(id)?.parent_id, IDS.admin);
  assert.equal(env.world.consents[0]?.parent_id, IDS.admin);
  assert.equal(env.world.consents[0]?.method, 'parent');
  assert.equal(env.world.auditLog.at(-1)?.actor_id, IDS.admin);
  assert.equal(env.world.events.length, 0);
});

Deno.test(
  "create-kid: an admin's kids are outside the family limit, and need the consent",
  async () => {
    const env = setup();
    env.world.settings.set('family.max_kids', 1);
    await ownKid(env, 'sara_a');
    await ownKid(env, 'sara_b');
    const res = await call(spec, env, 'admin:aal2', {
      first_name: 'Sara',
      username: 'sara_c',
      school_year: 8,
      consent_text_version: '',
    });
    assert.equal(res.body.error?.code, 'consent_required');
  },
);

Deno.test(
  "an admin's kid signs in with the admin's code, and the admin signs the device out",
  async () => {
    const env = setup();
    const kid_id = await ownKid(env);
    const code = await call(deviceCode, env, 'admin:aal2', { kid_id });
    assert.equal(code.status, 200);
    assert.equal(env.world.auditLog.at(-1)?.action, 'device_code.create');
    const signedIn = await callPublic(kidSignIn, env, {
      code: code.body.data?.code,
      device_id: DEVICE,
    });
    assert.equal(signedIn.status, 200, JSON.stringify(signedIn.body));
    assert.ok(env.world.kidSessions.has(kid_id));
    assert.equal((await call(kidSignOut, env, 'admin:aal2', { kid_id })).status, 200);
    assert.equal(env.world.kidSessions.has(kid_id), false);
  },
);

Deno.test('an admin changes and deletes their own kid', async () => {
  const env = setup();
  const kid_id = await ownKid(env);
  assert.equal((await call(updateKid, env, 'admin:aal2', { kid_id, school_year: 9 })).status, 200);
  assert.equal(env.world.profiles.get(kid_id)?.school_year, 9);
  assert.equal((await call(deleteKid, env, 'admin:aal2', { kid_id })).status, 200);
  assert.equal(env.world.profiles.has(kid_id), false);
  assert.equal(env.errors.length, 0);
});

Deno.test(
  "an admin cannot sign out, change or delete a parent's kid as if it were their own",
  async () => {
    const env = setup();
    const kid_id = IDS.kid1;
    for (const [fn, body] of [
      [kidSignOut, { kid_id }],
      [updateKid, { kid_id, first_name: 'Changed' }],
      [deleteKid, { kid_id }],
    ] as const) {
      const res = await call(fn, env, 'admin:aal2', body);
      assert.equal(res.body.error?.code, 'not_found', fn.name);
    }
    assert.equal(env.world.profiles.get(kid_id)?.display_name, 'Laila');
    assert.equal(env.world.auditLog.length, 0);
  },
);

Deno.test("a parent cannot reach an admin's kid", async () => {
  const env = setup();
  const kid_id = await ownKid(env);
  const res = await call(deviceCode, env, 'parent1:aal2', { kid_id });
  assert.equal(res.body.error?.code, 'not_found');
});
