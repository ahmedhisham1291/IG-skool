import { AppError, type PlaybackTokenResponse, type SaveProgressRequest } from '@ig-skool/shared';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { AppState } from 'react-native';
import { useSessionStore } from '@/lib/session';
import { learnKeys } from '../api/keys';
import { useHeartbeat, type HeartbeatPlayer } from '../hooks/useHeartbeat';
import { usePlayback } from '../hooks/usePlayback';
import { HEARTBEAT_MS } from '../model/watch';
import { TOKEN_REFRESH_MARGIN_MS } from '../model/playback';
import { sampleLesson } from '../model/samples';

const mockFetchPlayback = jest.fn();
jest.mock('../api/video', () => ({
  fetchPlayback: (id: string) => mockFetchPlayback(id),
  saveProgress: jest.fn(),
}));
jest.mock('@/features/auth', () => ({ useCurrentUserId: () => 'kid-under-test' }));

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

  /** Plays `seconds` of video, one time update per second. */
  play(seconds: number) {
    if (!this.playing) {
      this.playing = true;
      this.emit('playingChange', { isPlaying: true });
    }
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

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

function answer(body: SaveProgressRequest) {
  return Promise.resolve({
    watched_s: body.ranges.reduce((n, [a, b]) => n + b - a, 0),
    watched_pct: 0,
    last_position_s: body.position_s,
    completed_at: null,
  });
}

describe('useHeartbeat', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    // The heartbeat sends only while the kid it saves for is the one signed in (docs/adr/0071).
    useSessionStore.getState().set({ userId: 'kid-under-test' });
  });
  afterEach(() => jest.useRealTimers());

  async function start(player: FakePlayer, save: jest.Mock) {
    return renderHook(
      () =>
        useHeartbeat(player, {
          lessonId: sampleLesson.id,
          durationS: 520,
          enabled: true,
          save,
        }),
      { wrapper },
    );
  }

  it('saves every 30 seconds while playing, with the parts watched', async () => {
    const player = new FakePlayer();
    player.currentTime = 100;
    const save = jest.fn(answer);
    await start(player, save);
    await act(async () => player.play(65));
    expect(save).toHaveBeenCalledTimes(2);
    expect(save.mock.calls[0]?.[0]).toEqual({
      lesson_id: sampleLesson.id,
      ranges: [[100, 129]],
      position_s: 129,
    });
    expect(save.mock.calls[1]?.[0]).toMatchObject({ ranges: [[100, 159]], position_s: 159 });
    expect(HEARTBEAT_MS).toBe(30_000);
  });

  it('saves on pause and on exit, and not again when nothing changed', async () => {
    const player = new FakePlayer();
    const save = jest.fn(answer);
    const hook = await start(player, save);
    await act(async () => player.play(4));
    await act(async () => player.pause());
    expect(save).toHaveBeenCalledTimes(1);
    expect(save.mock.calls[0]?.[0]).toMatchObject({ ranges: [[0, 4]], position_s: 4 });
    await act(async () => jest.advanceTimersByTime(60_000));
    expect(save).toHaveBeenCalledTimes(1);
    await act(async () => player.play(3));
    await act(async () => hook.unmount());
    expect(save).toHaveBeenCalledTimes(2);
    expect(save.mock.calls[1]?.[0]).toMatchObject({ ranges: [[0, 7]], position_s: 7 });
  });

  it('sends a failed save again on the next flush, and never the same body twice at once', async () => {
    const player = new FakePlayer();
    let fail: (error: Error) => void = () => undefined;
    let first = true;
    const save = jest.fn((body: SaveProgressRequest) => {
      if (!first) return answer(body);
      first = false;
      return new Promise<never>((_resolve, reject) => {
        fail = reject;
      });
    });
    const hook = await start(player, save);
    await act(async () => player.play(5));
    await act(async () => player.pause());
    expect(save).toHaveBeenCalledTimes(1);
    const toBackground = jest
      .mocked(AppState.addEventListener)
      .mock.calls.filter(([event]) => event === 'change')
      .at(-1)?.[1];
    await act(async () => toBackground?.('background'));
    expect(save).toHaveBeenCalledTimes(1);
    await act(async () => fail(new AppError('network', 'offline')));
    await act(async () => hook.unmount());
    expect(save).toHaveBeenCalledTimes(2);
    expect(save.mock.calls[1]?.[0]).toEqual(save.mock.calls[0]?.[0]);
    expect(save.mock.calls[1]?.[0]).toMatchObject({ ranges: [[0, 5]], position_s: 5 });
  });

  it('does not count a seek as watching', async () => {
    const player = new FakePlayer();
    const save = jest.fn(answer);
    await start(player, save);
    await act(async () => player.play(2));
    await act(async () => {
      player.currentTime = 400;
      player.emit('timeUpdate', { currentTime: 400 });
      player.pause();
    });
    expect(save.mock.calls[0]?.[0]).toMatchObject({ ranges: [[0, 2]], position_s: 400 });
  });

  it('stays quiet while it has no source', async () => {
    const player = new FakePlayer();
    const save = jest.fn(answer);
    const hook = await renderHook(
      () =>
        useHeartbeat(player, {
          lessonId: sampleLesson.id,
          durationS: 520,
          enabled: false,
          save,
        }),
      { wrapper },
    );
    await act(async () => player.play(30));
    hook.unmount();
    expect(save).not.toHaveBeenCalled();
  });
});

