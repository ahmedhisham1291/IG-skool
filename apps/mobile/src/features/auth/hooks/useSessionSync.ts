import { toAppError } from '@ig-skool/shared';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { logger } from '@/lib/logger';
import { getSession, isSigningOut, onSessionChange } from '../api/auth';
import { authKeys } from '../api/keys';
import { useAuthFlowStore, useSessionStore } from './sessionStore';

const STEP_EVENTS = new Set(['SIGNED_IN', 'MFA_CHALLENGE_VERIFIED', 'USER_UPDATED']);

/**
 * Reads the stored session at start and follows every change. Mount once, at the root.
 * When Supabase is not configured the app starts signed out.
 */
export function useSessionSync(configured: boolean): void {
  const queryClient = useQueryClient();
  const set = useSessionStore((s) => s.set);
  useEffect(() => {
    if (!configured) {
      set(null);
      return;
    }
    let active = true;
    getSession()
      .then((session) => active && set(session))
      .catch((error: unknown) => {
        logger.error('Reading the stored session failed', { reason: toAppError(error).code });
        if (active) set(null);
      });
    const unsubscribe = onSessionChange((event, session) => {
      // The session at start comes from getSession above, which also keeps a session waiting for
      // its renewal; this event would answer "none" for it (docs/adr/0077).
      if (event === 'INITIAL_SESSION') return;
      set(session);
      if (event === 'SIGNED_OUT') {
        // Auth refused to renew the session: it ended on the server while the app was closed.
        if (!isSigningOut()) useAuthFlowStore.getState().setNotice('ended');
        queryClient.clear();
      } else if (event === 'TOKEN_REFRESHED') {
        // Reads that failed while the token could not be renewed come back by themselves.
        void queryClient.refetchQueries({
          type: 'active',
          predicate: (query) => query.state.status === 'error',
        });
      } else if (session && STEP_EVENTS.has(event)) {
        void queryClient.invalidateQueries({ queryKey: authKeys.secondStep(session.userId) });
      }
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [configured, queryClient, set]);
}
