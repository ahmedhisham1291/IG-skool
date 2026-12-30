// 15-D2: a stream that does not load, or stops midway, says so and offers Retry, which goes on from
// the place the kid had reached. The real component, with a player that keeps its listeners.
import { AppError } from '@ig-skool/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { useSessionStore } from '@/lib/session';
import { strings } from '@/strings';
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

const words = strings.learn.video;
const player = jest.requireMock<typeof import('expo-video')>('expo-video').useVideoPlayer(null);
const listeners = new Map<string, Set<(event: unknown) => void>>();
const replace = jest.fn<Promise<void>, [{ uri: string }]>();
const play = jest.fn();
let tokens = 0;
let client: QueryClient;

const token = () => ({
  lesson_id: sampleLesson.id,
  stream_url: `https://stream.example/${(tokens += 1)}.m3u8`,
  watermark: 'omar.k',
});
const emit = (name: string, event: unknown) =>
  act(async () => [...(listeners.get(name) ?? [])].forEach((fn) => fn(event)));
const status = (now: string) => emit('statusChange', { status: now });
const wait = (ms: number) => act(async () => jest.advanceTimersByTimeAsync(ms));
const retryButton = () => screen.queryByRole('button', { name: words.retry });
const positions = () => mockSaveProgress.mock.calls.map(([body]) => body.position_s);

const video = () => (
  <QueryClientProvider client={client}>
    <LessonVideo
      lessonId={sampleLesson.id}
      ready
      locked={false}
      durationS={520}
      lastPositionS={100}
    />
  </QueryClientProvider>
);
async function show() {
  const view = await render(video());
  await wait(10);
  return view;
}
/** Ready, started and played to `at`. */
async function playTo(at: number) {
  await status('readyToPlay');
  setPlayer({ playing: true });
  await emit('playingChange', { isPlaying: true });
  setPlayer({ currentTime: at });
}
function setPlayer(state: { playing?: boolean; currentTime?: number }) {
  Object.assign(player, state);
}

beforeEach(() => {
  jest.useFakeTimers({ now: Date.parse('2026-12-07T10:00:00Z') });
  useSessionStore.getState().set({ userId: 'kid-under-test' });
  mockFocused = true;
  tokens = 0;
  listeners.clear();
  play.mockReset();
  // As the phones do: a new source starts at 0.
  replace.mockReset().mockImplementation(async () => setPlayer({ currentTime: 0, playing: false }));
  mockFetchPlayback.mockReset().mockImplementation(async () => token());
  mockSaveProgress.mockReset().mockResolvedValue({
    watched_s: 0,
    watched_pct: 0,
    last_position_s: 0,
    completed_at: null,
  });
  setPlayer({ currentTime: 0, playing: false });
  jest.spyOn(player, 'addListener').mockImplementation(((name: string, fn: () => void) => {
    const set = listeners.get(name) ?? new Set();
    listeners.set(name, set.add(fn));
    return { remove: () => set.delete(fn) };
  }) as never);
  jest.spyOn(player, 'replaceAsync').mockImplementation(replace as never);
  jest.spyOn(player, 'play').mockImplementation(play);
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
});
afterEach(() => {
  client.clear();
  setPlayer({ currentTime: 0, playing: false });
  jest.restoreAllMocks();
  jest.useRealTimers();
});

it('starts by itself at the saved place once the stream is ready', async () => {
  await show();
  expect(play).not.toHaveBeenCalled();
  await status('readyToPlay');
  expect(player.currentTime).toBe(97);
  expect(play).toHaveBeenCalledTimes(1);
});

it('does not start behind another screen, nor when the kid comes back', async () => {
  const view = await show();
  mockFocused = false;
  await view.rerender(video());
  await status('readyToPlay');
  mockFocused = true;
  await view.rerender(video());
  expect(play).not.toHaveBeenCalled();
});

it('starts after Retry when the first stream never loaded', async () => {
  await show();
  await status('error');
  expect(play).not.toHaveBeenCalled();
  await fireEvent.press(retryButton()!);
  await wait(10);
  await status('readyToPlay');
  expect(play).toHaveBeenCalledTimes(1);
});

it('says that a stream that stopped midway failed, and goes on from there after Retry', async () => {
  const view = await show();
  await playTo(300);
  setPlayer({ playing: false });
  await status('error');
  expect(screen.getByText(words.failed)).toBeTruthy();
  expect(screen.queryByTestId('lesson-video')).toBeNull();
  await wait(60_000);
  expect(retryButton()).toBeTruthy();

  play.mockReset();
  await fireEvent.press(retryButton()!);
  await wait(10);
  expect(replace.mock.calls.map(([source]) => source.uri)).toEqual([
    'https://stream.example/1.m3u8',
    'https://stream.example/2.m3u8',
  ]);
  expect(screen.getByTestId('lesson-video')).toBeTruthy();
  // Leaving the app while it loads: the player says 0, the saved place stays.
  await emit('playingChange', { isPlaying: false });
  await status('readyToPlay');
  expect(player.currentTime).toBe(300);
  expect(play).toHaveBeenCalledTimes(1);
  await view.unmount();
  await wait(10);
  expect(positions().every((at) => at === 300)).toBe(true);
  expect(positions().length).toBeGreaterThan(0);
});

it('keeps the place over a Retry that fails too', async () => {
  await show();
  await playTo(300);
  await status('error');
  replace.mockImplementationOnce(async () => {
    setPlayer({ currentTime: 0 });
    throw new Error('no connection');
  });
  await fireEvent.press(retryButton()!);
  await wait(10);
  expect(screen.getByText(words.failed)).toBeTruthy();
  mockFetchPlayback.mockRejectedValueOnce(new AppError('network', 'offline'));
  await fireEvent.press(retryButton()!);
  await wait(10);
  expect(retryButton()).toBeTruthy();
  await fireEvent.press(retryButton()!);
  await wait(10);
  await status('readyToPlay');
  expect(player.currentTime).toBe(300);
  expect(positions().every((at) => at === 300)).toBe(true);
});

it('offers Retry when the first load fails, saves nothing, and then resumes as at first', async () => {
  replace.mockRejectedValueOnce(new Error('no connection'));
  await show();
  expect(screen.getByText(words.failed)).toBeTruthy();
  await fireEvent.press(retryButton()!);
  await wait(10);
  expect(mockSaveProgress).not.toHaveBeenCalled();
  await status('readyToPlay');
  // A little before the saved 100, and by itself, as when the lesson opens.
  expect(player.currentTime).toBe(97);
  expect(play).toHaveBeenCalledTimes(1);
});

it('does not start behind another screen opened after Retry', async () => {
  const view = await show();
  await playTo(300);
  await status('error');
  play.mockReset();
  await fireEvent.press(retryButton()!);
  await wait(10);
  mockFocused = false;
  await view.rerender(video());
  await status('readyToPlay');
  expect(player.currentTime).toBe(300);
  expect(play).not.toHaveBeenCalled();
});

it('carries on as before when the token is renewed while the video plays', async () => {
  await show();
  await playTo(300);
  play.mockReset();
  await wait(2 * 3600_000 - TOKEN_REFRESH_MARGIN_MS + 1000);
  expect(replace).toHaveBeenCalledTimes(2);
  expect(screen.getByTestId('lesson-video')).toBeTruthy();
  await status('readyToPlay');
  expect(player.currentTime).toBe(300);
  expect(play).toHaveBeenCalledTimes(1);
  expect(retryButton()).toBeNull();
});
