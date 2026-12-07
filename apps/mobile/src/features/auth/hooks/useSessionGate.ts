import { FEATURE_DEFAULTS, isFeatureOn } from '@ig-skool/shared';
import { useQuery } from '@tanstack/react-query';
import { setMonitoringRole } from '@/lib/monitoring';
import { authKeys } from '../api/keys';
import { fetchSecondStep } from '../api/mfa';
import { fetchFeatureSwitches, fetchOwnProfile } from '../api/profile';
import { registerSession } from '../api/registerSession';
import { isAdult } from '../model/route';
import type { Gate } from '../model/types';
import { useSessionStore } from './sessionStore';

export interface GateResult {
  gate: Gate;
  /** A read failed: show an error with Retry instead of guessing. */
  error: unknown;
  retry: () => void;
  displayName: string | null;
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

/** Combines the session, the profile, the second step and the device into one Gate. */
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

  const secondStep = useQuery({
    queryKey: authKeys.secondStep(userId),
    queryFn: fetchSecondStep,
    enabled: signedIn && adult,
  });
  const switches = useQuery(switchesQuery(userId, signedIn));
  const device = useQuery({
    queryKey: authKeys.device(userId),
    queryFn: () => registerSession(),
    enabled: signedIn && role === 'kid',
    staleTime: Infinity,
  });

  const retry = () => {
    void profile.refetch();
    if (adult) void secondStep.refetch();
    if (role === 'kid') void device.refetch();
  };
  const displayName = profile.data?.displayName ?? null;
  const error = profile.error ?? secondStep.error ?? device.error ?? null;

  if (!ready) return { gate: { status: 'loading' }, error: null, retry, displayName };
  if (!session) return { gate: { status: 'signedOut' }, error: null, retry, displayName };
  const switchesDone = switches.isSuccess || switches.isError;
  const pending =
    !profile.data ||
    !switchesDone ||
    (adult && !secondStep.data) ||
    (role === 'kid' && !device.data);
  if (pending || !role) return { gate: { status: 'loading' }, error, retry, displayName };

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
      device: device.data ?? null,
      whatsappAvailable: isFeatureOn(flags, 'whatsapp_codes'),
    },
    error: null,
    retry,
    displayName,
  };
}
