import assert from 'node:assert/strict';
import { saveProgressResponse } from '@ig-skool/shared';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { advance, call, setup, type TestEnv } from '../_shared/testing/fakes.ts';
import { LEARN } from '../_shared/testing/fake_learning.ts';
import { KID1, start, submit } from '../_shared/testing/learning_calls.ts';
import { HEARTBEAT_SLACK_S, spec } from './logic.ts';

abuseTests({
  spec,
  body: { lesson_id: LEARN.lesson1, watched_s: 10, position_s: 10 },
  goodToken: KID1,
  weakToken: 'kid2:aal2',
  wrongRoleTokens: ['parent1:aal2', 'teacher:aal2', 'editor:aal2', 'admin:aal2'],
});

async function save(env: TestEnv, watched_s: number, position_s = watched_s) {
  const res = await call(spec, env, KID1, { lesson_id: LEARN.lesson1, watched_s, position_s });
  assert.equal(res.status, 200, JSON.stringify(res.body));
  return saveProgressResponse.parse(res.body.data);
}

Deno.test('save-progress: stores the watched time, percentage and position', async () => {
  const env = setup();
  const p = await save(env, 10, 12);
  assert.deepEqual(p, {
    watched_s: 10,
    watched_pct: 1.66,
    last_position_s: 12,
    completed_at: null,
  });
});

Deno.test('save-progress: never lowers progress, but the position may move back', async () => {
  const env = setup();
  await save(env, 20);
  advance(env, 10_000);
  const p = await save(env, 5, 3);
  assert.equal(p.watched_s, 20);
  assert.equal(p.last_position_s, 3);
  advance(env, 10_000);
  assert.deepEqual(await save(env, 20, 3), p, 'a repeated heartbeat changes nothing');
});

Deno.test('save-progress: watched time grows no faster than the video can play', async () => {
  const env = setup();
  assert.equal((await save(env, 600)).watched_s, HEARTBEAT_SLACK_S);
  advance(env, 10_000);
  assert.equal((await save(env, 600)).watched_s, HEARTBEAT_SLACK_S + 20 + HEARTBEAT_SLACK_S);
  advance(env, 600_000);
  const p = await save(env, 9_000, 9_000);
  assert.equal(p.watched_s, 600, 'capped at the video length');
  assert.equal(p.watched_pct, 100);
  assert.equal(p.last_position_s, 600);
});

Deno.test(
  'save-progress: 90% watched completes the lesson once the exam is submitted',
  async () => {
    const env = setup();
    await save(env, 10);
    advance(env, 600_000);
    const watched = await save(env, 545);
    assert.equal(watched.watched_pct, 90.83);
    assert.equal(watched.completed_at, null, 'the exam is not submitted yet');

    const { attempt } = await start(env, LEARN.exam1);
    advance(env, 60_000);
    await submit(env, attempt.id, []);
    const doneAt = env.world.clock.toISOString();
    advance(env, 10_000);
    assert.equal((await save(env, 550)).completed_at, doneAt);
  },
);

Deno.test('save-progress: a submitted exam then 90% watched completes the lesson', async () => {
  const env = setup();
  const { attempt } = await start(env, LEARN.exam1);
  await submit(env, attempt.id, []);
  await save(env, 10);
  advance(env, 600_000);
  assert.equal((await save(env, 400)).completed_at, null);
  advance(env, 60_000);
  assert.equal((await save(env, 560)).completed_at, env.world.clock.toISOString());
});

Deno.test('save-progress: a lesson without an exam completes on the video alone', async () => {
  const env = setup();
  env.learning.assessments.delete(LEARN.exam1);
  await save(env, 10);
  advance(env, 600_000);
  assert.notEqual((await save(env, 590)).completed_at, null);
});

Deno.test('save-progress: refuses lessons without access or without a ready video', async () => {
  const env = setup();
  const draft = await call(spec, env, KID1, {
    lesson_id: LEARN.lesson2,
    watched_s: 1,
    position_s: 1,
  });
  assert.equal(draft.body.error?.code, 'forbidden');
  const unknown = await call(spec, env, KID1, {
    lesson_id: crypto.randomUUID(),
    watched_s: 1,
    position_s: 1,
  });
  assert.equal(unknown.body.error?.code, 'forbidden');
  env.learning.videos.set(LEARN.lesson1, { duration_s: 600, status: 'uploading' });
  const noVideo = await call(spec, env, KID1, {
    lesson_id: LEARN.lesson1,
    watched_s: 1,
    position_s: 1,
  });
  assert.equal(noVideo.body.error?.code, 'conflict');
  assert.equal(env.learning.progress.size, 0);
});

Deno.test('save-progress: refuses negative, fractional and huge times', async () => {
  const env = setup();
  for (const watched_s of [-1, 1.5, 43_201]) {
    const res = await call(spec, env, KID1, { lesson_id: LEARN.lesson1, watched_s, position_s: 0 });
    assert.equal(res.body.error?.code, 'bad_request', String(watched_s));
  }
});
