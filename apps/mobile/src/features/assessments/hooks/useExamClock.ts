// The server clock of one running exam (D-21, docs/adr/0100). The countdown starts from the clock
// synced when start-attempt answered. When the phone's two clocks part (the wall clock was moved,
// or the phone slept), or the kid comes back to the app, the server is asked for its time again
// with `resume_only`, which never starts an attempt. Before the exam hands itself in, a clock
// that cannot be trusted is checked with the server first; without an answer it hands in as before.
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { isAppError } from '@ig-skool/shared';
import { startAttempt } from '../api/attempts';
import {
  clocksAgree,
  deviceTime,
  syncAround,
  timeLeftMs,
  type DeviceTime,
  type ServerClock,
} from '../model/clock';

/** One ask for the server's time gives up after this long. */
export const RESYNC_TIMEOUT_MS = 8_000;
/** Asks made because the clocks parted or the app came back are at least this far apart. */
export const RESYNC_MIN_GAP_MS = 15_000;

export interface ExamClockInput {
  assessmentId: string;
  attemptId: string;
  deadlineAt: string;
  initial: ServerClock;
  /** Device time source; tests pass their own. */
  now?: () => DeviceTime;
}

/** What the server says now: its clock, or that the attempt is no longer open there. */
type Resync =
  { status: 'synced'; clock: ServerClock } | { status: 'closed' } | { status: 'failed' };

export function useExamClock({
  assessmentId,
  attemptId,
  deadlineAt,
  initial,
  now = deviceTime,
}: ExamClockInput) {
  const [clock, setClock] = useState(initial);
  const clockRef = useRef(initial);
  const inFlight = useRef<Promise<Resync> | null>(null);
  const lastAsk = useRef(Number.NEGATIVE_INFINITY);

  const resync = useCallback((): Promise<Resync> => {
    if (inFlight.current) return inFlight.current;
    const before = now();
    lastAsk.current = before.mono;
    const ask = startAttempt(assessmentId, { resumeOnly: true, timeoutMs: RESYNC_TIMEOUT_MS })
      .then((answer): Resync => {
        if (answer.attempt.id !== attemptId) return { status: 'closed' };
        const next = syncAround(answer.server_now, before, now());
        clockRef.current = next;
        setClock(next);
        return { status: 'synced', clock: next };
      })
      .catch((error: unknown): Resync => {
        // `conflict`: nothing open to resume, the attempt is closed on the server.
        const closed = isAppError(error) && error.code === 'conflict';
        return closed ? { status: 'closed' } : { status: 'failed' };
      })
      .finally(() => {
        inFlight.current = null;
      });
    inFlight.current = ask;
    return ask;
  }, [assessmentId, attemptId, now]);

  /** Asks again unless an ask was made a moment ago. */
  const resyncSoon = useCallback(() => {
    if (now().mono - lastAsk.current < RESYNC_MIN_GAP_MS) return;
    void resync();
  }, [now, resync]);

  // Coming back to the app: the phone may have slept or its clock may have been changed.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') resyncSoon();
    });
    return () => sub.remove();
  }, [resyncSoon]);

  /** Called on each tick: a clock the phone's two clocks disagree on is checked with the server. */
  const checkDrift = useCallback(() => {
    if (!clocksAgree(clockRef.current, now())) resyncSoon();
  }, [now, resyncSoon]);

  /**
   * The countdown reached zero: true when the exam should be handed in. A clock the device clocks
   * agree on is trusted; otherwise the server decides, and without its answer the exam is handed
   * in as before (the server's deadline and grace still rule).
   */
  const confirmTimeUp = useCallback(async (): Promise<boolean> => {
    if (clocksAgree(clockRef.current, now())) return true;
    const result = await resync();
    if (result.status !== 'synced') return true;
    return timeLeftMs(deadlineAt, result.clock, now()) <= 0;
  }, [deadlineAt, now, resync]);

  return { clock, checkDrift, confirmTimeUp };
}
