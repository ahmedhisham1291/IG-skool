// The current Supabase session as the app knows it, kept in sync by the auth feature
// (useSessionSync). Infrastructure, so that any feature can key its data by the signed-in user
// and read feature switches without importing the auth feature (W37).
import { create } from 'zustand';

export interface SessionInfo {
  userId: string;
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
