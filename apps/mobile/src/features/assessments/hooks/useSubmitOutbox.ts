// Sends exam submissions left queued on the phone (docs/adr/0031): when the kid's app opens and
// each time it comes back to the foreground. Once one is confirmed, the kid lands on its results:
// the exam screen gives way to them when it is open, else they open on top (useResultsNavigation).
// Before a sign-out the queue gets one last try; what was not delivered stays in the keychain
// and is sent at the next sign-in of the kid who queued it. Another kid's session neither sends nor
// removes it, so it never shows to them and is not lost to its owner (docs/adr/0054, addendum).
// Answers saved for resuming and older than any open attempt are pruned at the same moments.
import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { currentUserId } from '@/lib/session';
import { onBeforeSignOut } from '@/lib/signOutTasks';
import { deliverQueued } from '../api/deliverSubmit';
import { pruneSavedExams } from '../api/savedExam';
import { RESEND_RETRY } from '../model/submit';
import { refreshAfterSubmit } from './useAttempts';
import { openResults } from './useResultsNavigation';

/** One last try of each queued submission; only delivered and hopeless ones leave the queue. */
export async function lastTryBeforeSignOut(): Promise<void> {
  await deliverQueued({ ...RESEND_RETRY, maxTries: 1 }, currentUserId());
}

export function useSubmitOutbox() {
  const queryClient = useQueryClient();
  useEffect(() => {
    let running = false;
    const resend = async () => {
      if (running) return;
      running = true;
      try {
        await pruneSavedExams().catch(() => undefined);
        const kid = currentUserId();
        const done = await deliverQueued(RESEND_RETRY, kid);
        const last = done[done.length - 1];
        // Only the kid the sends started with sees the results, never one who signed in since.
        if (last && currentUserId() === kid) {
          void refreshAfterSubmit(queryClient);
          // One navigation only: none when an exam screen already gives way to its results.
          if (!done.some((d) => d.shown)) openResults(last, kid);
        }
      } finally {
        running = false;
      }
    };
    void resend();
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') void resend();
    });
    const removeTask = onBeforeSignOut(lastTryBeforeSignOut);
    return () => {
      sub.remove();
      removeTask();
    };
  }, [queryClient]);
}
