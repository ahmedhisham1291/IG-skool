import { AppError, type PlaybackTokenResponse } from '@ig-skool/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen } from '@testing-library/react-native';
import { useSessionStore } from '@/lib/session';
import { LessonVideo } from '../components/LessonVideo';
import { TOKEN_REFRESH_MARGIN_MS } from '../model/playback';
import { sampleLesson } from '../model/samples';

const mockFetchPlayback = jest.fn();
const mockSaveProgress = jest.fn();
jest.mock('../api/video', () => ({
  fetchPlayback: (id: string) => mockFetchPlayback(id),
  saveProgress: (body: unknown) => mockSaveProgress(body),
}));
jest.mock('@/features/auth', () => ({ useCurrentUserId: () => 'kid-under-test' }));
let mockFocused = true;
jest.mock('expo-router', () => ({ useIsFocused: () => mockFocused }));

// The still player of jest.setup.ts: one object shared by every render.
const player = jest.requireMock<typeof import('expo-video')>('expo-video').useVideoPlayer(null);

function token(): PlaybackTokenResponse {
  return {
    lesson_id: sampleLesson.id,
    playback_id: 'sample-playback',
    token: 'sample token',
    thumbnail_token: 'sample thumb',
    stream_url: 'https://stream.example/1.m3u8',
    thumbnail_url: 'https://image.example/t.jpg',
    expires_at: new Date(Date.now() + 2 * 3600_000).toISOString(),
    duration_s: 520,
    captions: [],
    watermark: 'omar.k',
  };
}

function video() {
  return (
    <LessonVideo
      lessonId={sampleLesson.id}
      ready
      locked={false}
      durationS={520}
      lastPositionS={0}
    />
  );
}

describe('LessonVideo', () => {
  let client: QueryClient;
  let pause: jest.SpyInstance;

  beforeEach(() => {
    jest.useFakeTimers({ now: Date.parse('2026-12-07T10:00:00Z') });
    mockFocused = true;
    // The heartbeat sends only while the kid it saves for is the one signed in (docs/adr/0071).
    useSessionStore.getState().set({ userId: 'kid-under-test' });
    mockFetchPlayback.mockReset();
    mockSaveProgress.mockReset();
    mockSaveProgress.mockResolvedValue({
      watched_s: 0,
      watched_pct: 0,
      last_position_s: 42,
      completed_at: null,
    });
    player.currentTime = 42;
    pause = jest.spyOn(player, 'pause');
    client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  });

  afterEach(() => {
    pause.mockRestore();
    player.currentTime = 0;
    client.clear();
    jest.useRealTimers();
  });

  async function show() {
    const view = await render(<QueryClientProvider client={client}>{video()}</QueryClientProvider>);
    await act(async () => jest.advanceTimersByTime(10));
    expect(screen.getByTestId('lesson-video')).toBeTruthy();
    return view;
  }

  it('pauses and saves once when the lesson screen loses focus, and does not play again', async () => {
    mockFetchPlayback.mockResolvedValue(token());
    const play = jest.spyOn(player, 'play');
    const view = await show();
    expect(pause).not.toHaveBeenCalled();

    mockFocused = false;
    await view.rerender(<QueryClientProvider client={client}>{video()}</QueryClientProvider>);
    expect(pause).toHaveBeenCalledTimes(1);
    expect(mockSaveProgress).toHaveBeenCalledTimes(1);
    expect(mockSaveProgress.mock.calls[0]?.[0]).toMatchObject({ position_s: 42 });

    mockFocused = true;
    await view.rerender(<QueryClientProvider client={client}>{video()}</QueryClientProvider>);
    expect(play).not.toHaveBeenCalled();
    expect(mockSaveProgress).toHaveBeenCalledTimes(1);
    play.mockRestore();
    view.unmount();
  });

  it('pauses when renewing the token fails and the error frame replaces the video', async () => {
    mockFetchPlayback
      .mockResolvedValueOnce(token())
      .mockRejectedValueOnce(new AppError('forbidden', 'no access'));
    const view = await show();
    await act(async () => jest.advanceTimersByTime(2 * 3600_000 - TOKEN_REFRESH_MARGIN_MS + 1000));
    await act(async () => jest.advanceTimersByTime(10));
    expect(mockFetchPlayback).toHaveBeenCalledTimes(2);
    expect(screen.queryByTestId('lesson-video')).toBeNull();
    expect(pause).toHaveBeenCalled();
    view.unmount();
  });

  it('keeps playing when a renewal fails for a passing reason while the token still works', async () => {
    mockFetchPlayback
      .mockResolvedValueOnce(token())
      .mockRejectedValue(new AppError('network', 'offline'));
    const view = await show();
    await act(async () => jest.advanceTimersByTime(2 * 3600_000 - TOKEN_REFRESH_MARGIN_MS + 1000));
    for (let i = 0; i < 10; i += 1) await act(async () => jest.advanceTimersByTime(1000));
    expect(mockFetchPlayback.mock.calls.length).toBeGreaterThanOrEqual(2);
    expect(screen.getByTestId('lesson-video')).toBeTruthy();
    expect(pause).not.toHaveBeenCalled();
    view.unmount();
  });
});