describe('useHeartbeat and the outline', () => {
  const kid = 'kid-under-test';
  beforeEach(() => {
    jest.useFakeTimers();
    useSessionStore.getState().set({ userId: kid });
  });
  afterEach(() => jest.useRealTimers());

  // The lesson screen with the outline mounted under it, as in the app: the outline stays active.
  async function startWithOutline(player: FakePlayer, save: jest.Mock) {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const readOutline = jest.fn(() => Promise.resolve({ read: true }));
    client.setQueryData(learnKeys.lesson(kid, sampleLesson.id), { completedAt: null });
    const shared = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    await renderHook(() => useQuery({ queryKey: learnKeys.outline(kid), queryFn: readOutline }), {
      wrapper: shared,
    });
    const hook = await renderHook(
      () =>
        useHeartbeat(player, {
          lessonId: sampleLesson.id,
          durationS: 520,
          enabled: true,
          save,
        }),
      { wrapper: shared },
    );
    return { hook, readOutline };
  }

  it('reads no outline for saves that complete nothing, and once when the lesson closes', async () => {
    const player = new FakePlayer();
    const save = jest.fn(answer);
    const { hook, readOutline } = await startWithOutline(player, save);
    await act(async () => undefined);
    expect(readOutline).toHaveBeenCalledTimes(1);
    await act(async () => player.play(65));
    expect(save).toHaveBeenCalledTimes(2);
    expect(readOutline).toHaveBeenCalledTimes(1);
    await act(async () => player.play(3));
    await act(async () => hook.unmount());
    expect(save).toHaveBeenCalledTimes(3);
    expect(readOutline).toHaveBeenCalledTimes(2);
  });

  it('reads the outline at once when a save completes the lesson, and not again on close', async () => {
    const player = new FakePlayer();
    const save = jest.fn((body: SaveProgressRequest) =>
      answer(body).then((a) => ({ ...a, completed_at: '2026-12-14T10:00:00Z' })),
    );
    const { hook, readOutline } = await startWithOutline(player, save);
    await act(async () => undefined);
    await act(async () => player.play(31));
    expect(save).toHaveBeenCalledTimes(1);
    expect(readOutline).toHaveBeenCalledTimes(2);
    await act(async () => hook.unmount());
    expect(readOutline).toHaveBeenCalledTimes(2);
  });
});

describe('usePlayback', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: Date.parse('2026-12-07T10:00:00Z') });
    mockFetchPlayback.mockReset();
  });
  afterEach(() => jest.useRealTimers());

  function token(n: number): PlaybackTokenResponse {
    return {
      lesson_id: sampleLesson.id,
      playback_id: 'sample-playback',
      token: `sample token ${n}`,
      thumbnail_token: 'sample thumb',
      stream_url: `https://stream.example/${n}.m3u8`,
      thumbnail_url: 'https://image.example/t.jpg',
      expires_at: new Date(Date.now() + 2 * 3600_000).toISOString(),
      duration_s: 520,
      captions: [],
      watermark: 'omar.k',
    };
  }

  it('asks for new tokens ten minutes before they expire', async () => {
    let n = 0;
    mockFetchPlayback.mockImplementation(async () => token((n += 1)));
    const hook = await renderHook(() => usePlayback(sampleLesson.id, true), { wrapper });
    await act(async () => jest.advanceTimersByTime(10));
    expect(hook.result.current.data?.stream_url).toBe('https://stream.example/1.m3u8');
    await act(async () => jest.advanceTimersByTime(2 * 3600_000 - TOKEN_REFRESH_MARGIN_MS - 1000));
    expect(mockFetchPlayback).toHaveBeenCalledTimes(1);
    await act(async () => jest.advanceTimersByTime(2000));
    expect(mockFetchPlayback).toHaveBeenCalledTimes(2);
    await act(async () => jest.advanceTimersByTime(10));
    expect(hook.result.current.data?.stream_url).toBe('https://stream.example/2.m3u8');
    hook.unmount();
  });

  it('keeps one stream on a phone whose clock is two hours ahead (docs/adr/0142)', async () => {
    const real = new Date(Date.now() + 5 * 60_000).toISOString();
    mockFetchPlayback.mockImplementation(async () => ({ ...token(1), expires_at: real }));
    const hook = await renderHook(() => usePlayback(sampleLesson.id, true), { wrapper });
    await act(async () => jest.advanceTimersByTimeAsync(10_000));
    expect(mockFetchPlayback).toHaveBeenCalledTimes(1);
    hook.unmount();
  });

  it('does not ask while the video is not ready', async () => {
    await renderHook(() => usePlayback(sampleLesson.id, false), { wrapper });
    await act(async () => jest.advanceTimersByTime(1000));
    expect(mockFetchPlayback).not.toHaveBeenCalled();
  });
});
