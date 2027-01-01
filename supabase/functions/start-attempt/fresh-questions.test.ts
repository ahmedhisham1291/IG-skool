// Fresh questions on each try (docs/adr/0115): an assessment whose slots hold alternatives draws
// one question per slot for each attempt, the unseen ones first; the draw is stored with the
// attempt, and every later call (resume, answers, submit, review, pictures) uses that draw only.
import assert from 'node:assert/strict';
import { attemptReviewResponse, startAttemptResponse } from '@ig-skool/shared';
import { spec as review } from '../get-attempt-review/logic.ts';
import { spec as imageUrl } from '../image-url/logic.ts';
import { advance, call, IDS, setup, type TestEnv } from '../_shared/testing/fakes.ts';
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

const SLOTS = 4;

/** Pool question `s<slot>a<alt>`: a numeric question whose answer is 10 * slot + alt. */
function poolId(slot: number, alt: number): string {
  return `70000000-0000-4000-8000-0000000${String(slot).padStart(2, '0')}${String(alt).padStart(3, '0')}`;
}

/** Makes an assessment a pool of SLOTS slots with `alts` alternatives; slot n is worth n marks. */
function makePool(env: TestEnv, assessmentId: string, alts: number): void {
  const links = [];
  for (let slot = 1; slot <= SLOTS; slot++)
    for (let alt = 1; alt <= alts; alt++) {
      const id = poolId(slot, alt);
      env.learning.extraQuestions.set(id, {
        question_id: id,
        type: 'numeric',
        stem_md: `Pool question ${slot}.${alt}`,
        options: null,
        calculator: true,
        image_path: null,
      });
      env.learning.keys.set(id, {
        question_id: id,
        answer_key: { value: 10 * slot + alt },
        solution_md: `Worked solution ${slot}.${alt}`,
      });
      links.push({ question_id: id, position: links.length, marks: slot, slot });
    }
  env.learning.links.set(assessmentId, links);
}

/** The right answer of a pool question, from its id. */
function rightAnswer(id: string) {
  const slot = Number(id.slice(-5, -3));
  const alt = Number(id.slice(-3));
  return { question_id: id, answer: { text: String(10 * slot + alt) } };
}

async function startPool(env: TestEnv, assessmentId: string, token = KID1) {
  return startAttemptResponse.parse(await start(env, assessmentId, token));
}

const SECRETS = /Worked solution|solution_md|answer_key|correct_choice|"value"/;

// The wrong role, a weak session, unknown fields and oversized bodies: start-attempt.test.ts.

Deno.test('fresh questions: one question per slot, no key, and an equal total', async () => {
  const env = setup();
  makePool(env, LEARN.exam1, 3);
  const data = await startPool(env, LEARN.exam1);
  assert.equal(data.questions.length, SLOTS);
  const slots = data.questions.map((q) => Number(q.question_id.slice(-5, -3))).sort();
  assert.deepEqual(slots, [1, 2, 3, 4]);
  assert.equal(data.attempt.max_score, 1 + 2 + 3 + 4);
  assert.deepEqual(
    data.questions.map((q) => q.position),
    [0, 1, 2, 3],
  );
  assert.doesNotMatch(JSON.stringify(data), SECRETS);
  const stored = env.learning.attempts.find((a) => a.id === data.attempt.id);
  assert.deepEqual(
    stored?.question_ids,
    data.questions.map((q) => q.question_id),
  );
});

Deno.test(
  'fresh questions: the second exam attempt shares no question with the first',
  async () => {
    for (let run = 0; run < 20; run++) {
      const env = setup();
      makePool(env, LEARN.exam1, 2);
      const first = await startPool(env, LEARN.exam1);
      assert.equal((await submit(env, first.attempt.id, [])).status, 200);
      const second = await startPool(env, LEARN.exam1);
      const seen = new Set(first.questions.map((q) => q.question_id));
      assert.equal(second.questions.length, SLOTS);
      assert.ok(
        second.questions.every((q) => !seen.has(q.question_id)),
        `run ${run}`,
      );
      assert.equal(second.attempt.max_score, first.attempt.max_score);
    }
  },
);

