// The current Supabase session as the app knows it, kept in sync by the auth feature
// (useSessionSync). Infrastructure, so that any feature can key its data by the signed-in user
// and read feature switches without importing the auth feature (W37).
import { create } from 'zustand';

export interface SessionInfo {
  userId: string;
  /**
   * Whether the session says it is a kid's (the internal address every kid account has), so what
   * this person needs can be asked for before the profile answers; left out when not known. Never
   * proof: the profile and the server decide.
   */
  kid?: boolean;
}

interface SessionState {
  /** False until the stored session has been read at start. */
  ready: boolean;
  session: SessionInfo | null;
  set: (session: SessionInfo | null) => void;
}

export const useSessionStore = create<SessionState>((set) => ({
  ready: false,
  session: null,
  set: (session) => set({ session, ready: true }),
}));

/** The signed-in person's user id, or null when signed out. Their data is keyed by it. */
export function useCurrentUserId(): string | null {
  return useSessionStore((s) => s.session?.userId ?? null);
}

/** The signed-in person's user id at this moment, for work that runs outside rendering. */
export function currentUserId(): string | null {
  return useSessionStore.getState().session?.userId ?? null;
}

/**
 * Runs `reset` whenever the signed-in user changes: at sign-out, and when another person signs in
 * on the same phone. Memory that belongs to one person (a store outside the query cache, which
 * the auth feature clears) registers here so the next person never sees it.
 */
export function onUserChange(reset: () => void): () => void {
  return useSessionStore.subscribe((state, before) => {
    if ((state.session?.userId ?? null) !== (before.session?.userId ?? null)) reset();
  });
}
