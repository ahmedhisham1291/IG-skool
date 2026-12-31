// A round of questions answered one at a time with feedback after each: a quiz, or practice of
// earlier mistakes (docs/adr/0160).
import type { AnswerInput, ShownError } from '@ig-skool/shared';
import { useReducer, useState } from 'react';
import { haptics } from '@/ui';
import { draftAfterKey, toAnswerInput, type Draft } from '../model/answers';
import type { KeypadKey } from '../model/keypad';
import { answeredCount, initialQuiz, nextUnanswered, quizReducer } from '../model/quiz';
import type { AttemptQuestion, MarkedAnswer } from '../model/types';

/** The mutation that marks one answer. */
export interface MarkMutation {
  mutate: (
    v: { questionId: string; answer: AnswerInput },
    options: { onSuccess: (r: { result: MarkedAnswer }) => void },
  ) => void;
  reset: () => void;
  isPending: boolean;
  error: unknown;
}

/** Mount once per round (keyed by it): a resumed round starts from its answers. */
export function useQuestionRound(
  questions: AttemptQuestion[],
  answered: MarkedAnswer[],
  mark: MarkMutation,
  describe: (error: unknown) => ShownError,
) {
  const [reducer] = useState(() => quizReducer(questions));
  const [state, dispatch] = useReducer(reducer, null, () => initialQuiz(questions, answered));
  const [keyboard, setKeyboard] = useState(false);

  const question = questions[state.index];
  const draft: Draft | undefined = question ? state.drafts[question.question_id] : undefined;
  const result = question ? state.results[question.question_id] : undefined;

  const setDraft = (next: Draft) => {
    if (question) dispatch({ type: 'draft', questionId: question.question_id, draft: next });
  };

  const send = (input: AnswerInput | null) => {
    if (!question || !input) return;
    mark.mutate(
      { questionId: question.question_id, answer: input },
      {
        onSuccess: (r) => {
          dispatch({ type: 'marked', result: r.result });
          if (r.result.is_correct) haptics.success();
          else haptics.warning();
        },
      },
    );
  };

  return {
    question,
    number: state.index + 1,
    total: questions.length,
    answered: answeredCount(questions, state),
    /** The questions answered right so far. */
    right: Object.values(state.results)
      .filter((r) => r.is_correct)
      .map((r) => r.question_id),
    draft,
    result,
    keyboard,
    setKeyboard,
    onSelect: (choice: string) => setDraft({ choice }),
    onChangeText: (text: string) => setDraft({ text }),
    onKey: (key: KeypadKey) => setDraft(draftAfterKey(draft, key)),
    check: () => send(toAnswerInput(draft)),
    /** An empty answer: wrong, and the worked solution comes back (docs/adr/0173). */
    giveUp: () => send({ text: '' }),
    checking: mark.isPending,
    error: mark.error ? describe(mark.error) : null,
    isLast: nextUnanswered(questions, state.results, state.index) < 0,
    next: () => {
      mark.reset();
      setKeyboard(false);
      dispatch({ type: 'next' });
    },
  };
}
