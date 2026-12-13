import { useSessionGate } from './useSessionGate';

/** The signed-in person's first name for greetings, or null. */
export function useCurrentName(): string | null {
  return useSessionGate().displayName;
}

// Infrastructure that other features also read: it lives in src/lib (W37).
export { useCurrentUserId } from '@/lib/session';
export { useFeature } from '@/lib/featureSwitches';
