// The questions of an attempt (docs/adr/0115): start-attempt draws one question per slot of the
// assessment's pool and stores the draw (attempts.question_ids); every later call reads the
// attempt's questions back from that draw, so a resumed attempt, its marking and its review all
// use the same set. The draw itself is the pure rule of packages/shared.
import {
  attemptItems,
  drawQuestions,
  lastSeen,
  neverRepeats,
  type RandomSource,
} from '@ig-skool/shared';
import type { AssessmentQuestion, Attempt, LearningStore, StoredAnswer } from './learning_ports.ts';

/** A cryptographic number in [0, 1): the draw must not be guessable from earlier attempts. */
export const cryptoRandom: RandomSource = () =>
  (crypto.getRandomValues(new Uint32Array(1))[0] ?? 0) / 2 ** 32;

function slotItems(pool: AssessmentQuestion[]) {
  return pool.map((q) => ({ ...q, id: q.question_id }));
}

function fromSlotItems(items: (AssessmentQuestion & { id: string })[]): AssessmentQuestion[] {
  return items.map(({ id: _id, ...q }, index) => ({ ...q, position: index }));
}

/**
 * The questions of an attempt (adr 0115): those drawn for it, in the order drawn, from the
 * assessment's current questions (a question removed since is left out). An attempt that recorded
 * no draw (before adr 0047) has every current question, as it always had.
 */
export function questionsOf(
  pool: AssessmentQuestion[],
  drawn: readonly string[] | null | undefined,
): AssessmentQuestion[] {
  if (!drawn) return pool;
  return fromSlotItems(attemptItems(slotItems(pool), drawn));
}

/** Whether every attempt of an exam asks questions of its own (adr 0193). */
export function asksOnce(pool: AssessmentQuestion[], maxAttempts: number): boolean {
  return neverRepeats(slotItems(pool), maxAttempts);
}

/**
 * The draw of a new attempt: one question per slot, the least seen first (adr 0115). `met`: the
 * questions of an exam that the kid met in a quiz or another exam, used last (adr 0191).
 */
export function drawFor(
  pool: AssessmentQuestion[],
  earlier: readonly Attempt[],
  random: RandomSource,
  met?: ReadonlyMap<string, number>,
): AssessmentQuestion[] {
  return fromSlotItems(drawQuestions(slotItems(pool), lastSeen(earlier), random, met));
}

/** The questions of a stored attempt, read with the assessment's current questions. */
export async function attemptQuestions(
  learning: LearningStore,
  attempt: Attempt,
): Promise<AssessmentQuestion[]> {
  return questionsOf(await learning.listQuestions(attempt.assessment_id), attempt.question_ids);
}

/**
 * True when every question of the attempt (its draw, less any question removed since) has a
 * stored answer: the one condition on which a quiz closes as submitted (adr 0050, addendum of
 * 20 December), in answer-question and in submit-attempt.
 */
export function everyAnswered(
  questions: readonly Pick<AssessmentQuestion, 'question_id'>[],
  stored: readonly Pick<StoredAnswer, 'question_id'>[],
): boolean {
  const answered = new Set(stored.map((a) => a.question_id));
  return questions.every((q) => answered.has(q.question_id));
}
