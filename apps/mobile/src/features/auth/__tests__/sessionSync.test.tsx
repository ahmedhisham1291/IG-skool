// useSessionSync: the stored session at start, then every change Auth reports (docs/adr/0077).
import { AppError } from '@ig-skool/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { logger } from '@/lib/logger';
import type { SessionEvent } from '../api/auth';
import { authKeys } from '../api/keys';
import { useAuthFlowStore, useSessionStore } from '../hooks/sessionStore';
import { useSessionSync } from '../hooks/useSessionSync';
import type { SessionInfo } from '../model/types';

type Listener = (event: SessionEvent, session: SessionInfo | null) => void;

const mockGetSession = jest.fn<Promise<SessionInfo | null>, []>();
const mockUnsubscribe = jest.fn();
const mockListeners: Listener[] = [];
const mockIsSigningOut = jest.fn<boolean, []>();

jest.mock('../api/auth', () => ({
  getSession: () => mockGetSession(),
  isSigningOut: () => mockIsSigningOut(),
  onSessionChange: (listener: Listener) => {
    mockListeners.push(listener);
    return mockUnsubscribe;
  },
}));

const KID: SessionInfo = { userId: 'a kid id' };
const OTHER: SessionInfo = { userId: 'another person id' };

let queryClient: QueryClient;

function wrapper({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

function emit(event: SessionEvent, session: SessionInfo | null) {
  mockListeners.forEach((listener) => listener(event, session));
}

function start(configured = true) {
  return renderHook(() => useSessionSync(configured), { wrapper });
}

beforeEach(() => {
  jest.clearAllMocks();
  mockListeners.length = 0;
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  useSessionStore.setState({ session: null });
  mockGetSession.mockResolvedValue(KID);
  mockIsSigningOut.mockReturnValue(false);
  useAuthFlowStore.setState({ notice: null });
});

describe('useSessionSync', () => {
  it('starts signed out without reading anything when Supabase is not configured', async () => {
    useSessionStore.setState({ session: KID });
    await start(false);
    expect(useSessionStore.getState().session).toBeNull();
    expect(mockGetSession).not.toHaveBeenCalled();
    expect(mockListeners).toHaveLength(0);
  });

  it('takes the stored session at start', async () => {
    await start();
    await waitFor(() => expect(useSessionStore.getState().session).toEqual(KID));
  });

  it('starts signed out when the stored session cannot be read, and logs only a code', async () => {
    const log = jest.spyOn(logger, 'error').mockImplementation(() => undefined);
    mockGetSession.mockRejectedValue(new AppError('network', 'offline'));
    useSessionStore.setState({ session: KID });
    await start();
    await waitFor(() => expect(useSessionStore.getState().session).toBeNull());
    expect(log).toHaveBeenCalledWith(expect.any(String), { reason: 'network' });
    log.mockRestore();
  });

  it('ignores the first event, which would answer "none" for a session waiting for renewal', async () => {
    await start();
    await waitFor(() => expect(useSessionStore.getState().session).toEqual(KID));
    emit('INITIAL_SESSION', null);
    expect(useSessionStore.getState().session).toEqual(KID);
  });

  it('clears every cached read on sign-out', async () => {
    await start();
    queryClient.setQueryData(['learn', 'outline'], { lessons: 3 });
    emit('SIGNED_OUT', null);
    expect(useSessionStore.getState().session).toBeNull();
    expect(queryClient.getQueryData(['learn', 'outline'])).toBeUndefined();
  });

  it('says so when the session ended without a sign-out here, and only then', async () => {
    await start();
    mockIsSigningOut.mockReturnValue(true);
    emit('SIGNED_OUT', null);
    expect(useAuthFlowStore.getState().notice).toBeNull();
    mockIsSigningOut.mockReturnValue(false);
    emit('SIGNED_OUT', null);
    expect(useAuthFlowStore.getState().notice).toBe('ended');
  });

  it('reads the failed screens again once the token is renewed, and only those', async () => {
    await start();
    const refetch = jest.spyOn(queryClient, 'refetchQueries').mockResolvedValue(undefined);
    emit('TOKEN_REFRESHED', KID);
    expect(useSessionStore.getState().session).toEqual(KID);
    expect(refetch).toHaveBeenCalledTimes(1);
    const filters = refetch.mock.calls[0]?.[0];
    expect(filters).toMatchObject({ type: 'active' });
    const predicate = filters?.predicate;
    const failed = { state: { status: 'error' } } as Parameters<NonNullable<typeof predicate>>[0];
    const fine = { state: { status: 'success' } } as Parameters<NonNullable<typeof predicate>>[0];
    expect(predicate?.(failed)).toBe(true);
    expect(predicate?.(fine)).toBe(false);
  });

  it('asks for the second step again after a sign-in', async () => {
    await start();
    const invalidate = jest.spyOn(queryClient, 'invalidateQueries');
    emit('SIGNED_IN', OTHER);
    expect(useSessionStore.getState().session).toEqual(OTHER);
    expect(invalidate).toHaveBeenCalledWith({ queryKey: authKeys.secondStep(OTHER.userId) });
  });

  it('stops following on unmount, and a late answer at start changes nothing', async () => {
    let answer: (session: SessionInfo | null) => void = () => undefined;
    mockGetSession.mockReturnValue(
      new Promise((resolve) => {
        answer = resolve;
      }),
    );
    const hook = await start();
    await hook.unmount();
    expect(mockUnsubscribe).toHaveBeenCalledTimes(1);
    answer(KID);
    await Promise.resolve();
    expect(useSessionStore.getState().session).toBeNull();
  });
});
