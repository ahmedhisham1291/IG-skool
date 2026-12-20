import assert from 'node:assert/strict';
import { EXAM_GRACE_S, submitAttemptResponse } from '@ig-skool/shared';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { advance, IDS, setup, type TestEnv } from '../_shared/testing/fakes.ts';
import { LEARN } from '../_shared/testing/fake_learning.ts';
import {
  answer,
  finishQuiz,
  KID1,
  KID3,
  registerKid3,
  start,
  submit,
} from '../_shared/testing/learning_calls.ts';
import { spec } from './logic.ts';

const ALL_RIGHT = [
  { question_id: LEARN.qMcq, answer: { choice: 'b' } },
  { question_id: LEARN.qNum, answer: { text: '0.4' } },
  { question_id: LEARN.qExact, answer: { text: '25 × π' } },
];

abuseTests({
  spec,
  body: { attempt_id: '60000000-0000-4000-8000-000000000001', answers: ALL_RIGHT },
  goodToken: KID1,
  weakToken: 'kid2:aal2',
  wrongRoleTokens: ['parent1:aal2', 'teacher:aal2', 'editor:aal2', 'admin:aal2'],
});

function summary(res: { body: { data?: unknown } }) {
  return submitAttemptResponse.parse(res.body.data).attempt;
}

function watched(env: TestEnv, pct: number): void {
  env.learning.progress.set(`${IDS.kid1}:${LEARN.lesson1}`, {
    kid_id: IDS.kid1,
    lesson_id: LEARN.lesson1,
    watched_s: Math.round(6 * pct),
    watched_pct: pct,
    last_position_s: 0,
    completed_at: null,
    updated_at: env.world.clock.toISOString(),
  });
}

Deno.test('submit-attempt: marks every exam answer and stores the score', async () => {
  const env = setup();
  const { attempt } = await start(env, LEARN.exam1);
  advance(env, 300_000);
  const res = await submit(env, attempt.id, ALL_RIGHT);
  const s = summary(res);
  assert.equal(s.status, 'submitted');
  assert.equal(s.score, 6);
  assert.equal(s.max_score, 6);
  assert.equal(s.percent, 100);
  assert.equal(s.submitted_at, env.world.clock.toISOString());
  assert.equal(env.learning.answers.length, 3);
  assert.ok(env.learning.answers.every((a) => a.is_correct && a.feedback === 'correct'));
  assert.ok(!JSON.stringify(res.body).includes('solution'), 'no solutions in the submit answer');
});

Deno.test('submit-attempt: unanswered and wrong answers score nothing', async () => {
  const env = setup();
  const { attempt } = await start(env, LEARN.exam1);
  const s = summary(
    await submit(env, attempt.id, [{ question_id: LEARN.qNum, answer: { text: '2/5' } }]),
  );
  assert.equal(s.score, 0);
  assert.equal(env.learning.answers[0]?.feedback, 'wrong_form');
});

Deno.test('submit-attempt: counts until the grace period ends, then expires', async () => {
  const inGrace = setup();
  const a = await start(inGrace, LEARN.exam1);
  advance(inGrace, 1200_000 + EXAM_GRACE_S * 1000);
  assert.equal(summary(await submit(inGrace, a.attempt.id, ALL_RIGHT)).status, 'submitted');

  const late = setup();
  watched(late, 95);
  const b = await start(late, LEARN.exam1);
  advance(late, 1200_000 + EXAM_GRACE_S * 1000 + 1);
  const s = summary(await submit(late, b.attempt.id, ALL_RIGHT));
  assert.equal(s.status, 'expired');
  assert.equal(s.score, 6, 'a late exam is marked for the review');
  assert.equal(
    late.learning.progress.get(`${IDS.kid1}:${LEARN.lesson1}`)?.completed_at,
    null,
    'a late exam does not complete the lesson',
  );
});

Deno.test('submit-attempt: the grace covers a queue and retries of a minute or more', () => {
  assert.ok(EXAM_GRACE_S >= 60 && EXAM_GRACE_S <= 90, 'docs/adr/0031');
});

Deno.test(
  'submit-attempt: a retry after a lost answer, inside the grace, returns the first result',
  async () => {
    const env = setup();
    const { attempt } = await start(env, LEARN.exam1);
    advance(env, 1200_000 + 30_000);
    // The first send arrived, but the phone timed out before the answer came back.
    const first = summary(await submit(env, attempt.id, ALL_RIGHT));
    assert.equal(first.status, 'submitted');
    advance(env, 40_000);
    const retry = summary(await submit(env, attempt.id, ALL_RIGHT));
    assert.deepEqual(retry, first, 'the retry, past the grace now, keeps the submitted grade');
    assert.equal(env.learning.answers.length, ALL_RIGHT.length);
  },
);