Deno.test(
  'fresh questions: a quiz takes the least recently seen once a slot is used up',
  async () => {
    const env = setup();
    makePool(env, LEARN.quiz1, 2);
    const tries: string[][] = [];
    for (let i = 0; i < 3; i++) {
      const data = await startPool(env, LEARN.quiz1);
      tries.push(data.questions.map((q) => q.question_id).sort());
      await finishQuiz(env, data, (id) => rightAnswer(id).answer);
      advance(env, 60_000);
    }
    assert.deepEqual(tries[2], tries[0]);
    assert.ok(tries[1]?.every((id) => !tries[0]?.includes(id)));
  },
);

Deno.test('fresh questions: an exam leaves what the kid met in quizzes for last', async () => {
  for (let run = 0; run < 20; run++) {
    const env = setup();
    makePool(env, LEARN.exam1, 3);
    const met = new Map([
      ...[1, 2, 3, 4].map((slot) => [poolId(slot, 1), 1_000] as const),
      ...[1, 2, 3].map((slot) => [poolId(slot, 2), 2_000] as const),
      [poolId(4, 3), 3_000] as const,
    ]);
    const first = env.learning.attempts.length;
    env.learning.met.set(`${IDS.kid1}:${LEARN.exam1}`, met);
    const data = await startPool(env, LEARN.exam1);
    assert.equal(env.learning.attempts.length, first + 1);
    assert.deepEqual(data.questions.map((q) => q.question_id).sort(), [
      poolId(1, 3),
      poolId(2, 3),
      poolId(3, 3),
      poolId(4, 2),
    ]);
  }
});

Deno.test('fresh questions: a quiz does not ask what was met elsewhere', async () => {
  const env = setup();
  makePool(env, LEARN.quiz1, 2);
  let asked = 0;
  env.learning.questionsMet = () => {
    asked++;
    return Promise.resolve(new Map());
  };
  await startPool(env, LEARN.quiz1);
  assert.equal(asked, 0);
});

Deno.test('fresh questions: a repeated or simultaneous start makes one draw', async () => {
  const env = setup();
  makePool(env, LEARN.exam1, 3);
  const [a, b] = await Promise.all([startPool(env, LEARN.exam1), startPool(env, LEARN.exam1)]);
  const again = await startPool(env, LEARN.exam1);
  assert.equal(env.learning.attempts.length, 1);
  for (const other of [b, again]) {
    assert.equal(other.attempt.id, a.attempt.id);
    assert.deepEqual(
      other.questions.map((q) => q.question_id),
      a.questions.map((q) => q.question_id),
    );
  }
  assert.equal(again.resumed, true);
});

Deno.test('fresh questions: only the drawn questions are marked and counted', async () => {
  const env = setup();
  makePool(env, LEARN.exam1, 2);
  const data = await startPool(env, LEARN.exam1);
  const drawn = new Set(data.questions.map((q) => q.question_id));
  const notDrawn = env.learning.links
    .get(LEARN.exam1)
    ?.map((l) => l.question_id)
    .filter((id) => !drawn.has(id));
  const res = await submit(env, data.attempt.id, [
    ...[...drawn].map(rightAnswer),
    ...(notDrawn ?? []).map(rightAnswer),
  ]);
  assert.equal(res.status, 200, JSON.stringify(res.body));
  const stored = env.learning.answers.filter((x) => x.attempt_id === data.attempt.id);
  assert.deepEqual(stored.map((x) => x.question_id).sort(), [...drawn].sort());
  const summary = (res.body.data as { attempt: { score: number; max_score: number } }).attempt;
  assert.equal(summary.score, 10);
  assert.equal(summary.max_score, 10);
});

