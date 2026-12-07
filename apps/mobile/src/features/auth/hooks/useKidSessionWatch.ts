// Signs a kid out of this device when their session is no longer the registered one: another
// device signed in with a new code, or the parent signed this device out. The sign-in screen
// then says why. Mount once, at the root (AuthProvider).
import { useEffect } from 'react';
import { logger } from '@/lib/logger';
import { toAppError } from '@ig-skool/shared';
import { signOut } from '../api/auth';
import { useAuthFlowStore } from './sessionStore';
import { useSessionGate } from './useSessionGate';

export function useKidSessionWatch(): void {
  const { kidReplaced } = useSessionGate();
  const setNotice = useAuthFlowStore((s) => s.setNotice);
  useEffect(() => {
    if (!kidReplaced) return;
    setNotice('kid_replaced');
    signOut().catch((error: unknown) => {
      logger.error('kid_replaced_sign_out_failed', { reason: toAppError(error).code });
    });
  }, [kidReplaced, setNotice]);
}
