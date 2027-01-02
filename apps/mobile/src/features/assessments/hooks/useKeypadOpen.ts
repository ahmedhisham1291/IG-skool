// Whether the maths keypad is up (docs/adr/0200). It is away until the kid opens it, and what the kid
// chose holds for the next questions, until the app is closed.
import { create } from 'zustand';

interface KeypadState {
  open: boolean;
  set: (open: boolean) => void;
}

export const useKeypadStore = create<KeypadState>((set) => ({
  open: false,
  set: (open) => set({ open }),
}));

/** `fixed` holds it in one state, for a still picture in the gallery. */
export function useKeypadOpen(fixed?: boolean) {
  const { open, set } = useKeypadStore();
  const now = fixed ?? open;
  return { open: now, show: () => set(true), toggle: () => set(!now) };
}
