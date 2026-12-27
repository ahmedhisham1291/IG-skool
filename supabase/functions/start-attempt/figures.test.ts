// Question figures through the attempt functions (docs/adr/0135). Abuse tests: whatever the rows
// hold, no response before the answer is submitted carries the author's figure, the solution's
// figure or anything that tells the answer. Each check reads the JSON itself.
import assert from 'node:assert/strict';
import {
  answerQuestionResponse,
  type AttemptReviewResponse,
  attemptReviewResponse,
  compileFigure,
  figureSchema,
  repeatable,
  startAttemptResponse,
  UNKNOWN_FIGURE,
} from '@ig-skool/shared';
import { spec as answerQuestion } from '../answer-question/logic.ts';
import { spec as review } from '../get-attempt-review/logic.ts';
import { call, setup, type TestEnv } from '../_shared/testing/fakes.ts';
import { LEARN } from '../_shared/testing/fake_learning.ts';
import {
  answer,
  KID1,
  KID3,
  registerKid3,
  start,
  submit,
} from '../_shared/testing/learning_calls.ts';
import { spec } from './logic.ts';

const TRIANGLE = '70000000-0000-4000-8000-000000000001';
const CUBES = '70000000-0000-4000-8000-000000000002';
/** Angle x is 110°: marked by its letter, on a sketch. The solution's figure says it. */
const SOURCE = {
  kind: 'shape',
  scale: 'sketch',
  parts: [{ shape: 'triangle', given: { base: 6, left_angle: 70, right_angle: 70 } }],
  points: [{ name: 'D', on: 'AB', ratio: 1.5 }],
  lines: [{ from: 'B', to: 'D' }],
  angles: [{ at: 'BAC' }, { at: 'DBC', text: 'x' }],
  equal: [['AC', 'BC']],
};
const SOLUTION = { ...SOURCE, scale: 'true', angles: [{ at: 'BAC' }, { at: 'DBC' }] };
/** Five cubes, one of them behind the others. */
const TOWERS = {
  kind: 'solid',
  solid: {
    form: 'cubes',
    heights: [
      [1, 1],
      [1, 2],
    ],
  },
};
const drawn = (figure: unknown) => compileFigure(figureSchema.parse(figure), repeatable()).figure;

