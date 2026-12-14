// Finding D-3 of the 14 December review: a video save still on its way when the kid leaves the
// lesson, and that then fails, must be sent again later, for that kid only (docs/adr/0071).
import { AppError, type SaveProgressRequest } from '@ig-skool/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import { useSessionStore } from '@/lib/session';
import { runBeforeSignOut } from '@/lib/signOutTasks';
import { forgetProgress, pendingProgress } from '../api/progressOutbox';
import { saveProgress } from '../api/video';
import { useHeartbeat, type HeartbeatPlayer } from '../hooks/useHeartbeat';
import { useProgressOutbox } from '../hooks/useProgressOutbox';
import {
  isFinalSaveError,
  MAX_PENDING_LESSONS,
  readPending,
  withoutSent,
  withPending,
} from '../model/pendingProgress';

jest.mock('../api/video', () => ({ fetchPlayback: jest.fn(), saveProgress: jest.fn() }));
jest.mock('@/features/auth', () => ({
  useCurrentUserId: jest.requireActual('@/lib/session').useCurrentUserId,
}));

const save = jest.mocked(saveProgress);
const KID_A = 'kid one under test';
const KID_B = 'kid two under test';
const LESSON = '60000000-0000-4000-8000-000000000001';
const lessonN = (n: number) => `60000000-0000-4000-8000-00000000010${n}`;

type Listener = (payload: never) => void;
class FakePlayer implements HeartbeatPlayer {
  currentTime = 0;
  playing = false;
  private listeners = new Map<string, Set<Listener>>();
  addListener(event: string, fn: Listener) {
    const set = this.listeners.get(event) ?? new Set();
    set.add(fn);
    this.listeners.set(event, set);
    return { remove: () => set.delete(fn) };
  }
  emit(event: string, payload: object) {
    this.listeners.get(event)?.forEach((fn) => fn(payload as never));
  }
  play(seconds: number) {
    this.playing = true;
    this.emit('playingChange', { isPlaying: true });
    for (let i = 0; i < seconds; i += 1) {
      jest.advanceTimersByTime(1000);
      this.currentTime += 1;
      this.emit('timeUpdate', { currentTime: this.currentTime });
    }
  }
  pause() {
    this.playing = false;
    this.emit('playingChange', { isPlaying: false });
  }
}

const appListeners = new Set<(state: AppStateStatus) => void>();
const appState = (state: AppStateStatus) => appListeners.forEach((fn) => fn(state));

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

const signIn = (kid: string | null) =>
  act(async () => useSessionStore.getState().set(kid ? { userId: kid } : null));

function took(body: SaveProgressRequest) {
  return Promise.resolve({
    watched_s: body.ranges.reduce((n, [a, b]) => n + b - a, 0),
    watched_pct: 0,
    last_position_s: body.position_s,
    completed_at: null,
  });
}

/** Watches 20 seconds, pauses (a save that stays on its way), leaves; then the save fails. */
async function leaveWhileSaving() {
  let fail: (error: Error) => void = () => undefined;
  save.mockImplementationOnce(
    () =>
      new Promise<never>((_resolve, reject) => {
        fail = reject;
      }),
  );
  const player = new FakePlayer();
  const lesson = await renderHook(
    () => useHeartbeat(player, { lessonId: LESSON, durationS: 600, enabled: true }),
    { wrapper },
  );
  await act(async () => player.play(20));
  await act(async () => player.pause());
  await act(async () => lesson.unmount());
  expect(save).toHaveBeenCalledTimes(1);
  await act(async () => fail(new AppError('network', 'offline')));
  save.mockClear();
}

const watched = { lesson_id: LESSON, ranges: [[0, 20]], position_s: 20 };

