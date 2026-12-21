// The mini player (docs/adr/0073) and the pinned row of lesson parts: the rules, and the lesson
// page put together as LessonScreen does it, with a player that records what it is asked.
import type { PlaybackTokenResponse } from '@ig-skool/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { useEffect } from 'react';
import { AppState, StyleSheet, Text } from 'react-native';
import { useSessionStore } from '@/lib/session';
import { strings } from '@/strings';
import { LessonLayout, lessonContent } from '../components/LessonLayout';
import { LessonVideo } from '../components/LessonVideo';
import { useMiniPlacementStore } from '../hooks/miniPlacementStore';
import { useMiniPlayer } from '../hooks/useMiniPlayer';
import {
  MINI_CONTROL,
  followFactor,
  miniContentPad,
  miniControlBoxes,
  miniDefaultWidth,
  miniHeight,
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

type At = [number, number];
type Node = Parameters<typeof fireEvent>[0];
function touchEvent(points: At[]) {
  const touches = points.map(([pageX, pageY]) => ({ pageX, pageY }));
  return { nativeEvent: { touches, pageX: points[0]?.[0] ?? 0, pageY: points[0]?.[1] ?? 0 } };
}

/** A finger (or two) put down, moved through the steps and lifted, through the responder props. */
async function gesture(node: Node, steps: At[][]) {
  await fireEvent(node, 'responderGrant', touchEvent(steps[0] ?? [[0, 0]]));
  for (const step of steps.slice(1)) await fireEvent(node, 'responderMove', touchEvent(step));
  await fireEvent(node, 'responderRelease', touchEvent([]));
}

async function tap(node: Node) {
  await gesture(node, [[[100, 600]], [[103, 602]]]);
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

  it('follows the scroll in the page and stays put as the window', () => {
    expect(followFactor(false)).toBe(-1);
    expect(followFactor(true)).toBe(0);
  });

  it('starts about half the width, never below the smallest, 16:9, with room for its controls', () => {
    const width = miniDefaultWidth({ width: 390, height: 844 });
    expect(width).toBe(240);
    expect(miniDefaultWidth({ width: 540, height: 844 })).toBe(Math.round(540 * 0.48));
    expect(miniDefaultWidth({ width: 1024, height: 768 })).toBe(280);
    const frame = { left: 0, top: 0, width, height: miniHeight(width) };
    expect(frame.height).toBeCloseTo((240 * 9) / 16);
    expect(frame.height).toBeGreaterThanOrEqual(2 * MINI_CONTROL);
    expect(miniContentPad(frame)).toBe(frame.height + 16);
    const [close, toggle, handle] = miniControlBoxes(frame);
    expect(close).toMatchObject({ left: frame.width - 44, top: 0, width: 44, height: 44 });
    expect(toggle).toMatchObject({ left: 0, top: frame.height - 44, width: 44, height: 44 });
    expect(handle).toMatchObject({ left: 0, top: 0, width: 12, height: 12 });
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
        freshQuiz={false}
        onOpenLesson={noop}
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
    useMiniPlacementStore.setState({ placement: null });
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
    await area(390, 700);
    await fireEvent(screen.getByTestId('lesson-parts-row'), 'layout', {
      nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 60 } },
    });
    return view;
  }

  async function area(width: number, height: number) {
    await fireEvent(screen.getByTestId('lesson-area'), 'layout', {
      nativeEvent: { layout: { x: 0, y: 0, width, height } },
    });
  }

  /** The window's place and width as drawn: left, top, width. */
  function drawn() {
    const style = StyleSheet.flatten(screen.getByTestId('mini-player').props.style) as {
      width: number;
      transform: { translateX?: number; translateY?: number }[];
    };
    const [x, y] = style.transform;
    return { left: x?.translateX ?? NaN, top: y?.translateY ?? NaN, width: style.width };
  }

  async function floatWindow() {
    await show();
    await startPlaying();
    await scroll(250);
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

  // On iOS a transform the native driver has set is never set again from React, so the view that
  // becomes the window must never carry the scroll's transform (docs/adr/0073, W132).
  it('keeps the scroll transform on its own view, apart from the window and its place', async () => {
    await show();
    const follower = () => screen.getByTestId('lesson-follower');
    const transformOf = (id: string) =>
      (StyleSheet.flatten(screen.getByTestId(id).props.style) as { transform?: unknown[] })
        .transform;
    expect(transformOf('lesson-follower')).toHaveLength(1);
    expect(transformOf('lesson-top')).toBeUndefined();
    expect(within(follower()).getByTestId('lesson-top')).toBeTruthy();
    await startPlaying();
    await scroll(250);
    expect(transformOf('lesson-follower')).toHaveLength(1);
    expect(within(follower()).getByTestId('mini-player')).toBeTruthy();
    expect(transformOf('mini-player')).toHaveLength(2);
    expect(follower().props.pointerEvents).toBe('box-none');
    await scroll(100);
    expect(transformOf('lesson-top')).toBeUndefined();
  });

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
    await tap(screen.getByTestId('mini-surface'));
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

  // W130: the kid moves and resizes the window. The area is 390 by 700 with no safe-area insets
  // and a pinned row 60 tall: the window may sit from 16 to 374 across and from 76 to 684 down.
  it('starts small in the bottom right corner, below the pinned row and inside the area', async () => {
    await floatWindow();
    const at = drawn();
    expect(at.width).toBe(240);
    expect(at.left).toBeCloseTo(374 - 240);
    expect(at.top).toBeCloseTo(684 - (240 * 9) / 16);
  });

  it('follows a drag and stays where it is dropped, without a tap', async () => {
    await floatWindow();
    const scrollTo = jest.fn();
    if (handle.scrollRef) handle.scrollRef.current = { scrollTo };
    const start = drawn();
    const surface = screen.getByTestId('mini-surface');
    await fireEvent(surface, 'responderGrant', touchEvent([[300, 600]]));
    await fireEvent(surface, 'responderMove', touchEvent([[250, 500]]));
    // Mid-drag the window follows the finger, with no new render of the page.
    expect(drawn().left).toBeCloseTo(start.left - 50);
    expect(drawn().top).toBeCloseTo(start.top - 100);
    await fireEvent(surface, 'responderMove', touchEvent([[200, 400]]));
    await fireEvent(surface, 'responderRelease', touchEvent([]));
    await act(async () => jest.advanceTimersByTime(500));
    expect(drawn().left).toBeCloseTo(start.left - 100);
    expect(drawn().top).toBeCloseTo(start.top - 200);
    expect(scrollTo).not.toHaveBeenCalled();
    expect(useMiniPlacementStore.getState().placement).not.toBeNull();
  });

  it('settles back inside when dropped partly outside or over the pinned row', async () => {
    await floatWindow();
    await gesture(screen.getByTestId('mini-surface'), [[[300, 600]], [[600, 1200]]]);
    await act(async () => jest.advanceTimersByTime(500));
    expect(drawn().left).toBeCloseTo(374 - 240);
    expect(drawn().top).toBeCloseTo(684 - (240 * 9) / 16);
    await gesture(screen.getByTestId('mini-surface'), [[[300, 600]], [[-400, -900]]]);
    await act(async () => jest.advanceTimersByTime(500));
    expect(drawn().left).toBeCloseTo(16);
    expect(drawn().top).toBeCloseTo(76);
  });

  it('a press on play, pause or close never starts a drag', async () => {
    await floatWindow();
    const surface = screen.getByTestId('mini-surface');
    // Nothing takes a touch away from the controls drawn over the picture.
    expect(surface.props.onStartShouldSetResponderCapture).toBeUndefined();
    expect(surface.props.onMoveShouldSetResponderCapture).toBeUndefined();
    expect(surface.props.onMoveShouldSetResponder).toBeUndefined();
    const before = drawn();
    await fireEvent.press(screen.getByTestId('mini-toggle'));
    expect(pause).toHaveBeenCalled();
    expect(drawn()).toEqual(before);
    expect(useMiniPlacementStore.getState().placement).toBeNull();
  });

  it('grows from the bottom right corner by its handle and by a pinch, always 16:9', async () => {
    await floatWindow();
    const start = drawn();
    const corner = { right: start.left + start.width, bottom: start.top + (start.width * 9) / 16 };
    await gesture(screen.getByTestId('mini-resize'), [[[190, 580]], [[150, 560]], [[110, 560]]]);
    const grown = drawn();
    expect(grown.width).toBeCloseTo(start.width + 80);
    expect(grown.left + grown.width).toBeCloseTo(corner.right);
    expect(grown.top + (grown.width * 9) / 16).toBeCloseTo(corner.bottom);
    // A pinch to twice the spread doubles the width, up to the largest that fits.
    await gesture(screen.getByTestId('mini-surface'), [
      [[250, 640]],
      [
        [250, 640],
        [300, 640],
      ],
      [
        [250, 640],
        [400, 640],
      ],
    ]);
    expect(drawn().width).toBe(358);
    expect(drawn().left).toBeCloseTo(16);
    expect(useMiniPlacementStore.getState().placement?.width).toBe(358);
    // Pinched in hard, it stops at the smallest size.
    await gesture(screen.getByTestId('mini-surface'), [
      [[100, 600]],
      [
        [100, 600],
        [300, 600],
      ],
      [
        [100, 600],
        [101, 600],
      ],
    ]);
    expect(drawn().width).toBe(240);
  });

  it('moves and resizes from the screen reader', async () => {
    await floatWindow();
    const surface = screen.getByTestId('mini-surface');
    const resize = screen.getByLabelText('Size of the small video');
    expect(resize.props.accessibilityRole).toBe('adjustable');
    expect(resize.props.accessibilityValue).toEqual({ min: 0, max: 100, now: 0 });
    const action = (node: Node, actionName: string) =>
      fireEvent(node, 'accessibilityAction', { nativeEvent: { actionName } });
    await action(surface, 'topLeft');
    await act(async () => jest.advanceTimersByTime(500));
    expect(drawn().left).toBeCloseTo(16);
    expect(drawn().top).toBeCloseTo(76);
    await action(resize, 'increment');
    expect(drawn().width).toBeGreaterThan(240);
    expect(screen.getByLabelText('Size of the small video').props.accessibilityValue.now).toBe(25);
    await action(resize, 'decrement');
    await action(resize, 'decrement');
    expect(drawn().width).toBe(240);
    await action(surface, 'bottomRight');
    await act(async () => jest.advanceTimersByTime(500));
    expect(drawn().left).toBeCloseTo(374 - 240);
    const scrollTo = jest.fn();
    if (handle.scrollRef) handle.scrollRef.current = { scrollTo };
    await action(surface, 'activate');
    expect(scrollTo).toHaveBeenCalledWith({ y: 0, animated: true });
  });

  it('keeps its place for the session and re-clamps when the screen changes size', async () => {
    await floatWindow();
    await gesture(screen.getByTestId('mini-surface'), [[[300, 600]], [[-400, -900]]]);
    await act(async () => jest.advanceTimersByTime(500));
    await scroll(100);
    expect(screen.queryByTestId('mini-player')).toBeNull();
    await scroll(250);
    expect(drawn().left).toBeCloseTo(16);
    expect(drawn().top).toBeCloseTo(76);
    await gesture(screen.getByTestId('mini-resize'), [[[20, 80]], [[-400, 80]]]);
    expect(drawn().width).toBe(358);
    // Turned to a narrower window (split view): smaller, still inside, still in its corner.
    await area(300, 700);
    expect(drawn().width).toBe(268);
    expect(drawn().left + drawn().width).toBeLessThanOrEqual(284 + 0.5);
    expect(drawn().top).toBeGreaterThanOrEqual(76 - 0.5);
  });

  it('keeps the username in the window at every size, clear of the controls', async () => {
    await floatWindow();
    await gesture(screen.getByTestId('mini-resize'), [[[20, 80]], [[-400, 80]]]);
    const layer = within(screen.getByTestId('mini-player')).getByTestId('video-watermark-layer', {
      includeHiddenElements: true,
    });
    expect(layer.props.pointerEvents).toBe('none');
    await fireEvent(layer, 'layout', {
      nativeEvent: { layout: { x: 0, y: 0, width: 358, height: (358 * 9) / 16 } },
    });
    expect(
      within(screen.getByTestId('mini-player')).getByTestId('video-watermark', {
        includeHiddenElements: true,
      }).props.children,
    ).toBe('omar.k');
  });

  it('many moves and resizes make no new view, player or listener', async () => {
    await floatWindow();
    const mounts = mockVideo.mounts;
    const listeners = liveListeners();
    for (let i = 0; i < 20; i += 1) {
      await gesture(screen.getByTestId('mini-surface'), [[[200, 500]], [[150 + i, 300]]]);
      await gesture(screen.getByTestId('mini-resize'), [[[50, 300]], [[40 - i, 300]]]);
    }
    await act(async () => jest.advanceTimersByTime(500));
    expect(screen.getAllByTestId('video-view')).toHaveLength(1);
    expect(mockVideo.mounts).toBe(mounts);
    expect(mounts).toBe(1);
    expect(liveListeners()).toBe(listeners);
    for (const node of screen.getAllByTestId('video-view')) {
      expect(node.props.allowsPictureInPicture).toBe(false);
    }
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
