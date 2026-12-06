import { toAppError } from '@ig-skool/shared';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { logger } from '@/lib/logger';
import { getSession, onSessionChange } from '../api/auth';
import { authKeys } from '../api/keys';
import { useSessionStore } from './sessionStore';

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
      set(session);
      if (event === 'SIGNED_OUT') {
        queryClient.clear();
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
