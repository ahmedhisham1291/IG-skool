// Signs a person out of this device when another sign-in has taken their place: a kid's new code or
// a parent's sign-out of this device, or a parent's own sign-in on another phone or on the website
// (docs/adr/0132). The sign-in screen then says why. Mount once, at the root (AuthProvider).
import { useEffect } from 'react';
import { logger } from '@/lib/logger';
import { toAppError } from '@ig-skool/shared';
import { signOut } from '../api/auth';
import { useAuthFlowStore } from './sessionStore';
import { useSessionGate } from './useSessionGate';

export function useReplacedWatch(): void {
  const { kidReplaced, parentReplaced } = useSessionGate();
  const setNotice = useAuthFlowStore((s) => s.setNotice);
  const notice = kidReplaced ? 'kid_replaced' : parentReplaced ? 'parent_replaced' : null;
  useEffect(() => {
    if (!notice) return;
    setNotice(notice);
    signOut().catch((error: unknown) => {
      logger.error(`${notice}_sign_out_failed`, { reason: toAppError(error).code });
    });
  }, [notice, setNotice]);
}
