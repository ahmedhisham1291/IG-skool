// Shortcuts for the attempts tests: kid tokens and calls through the real handlers.
import assert from 'node:assert/strict';
import { spec as answerQuestion } from '../../answer-question/logic.ts';
import { spec as saveExamAnswers } from '../../save-exam-answers/logic.ts';
import { spec as startAttempt } from '../../start-attempt/logic.ts';
import { spec as submitAttempt } from '../../submit-attempt/logic.ts';
import { call, IDS, KID1_SESSION, type TestEnv } from './fakes.ts';
import { LEARN } from './fake_learning.ts';

export const KID1 = `kid1:session:${KID1_SESSION}`;
export const KID3_SESSION = '30000000-0000-4000-8000-000000000003';
export const KID3 = `kid3:session:${KID3_SESSION}`;

/** Registers kid3's session so kid3 has a strong session too. */
export function registerKid3(env: TestEnv): void {
  env.world.kidSessions.set(IDS.kid3, {
    kid_id: IDS.kid3,
    device_id: 'device-kid3-registered-0003',
    session_id: KID3_SESSION,
    started_at: env.world.clock.toISOString(),
  });
}

/** Starts an attempt and returns the answer's data. */
export async function start(
  env: TestEnv,
  assessmentId: string,
  token = KID1,
): Promise<Record<string, unknown> & { attempt: { id: string } }> {
  const res = await call(startAttempt, env, token, { assessment_id: assessmentId });
  assert.equal(res.status, 200, JSON.stringify(res.body));
  return res.body.data as Record<string, unknown> & { attempt: { id: string } };
}

/** Saves the answers of an open exam, as the phone does while the kid works. */
export function keep(env: TestEnv, attemptId: string, answers: unknown[], token = KID1) {
  return call(saveExamAnswers, env, token, { attempt_id: attemptId, answers });
}

export function submit(env: TestEnv, attemptId: string, answers?: unknown[], token = KID1) {
  return call(submitAttempt, env, token, {
    attempt_id: attemptId,
    ...(answers === undefined ? {} : { answers }),
  });
}

export function answer(
  env: TestEnv,
  attemptId: string,
  questionId: string,
  value: unknown,
  token = KID1,
) {
  return call(answerQuestion, env, token, {
    attempt_id: attemptId,
    question_id: questionId,
    answer: value,
  });
}

/** The right answer of each question of the fake learning store. */
export const RIGHT: Readonly<Record<string, unknown>> = {
  [LEARN.qMcq]: { choice: 'b' },
  [LEARN.qNum]: { text: '0.4' },
  [LEARN.qExact]: { text: '25 × π' },
};

/**
 * Hands a quiz in the way the phone does (adr 0050 addendum of 20 December): one answer to each
 * question of its draw, the last of which closes it. Returns the last answer's response.
 */
export async function finishQuiz(
  env: TestEnv,
  started: { attempt: { id: string }; questions?: unknown },
  answerOf: (questionId: string) => unknown = (id) => RIGHT[id],
  token = KID1,
) {
  const questions = started.questions as { question_id: string }[];
  assert.ok(questions.length > 0, 'the quiz has questions');
  let last: Awaited<ReturnType<typeof answer>> | null = null;
  for (const q of questions) {
    last = await answer(env, started.attempt.id, q.question_id, answerOf(q.question_id), token);
    assert.equal(last.status, 200, JSON.stringify(last.body));
  }
  return last!;
}

/**
 * Makes the next close of an attempt as submitted fail, as a cut connection or a killed worker
 * would after the last answer was stored (review F-2 of 21 December). Returns a counter of the
 * closes that changed an open attempt.
 */
export function failNextClose(env: TestEnv): { closes: number } {
  const counter = { closes: 0 };
  const real = env.learning.scoreAttempt.bind(env.learning);
  let failNext = true;
  env.learning.scoreAttempt = (id, close, unmarkable) => {
    if (close?.status === 'submitted') {
      if (failNext) {
        failNext = false;
        return Promise.reject(new Error('score_attempt: connection lost'));
      }
      if (env.learning.attempts.find((a) => a.id === id)?.status === 'in_progress')
        counter.closes += 1;
    }
    return real(id, close, unmarkable);
  };
  return counter;
}

/**
 * A quiz of lesson 1 left open with every question answered: the last answer was stored and the
 * close that follows it failed, so answer-question answered an error.
 */
export async function stuckQuiz(env: TestEnv) {
  const started = await start(env, LEARN.quiz1);
  const id = started.attempt.id;
  const first = await answer(env, id, LEARN.qMcq, RIGHT[LEARN.qMcq]);
  assert.equal(first.status, 200, JSON.stringify(first.body));
  const counter = failNextClose(env);
  const last = await answer(env, id, LEARN.qNum, RIGHT[LEARN.qNum]);
  assert.equal(last.status, 500, 'the close failed after the answer was stored');
  assert.equal(env.learning.answers.filter((a) => a.attempt_id === id).length, 2);
  assert.equal(env.learning.attempts.find((a) => a.id === id)?.status, 'in_progress');
  return { id, counter };
}
