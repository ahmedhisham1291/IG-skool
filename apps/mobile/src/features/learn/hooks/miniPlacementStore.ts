// Where the kid left the mini window and how big (docs/adr/0073, W130), for the rest of the
// session only: kept in memory, never on the server. A new app start begins at the default.
import { create } from 'zustand';
import type { MiniPlacement } from '../model/miniPlace';

interface MiniPlacementState {
  /** Null until the kid moves or resizes the window: the default then applies. */
  placement: MiniPlacement | null;
  setPlacement: (placement: MiniPlacement) => void;
}

export const useMiniPlacementStore = create<MiniPlacementState>((set) => ({
  placement: null,
  setPlacement: (placement) => set({ placement }),
}));