Deno.test(
  'submit-attempt: a repeated call returns the stored result and changes nothing',
  async () => {
    const env = setup();
    const { attempt } = await start(env, LEARN.exam1);
    const first = await submit(env, attempt.id, ALL_RIGHT);
    advance(env, 5_000);
    const again = await submit(env, attempt.id, [
      { question_id: LEARN.qMcq, answer: { choice: 'a' } },
    ]);
    assert.deepEqual(again.body, first.body);
    advance(env, 3600_000);
    assert.deepEqual((await submit(env, attempt.id, [])).body, first.body);
    assert.equal(env.learning.answers.length, 3);
    assert.equal(env.learning.answers.find((x) => x.question_id === LEARN.qMcq)?.is_correct, true);
  },
);

Deno.test('submit-attempt: two submissions at once store one result', async () => {
  const env = setup();
  const { attempt } = await start(env, LEARN.exam1);
  const [a, b] = await Promise.all([
    submit(env, attempt.id, ALL_RIGHT),
    submit(env, attempt.id, ALL_RIGHT),
  ]);
  assert.equal(summary(a).score, 6);
  assert.equal(summary(b).score, 6);
  assert.equal(env.learning.answers.length, 3);
});

function completedAt(env: TestEnv): string | null | undefined {
  return env.learning.progress.get(`${IDS.kid1}:${LEARN.lesson1}`)?.completed_at;
}

function statusOf(env: TestEnv, id: string): string | undefined {
  return env.learning.attempts.find((a) => a.id === id)?.status;
}

Deno.test(
  'submit-attempt: an empty quiz hand-in is refused and completes nothing (S-2)',
  async () => {
    const env = setup();
    watched(env, 92);
    const { attempt } = await start(env, LEARN.quiz1);
    for (const answers of [undefined, []]) {
      const res = await submit(env, attempt.id, answers);
      assert.equal(res.body.error?.code, 'bad_request', JSON.stringify(res.body));
    }
    assert.equal(statusOf(env, attempt.id), 'in_progress');
    assert.equal(completedAt(env), null, 'the lesson is not completed');
  },
);

Deno.test('submit-attempt: a quiz with a question left unanswered stays open', async () => {
  const env = setup();
  watched(env, 92);
  const { attempt } = await start(env, LEARN.quiz1);
  await answer(env, attempt.id, LEARN.qNum, { text: '0.4' });
  const res = await submit(env, attempt.id);
  assert.equal(res.body.error?.code, 'bad_request');
  assert.equal(statusOf(env, attempt.id), 'in_progress');
  assert.equal(completedAt(env), null);
  // The kid can still finish it by answering.
  const last = await answer(env, attempt.id, LEARN.qMcq, { choice: 'b' });
  assert.equal((last.body.data as { attempt: { status: string } }).attempt.status, 'submitted');
});

Deno.test(
  'submit-attempt: closes a quiz whose only unanswered question was removed, and completes',
  async () => {
    const env = setup();
    watched(env, 92);
    const { attempt } = await start(env, LEARN.quiz1);
    await answer(env, attempt.id, LEARN.qMcq, { choice: 'b' });
    // An editor removes the drawn question the kid has not answered yet.
    env.learning.links.set(
      LEARN.quiz1,
      (env.learning.links.get(LEARN.quiz1) ?? []).filter((l) => l.question_id !== LEARN.qNum),
    );
    const s = summary(await submit(env, attempt.id));
    assert.equal(s.status, 'submitted');
    assert.equal(s.score, 1);
    assert.equal(s.max_score, 1);
    assert.equal(completedAt(env), env.world.clock.toISOString());
    const withAnswers = await submit(env, attempt.id, ALL_RIGHT.slice(0, 1));
    assert.equal(withAnswers.body.error?.code, 'bad_request');
  },
);

Deno.test('submit-attempt: a closed quiz handed in again returns its stored result', async () => {
  const env = setup();
  const started = await start(env, LEARN.quiz1);
  const last = await finishQuiz(env, started);
  const closed = (last.body.data as { attempt: unknown }).attempt;
  advance(env, 60_000);
  const again = await submit(env, started.attempt.id);
  assert.equal(again.status, 200, JSON.stringify(again.body));
  assert.deepEqual(summary(again), closed);
  assert.equal(env.learning.answers.length, 2);
});

Deno.test('submit-attempt: an unwatched lesson is not completed by its quiz', async () => {
  const env = setup();
  watched(env, 50);
  const started = await start(env, LEARN.quiz1);
  await finishQuiz(env, started);
  assert.equal(statusOf(env, started.attempt.id), 'submitted');
  assert.equal(completedAt(env), null);
});

