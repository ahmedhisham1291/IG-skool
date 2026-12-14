// The end-of-unit test lock (W81, docs/adr/0070): a kid starts a unit test only after completing
// every published lesson of its section (v_unit_test_progress.locked); an open attempt may finish.
import assert from 'node:assert/strict';
import { startAttemptResponse } from '@ig-skool/shared';
import { call, IDS, setup, type TestEnv } from '../_shared/testing/fakes.ts';
import { LEARN } from '../_shared/testing/fake_learning.ts';
import { KID1, KID3, registerKid3, start } from '../_shared/testing/learning_calls.ts';
import { spec } from './logic.ts';

function lockedEnv(): TestEnv {
  const env = setup();
  env.learning.links.set(LEARN.unitTest, [{ question_id: LEARN.qNum, position: 1, marks: 2 }]);
  env.learning.lockedUnitTests.add(`${IDS.kid1}:${LEARN.unitTest}`);
  return env;
}

Deno.test('unit test lock: refused with unit_test_locked while a lesson is not done', async () => {
  const env = lockedEnv();
  for (let i = 0; i < 2; i++) {
    const res = await call(spec, env, KID1, { assessment_id: LEARN.unitTest });
    assert.deepEqual([res.status, res.body.error?.code], [409, 'unit_test_locked']);
  }
  assert.equal(env.learning.attempts.length, 0, 'no attempt is used up');
});

Deno.test('unit test lock: opens once every lesson of the unit is completed', async () => {
  const env = lockedEnv();
  env.learning.lockedUnitTests.clear();
  const data = startAttemptResponse.parse(await start(env, LEARN.unitTest));
  assert.equal(data.resumed, false);
  assert.equal(data.attempt_number, 1);
});

Deno.test('unit test lock: an attempt already open may finish', async () => {
  const env = lockedEnv();
  env.learning.lockedUnitTests.clear();
  const first = await start(env, LEARN.unitTest);
  env.learning.lockedUnitTests.add(`${IDS.kid1}:${LEARN.unitTest}`);
  const again = startAttemptResponse.parse(await start(env, LEARN.unitTest));
  assert.equal(again.resumed, true);
  assert.equal(again.attempt.id, first.attempt.id);
});

Deno.test('unit test lock: follows the caller, not another family kid', async () => {
  const env = lockedEnv();
  registerKid3(env);
  const theirs = await call(spec, env, KID3, { assessment_id: LEARN.unitTest });
  assert.equal(theirs.status, 200, 'kid3 has done their lessons');
  const mine = await call(spec, env, KID1, { assessment_id: LEARN.unitTest, kid_id: IDS.kid3 });
  assert.equal(mine.body.error?.code, 'bad_request', 'a kid id in the body is refused');
});

Deno.test('unit test lock: a lesson exam and other roles are not affected by it', async () => {
  const env = lockedEnv();
  assert.equal((await call(spec, env, KID1, { assessment_id: LEARN.exam1 })).status, 200);
  for (const token of ['parent1:aal2', 'teacher:aal2', 'admin:aal2']) {
    const res = await call(spec, env, token, { assessment_id: LEARN.unitTest });
    assert.equal(res.body.error?.code, 'forbidden', token);
  }
});
