// A disabled account gets nothing from the functions, with a token made before or a fresh sign-in
// (adr 0129): the shared guard refuses it, so a refused submit leaves the attempt as it was.
import assert from 'node:assert/strict';
import { callPublic } from '../_shared/testing/fake_sessions.ts';
import { call, IDS, KID1_SESSION, setup } from '../_shared/testing/fakes.ts';
import { LEARN } from '../_shared/testing/fake_learning.ts';
import { setupVideo } from '../_shared/testing/fake_video.ts';
import { start } from '../_shared/testing/learning_calls.ts';
import { spec as billingState } from '../billing-state/logic.ts';
import { spec as deviceCode } from '../device-code/logic.ts';
import { spec as kidSignIn } from '../kid-sign-in/logic.ts';
import { makeSpec as playbackSpec } from '../playback-token/logic.ts';
import { spec as submitAttempt } from '../submit-attempt/logic.ts';

const playbackToken = playbackSpec(() => setupVideo().deps);
const OFF = '2026-12-01T00:00:00Z';
const KID1 = `kid1:session:${KID1_SESSION}`;

for (const who of ['kid1', 'parent1'] as const) {
  Deno.test(`${who} disabled: the kid gets no video, and a submit changes nothing`, async () => {
    const env = setup();
    const { attempt } = await start(env, LEARN.exam1);
    const before = structuredClone(env.learning.attempts.find((a) => a.id === attempt.id));
    assert.ok(before);
    env.world.profiles.get(IDS[who])!.deactivated_at = OFF;
    const video = await call(playbackToken, env, KID1, { lesson_id: LEARN.lesson1 });
    assert.equal(video.status, 403);
    assert.equal(video.body.error?.code, 'account_disabled');
    const submitted = await call(submitAttempt, env, KID1, { attempt_id: attempt.id, answers: [] });
    assert.equal(submitted.body.error?.code, 'account_disabled');
    assert.deepEqual(
      env.learning.attempts.find((a) => a.id === attempt.id),
      before,
    );

    // Enabled again, the same attempt goes on.
    env.world.profiles.get(IDS[who])!.deactivated_at = null;
    const later = await call(submitAttempt, env, KID1, { attempt_id: attempt.id, answers: [] });
    assert.equal(later.status, 200, JSON.stringify(later.body));
  });
}

Deno.test('a session that was signed out is a dead session, disabled or not', async () => {
  const env = setup();
  env.world.profiles.get(IDS.kid1)!.deactivated_at = OFF;
  env.world.endedSessions.add(KID1_SESSION);
  const res = await call(playbackToken, env, KID1, { lesson_id: LEARN.lesson1 });
  assert.equal(res.body.error?.code, 'unauthenticated');
});

Deno.test('a disabled parent gets nothing, and the answer names no reason', async () => {
  const env = setup();
  env.world.profiles.get(IDS.parent1)!.deactivated_at = OFF;
  const res = await call(billingState, env, 'parent1:aal2', {});
  assert.deepEqual(res.body.error, { code: 'account_disabled', message: 'account_disabled' });
  assert.equal((await call(billingState, env, 'parent2:aal2', {})).status, 200);
});

Deno.test('no code is made for a disabled kid, or for a kid of a disabled parent', async () => {
  const env = setup();
  env.world.profiles.get(IDS.kid2)!.deactivated_at = OFF;
  for (const token of ['parent1:aal2', 'admin:aal2']) {
    const res = await call(deviceCode, env, token, { kid_id: IDS.kid2 });
    assert.equal(res.body.error?.code, 'account_disabled', token);
  }
  env.world.profiles.get(IDS.parent2)!.deactivated_at = OFF;
  const res = await call(deviceCode, env, 'admin:aal2', { kid_id: IDS.kid3 });
  assert.equal(res.body.error?.code, 'account_disabled');
  assert.equal(env.world.codes.length, 0);
});

Deno.test('a code made before is answered like a wrong one', async () => {
  const env = setup();
  const made = await call(deviceCode, env, 'parent1:aal2', { kid_id: IDS.kid2 });
  env.world.profiles.get(IDS.parent1)!.deactivated_at = OFF;
  const signIn = (code: unknown) =>
    callPublic(kidSignIn, env, { code, device_id: 'device-disabled-tests-01' });
  const stopped = await signIn(made.body.data?.code);
  const wrong = await signIn('00000000');
  assert.equal(stopped.status, wrong.status);
  assert.deepEqual(stopped.body, wrong.body);
});