Deno.test('submit-attempt: refuses duplicates and too many answers', async () => {
  const env = setup();
  const { attempt } = await start(env, LEARN.exam1);
  const twice = await submit(env, attempt.id, [ALL_RIGHT[0], ALL_RIGHT[0]]);
  assert.equal(twice.body.error?.code, 'bad_request');
  const tooMany = await submit(
    env,
    attempt.id,
    Array.from({ length: 101 }, () => ({ question_id: crypto.randomUUID(), answer: { text: '' } })),
  );
  assert.equal(tooMany.body.error?.code, 'bad_request');
  assert.equal(env.learning.attempts.find((a) => a.id === attempt.id)?.status, 'in_progress');
});

Deno.test(
  'submit-attempt: an answer to a question removed during the attempt is left out',
  async () => {
    const env = setup();
    const { attempt } = await start(env, LEARN.exam1);
    const links = env.learning.links.get(LEARN.exam1) ?? [];
    env.learning.links.set(
      LEARN.exam1,
      links.filter((l) => l.question_id !== LEARN.qExact),
    );
    const res = await submit(env, attempt.id, [
      ...ALL_RIGHT,
      { question_id: crypto.randomUUID(), answer: { text: '1' } },
    ]);
    const s = summary(res);
    assert.equal(s.status, 'submitted');
    assert.equal(s.score, 3);
    // The removed question counts in neither score nor max_score: everything left is right.
    assert.equal(s.max_score, 3);
    assert.equal(s.percent, 100);
    const stored = env.learning.answers.filter((a) => a.attempt_id === attempt.id);
    assert.deepEqual(stored.map((a) => a.question_id).sort(), [LEARN.qMcq, LEARN.qNum].sort());
  },
);

Deno.test("submit-attempt: another kid's attempt and unknown ids answer not_found", async () => {
  const env = setup();
  registerKid3(env);
  const { attempt } = await start(env, LEARN.exam1, KID3);
  for (const id of [attempt.id, crypto.randomUUID()]) {
    const res = await submit(env, id, ALL_RIGHT);
    assert.equal(res.status, 404);
  }
  assert.equal(env.learning.attempts[0]?.status, 'in_progress');
});

Deno.test(
  'submit-attempt: a second submission at the same moment stores nothing after the close',
  async () => {
    const env = setup();
    const { attempt } = await start(env, LEARN.exam1);
    // The second call reads the attempt as open, then the first one closes it before the second
    // stores its answers.
    env.learning.beforeStore = () => submit(env, attempt.id, [ALL_RIGHT[0]!]);
    const late = summary(await submit(env, attempt.id, ALL_RIGHT.slice(1)));
    assert.equal(late.status, 'submitted');
    assert.equal(late.score, 1, 'the result of the first call, unchanged');
    assert.deepEqual(
      env.learning.answers.map((a) => a.question_id),
      [LEARN.qMcq],
      'no answer is stored after the attempt was closed',
    );
  },
);

// D-6 (docs/adr/0054): every body the request schema accepts fits the size limit.
Deno.test('submit-attempt: takes 100 answers of 200 square roots each', async () => {
  const env = setup();
  const { attempt } = await start(env, LEARN.exam1);
  const answers = [
    ...ALL_RIGHT,
    ...Array.from({ length: 97 }, () => ({ question_id: crypto.randomUUID(), answer: {} })),
  ].map((a) => ({ question_id: a.question_id, answer: { text: '√'.repeat(200) } }));
  const res = await submit(env, attempt.id, answers);
  assert.equal(res.status, 200, JSON.stringify(res.body));
  assert.equal(summary(res).status, 'submitted');
});

Deno.test('submit-attempt: a choice padded past its length is refused', async () => {
  const env = setup();
  const { attempt } = await start(env, LEARN.exam1);
  const res = await submit(env, attempt.id, [
    { question_id: LEARN.qMcq, answer: { choice: `b${' '.repeat(5_000)}` } },
  ]);
  assert.equal(res.body.error?.code, 'bad_request');
  assert.equal(env.learning.attempts[0]?.status, 'in_progress');
});

Deno.test(
  'submit-attempt: a submitted lesson exam no longer completes a lesson (adr 0112)',
  async () => {
    const env = setup();
    watched(env, 95);
    const { attempt } = await start(env, LEARN.exam1);
    await submit(env, attempt.id, ALL_RIGHT);
    assert.equal(env.learning.progress.get(`${IDS.kid1}:${LEARN.lesson1}`)?.completed_at, null);
  },
);
