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

/** Why the app signed a person out by itself, to say on the sign-in screen. */
export type SignOutNotice = 'kid_replaced';

interface FlowState {
  /** The email waiting for its sign-up code. Kept in memory only. */
  pendingEmail: string | null;
  setPendingEmail: (email: string | null) => void;
  /** A kid code handed over from the parent's "Use on this phone". Kept in memory only. */
  handoverCode: string | null;
  setHandoverCode: (code: string | null) => void;
  notice: SignOutNotice | null;
  setNotice: (notice: SignOutNotice | null) => void;
}

/** Small state that one auth screen hands to the next. */
export const useAuthFlowStore = create<FlowState>((set) => ({
  pendingEmail: null,
  setPendingEmail: (pendingEmail) => set({ pendingEmail }),
  handoverCode: null,
  setHandoverCode: (handoverCode) => set({ handoverCode }),
  notice: null,
  setNotice: (notice) => set({ notice }),
}));
