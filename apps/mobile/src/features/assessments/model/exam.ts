// The state of an exam in progress: where the kid is, what they answered, what they flagged.
// submit-attempt sends them all (docs/adr/0007); until then the phone keeps them, and a copy is saved on
// the server for an exam that is not handed in in time (docs/adr/0204).
import type { AttemptQuestion, SubmittedAnswerInput } from './types';
import { z } from 'zod';
import { isAnswered, toAnswerInput, type Draft } from './answers';

export interface ExamState {
  index: number;
  answers: Record<string, Draft>;
  flagged: string[];
}

export type ExamAction =
  | { type: 'go'; index: number }
  | { type: 'next' }
  | { type: 'previous' }
  | { type: 'answer'; questionId: string; draft: Draft }
  | { type: 'toggleFlag'; questionId: string }
  | { type: 'restore'; saved: SavedExam };

export const EMPTY_EXAM: ExamState = { index: 0, answers: {}, flagged: [] };

export function examReducer(count: number) {
  const clamp = (i: number) => Math.min(Math.max(0, i), Math.max(0, count - 1));
  return (state: ExamState, action: ExamAction): ExamState => {
    switch (action.type) {
      case 'go':
        return { ...state, index: clamp(action.index) };
      case 'next':
        return { ...state, index: clamp(state.index + 1) };
      case 'previous':
        return { ...state, index: clamp(state.index - 1) };
      case 'answer':
        return { ...state, answers: { ...state.answers, [action.questionId]: action.draft } };
      case 'toggleFlag': {
        const on = state.flagged.includes(action.questionId);
        return {
          ...state,
          flagged: on
            ? state.flagged.filter((id) => id !== action.questionId)
            : [...state.flagged, action.questionId],
        };
      }
      case 'restore':
        return {
          index: clamp(action.saved.index),
          answers: action.saved.answers,
          flagged: action.saved.flagged,
        };
    }
  };
}

export type QuestionMark = 'answered' | 'unanswered';

export interface NavigatorItem {
  questionId: string;
  number: number;
  mark: QuestionMark;
  flagged: boolean;
  current: boolean;
}

export function navigatorItems(questions: AttemptQuestion[], state: ExamState): NavigatorItem[] {
  return questions.map((q, i) => ({
    questionId: q.question_id,
    number: i + 1,
    mark: isAnswered(state.answers[q.question_id]) ? 'answered' : 'unanswered',
    flagged: state.flagged.includes(q.question_id),
    current: i === state.index,
  }));
}

export interface ExamSummary {
  total: number;
  answered: number;
  unanswered: number;
  flagged: number;
}

export function examSummary(questions: AttemptQuestion[], state: ExamState): ExamSummary {
  const answered = questions.filter((q) => isAnswered(state.answers[q.question_id])).length;
  const flagged = questions.filter((q) => state.flagged.includes(q.question_id)).length;
  return { total: questions.length, answered, unanswered: questions.length - answered, flagged };
}

/** Every given answer, once per question, in question order. */
export function submissionOf(
  questions: AttemptQuestion[],
  state: ExamState,
): SubmittedAnswerInput[] {
  return questions.flatMap((q) => {
    const answer = toAnswerInput(state.answers[q.question_id]);
    return answer ? [{ question_id: q.question_id, answer }] : [];
  });
}

// Saved on the phone so an exam resumes after the app restarts -------------------------------

const draftSchema = z.union([
  z.strictObject({ choice: z.string().max(20) }),
  z.strictObject({ text: z.string().max(1000) }),
]);

export const savedExamSchema = z.strictObject({
  v: z.literal(1),
  index: z.number().int().min(0).max(1000),
  answers: z.record(z.string().max(64), draftSchema),
  flagged: z.array(z.string().max(64)).max(1000),
});
export type SavedExam = z.infer<typeof savedExamSchema>;

/** The answers without the caret: where a key would type is not part of an answer. */
export function toSaved(state: ExamState): SavedExam {
  const answers = Object.fromEntries(
    Object.entries(state.answers).map(([id, draft]) => [
      id,
      'text' in draft ? { text: draft.text } : draft,
    ]),
  );
  return { v: 1, index: state.index, answers, flagged: state.flagged };
}

/** A saved exam read back, or null when it is missing or not in the expected shape. */
export function readSaved(text: string | null): SavedExam | null {
  if (!text) return null;
  try {
    const parsed = savedExamSchema.safeParse(JSON.parse(text));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
