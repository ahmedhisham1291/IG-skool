// Keeps the answers of a running exam on the server (docs/adr/0204), so that an exam whose time runs
// out while the phone is put away is handed in with what was answered. A few seconds after a change,
// and at once when the app is left. Quiet: a save that fails is tried again, and the kid's own
// hand-in never waits for one. One save at a time, so an older one never lands on a newer one.
import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { saveExamDraft } from '../api/examDraft';
import { isFinal } from '../model/submit';
import type { SubmittedAnswerInput } from '../model/types';

export const DRAFT_DELAY_MS = 4_000;
export const DRAFT_RETRY_MS = 15_000;

/** `running` is false once the exam is being handed in. */
export function useExamDraft(
  attemptId: string,
  answers: SubmittedAnswerInput[],
  running: boolean,
): void {
  const text = JSON.stringify(answers);
  const latest = useRef({ answers, text, running });
  // What the server has; an exam with nothing answered yet has nothing to save.
  const kept = useRef(text === '[]' ? text : '');
  const saver = useRef<{ plan: (ms: number) => void; now: () => void } | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let busy = false;
    let over = false;
    let away = false;
    const stop = () => {
      clearTimeout(timer);
      timer = undefined;
    };
    // A save already planned stays: a kid who never stops answering is saved all the same.
    const plan = (ms: number) => {
      if (!over) timer ??= setTimeout(now, ms);
    };
    const now = () => {
      stop();
      const { answers: given, text: sent, running: on } = latest.current;
      if (over || busy || !on || sent === kept.current) return;
      busy = true;
      saveExamDraft(attemptId, given)
        .then(
          (saved) => {
            if (saved) kept.current = sent;
            else over = true;
            return DRAFT_DELAY_MS;
          },
          (error: unknown) => {
            if (isFinal(error)) over = true;
            return DRAFT_RETRY_MS;
          },
        )
        .then((wait) => {
          busy = false;
          if (latest.current.text === kept.current) return;
          // Left while this save was on its way: a timer would wait for the kid to come back.
          if (away && wait === DRAFT_DELAY_MS) now();
          else plan(wait);
        });
    };
    saver.current = { plan, now };
    const sub = AppState.addEventListener('change', (state) => {
      away = state !== 'active';
      if (away) now();
    });
    return () => {
      // Leaving the exam screen: what was just answered is sent too.
      now();
      over = true;
      stop();
      sub.remove();
    };
  }, [attemptId]);

  useEffect(() => {
    latest.current = { answers, text, running };
  });
  useEffect(() => {
    if (running && text !== kept.current) saver.current?.plan(DRAFT_DELAY_MS);
  }, [text, running]);
}
