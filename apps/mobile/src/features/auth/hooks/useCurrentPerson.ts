import { useSessionStore } from './sessionStore';
import { useSessionGate } from './useSessionGate';

/** The signed-in person's first name for greetings, or null. */
export function useCurrentName(): string | null {
  return useSessionGate().displayName;
}

/** The signed-in person's user id, or null when signed out. Their data is keyed by it. */
export function useCurrentUserId(): string | null {
  return useSessionStore((s) => s.session?.userId ?? null);
}
