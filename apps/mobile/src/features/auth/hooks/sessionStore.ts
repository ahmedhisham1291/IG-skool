import { create } from 'zustand';
import type { SessionInfo } from '../model/types';

interface SessionState {
  /** False until the stored session has been read at start. */
  ready: boolean;
  session: SessionInfo | null;
  set: (session: SessionInfo | null) => void;
}

/** The current Supabase session, kept in sync by `useSessionSync`. */
export const useSessionStore = create<SessionState>((set) => ({
  ready: false,
  session: null,
  set: (session) => set({ session, ready: true }),
}));

interface FlowState {
  /** The email waiting for its sign-up code. Kept in memory only. */
  pendingEmail: string | null;
  setPendingEmail: (email: string | null) => void;
}

/** Small state that one auth screen hands to the next. */
export const useAuthFlowStore = create<FlowState>((set) => ({
  pendingEmail: null,
  setPendingEmail: (pendingEmail) => set({ pendingEmail }),
}));
