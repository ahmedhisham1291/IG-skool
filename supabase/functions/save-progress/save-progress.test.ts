import assert from 'node:assert/strict';
import { HEARTBEAT_SLACK_S, saveProgressResponse } from '@ig-skool/shared';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { advance, call, setup, type TestEnv } from '../_shared/testing/fakes.ts';
import { LEARN } from '../_shared/testing/fake_learning.ts';
import { KID1, start, submit } from '../_shared/testing/learning_calls.ts';
import { spec } from './logic.ts';

abuseTests({
  spec,
  body: { lesson_id: LEARN.lesson1, position_s: 10, ranges: [[0, 10]] },
  goodToken: KID1,
  weakToken: 'kid2:aal2',
  wrongRoleTokens: ['parent1:aal2', 'teacher:aal2', 'editor:aal2', 'admin:aal2'],
});

type Ranges = [number, number][];

/** Watches [0, to) and saves; the position defaults to the end of what was watched. */
async function save(env: TestEnv, ranges: Ranges | number, position_s?: number) {
  const r: Ranges = typeof ranges === 'number' ? [[0, ranges]] : ranges;
  const res = await call(spec, env, KID1, {
    lesson_id: LEARN.lesson1,
    ranges: r,
    position_s: position_s ?? r[r.length - 1]![1],
  });
  assert.equal(res.status, 200, JSON.stringify(res.body));
  return saveProgressResponse.parse(res.body.data);
}

Deno.test('save-progress: stores the watched coverage, percentage and position', async () => {
  const env = setup();
  const p = await save(env, 10, 12);
  assert.deepEqual(p, {
    watched_s: 10,
    watched_pct: 1.66,
    last_position_s: 12,
    completed_at: null,
  });
});

Deno.test('save-progress: two database calls per save, the guard included', async () => {
  const env = setup();
  const calls: string[] = [];
  const count = <T extends object>(target: T, label: string): T =>
    new Proxy(target, {
      get(t, name, receiver) {
        const value = Reflect.get(t, name, receiver);
        if (typeof value !== 'function' || name === 'verifyToken') return value;
        return (...args: unknown[]) => {
          calls.push(`${label}.${String(name)}`);
          return value.apply(t, args);
        };
      },
    });
  env.deps.store = count(env.world, 'store');
  env.deps.learning = count(env.learning, 'learning');
  await save(env, 10);
  // Before W36: getProfile, session_strength, check_rate_limit twice, can_access_lesson,
  // lesson_videos, lesson_progress and record_lesson_progress: 8 round trips.
  assert.deepEqual(calls, ['store.guard', 'learning.saveWatch']);
});

Deno.test('save-progress: never lowers progress, but the position may move back', async () => {
  const env = setup();
  await save(env, 20);
  advance(env, 30_000);
  const p = await save(env, 5, 3);
  assert.equal(p.watched_s, 20);
  assert.equal(p.last_position_s, 3);
  advance(env, 30_000);
  assert.deepEqual(await save(env, 20, 3), p, 'a repeated heartbeat changes nothing');
});

Deno.test('save-progress: watching the same part again adds nothing', async () => {
  const env = setup();
  await save(env, 60);
  for (let i = 0; i < 9; i++) {
    advance(env, 120_000);
    assert.equal((await save(env, 120)).watched_s, 120, `rewatch ${i + 1}`);
  }
  advance(env, 60_000);
  const p = await save(env, [
    [100, 130],
    [300, 360],
  ]);
  assert.equal(p.watched_s, 120 + 10 + 60, 'only the new parts count');
  assert.equal(p.watched_pct, 31.66);
});

Deno.test('save-progress: coverage grows no faster than the video can play', async () => {
  const env = setup();
  assert.equal((await save(env, 600)).watched_s, HEARTBEAT_SLACK_S);
  advance(env, 30_000);
  assert.equal((await save(env, 600)).watched_s, HEARTBEAT_SLACK_S + 60 + HEARTBEAT_SLACK_S);
  advance(env, 600_000);
  const p = await save(env, [[0, 43_200]], 43_200);
  assert.equal(p.watched_s, 600, 'capped at the video length');
  assert.equal(p.watched_pct, 100);
  assert.equal(p.last_position_s, 600);
});

