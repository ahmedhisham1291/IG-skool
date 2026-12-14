// A moment when asking for push permission makes sense, raised by one feature (the family
// feature after a child is added) and handled by the inbox feature, which decides whether to
// ask. Kept here so neither feature imports the other for it. A moment belongs to the parent
// who raised it and is dropped when the user changes.
import { create } from 'zustand';
import { onUserChange } from './session';

export type PushPromptMoment = { kind: 'kid_added'; name: string };

interface PushPromptState {
  moment: PushPromptMoment | null;
  raise: (moment: PushPromptMoment) => void;
  clear: () => void;
}

export const usePushPromptStore = create<PushPromptState>((set) => ({
  moment: null,
  raise: (moment) => set({ moment }),
  clear: () => set({ moment: null }),
}));

onUserChange(() => usePushPromptStore.getState().clear());

/** Offer push notifications now, if the inbox feature finds it a good moment. */
export function askForPushAfter(moment: PushPromptMoment): void {
  usePushPromptStore.getState().raise(moment);
}
