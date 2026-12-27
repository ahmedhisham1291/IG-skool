// One quiz attempt: answer one question at a time, feedback after each, then the results.
import { isAppError, type ShownError } from '@ig-skool/shared';
import { router } from 'expo-router';
import { useReducer, useState } from 'react';
import { showError } from '@/lib/errors';
import { strings } from '@/strings';
import { haptics } from '@/ui';
import { toAnswerInput, type Draft } from '../model/answers';
import { applyKey, type KeypadKey } from '../model/keypad';
import { answeredCount, initialQuiz, nextUnanswered, quizReducer } from '../model/quiz';
import { assessmentRoutes } from '../model/routes';
import type { StartAttemptResponse } from '../model/types';
import { useAnswerQuestion } from './useAttempts';

/** A refused answer says why when the quiz's lesson is no longer open to the kid. */
function answerMessage(error: unknown): ShownError {
  if (isAppError(error) && error.code === 'forbidden') {
    return showError(error, { message: strings.assessments.quiz.noAccess });
  }
  return showError(error);
}

/** Mount once per attempt (keyed by its id): a resumed quiz starts from its answers. */
export function useQuizPlayer(data: StartAttemptResponse) {
  const { questions } = data;
  const attemptId = data.attempt.id;
  const [reducer] = useState(() => quizReducer(questions));
  const [state, dispatch] = useReducer(reducer, data, (d) => initialQuiz(d.questions, d.answered));
  const [keyboard, setKeyboard] = useState(false);
  const answer = useAnswerQuestion(attemptId);

  const question = questions[state.index];
  const draft: Draft | undefined = question ? state.drafts[question.question_id] : undefined;
  const result = question ? state.results[question.question_id] : undefined;

  const setDraft = (next: Draft) => {
    if (question) dispatch({ type: 'draft', questionId: question.question_id, draft: next });
  };

  const check = () => {
    const input = toAnswerInput(draft);
    if (!question || !input) return;
    answer.mutate(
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
    draft,
    result,
    keyboard,
    setKeyboard,
    onSelect: (choice: string) => setDraft({ choice }),
    onChangeText: (text: string) => setDraft({ text }),
    onKey: (key: KeypadKey) =>
      setDraft({ text: applyKey(draft && 'text' in draft ? draft.text : '', key) }),
    check,
    checking: answer.isPending,
    error: answer.error ? answerMessage(answer.error) : null,
    isLast: nextUnanswered(questions, state.results, state.index) < 0,
    next: () => {
      answer.reset();
      setKeyboard(false);
      dispatch({ type: 'next' });
    },
    finish: () => router.replace(assessmentRoutes.results(attemptId)),
  };
}
