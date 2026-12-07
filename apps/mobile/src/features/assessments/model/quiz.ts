// The state of a quiz: one question at a time, feedback and the worked solution after each
// answer. The first answer to a question stands (docs/adr/0007).
import type { AttemptQuestion, MarkedAnswer } from './types';
import type { Draft } from './answers';

export interface QuizState {
  index: number;
  drafts: Record<string, Draft>;
  results: Record<string, MarkedAnswer>;
}

export type QuizAction =
  | { type: 'draft'; questionId: string; draft: Draft }
  | { type: 'marked'; result: MarkedAnswer }
  | { type: 'next' };

/** A resumed quiz shows its answers and opens at the first question without one. */
export function initialQuiz(questions: AttemptQuestion[], answered: MarkedAnswer[]): QuizState {
  const results = Object.fromEntries(answered.map((a) => [a.question_id, a]));
  const first = questions.findIndex((q) => !results[q.question_id]);
  return {
    index: first < 0 ? Math.max(0, questions.length - 1) : first,
    drafts: {},
    results,
  };
}

/** The next question without an answer after `from`, wrapping round; -1 when all are answered. */
export function nextUnanswered(
  questions: AttemptQuestion[],
  results: QuizState['results'],
  from: number,
): number {
  for (let step = 1; step <= questions.length; step++) {
    const i = (from + step) % questions.length;
    const q = questions[i];
    if (q && !results[q.question_id]) return i;
  }
  return -1;
}

export function quizReducer(questions: AttemptQuestion[]) {
  return (state: QuizState, action: QuizAction): QuizState => {
    switch (action.type) {
      case 'draft':
        if (state.results[action.questionId]) return state;
        return { ...state, drafts: { ...state.drafts, [action.questionId]: action.draft } };
      case 'marked':
        return {
          ...state,
          results: { ...state.results, [action.result.question_id]: action.result },
        };
      case 'next': {
        const next = nextUnanswered(questions, state.results, state.index);
        return next < 0 ? state : { ...state, index: next };
      }
    }
  };
}

export function answeredCount(questions: AttemptQuestion[], state: QuizState): number {
  return questions.filter((q) => state.results[q.question_id]).length;
}

export function isQuizDone(questions: AttemptQuestion[], state: QuizState): boolean {
  return questions.length > 0 && answeredCount(questions, state) === questions.length;
}