Deno.test('fresh questions: a quiz refuses an answer to a question it did not draw', async () => {
  const env = setup();
  makePool(env, LEARN.quiz1, 2);
  const data = await startPool(env, LEARN.quiz1);
  const drawn = new Set(data.questions.map((q) => q.question_id));
  const other = env.learning.links.get(LEARN.quiz1)?.find((l) => !drawn.has(l.question_id));
  const res = await answer(env, data.attempt.id, other?.question_id ?? '', { text: '1' });
  assert.equal(res.body.error?.code, 'not_found');
  for (const id of drawn) {
    const ok = await answer(env, data.attempt.id, id, rightAnswer(id).answer);
    assert.equal(ok.status, 200, JSON.stringify(ok.body));
  }
  const closed = env.learning.attempts.find((a) => a.id === data.attempt.id);
  assert.equal(closed?.status, 'submitted');
  assert.equal(closed?.score, closed?.max_score);
});

Deno.test(
  'fresh questions: a review shows the questions and solutions of its own attempt alone (adr 0193)',
  async () => {
    const env = setup();
    makePool(env, LEARN.exam1, 2);
    const first = await startPool(env, LEARN.exam1);
    await submit(env, first.attempt.id, []);
    const res = await call(review, env, KID1, { attempt_id: first.attempt.id });
    assert.equal(res.status, 200, JSON.stringify(res.body));
    const data = attemptReviewResponse.parse(res.body.data);
    assert.equal(data.solutions_open, true);
    const given = new Set(first.questions.map((q) => q.question_id));
    for (const { question_id: id } of env.learning.links.get(LEARN.exam1) ?? [])
      assert.equal(
        JSON.stringify(res.body).includes(env.learning.keys.get(id)!.solution_md),
        given.has(id),
        `solution of ${id}`,
      );
    assert.deepEqual(
      data.questions.map((q) => q.question_id),
      first.questions.map((q) => q.question_id),
    );
    const second = await startPool(env, LEARN.exam1);
    await submit(env, second.attempt.id, []);
    const after = await call(review, env, KID1, { attempt_id: second.attempt.id });
    const opened = attemptReviewResponse.parse(after.body.data);
    assert.equal(opened.solutions_open, true);
    assert.deepEqual(
      opened.questions.map((q) => q.question_id),
      second.questions.map((q) => q.question_id),
    );
  },
);

Deno.test(
  "fresh questions: another family's kid cannot use the attempt or its pictures",
  async () => {
    const env = setup();
    registerKid3(env);
    makePool(env, LEARN.exam1, 2);
    const data = await startPool(env, LEARN.exam1);
    assert.equal((await submit(env, data.attempt.id, [], KID3)).body.error?.code, 'not_found');
    const seen = await call(review, env, KID3, { attempt_id: data.attempt.id });
    assert.equal(seen.body.error?.code, 'not_found');
    const pictures = await call(imageUrl, env, 'parent2:aal2', {
      kind: 'attempt',
      attempt_id: data.attempt.id,
    });
    assert.equal(pictures.body.error?.code, 'not_found');
  },
);

Deno.test('fresh questions: pictures of a question outside the draw are refused', async () => {
  const env = setup();
  makePool(env, LEARN.exam1, 2);
  const data = await startPool(env, LEARN.exam1);
  const drawn = new Set(data.questions.map((q) => q.question_id));
  const other = env.learning.links.get(LEARN.exam1)?.find((l) => !drawn.has(l.question_id));
  const res = await call(imageUrl, env, KID1, {
    kind: 'attempt',
    attempt_id: data.attempt.id,
    question_ids: [other?.question_id],
  });
  assert.equal(res.body.error?.code, 'not_found');
});

Deno.test('fresh questions: bad input is refused before any draw', async () => {
  const env = setup();
  makePool(env, LEARN.exam1, 2);
  for (const body of [{ assessment_id: 'not an id' }, { assessment_id: LEARN.exam1, extra: 1 }]) {
    const res = await call(spec, env, KID1, body);
    assert.equal(res.body.error?.code, 'bad_request');
  }
  assert.equal(env.learning.attempts.length, 0);
});
