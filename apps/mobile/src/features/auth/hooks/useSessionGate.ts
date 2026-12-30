import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { setMonitoringRole } from '@/lib/monitoring';
import { observeForRole } from '@/lib/observe';
import { authKeys } from '../api/keys';
import { isRegisteredKidSession } from '../api/kidSignIn';
import { fetchSecondStep } from '../api/mfa';
import { isSessionReplaced } from '../api/replaced';
import { fetchOwnProfile } from '../api/profile';
import { isAdult } from '../model/route';
import type { Gate } from '../model/types';
import { useSessionStore } from './sessionStore';

export interface GateResult {
  gate: Gate;
  /** A read failed: show an error with Retry instead of guessing. */
  error: unknown;
  retry: () => void;
  displayName: string | null;
  /** A kid session that another device or the parent has ended: sign it out here. */
  kidReplaced: boolean;
  /** A parent session that a sign-in somewhere else has ended: sign it out here. */
  parentReplaced: boolean;
}

/** How often a kid's session is checked while the app is open. */
const KID_CHECK_MS = 2 * 60_000;
/** The same for a parent. The server refuses the older session at once; this is for its screen. */
const PARENT_CHECK_MS = 60_000;

/**
 * Combines the session, the profile, the second step (two-step-state, not the `aal` level) and
 * the kid's session into one Gate.
 */
export function useSessionGate(): GateResult {
  const ready = useSessionStore((s) => s.ready);
  const session = useSessionStore((s) => s.session);
  const userId = session?.userId ?? '';
  const signedIn = ready && session !== null;

  const profile = useQuery({
    queryKey: authKeys.profile(userId),
    queryFn: () => fetchOwnProfile(userId),
    enabled: signedIn,
    staleTime: 5 * 60_000,
  });
  const role = profile.data?.role;
  // Monitoring events carry the role and nothing else about the person.
  setMonitoringRole(signedIn ? (role ?? null) : null);
  // Expo Observe measures only an adult's session: decided once the role, or signed out, is known.
  const observedRole = signedIn ? (role ?? null) : null;
  const roleKnown = ready && (session === null || role !== undefined);
  useEffect(() => {
    if (roleKnown) observeForRole(observedRole);
  }, [roleKnown, observedRole]);
  const adult = role !== undefined && isAdult(role);
  const kid = role === 'kid';

  const secondStep = useQuery({
    queryKey: authKeys.secondStep(userId),
    queryFn: fetchSecondStep,
    // Beside the profile, not after it, when the session says whose it is (docs/adr/0153).
    enabled: signedIn && (role === undefined ? session?.kid === false : adult),
  });
  const kidSession = useQuery({
    queryKey: authKeys.kidSession(userId),
    queryFn: isRegisteredKidSession,
    enabled: signedIn && (role === undefined ? session?.kid === true : kid),
    staleTime: 30_000,
    refetchInterval: KID_CHECK_MS,
  });

  const replaced = useQuery({
    queryKey: authKeys.replaced(userId),
    queryFn: isSessionReplaced,
    enabled: signedIn && role === 'parent',
    staleTime: 30_000,
    refetchInterval: PARENT_CHECK_MS,
  });

  const retry = () => {
    void profile.refetch();
    if (adult) void secondStep.refetch();
    if (kid) void kidSession.refetch();
    if (role === 'parent') void replaced.refetch();
  };
  const displayName = profile.data?.displayName ?? null;
  const error = profile.error ?? secondStep.error ?? kidSession.error ?? null;
  const kidReplaced = signedIn && kid && kidSession.data === false;
  const parentReplaced = signedIn && role === 'parent' && replaced.data === true;
  const base = { retry, displayName, kidReplaced, parentReplaced };

  if (!ready) return { gate: { status: 'loading' }, error: null, ...base };
  if (!session) return { gate: { status: 'signedOut' }, error: null, ...base };
  const pending = !profile.data || (adult && !secondStep.data) || (kid && !kidSession.data);
  if (pending || !role) return { gate: { status: 'loading' }, error, ...base };

  const step = secondStep.data ?? {
    strong: false,
    required: true,
    hasPhone: false,
    hasTotp: false,
    maskedPhone: null,
    canReplaceNumber: false,
    whatsappAvailable: false,
    totpAvailable: false,
  };
  return {
    gate: {
      status: 'signedIn',
      role,
      secondStep: step,
      whatsappAvailable: step.whatsappAvailable,
    },
    error: null,
    ...base,
  };
}
