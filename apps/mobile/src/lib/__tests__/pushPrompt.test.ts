import { askForPushAfter, usePushPromptStore } from '../pushPrompt';
import { useSessionStore } from '../session';

describe('the push prompt moment', () => {
  it('is forgotten when the parent who raised it signs out', () => {
    useSessionStore.getState().set({ userId: 'a parent' });
    askForPushAfter({ kind: 'kid_added', name: 'Omar' });
    expect(usePushPromptStore.getState().moment).not.toBeNull();
    useSessionStore.getState().set(null);
    expect(usePushPromptStore.getState().moment).toBeNull();
  });
});
