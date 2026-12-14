import { useSessionStore } from '@/lib/session';
import { useLabProgressStore } from '../hooks/useLabProgress';

describe('lab progress across users', () => {
  afterEach(() => useSessionStore.getState().set(null));

  it('is empty after a sign-out', () => {
    useSessionStore.getState().set({ userId: 'first kid' });
    useLabProgressStore.getState().report('y8-a', { done: 3, total: 4 });
    useSessionStore.getState().set(null);
    expect(useLabProgressStore.getState().bySlug).toEqual({});
  });

  it('is empty when another user signs in', () => {
    useSessionStore.getState().set({ userId: 'first kid' });
    useLabProgressStore.getState().report('y8-a', { done: 3, total: 4 });
    useSessionStore.getState().set({ userId: 'second kid' });
    expect(useLabProgressStore.getState().bySlug).toEqual({});
  });

  it('stays while the same user is signed in', () => {
    useSessionStore.getState().set({ userId: 'first kid' });
    useLabProgressStore.getState().report('y8-a', { done: 3, total: 4 });
    useSessionStore.getState().set({ userId: 'first kid' });
    expect(useLabProgressStore.getState().bySlug).toEqual({ 'y8-a': { done: 3, total: 4 } });
  });
});
