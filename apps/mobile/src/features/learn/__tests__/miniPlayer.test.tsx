// The mini player (docs/adr/0073) and the pinned row of lesson parts: the rules, and the lesson
// page put together as LessonScreen does it, with a player that records what it is asked.
import type { PlaybackTokenResponse } from '@ig-skool/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { useEffect } from 'react';
import { AppState, Text } from 'react-native';
import { useSessionStore } from '@/lib/session';
import { strings } from '@/strings';
import { LessonLayout, lessonContent } from '../components/LessonLayout';
import { LessonVideo } from '../components/LessonVideo';
import { useMiniPlayer } from '../hooks/useMiniPlayer';
import {
  MINI_CONTROL,
  miniContentPad,
  miniControlBoxes,
  miniFrame,
  miniShows,
  nextTopHidden,
} from '../model/miniPlayer';
import { HEARTBEAT_MS } from '../model/watch';
import { sampleLesson } from '../model/samples';
import { LessonView } from '../screens/LessonScreen';

const mockFetchPlayback = jest.fn();
const mockSaveProgress = jest.fn();
jest.mock('../api/video', () => ({
  fetchPlayback: (id: string) => mockFetchPlayback(id),
  saveProgress: (body: unknown) => mockSaveProgress(body),
}));
jest.mock('@/features/auth', () => ({ useCurrentUserId: () => 'kid-under-test' }));
let mockFocused = true;
jest.mock('expo-router', () => ({ useIsFocused: () => mockFocused }));

type Listener = (payload: unknown) => void;
const mockVideo = { mounts: 0 };
// A player that keeps its listeners, and a view that counts how often it is mounted.
jest.mock('expo-video', () => {
  const react = jest.requireActual<typeof import('react')>('react');
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  const listeners = new Map<string, Set<Listener>>();
  const player = {
    currentTime: 0,
    playing: false,
    playbackRate: 1,
    subtitleTrack: null,
    listeners,
    addListener: (name: string, fn: Listener) => {
      const set = listeners.get(name) ?? new Set<Listener>();
      set.add(fn);
      listeners.set(name, set);
      return { remove: () => set.delete(fn) };
    },
    replaceAsync: async () => undefined,
    play: () => undefined,
    pause: () => undefined,
  };
  function VideoView(props: Record<string, unknown>) {
    react.useEffect(() => {
      mockVideo.mounts += 1;
    }, []);
    return react.createElement(View, { ...props, testID: 'video-view' });
  }
  return {
    useVideoPlayer: () => player,
    VideoView,
  };
});

interface MockPlayer {
  currentTime: number;
  playing: boolean;
  listeners: Map<string, Set<Listener>>;
  play: () => void;
  pause: () => void;
}
const player = jest
  .requireMock<{ useVideoPlayer: () => MockPlayer }>('expo-video')
  .useVideoPlayer();

async function emit(name: string, payload: unknown = {}) {
  await act(async () => player.listeners.get(name)?.forEach((fn) => fn(payload)));
}

function liveListeners(): number {
  let n = 0;
  player.listeners.forEach((set) => (n += set.size));
  return n;
}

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

const noop = () => undefined;
/** The page's scroll ref, handed out after render so a test can stand in for the scroll view. */
const handle: { scrollRef: { current: unknown } | null } = { scrollRef: null };

function Page() {
  const m = useMiniPlayer(true);
  useEffect(() => {
    handle.scrollRef = m.layout.scrollRef;
  });
  return (
    <LessonLayout
      onBack={noop}
      top={
        <LessonVideo
          lessonId={sampleLesson.id}
          ready
          locked={false}
          durationS={520}
          lastPositionS={0}
          floating={m.video}
        />
      }
      floating={m.layout}
      lead={<Text>Area of a circle</Text>}
      pinned={<Text>Notes, Quiz, Exam</Text>}
    >
      <Text>The notes</Text>
    </LessonLayout>
  );
}

