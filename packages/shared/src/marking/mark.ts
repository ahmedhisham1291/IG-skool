// The one entry point for marking: `mark(question, key, answer)`.

import { AppError } from '../errors.ts';
import { markExact } from './exact.ts';
import { markNumeric } from './numeric.ts';
import {
  answerSchemaFor,
  keySchemaFor,
  markingQuestionSchema,
  type McqQuestion,
  type MarkingQuestion,
} from './schemas.ts';
import type { MarkFeedback, Verdict } from './verdict.ts';

export interface MarkResult {
  isCorrect: boolean;
  /** `marks` of the question when correct, else 0. Marking is all or nothing. */
  marksAwarded: number;
  maxMarks: number;
  feedback: MarkFeedback;
  /** The answer in normal form (`25*π`, `0.4 cm`, `b`); null when nothing could be read. */
  normalised: string | null;
}

/**
 * Thrown when a question or its key is malformed. That is a content error, not the pupil's,
 * so it is an `internal` AppError; the zod details stay in `cause` for the logger.
 */
export class MarkingError extends AppError {
  constructor(message: string, options?: { cause?: unknown }) {
    super('internal', message, options);
    this.name = 'MarkingError';
  }
}

/**
 * Marks one answer. The question and the key are validated and a MarkingError is thrown when
 * they are malformed; a malformed answer is never an error, it is marked wrong as `invalid`.
 */
export function mark(question: unknown, key: unknown, answer: unknown): MarkResult {
  const q = parseOrThrow(markingQuestionSchema, question, 'question');
  const verdict = judge(q, key, answer);
  return {
    isCorrect: verdict.correct,
    marksAwarded: verdict.correct ? q.marks : 0,
    maxMarks: q.marks,
    feedback: verdict.feedback,
    normalised: verdict.normalised,
  };
}

function judge(q: MarkingQuestion, key: unknown, answer: unknown): Verdict {
  switch (q.type) {
    case 'mcq': {
      const k = parseOrThrow(keySchemaFor('mcq'), key, 'key');
      return markMcq(q, k.correct, answer);
    }
    case 'numeric': {
      const k = parseOrThrow(keySchemaFor('numeric'), key, 'key');
      const text = readText(answer, 'numeric');
      return text === null ? invalid() : markNumeric(k, text);
    }
    case 'exact': {
      const k = parseOrThrow(keySchemaFor('exact'), key, 'key');
      const text = readText(answer, 'exact');
      return text === null ? invalid() : markExact(k, text);
    }
  }
}

function markMcq(q: McqQuestion, correct: string, answer: unknown): Verdict {
  if (!q.options.some((o) => o.id === correct)) {
    throw new MarkingError('The key names an option the question does not have');
  }
  if (answer === null || answer === undefined)
    return { correct: false, feedback: 'no_answer', normalised: null };
  const parsed = answerSchemaFor('mcq').safeParse(answer);
  if (!parsed.success) return invalid();
  const choice = parsed.data.choice.trim();
  if (!q.options.some((o) => o.id === choice)) return invalid();
  const isCorrect = choice === correct;
  return { correct: isCorrect, feedback: isCorrect ? 'correct' : 'incorrect', normalised: choice };
}

/** The typed text of a numeric or exact answer, '' when absent, or null when malformed. */
function readText(answer: unknown, type: 'numeric' | 'exact'): string | null {
  if (answer === null || answer === undefined) return '';
  const parsed = answerSchemaFor(type).safeParse(answer);
  return parsed.success ? parsed.data.text : null;
}

function invalid(): Verdict {
  return { correct: false, feedback: 'invalid', normalised: null };
}

function parseOrThrow<T>(
  schema: {
    safeParse(v: unknown): { success: true; data: T } | { success: false; error: unknown };
  },
  value: unknown,
  what: string,
): T {
  const parsed = schema.safeParse(value);
  if (!parsed.success) throw new MarkingError(`Malformed ${what}`, { cause: parsed.error });
  return parsed.data;
}