const SECRETS =
  /110|solution_|figure_source|figure_check|figure_reads_answer|left_angle|given|"heights":\[\[|"scale"|answer_key|by_eye/;

/** Puts the two figure questions in the quiz and in the exam of lesson 1. */
function world(): TestEnv {
  const env = setup();
  env.world.settings.set('feature.question_figures', true);
  const add = (id: string, figure: unknown, value: number, solution: unknown) => {
    env.learning.extraQuestions.set(id, {
      question_id: id,
      type: 'numeric',
      stem_md: 'Look at the figure.',
      options: null,
      calculator: false,
      image_path: null,
      figure: drawn(figure),
    });
    // A row with every column of question_keys: only what the functions name may leave.
    env.learning.keys.set(id, {
      question_id: id,
      answer_key: { value },
      solution_md: `It is ${value}.`,
      solution_figure: solution ? drawn(solution) : null,
      ...{ figure_source: { figure, solution_figure: solution, figure_check: { by_eye: 'x' } } },
    });
  };
  add(TRIANGLE, SOURCE, 110, SOLUTION);
  add(CUBES, TOWERS, 5, null);
  const links = [TRIANGLE, CUBES].map((question_id, position) => ({
    question_id,
    position,
    marks: 1,
  }));
  env.learning.links.set(LEARN.quiz1, links);
  env.learning.links.set(LEARN.exam1, links);
  return env;
}
const resultOf = (res: { body: { data?: Record<string, unknown> } }) =>
  answerQuestionResponse.parse(res.body.data).result;
async function reviewed(env: TestEnv, token: string, id: string) {
  const res = await call(review, env, token, { attempt_id: id });
  assert.equal(res.status, 200, `${token}: ${JSON.stringify(res.body)}`);
  const data: AttemptReviewResponse = attemptReviewResponse.parse(res.body.data);
  return { raw: JSON.stringify(res.body), data };
}

for (const [kind, id] of [
  ['quiz', LEARN.quiz1],
  ['exam', LEARN.exam1],
] as const) {
  Deno.test(
    `figures: starting and resuming a ${kind} sends the drawn form and no secret`,
    async () => {
      const env = world();
      for (const step of ['new', 'resumed']) {
        const data = await start(env, id);
        assert.doesNotMatch(JSON.stringify(data), SECRETS, step);
        const { questions } = startAttemptResponse.parse(data);
        assert.deepEqual(questions.find((q) => q.question_id === TRIANGLE)?.figure, drawn(SOURCE));
        assert.deepEqual(questions.find((q) => q.question_id === CUBES)?.figure, drawn(TOWERS));
      }
    },
  );
}

Deno.test('figures: the drawn form differs from the truth, and hides the cube behind', () => {
  assert.match(JSON.stringify(drawn(SOLUTION)), /110°/);
  const other = {
    ...TOWERS,
    solid: {
      ...TOWERS.solid,
      heights: [
        [0, 1],
        [1, 2],
      ],
    },
  };
  assert.deepEqual(drawn(TOWERS), drawn(other), 'four cubes and five look the same');
});

Deno.test(
  'figures: a quiz answer brings the figure of its own solution, and of no other',
  async () => {
    const env = world();
    const { attempt } = await start(env, LEARN.quiz1);
    const cubes = await answer(env, attempt.id, CUBES, { text: '4' });
    assert.equal(cubes.status, 200, JSON.stringify(cubes.body));
    assert.equal('solution_figure' in resultOf(cubes), false, 'it has none');
    assert.doesNotMatch(JSON.stringify(cubes.body), /110|figure_source|figure_check/);
    // The quiz is still open: resuming it shows the first solution only.
    assert.doesNotMatch(
      JSON.stringify(await start(env, LEARN.quiz1)),
      /110|solution_figure|figure_source/,
    );
    const triangle = await answer(env, attempt.id, TRIANGLE, { text: '100' });
    assert.deepEqual(resultOf(triangle).solution_figure, drawn(SOLUTION));
    assert.doesNotMatch(JSON.stringify(triangle.body), /figure_source|figure_check|left_angle/);
  },
);

Deno.test('figures: an exam keeps the solution figure until its solutions open', async () => {
  const env = world();
  const wrong = [{ question_id: TRIANGLE, answer: { text: '1' } }];
  const first = (await start(env, LEARN.exam1)).attempt.id;
  const sent = await submit(env, first, wrong);
  assert.equal(sent.status, 200);
  assert.doesNotMatch(JSON.stringify(sent.body), SECRETS);
  for (const token of [KID1, 'parent1:aal2']) {
    const { raw, data } = await reviewed(env, token, first);
    assert.equal(data.solutions_open, false);
    assert.doesNotMatch(raw, SECRETS, token);
    assert.deepEqual(data.questions[0]?.figure, drawn(SOURCE), 'the question keeps its picture');
  }
  // A teacher sees solutions at once, and still not the author's form.
  const teacher = await reviewed(env, 'teacher:aal2', first);
  assert.deepEqual(teacher.data.questions[0]?.solution_figure, drawn(SOLUTION));
  assert.doesNotMatch(teacher.raw, /figure_source|figure_check|left_angle/);
  const second = (await start(env, LEARN.exam1)).attempt.id;
  await submit(env, second, wrong);
  for (const token of [KID1, 'parent1:aal2']) {
    const { raw, data } = await reviewed(env, token, second);
    assert.equal(data.solutions_open, true);
    assert.deepEqual(data.questions[0]?.solution_figure, drawn(SOLUTION));
    assert.equal(data.questions[1] && 'solution_figure' in data.questions[1], false);
    assert.doesNotMatch(raw, /figure_source|figure_check|left_angle/, token);
  }
});

Deno.test(
  'figures: a question shared with an unfinished exam keeps its solution figure hidden',
  async () => {
    const env = world();
    env.learning.assessments.get(LEARN.hiddenExam)!.published = true;
    env.learning.links.set(LEARN.hiddenExam, [{ question_id: TRIANGLE, position: 0, marks: 1 }]);
    let id = '';
    for (let i = 0; i < 2; i++) {
      id = (await start(env, LEARN.exam1)).attempt.id;
      await submit(env, id, []);
    }
    const { raw, data } = await reviewed(env, KID1, id);
    assert.equal(data.solutions_open, true);
    assert.equal(data.questions[0] && 'solution_figure' in data.questions[0], false);
    assert.doesNotMatch(raw, /110/);
  },
);

Deno.test("figures: an author's form in the row never leaves, in either column", async () => {
  const env = world();
  const row = env.learning.extraQuestions.get(TRIANGLE)!;
  const bad = [
    SOURCE,
    { v: 1, figure: SOURCE },
    { ...drawn(SOURCE), figure_check: { measure: 'angle', of: 'x' } },
    { ...drawn(SOURCE), answer: 110 },
    { v: 2, figure: { kind: 'hologram', answer: 110 } },
    '110',
  ];
  for (const figure of bad) {
    env.learning.extraQuestions.set(TRIANGLE, { ...row, figure });
    const data = await start(env, LEARN.quiz1);
    assert.doesNotMatch(JSON.stringify(data), SECRETS);
    const { questions } = startAttemptResponse.parse(data);
    assert.deepEqual(questions.find((q) => q.question_id === TRIANGLE)?.figure, UNKNOWN_FIGURE);
  }
  // One line each: the event and the question's id, and nothing of the figure.
  assert.deepEqual(
    env.errors,
    bad.map(() => ({ event: 'start-attempt.figure_unreadable', data: { question: TRIANGLE } })),
  );
  env.errors.length = 0;
  const key = env.learning.keys.get(TRIANGLE)!;
  env.learning.keys.set(TRIANGLE, { ...key, solution_figure: { figure: SOLUTION } });
  const { attempt } = await start(env, LEARN.quiz1);
  const res = await answer(env, attempt.id, TRIANGLE, { text: '1' });
  assert.deepEqual(resultOf(res).solution_figure, UNKNOWN_FIGURE);
  assert.doesNotMatch(JSON.stringify(res.body), /left_angle/);
});

Deno.test(
  'figures: while the switch is off a notice stands in for each one, in a quiz or an exam',
  async () => {
    const env = world();
    env.world.settings.set('feature.question_figures', false);
    // The third question has no picture, so nothing may say that one is missing.
    for (const id of [LEARN.quiz1, LEARN.exam1])
      env.learning.links.get(id)!.push({ question_id: LEARN.qMcq, position: 2, marks: 1 });
    type Sent = { question_id: string; figure?: unknown; solution_figure?: unknown };
    const pick = (rows: readonly Sent[], id: string) => rows.find((r) => r.question_id === id)!;
    const notices = (rows: readonly Sent[], where: string) => {
      assert.equal(rows.length, 3, `${where}: every question is still sent`);
      for (const id of [TRIANGLE, CUBES])
        assert.deepEqual(pick(rows, id).figure, UNKNOWN_FIGURE, where);
      assert.equal('figure' in pick(rows, LEARN.qMcq), false, where);
    };
    const undrawn = (value: unknown, where: string) =>
      assert.doesNotMatch(JSON.stringify(value), /"v":1|110°|figure_source/, where);

    const quiz = await start(env, LEARN.quiz1);
    undrawn(quiz, 'a new quiz');
    notices(startAttemptResponse.parse(quiz).questions, 'a new quiz');
    const triangle = await answer(env, quiz.attempt.id, TRIANGLE, { text: '1' });
    undrawn(triangle.body, 'an answer');
    assert.deepEqual(resultOf(triangle).solution_figure, UNKNOWN_FIGURE);
    const cubes = await answer(env, quiz.attempt.id, CUBES, { text: '5' });
    assert.equal('solution_figure' in resultOf(cubes), false, 'its solution has no picture');
    const resumed = await start(env, LEARN.quiz1);
    undrawn(resumed, 'a resumed quiz');
    const { questions, answered } = startAttemptResponse.parse(resumed);
    notices(questions, 'a resumed quiz');
    assert.deepEqual(pick(answered, TRIANGLE).solution_figure, UNKNOWN_FIGURE);
    assert.equal('solution_figure' in pick(answered, CUBES), false);

    for (let i = 0; i < 2; i++) {
      const exam = await start(env, LEARN.exam1);
      undrawn(exam, 'an exam');
      notices(startAttemptResponse.parse(exam).questions, 'an exam');
      await submit(env, exam.attempt.id, []);
      const { raw, data } = await reviewed(env, KID1, exam.attempt.id);
      undrawn(JSON.parse(raw), 'a review');
      notices(data.questions, 'a review');
      const open = i === 1;
      assert.equal(data.solutions_open, open);
      // The notice for a solution's picture waits for the solution like the picture itself.
      assert.deepEqual(
        pick(data.questions, TRIANGLE).solution_figure,
        open ? UNKNOWN_FIGURE : undefined,
      );
      assert.equal('solution_figure' in pick(data.questions, CUBES), false);
    }
    assert.deepEqual(env.errors, [], 'a switch that is off is no fault of the figure');
    // A missing row reads as off.
    env.world.settings.delete('feature.question_figures');
    const unset = await start(env, LEARN.quiz1);
    undrawn(unset, 'without the row');
    notices(startAttemptResponse.parse(unset).questions, 'without the row');
  },
);

Deno.test('figures: questions without one cost no read of the switch', async () => {
  const env = setup();
  const reads: string[] = [];
  const real = env.steps.featureOn.bind(env.steps);
  env.steps.featureOn = (name) => {
    reads.push(name);
    return real(name);
  };
  await start(env, LEARN.quiz1);
  assert.equal(reads.includes('question_figures'), false);
});

Deno.test('figures: the wrong role, another family and bad input get no figure', async () => {
  const env = world();
  registerKid3(env);
  const { attempt } = await start(env, LEARN.exam1);
  const none = (res: { status: number; body: unknown }, status: number, why: string) => {
    assert.equal(res.status, status, `${why}: ${JSON.stringify(res.body)}`);
    assert.doesNotMatch(JSON.stringify(res.body), /figure|110/, why);
  };
  for (const token of ['parent1:aal2', 'teacher:aal2', 'editor:aal2', 'admin:aal2'])
    none(await call(spec, env, token, { assessment_id: LEARN.exam1 }), 403, `${token} starts`);
  // Nobody reviews an attempt that is still open, a teacher included.
  for (const token of [KID1, 'parent1:aal2', 'teacher:aal2'])
    none(await call(review, env, token, { attempt_id: attempt.id }), 409, `${token} looks early`);
  await submit(env, attempt.id, []);
  for (const token of [KID3, 'parent2:aal2'])
    none(await call(review, env, token, { attempt_id: attempt.id }), 404, `${token} reviews`);
  const quiz = (await start(env, LEARN.quiz1)).attempt.id;
  none(await answer(env, quiz, TRIANGLE, { text: '1' }, KID3), 404, 'another kid answers');
  const extra = { attempt_id: quiz, question_id: TRIANGLE, answer: { text: '1' }, figure: true };
  none(await call(answerQuestion, env, KID1, extra), 400, 'an unknown field');
  none(
    await call(spec, env, KID1, { assessment_id: LEARN.quiz1, with: 'figure_source' }),
    400,
    'an unknown field',
  );
});

Deno.test('figures: a question without one answers exactly the fields it always had', async () => {
  const env = setup();
  const data = startAttemptResponse.parse(await start(env, LEARN.quiz1));
  assert.deepEqual(Object.keys(data.questions[0] ?? {}).sort(), [
    'calculator',
    'image_expires_at',
    'image_path',
    'image_url',
    'marks',
    'options',
    'position',
    'question_id',
    'stem_md',
    'type',
  ]);
  const res = await answer(env, data.attempt.id, LEARN.qMcq, { choice: 'b' });
  assert.equal('solution_figure' in resultOf(res), false);
});
