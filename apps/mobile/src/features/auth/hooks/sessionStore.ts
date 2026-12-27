import { create } from 'zustand';

/** The current Supabase session, kept in sync by `useSessionSync`; it lives in src/lib. */
export { useSessionStore } from '@/lib/session';

/** Why the app signed a person out by itself, to say on the sign-in screen. */
export type SignOutNotice = 'kid_replaced' | 'parent_replaced' | 'ended';

interface FlowState {
  /**
   * The email waiting for its sign-up code, with the password typed for it, which is set again once
   * the code is right (confirmSignUp). Kept in memory only, and forgotten then.
   */
  pendingSignUp: { email: string; password: string } | null;
  setPendingSignUp: (pending: { email: string; password: string } | null) => void;
  /** The WhatsApp number typed at sign-up, verified after the email. Kept in memory only. */
  pendingPhone: string | null;
  setPendingPhone: (phone: string | null) => void;
  /** A kid code handed over from the parent's "Use on this phone". Kept in memory only. */
  handoverCode: string | null;
  setHandoverCode: (code: string | null) => void;
  notice: SignOutNotice | null;
  setNotice: (notice: SignOutNotice | null) => void;
}

/** Small state that one auth screen hands to the next. */
export const useAuthFlowStore = create<FlowState>((set) => ({
  pendingSignUp: null,
  setPendingSignUp: (pendingSignUp) => set({ pendingSignUp }),
  pendingPhone: null,
  setPendingPhone: (pendingPhone) => set({ pendingPhone }),
  handoverCode: null,
  setHandoverCode: (handoverCode) => set({ handoverCode }),
  notice: null,
  setNotice: (notice) => set({ notice }),
}));
