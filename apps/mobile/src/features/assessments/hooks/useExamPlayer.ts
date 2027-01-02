// One exam attempt: the server-clock countdown, answers kept on the phone and, for a phone that is
// put away until the time is over, on the server (useExamDraft), and one submission,
// by the kid or by itself at the deadline. Mount once per attempt (keyed by its id).
// The submission is queued on the phone before it is sent and sent with retries until the server
// confirms it (docs/adr/0031); a queued one found on opening is sent again at once. Delivered by this
// screen or by the outbox, the screen gives way to the results (useResultsNavigation).
import type { AppError } from '@ig-skool/shared';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { logger } from '@/lib/logger';
import { currentUserId } from '@/lib/session';
import { sleep } from '@/lib/retry';
import { assessmentKeys } from '../api/keys';
import { forgetSavedExam, saveExam } from '../api/savedExam';
import { queuedSubmit, queueSubmit } from '../api/submitOutbox';
import type { KeypadKey } from '../model/keypad';
import { EMPTY_EXAM, examReducer, submissionOf, toSaved, type SavedExam } from '../model/exam';
import { autoSubmitDelayMs, queuedOf, SUBMIT_RETRY, type QueuedSubmit } from '../model/submit';
import { draftAfterKey, type Draft } from '../model/answers';
import { useCountdown } from './useCountdown';
import { useExamClock } from './useExamClock';
import { useExamDraft } from './useExamDraft';
import { useDeliverSubmit, type StartedAttempt } from './useAttempts';
import { openResults, useGiveWayToResults } from './useResultsNavigation';

/** How long to wait while another delivery of the same attempt runs, before trying again. */
const BUSY_WAIT_MS = 1_000;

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
  const [failure, setFailure] = useState<AppError | null>(null);
  /** The server refused the answers for good, so the phone keeps them no longer. */
  const [refused, setRefused] = useState(false);
  const deliver = useDeliverSubmit();
  const sending = useRef(false);
  const delivered = useGiveWayToResults(attemptId);
  /** This screen has nothing left to send: its attempt was delivered, or the kid has left it. */
  const over = useRef(false);
  useEffect(() => {
    over.current = delivered;
    return () => {
      over.current = true;
    };
  }, [delivered]);

  const queryClient = useQueryClient();
  const savedDeadline = attempt.deadline_at;
  useEffect(() => {
    const latest = toSaved(state);
    // What a session mounted again for this attempt restores (useSavedExam).
    queryClient.setQueryData(assessmentKeys.saved(attemptId), latest);
    saveExam(attemptId, latest, savedDeadline).catch(() =>
      logger.error('Exam answers not saved', { where: 'saveExam' }),
    );
  }, [attemptId, savedDeadline, state, queryClient]);

  const given = useMemo(() => submissionOf(questions, state), [questions, state]);
  useExamDraft(attemptId, given, phase === 'running' && !delivered);

  // A quiz has no deadline; exams always have one. Without it the timer shows the full limit.
  const deadlineAt = attempt.deadline_at ?? data.server_now;
  const { clock, checkDrift, confirmTimeUp } = useExamClock({
    assessmentId: attempt.assessment_id,
    attemptId,
    deadlineAt,
    initial: data.clock,
  });
  const leftMs = useCountdown(deadlineAt, clock, undefined, checkDrift);
  const totalMs = Math.max(0, Date.parse(deadlineAt) - Date.parse(attempt.started_at));

  const deliverQueued = async (queued: QueuedSubmit, delayMs: number) => {
    const kid = currentUserId();
    if (delayMs > 0) await sleep(delayMs);
    let result = await deliver(queued, SUBMIT_RETRY);
    while (result.status === 'busy') {
      await sleep(BUSY_WAIT_MS);
      // The other delivery got through, or it answers for itself now that this screen is gone.
      if (over.current) return;
      result = await deliver(queued, SUBMIT_RETRY);
    }
    if (result.status === 'done') {
      void forgetSavedExam(attemptId).catch(() => undefined);
      // Told by the delivery, this screen is replaced; left meanwhile, the results open on top.
      openResults({ attemptId, shown: result.shown }, kid);
      return;
    }
    sending.current = false;
    setFailure(result.error);
    setRefused(result.dropped);
    setPhase('failed');
  };

  /** Starts a send unless one is running; the screen shows the saving state at once. */
  const begin = (byTimer: boolean, queued: () => Promise<QueuedSubmit>, delayMs: number) => {
    if (sending.current || delivered) return;
    sending.current = true;
    setSheet('none');
    setFailure(null);
    setRefused(false);
    setPhase(byTimer ? 'timeUp' : 'submitting');
    void queued().then((q) => deliverQueued(q, delayMs));
  };

  const send = (byTimer: boolean) =>
    begin(
      byTimer,
      async () => {
        const queued = queuedOf(attemptId, submissionOf(questions, state));
        await queueSubmit(queued, currentUserId()).catch(() =>
          logger.error('Exam submission not queued', { where: 'queueSubmit' }),
        );
        return queued;
      },
      byTimer ? autoSubmitDelayMs() : 0,
    );

  // A submission queued before the app closed is sent again as soon as the exam opens.
  const checkedQueue = useRef(false);
  useEffect(() => {
    if (checkedQueue.current) return;
    checkedQueue.current = true;
    void queuedSubmit(attemptId).then((queued) => {
      if (queued) begin(false, () => Promise.resolve(queued), 0);
    });
  });

  // At zero the exam hands itself in, once the clock is confirmed (D-21): a wall clock moved
  // forward never ends it early. The kid's own Submit is never held back.
  const timeIsUp = attempt.deadline_at !== null && leftMs <= 0;
  const confirming = useRef(false);
  // The answers given while the server is asked are handed in too: the newest send is used.
  const latestSend = useRef(send);
  useEffect(() => {
    latestSend.current = send;
  });
  useEffect(() => {
    if (!timeIsUp || phase !== 'running' || confirming.current) return;
    confirming.current = true;
    void confirmTimeUp().then((up) => {
      confirming.current = false;
      if (up) latestSend.current(true);
    });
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
    // A delivered exam never shows as failed or still running while it gives way.
    phase: delivered && phase !== 'timeUp' ? ('submitting' as const) : phase,
    submitError: phase === 'failed' && !delivered ? failure : null,
    refused,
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
    onKey: (key: KeypadKey) => setDraft(draftAfterKey(draft, key)),
    send: () => send(false),
  };
}
