import { FEATURE_DEFAULTS, isFeatureOn, type FeatureName } from '@ig-skool/shared';
import { useQuery } from '@tanstack/react-query';
import { useSessionStore } from './sessionStore';
import { switchesQuery, useSessionGate } from './useSessionGate';

/** The signed-in person's first name for greetings, or null. */
export function useCurrentName(): string | null {
  return useSessionGate().displayName;
}

/** The signed-in person's user id, or null when signed out. Their data is keyed by it. */
export function useCurrentUserId(): string | null {
  return useSessionStore((s) => s.session?.userId ?? null);
}

/** Whether a feature switch (`feature.<name>` in app_settings) is on; the default until read. */
export function useFeature(name: FeatureName): boolean {
  const userId = useCurrentUserId() ?? '';
  const switches = useQuery(switchesQuery(userId, userId !== ''));
  return isFeatureOn(switches.data ?? FEATURE_DEFAULTS, name);
}
