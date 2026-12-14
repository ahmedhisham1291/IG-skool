// Sends video progress kept on the phone (docs/adr/0071): when the kid's area opens (the app
// starts, or the kid signs in) and each time the app comes back to the foreground. Before a
// sign-out the list gets one last try; what was not taken stays under that kid's id for their
// next sign-in on this phone.
import { toAppError } from '@ig-skool/shared';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { useCurrentUserId } from '@/features/auth';
import { logger } from '@/lib/logger';
import { onBeforeSignOut } from '@/lib/signOutTasks';
import { learnKeys } from '../api/keys';
import { sendPendingProgress } from '../api/progressOutbox';

export function useProgressOutbox() {
  const queryClient = useQueryClient();
  const kidId = useCurrentUserId();
  useEffect(() => {
    if (!kidId) return;
    const resend = async () => {
      if (!(await sendPendingProgress(kidId))) return;
      await queryClient.invalidateQueries({
        queryKey: learnKeys.kid(kidId),
        predicate: (query) => query.queryKey[2] !== 'playback',
      });
    };
    const quietly = () => {
      resend().catch((error: unknown) => {
        logger.error('progress resend failed', { reason: toAppError(error).code });
      });
    };
    quietly();
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') quietly();
    });
    const removeTask = onBeforeSignOut(async () => {
      await sendPendingProgress(kidId);
    });
    return () => {
      sub.remove();
      removeTask();
    };
  }, [kidId, queryClient]);
}