Deno.test(
  'save-progress: 90% watched completes the lesson once the quiz is submitted',
  async () => {
    const env = setup();
    await save(env, 10);
    advance(env, 600_000);
    const watched = await save(env, 545);
    assert.equal(watched.watched_pct, 90.83);
    assert.equal(watched.completed_at, null, 'the quiz is not submitted yet');

    const { attempt } = await start(env, LEARN.quiz1);
    advance(env, 60_000);
    await submit(env, attempt.id, []);
    const doneAt = env.world.clock.toISOString();
    advance(env, 10_000);
    assert.equal((await save(env, 550)).completed_at, doneAt);
  },
);

Deno.test('save-progress: a submitted quiz then 90% watched completes the lesson', async () => {
  const env = setup();
  const { attempt } = await start(env, LEARN.quiz1);
  await submit(env, attempt.id, []);
  await save(env, 10);
  advance(env, 600_000);
  assert.equal((await save(env, 400)).completed_at, null);
  advance(env, 60_000);
  assert.equal((await save(env, 560)).completed_at, env.world.clock.toISOString());
});

Deno.test('save-progress: a lesson without a quiz completes on the video alone', async () => {
  const env = setup();
  env.learning.assessments.delete(LEARN.quiz1);
  await save(env, 10);
  advance(env, 600_000);
  assert.notEqual((await save(env, 590)).completed_at, null);
});

Deno.test('save-progress: refuses lessons without access or without a ready video', async () => {
  const env = setup();
  const draft = await call(spec, env, KID1, {
    lesson_id: LEARN.lesson2,
    ranges: [[0, 1]],
    position_s: 1,
  });
  assert.equal(draft.body.error?.code, 'forbidden');
  const unknown = await call(spec, env, KID1, {
    lesson_id: crypto.randomUUID(),
    ranges: [[0, 1]],
    position_s: 1,
  });
  assert.equal(unknown.body.error?.code, 'forbidden');
  env.learning.videos.set(LEARN.lesson1, { duration_s: 600, status: 'uploading' });
  const noVideo = await call(spec, env, KID1, {
    lesson_id: LEARN.lesson1,
    ranges: [[0, 1]],
    position_s: 1,
  });
  assert.equal(noVideo.body.error?.code, 'conflict');
  assert.equal(env.learning.progress.size, 0);
});

Deno.test('save-progress: refuses bad times and ranges, and the old watched_s field', async () => {
  const env = setup();
  const bodies = [
    ...[-1, 1.5, 43_201].map((position_s) => ({ position_s, ranges: [] })),
    ...[
      [-1, 2],
      [0, 1.5],
      [0, 43_201],
      [5, 5],
      [6, 5],
    ].map((r) => ({ position_s: 0, ranges: [r] })),
    { position_s: 0, ranges: Array.from({ length: 501 }, (_, i) => [2 * i, 2 * i + 1]) },
    { position_s: 0, ranges: [], watched_s: 10 },
  ];
  for (const b of bodies) {
    const res = await call(spec, env, KID1, { lesson_id: LEARN.lesson1, ...b });
    assert.equal(res.body.error?.code, 'bad_request', JSON.stringify(b).slice(0, 80));
  }
  assert.equal(env.learning.saveWatchCalls, 0);
});

Deno.test(
  'save-progress: a recap item never completes, though watched to the end (adr 0112)',
  async () => {
    const env = setup();
    env.learning.assessments.delete(LEARN.quiz1);
    env.learning.recaps.add(LEARN.lesson1);
    await save(env, 10);
    advance(env, 600_000);
    const p = await save(env, 600);
    assert.equal(p.watched_pct, 100, 'its watching is still saved');
    assert.equal(p.completed_at, null);
  },
);
