import assert from 'node:assert/strict';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { call, IDS, KID1_SESSION, setup } from '../_shared/testing/fakes.ts';
import { callPublic } from '../_shared/testing/fake_sessions.ts';
import { spec as deviceCode } from '../device-code/logic.ts';
import { spec as kidSignIn } from '../kid-sign-in/logic.ts';
import { spec } from './logic.ts';

abuseTests({
  spec,
  body: { kid_id: IDS.kid1 },
  goodToken: 'parent1:aal2',
  weakToken: 'parent1:aal1',
  wrongRoleTokens: ['admin:aal2', 'teacher:aal2', 'editor:aal2', `kid1:session:${KID1_SESSION}`],
});

Deno.test("kid-sign-out: forgets the child's device and ends every session", async () => {
  const env = setup();
  const res = await call(spec, env, 'parent1:aal2', { kid_id: IDS.kid1 });
  assert.deepEqual(res.body, { data: { ok: true } });
  assert.equal(env.world.kidSessions.has(IDS.kid1), false);
  assert.deepEqual(env.world.revoked, [{ userId: IDS.kid1, keep: null }]);
  assert.equal(env.world.auditLog[0]?.action, 'kid_session.sign_out');
  const again = await call(spec, env, 'parent1:aal2', { kid_id: IDS.kid1 });
  assert.equal(again.status, 200, 'a repeated call is harmless');
});

Deno.test(
  "kid-sign-out: another family's kid, an adult and unknown ids answer not_found",
  async () => {
    const env = setup();
    env.world.kidSessions.set(IDS.kid3, {
      kid_id: IDS.kid3,
      device_id: 'device-of-the-other-family',
      session_id: KID1_SESSION,
      started_at: env.world.clock.toISOString(),
    });
    for (const kid_id of [IDS.kid3, IDS.parent2, crypto.randomUUID()]) {
      assert.equal(
        (await call(spec, env, 'parent1:aal2', { kid_id })).body.error?.code,
        'not_found',
      );
    }
    assert.equal(env.world.kidSessions.has(IDS.kid3), true);
    assert.equal(env.world.revoked.length, 0);
  },
);

Deno.test("kid-sign-out: cancels the child's unused code; a code made after it works", async () => {
  const env = setup();
  const made = await call(deviceCode, env, 'parent1:aal2', { kid_id: IDS.kid2 });
  const before = made.body.data?.code as string;
  assert.equal((await call(spec, env, 'parent1:aal2', { kid_id: IDS.kid2 })).status, 200);

  const device = { device_id: 'device-kid2-found-tablet-01' };
  const stale = await callPublic(kidSignIn, env, { code: before, ...device });
  assert.equal(stale.body.error?.code, 'code_invalid');
  assert.equal(env.world.kidSessions.has(IDS.kid2), false);

  const fresh = await call(deviceCode, env, 'parent1:aal2', { kid_id: IDS.kid2 });
  const after = await callPublic(kidSignIn, env, { code: fresh.body.data?.code, ...device });
  assert.equal(after.status, 200);
});