describe('mini player rules', () => {
  it('counts the top out of view past two thirds and back in view under a half', () => {
    expect(nextTopHidden(false, 150, 300)).toBe(false);
    expect(nextTopHidden(false, 200, 300)).toBe(true);
    expect(nextTopHidden(true, 170, 300)).toBe(true);
    expect(nextTopHidden(true, 150, 300)).toBe(false);
    expect(nextTopHidden(false, 900, 0)).toBe(false);
  });

  it('shows only when switched on, out of view, started and not closed', () => {
    const on = { enabled: true, topHidden: true, active: true, dismissed: false };
    expect(miniShows(on)).toBe(true);
    expect(miniShows({ ...on, enabled: false })).toBe(false);
    expect(miniShows({ ...on, topHidden: false })).toBe(false);
    expect(miniShows({ ...on, active: false })).toBe(false);
    expect(miniShows({ ...on, dismissed: true })).toBe(false);
  });

  it('is 16:9, about half the width, inside the safe area, with room for its controls', () => {
    const frame = miniFrame(
      { width: 390, height: 844 },
      { top: 47, right: 0, bottom: 34, left: 0 },
    );
    expect(frame.width).toBe(187);
    expect(frame.height).toBe(Math.round((187 * 9) / 16));
    expect(frame.bottom).toBe(34 + 16);
    expect(frame.right).toBe(16);
    expect(
      miniFrame({ width: 1024, height: 768 }, { top: 0, right: 0, bottom: 0, left: 0 }).width,
    ).toBe(280);
    expect(frame.height).toBeGreaterThanOrEqual(2 * MINI_CONTROL);
    expect(miniContentPad(frame)).toBe(frame.height + 16);
    const [close, toggle] = miniControlBoxes(frame);
    expect(close).toMatchObject({ left: frame.width - 44, top: 0, width: 44, height: 44 });
    expect(toggle).toMatchObject({ left: 0, top: frame.height - 44, width: 44, height: 44 });
  });
});

describe('pinned row of lesson parts', () => {
  it('is a sticky header of the scroll, after the title and before the open part', () => {
    const { pinnedAt, nodes } = lessonContent('lead', 'row', 'body');
    expect(pinnedAt).toBe(1);
    expect(nodes).toHaveLength(3);
    expect(lessonContent(null, null, 'body').pinnedAt).toBeNull();
  });

  it('holds the tabs on the lesson page and stays pinned without the mini player', async () => {
    await render(
      <LessonView
        state={{ status: 'ready', data: sampleLesson }}
        stats={null}
        video={null}
        tab="notes"
        onTab={noop}
        onBack={noop}
        onRetry={noop}
        onStartQuiz={noop}
        onStartExam={noop}
      />,
    );
    const scroll = screen.getByTestId('lesson-scroll');
    expect(scroll.props.stickyHeaderIndices).toEqual([1]);
    expect(
      within(screen.getByTestId('lesson-parts-row')).getByLabelText(strings.learn.tabsLabel),
    ).toBeTruthy();
  });
});

