// Sends exam submissions left queued on the phone (docs/adr/0031): when the kid's app opens and
// each time it comes back to the foreground. Once one is confirmed, the kid lands on its results.
// Before a sign-out the queue gets one last try and is then emptied.
import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { onBeforeSignOut } from '@/lib/signOutTasks';
import { deliverQueued } from '../api/deliverSubmit';
import { clearSubmit, queuedSubmits } from '../api/submitOutbox';
import { assessmentRoutes } from '../model/routes';
import { RESEND_RETRY } from '../model/submit';
import { refreshAfterSubmit } from './useAttempts';

export async function emptyQueueBeforeSignOut(): Promise<void> {
  await deliverQueued({ ...RESEND_RETRY, maxTries: 1 });
  for (const queued of await queuedSubmits()) await clearSubmit(queued.attempt_id);
}

export function useSubmitOutbox() {
  const queryClient = useQueryClient();
  useEffect(() => {
    let running = false;
    const resend = async () => {
      if (running) return;
      running = true;
      try {
        const done = await deliverQueued(RESEND_RETRY);
        const last = done[done.length - 1];
        if (last) {
          await refreshAfterSubmit(queryClient);
          router.push(assessmentRoutes.results(last));
        }
      } finally {
        running = false;
      }
    };
    void resend();
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') void resend();
    });
    const removeTask = onBeforeSignOut(emptyQueueBeforeSignOut);
    return () => {
      sub.remove();
      removeTask();
    };
  }, [queryClient]);
}