beforeEach(async () => {
  jest.useFakeTimers();
  appListeners.clear();
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_event, fn) => {
    appListeners.add(fn);
    return { remove: () => appListeners.delete(fn) } as ReturnType<
      typeof AppState.addEventListener
    >;
  });
  for (const kid of [KID_A, KID_B])
    for (const body of await pendingProgress(kid)) await forgetProgress(kid, body);
  save.mockReset();
  save.mockImplementation(took);
  await signIn(KID_A);
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('video progress the server has not confirmed', () => {
  it('is kept before the answer, and sent again when the app comes back', async () => {
    const host = await renderHook(() => useProgressOutbox(), { wrapper });
    await leaveWhileSaving();
    expect(await pendingProgress(KID_A)).toEqual([watched]);
    await act(async () => appState('background'));
    await act(async () => appState('active'));
    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith(watched);
    expect(await pendingProgress(KID_A)).toEqual([]);
    await act(async () => appState('active'));
    expect(save).toHaveBeenCalledTimes(1);
    await host.unmount();
  });

  it('is sent when the kid area opens again (app restarted or next sign-in)', async () => {
    await leaveWhileSaving();
    const host = await renderHook(() => useProgressOutbox(), { wrapper });
    await act(async () => undefined);
    expect(save).toHaveBeenCalledWith(watched);
    await host.unmount();
  });

  it('comes back into the lesson, so its next save carries it', async () => {
    await leaveWhileSaving();
    save.mockImplementation(() => Promise.reject(new AppError('network', 'offline')));
    const player = new FakePlayer();
    player.currentTime = 20;
    const lesson = await renderHook(
      () => useHeartbeat(player, { lessonId: LESSON, durationS: 600, enabled: true }),
      { wrapper },
    );
    await act(async () => undefined);
    save.mockImplementation(took);
    await act(async () => player.play(5));
    await act(async () => player.pause());
    expect(save).toHaveBeenLastCalledWith({ lesson_id: LESSON, ranges: [[0, 25]], position_s: 25 });
    expect(await pendingProgress(KID_A)).toEqual([]);
    await lesson.unmount();
  });

  it('is never sent for another kid, and waits for its own kid', async () => {
    await leaveWhileSaving();
    await signIn(null);
    await signIn(KID_B);
    const host = await renderHook(() => useProgressOutbox(), { wrapper });
    await act(async () => appState('active'));
    expect(save).not.toHaveBeenCalled();
    expect(await pendingProgress(KID_B)).toEqual([]);
    await signIn(null);
    await signIn(KID_A);
    await act(async () => undefined);
    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith(watched);
    await host.unmount();
  });

  it('gets one last try before a sign-out, and stays for the next sign-in when it fails', async () => {
    const host = await renderHook(() => useProgressOutbox(), { wrapper });
    await leaveWhileSaving();
    save.mockImplementation(() => Promise.reject(new AppError('network', 'offline')));
    await act(async () => runBeforeSignOut());
    expect(save).toHaveBeenCalledTimes(1);
    await signIn(null);
    expect(await pendingProgress(KID_A)).toEqual([watched]);
    save.mockReset();
    save.mockImplementation(took);
    await signIn(KID_A);
    await act(async () => undefined);
    expect(save).toHaveBeenCalledWith(watched);
    expect(await pendingProgress(KID_A)).toEqual([]);
    await host.unmount();
  });

  it('keeps what the lesson saves after the sign-out for that kid only', async () => {
    save.mockImplementation(() => Promise.reject(new AppError('unauthenticated', 'gone')));
    const player = new FakePlayer();
    const lesson = await renderHook(
      () => useHeartbeat(player, { lessonId: LESSON, durationS: 600, enabled: true }),
      { wrapper },
    );
    await act(async () => player.play(20));
    await signIn(null);
    await lesson.unmount();
    await act(async () => undefined);
    expect(await pendingProgress(KID_A)).toEqual([watched]);
    expect(await pendingProgress(KID_B)).toEqual([]);
  });

  it('leaves the phone when the server refuses it for good', async () => {
    await leaveWhileSaving();
    save.mockImplementation(() => Promise.reject(new AppError('forbidden', 'no access')));
    const host = await renderHook(() => useProgressOutbox(), { wrapper });
    await act(async () => undefined);
    expect(save).toHaveBeenCalledTimes(1);
    expect(await pendingProgress(KID_A)).toEqual([]);
    await act(async () => appState('active'));
    expect(save).toHaveBeenCalledTimes(1);
    await host.unmount();
  });
});

describe('the kept list', () => {
  const body = (lesson: string, ranges: [number, number][], position_s: number) => ({
    lesson_id: lesson,
    ranges,
    position_s,
  });

  it('joins saves of one lesson and keeps at most a few lessons', () => {
    let items = withPending([], body(LESSON, [[0, 30]], 30));
    items = withPending(items, body(LESSON, [[60, 90]], 90));
    expect(items).toEqual([
      body(
        LESSON,
        [
          [0, 30],
          [60, 90],
        ],
        90,
      ),
    ]);
    for (let n = 0; n < MAX_PENDING_LESSONS + 2; n += 1)
      items = withPending(items, body(lessonN(n), [[0, 1]], 1));
    expect(items).toHaveLength(MAX_PENDING_LESSONS);
    expect(items.some((i) => i.lesson_id === LESSON)).toBe(false);
  });

  it('forgets an entry only when the sent save covers it', () => {
    const kept = [body(LESSON, [[0, 40]], 40)];
    expect(withoutSent(kept, body(LESSON, [[0, 30]], 30))).toEqual(kept);
    expect(withoutSent(kept, body(LESSON, [[0, 40]], 40))).toEqual([]);
  });

  it('reads back only a well-formed list, and drops only hopeless saves', () => {
    expect(readPending('not json')).toEqual([]);
    expect(readPending(JSON.stringify({ v: 2, items: [] }))).toEqual([]);
    for (const code of ['forbidden', 'conflict', 'not_found', 'bad_request'] as const)
      expect(isFinalSaveError(new AppError(code))).toBe(true);
    for (const code of ['network', 'internal', 'rate_limited', 'weak_session'] as const)
      expect(isFinalSaveError(new AppError(code))).toBe(false);
  });
});
