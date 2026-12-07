// One exam attempt: the server-clock countdown, answers kept on the phone, and one submission,
// by the kid or by itself at the deadline. Mount once per attempt (keyed by its id).
import { isAppError } from '@ig-skool/shared';
import { router } from 'expo-router';
import { useEffect, useReducer, useRef, useState } from 'react';
import { logger } from '@/lib/logger';
import { forgetSavedExam, saveExam } from '../api/savedExam';
import { applyKey, type KeypadKey } from '../model/keypad';
import { EMPTY_EXAM, examReducer, submissionOf, toSaved, type SavedExam } from '../model/exam';
import { assessmentRoutes } from '../model/routes';
import type { Draft } from '../model/answers';
import { useCountdown } from './useCountdown';
import { useSubmitAttempt, type StartedAttempt } from './useAttempts';

export type SubmitPhase = 'running' | 'submitting' | 'timeUp' | 'failed';
export type ExamSheet = 'none' | 'navigator' | 'confirm';

export function useExamPlayer(data: StartedAttempt, saved: SavedExam | null) {
  const { questions, attempt } = data;
  const attemptId = attempt.id;
  const [reducer] = useState(() => examReducer(questions.length));
  const [state, dispatch] = useReducer(reducer, saved, (s) =>
    s ? reducer(EMPTY_EXAM, { type: 'restore', saved: s }) : EMPTY_EXAM,
  );
  const [phase, setPhase] = useState<SubmitPhase>('running');
  const [sheet, setSheet] = useState<ExamSheet>('none');
  const [keyboard, setKeyboard] = useState(false);
  const submit = useSubmitAttempt();
  const sending = useRef(false);

  useEffect(() => {
    saveExam(attemptId, toSaved(state)).catch(() =>
      logger.error('Exam answers not saved', { where: 'saveExam' }),
    );
  }, [attemptId, state]);

  // A quiz has no deadline; exams always have one. Without it the timer shows the full limit.
  const deadlineAt = attempt.deadline_at ?? data.server_now;
  const leftMs = useCountdown(deadlineAt, data.clock);
  const totalMs = Math.max(0, Date.parse(deadlineAt) - Date.parse(attempt.started_at));

  const send = (byTimer: boolean) => {
    if (sending.current) return;
    sending.current = true;
    setSheet('none');
    setPhase(byTimer ? 'timeUp' : 'submitting');
    const done = () => {
      void forgetSavedExam(attemptId).catch(() => undefined);
      router.replace(assessmentRoutes.results(attemptId));
    };
    submit.mutate(
      { attemptId, answers: submissionOf(questions, state) },
      {
        onSuccess: done,
        onError: (error) => {
          // Already closed on the server (an earlier send, or its deadline): show the result.
          if (isAppError(error) && error.code === 'conflict') return done();
          sending.current = false;
          setPhase('failed');
        },
      },
    );
  };

  const timeIsUp = attempt.deadline_at !== null && leftMs <= 0;
  useEffect(() => {
    if (timeIsUp && phase === 'running') send(true);
  });

  const question = questions[state.index];
  const draft: Draft | undefined = question ? state.answers[question.question_id] : undefined;
  const setDraft = (next: Draft) => {
    if (question) dispatch({ type: 'answer', questionId: question.question_id, draft: next });
  };
  const move = (action: 'next' | 'previous') => {
    setKeyboard(false);
    dispatch({ type: action });
  };

  return {
    questions,
    question,
    state,
    draft,
    leftMs,
    totalMs,
    phase,
    submitError: phase === 'failed' ? submit.error : null,
    sheet,
    setSheet,
    keyboard,
    setKeyboard,
    go: (index: number) => {
      setKeyboard(false);
      setSheet('none');
      dispatch({ type: 'go', index });
    },
    next: () => move('next'),
    previous: () => move('previous'),
    toggleFlag: () => {
      if (question) dispatch({ type: 'toggleFlag', questionId: question.question_id });
    },
    onSelect: (choice: string) => setDraft({ choice }),
    onChangeText: (text: string) => setDraft({ text }),
    onKey: (key: KeypadKey) =>
      setDraft({ text: applyKey(draft && 'text' in draft ? draft.text : '', key) }),
    send: () => send(false),
  };
}
