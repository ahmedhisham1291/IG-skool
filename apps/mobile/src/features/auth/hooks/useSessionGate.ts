import { FEATURE_DEFAULTS, isFeatureOn } from '@ig-skool/shared';
import { useQuery } from '@tanstack/react-query';
import { setMonitoringRole } from '@/lib/monitoring';
import { authKeys } from '../api/keys';
import { isRegisteredKidSession } from '../api/kidSignIn';
import { fetchSecondStep } from '../api/mfa';
import { fetchFeatureSwitches, fetchOwnProfile } from '../api/profile';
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
}

/** The feature switches of app_settings, shared by the gate and useFeature. */
export function switchesQuery(userId: string, enabled: boolean) {
  return {
    queryKey: authKeys.switches(userId),
    queryFn: fetchFeatureSwitches,
    enabled,
    staleTime: 10 * 60_000,
    retry: false,
  } as const;
}

/** How often a kid's session is checked while the app is open. */
const KID_CHECK_MS = 2 * 60_000;

/** Combines the session, the profile, the second step and the kid's session into one Gate. */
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
  const adult = role !== undefined && isAdult(role);
  const kid = role === 'kid';

  const secondStep = useQuery({
    queryKey: authKeys.secondStep(userId),
    queryFn: fetchSecondStep,
    enabled: signedIn && adult,
  });
  const switches = useQuery(switchesQuery(userId, signedIn));
  const kidSession = useQuery({
    queryKey: authKeys.kidSession(userId),
    queryFn: isRegisteredKidSession,
    enabled: signedIn && kid,
    staleTime: 30_000,
    refetchInterval: KID_CHECK_MS,
  });

  const retry = () => {
    void profile.refetch();
    if (adult) void secondStep.refetch();
    if (kid) void kidSession.refetch();
  };
  const displayName = profile.data?.displayName ?? null;
  const error = profile.error ?? secondStep.error ?? kidSession.error ?? null;
  const kidReplaced = signedIn && kid && kidSession.data === false;
  const base = { retry, displayName, kidReplaced };

  if (!ready) return { gate: { status: 'loading' }, error: null, ...base };
  if (!session) return { gate: { status: 'signedOut' }, error: null, ...base };
  const switchesDone = switches.isSuccess || switches.isError;
  const pending =
    !profile.data || !switchesDone || (adult && !secondStep.data) || (kid && !kidSession.data);
  if (pending || !role) return { gate: { status: 'loading' }, error, ...base };

  const flags = switches.data ?? FEATURE_DEFAULTS;
  return {
    gate: {
      status: 'signedIn',
      role,
      secondStep: secondStep.data ?? {
        current: 'aal1',
        next: 'aal1',
        hasPhone: false,
        hasTotp: false,
        maskedPhone: null,
      },
      whatsappAvailable: isFeatureOn(flags, 'whatsapp_codes'),
    },
    error: null,
    ...base,
  };
}
