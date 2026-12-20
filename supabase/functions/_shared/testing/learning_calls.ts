// Shortcuts for the attempts tests: kid tokens and calls through the real handlers.
import assert from 'node:assert/strict';
import { spec as answerQuestion } from '../../answer-question/logic.ts';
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