describe('mini player on the lesson page', () => {
  let client: QueryClient;
  let pause: jest.SpyInstance;
  let play: jest.SpyInstance;
  let appState: ((state: string) => void)[];
  let shown: Awaited<ReturnType<typeof render>> | null = null;

  beforeEach(() => {
    jest.useFakeTimers({ now: Date.parse('2026-12-14T10:00:00Z') });
    mockFocused = true;
    useSessionStore.getState().set({ userId: 'kid-under-test' });
    mockFetchPlayback.mockReset().mockResolvedValue(token());
    mockSaveProgress.mockReset().mockResolvedValue({
      watched_s: 0,
      watched_pct: 0,
      last_position_s: 42,
      completed_at: null,
    });
    player.currentTime = 42;
    player.playing = false;
    pause = jest.spyOn(player, 'pause');
    play = jest.spyOn(player, 'play');
    appState = [];
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, fn) => {
      appState.push(fn as (state: string) => void);
      return { remove: noop } as ReturnType<typeof AppState.addEventListener>;
    });
    mockVideo.mounts = 0;
    client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  });

  afterEach(async () => {
    // Unmounted while the fake clock still runs: the player saves on the way out.
    await shown?.unmount();
    shown = null;
    jest.restoreAllMocks();
    client.clear();
    jest.useRealTimers();
  });

  const page = () => (
    <QueryClientProvider client={client}>
      <Page />
    </QueryClientProvider>
  );

  async function show() {
    const view = await render(page());
    shown = view;
    await act(async () => jest.advanceTimersByTime(10));
    await fireEvent(screen.getByTestId('lesson-top'), 'layout', {
      nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 300 } },
    });
    return view;
  }

  async function scroll(y: number) {
    await fireEvent.scroll(screen.getByTestId('lesson-scroll'), {
      nativeEvent: {
        contentOffset: { x: 0, y },
        contentSize: { width: 390, height: 3000 },
        layoutMeasurement: { width: 390, height: 700 },
      },
    });
  }

  async function startPlaying() {
    player.playing = true;
    await emit('playingChange', { isPlaying: true });
  }

  it('does not float a video that has not started', async () => {
    await show();
    await scroll(250);
    expect(screen.queryByTestId('mini-player')).toBeNull();
  });

  it('floats once scrolled away while playing, with the username, and comes back inline', async () => {
    await show();
    await startPlaying();
    await scroll(250);
    const box = screen.getByTestId('mini-player');
    expect(
      within(box).getByTestId('video-watermark', { includeHiddenElements: true }).props.children,
    ).toBe('omar.k');
    expect(within(box).getByTestId('video-view').props.nativeControls).toBe(false);
    expect(screen.queryByLabelText('Full screen')).toBeNull();
    // The pinned row stays in the page; the window sits in a corner below it.
    expect(screen.getByTestId('lesson-scroll').props.stickyHeaderIndices).toEqual([2]);
    await scroll(100);
    expect(screen.queryByTestId('mini-player')).toBeNull();
    expect(screen.getByTestId('video-view').props.nativeControls).toBe(true);
    expect(screen.getByLabelText('Full screen')).toBeTruthy();
  });

  it('stays for a video paused mid-way, and plays and pauses from its own control', async () => {
    await show();
    await startPlaying();
    player.playing = false;
    await emit('playingChange', { isPlaying: false });
    await scroll(250);
    await fireEvent.press(screen.getByLabelText('Play video'));
    expect(play).toHaveBeenCalledTimes(1);
    await startPlaying();
    await fireEvent.press(screen.getByLabelText('Pause video'));
    expect(pause).toHaveBeenCalledTimes(1);
  });

  it('scrolls back to the video when the window is tapped', async () => {
    await show();
    await startPlaying();
    await scroll(250);
    const scrollTo = jest.fn();
    if (handle.scrollRef) handle.scrollRef.current = { scrollTo };
    await fireEvent.press(screen.getByLabelText('Back to the video'));
    expect(scrollTo).toHaveBeenCalledWith({ y: 0, animated: true });
  });

  it('close pauses, saves and hides it until the video was in view again', async () => {
    await show();
    await startPlaying();
    await scroll(250);
    pause.mockClear();
    mockSaveProgress.mockClear();
    await fireEvent.press(screen.getByLabelText('Close the small video'));
    expect(pause).toHaveBeenCalledTimes(1);
    expect(mockSaveProgress).toHaveBeenCalled();
    expect(screen.queryByTestId('mini-player')).toBeNull();
    await scroll(600);
    expect(screen.queryByTestId('mini-player')).toBeNull();
    await scroll(50);
    await scroll(250);
    expect(screen.getByTestId('mini-player')).toBeTruthy();
  });

  it('leaving the lesson (an exam, a unit test, a quiz, another lesson) pauses and closes it', async () => {
    const view = await show();
    await startPlaying();
    await scroll(250);
    pause.mockClear();
    mockFocused = false;
    await view.rerender(page());
    expect(pause).toHaveBeenCalled();
    expect(screen.queryByTestId('mini-player')).toBeNull();
    mockFocused = true;
    await view.rerender(page());
    expect(screen.queryByTestId('mini-player')).toBeNull();
  });

  it('closes when the app goes to the background', async () => {
    await show();
    await startPlaying();
    await scroll(250);
    await act(async () => appState.forEach((fn) => fn('background')));
    expect(screen.queryByTestId('mini-player')).toBeNull();
  });

  it('keeps saving progress in the window', async () => {
    await show();
    await startPlaying();
    await scroll(250);
    mockSaveProgress.mockClear();
    for (let t = 43; t <= 60; t += 1) {
      player.currentTime = t;
      await act(async () => jest.advanceTimersByTime(1000));
      await emit('timeUpdate', { currentTime: t });
    }
    await act(async () => jest.advanceTimersByTime(HEARTBEAT_MS));
    expect(screen.getByTestId('mini-player')).toBeTruthy();
    expect(mockSaveProgress).toHaveBeenCalled();
    expect(mockSaveProgress.mock.calls.at(-1)?.[0]).toMatchObject({ position_s: 60 });
  });

  it('scrolling back and forth makes no new view, player or listener', async () => {
    const view = await show();
    await startPlaying();
    await scroll(250);
    const mounts = mockVideo.mounts;
    const listeners = liveListeners();
    for (let i = 0; i < 25; i += 1) {
      await scroll(100);
      await scroll(250);
    }
    expect(screen.getByTestId('mini-player')).toBeTruthy();
    expect(screen.getAllByTestId('video-view')).toHaveLength(1);
    expect(mockVideo.mounts).toBe(mounts);
    expect(mounts).toBe(1);
    expect(liveListeners()).toBe(listeners);
    await view.unmount();
    shown = null;
    expect(liveListeners()).toBe(0);
  });

  // docs/adr/0073: system picture-in-picture stays off, because the username cannot follow the
  // video into the system window.
  it('keeps system picture-in-picture off, inline, in the window, and in full screen', async () => {
    await show();
    await startPlaying();
    const check = () =>
      screen.getAllByTestId('video-view').forEach((node) => {
        expect(node.props.allowsPictureInPicture).toBe(false);
        expect(node.props.startsPictureInPictureAutomatically).not.toBe(true);
      });
    check();
    await scroll(250);
    check();
    await scroll(100);
    await fireEvent.press(screen.getByLabelText('Full screen'));
    check();
    // The config plugin's switch is held in src/__tests__/appConfig.test.ts.
  });
});
