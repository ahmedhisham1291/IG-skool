import { act, cleanup, fireEvent, render, screen } from '@testing-library/react-native';
import type { VideoPlayer } from 'expo-video';
import { Profiler, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, palette } from '@/ui';
import { FullScreenStage, FullScreenVideo } from '../components/FullScreenVideo';
import { Watermark } from '../components/Watermark';
import { composite, contrastOver } from '../model/contrast';
import type { FullScreenPlayer } from '../hooks/useFullScreenPlayer';
import {
  CONTROLS_HIDE_MS,
  EXIT_GAP,
  EXIT_HEIGHT,
  EXIT_HIT_SLOP,
  EXIT_WIDTH,
  exitArea,
  skipTo,
  type Insets,
} from '../model/fullscreen';
import { stageFor, type Box, type Size } from '../model/playback';

type Listener = (payload: never) => void;

/** A player that remembers its listeners, so a test can play it, pause it and reach its end. */
class FakePlayer {
  currentTime = 30;
  duration = 600;
  playing = false;
  private listeners = new Map<string, Set<Listener>>();
  addListener(event: string, fn: Listener) {
    const set = this.listeners.get(event) ?? new Set();
    set.add(fn);
    this.listeners.set(event, set);
    return { remove: () => set.delete(fn) };
  }
  emit(event: string, payload: object = {}) {
    this.listeners.get(event)?.forEach((fn) => fn(payload as never));
  }
  play() {
    this.playing = true;
    this.emit('playingChange', { isPlaying: true });
  }
  pause() {
    this.playing = false;
    this.emit('playingChange', { isPlaying: false });
  }
  listening(event: string) {
    return this.listeners.get(event)?.size ?? 0;
  }
}

let fake = new FakePlayer();
beforeEach(() => {
  fake = new FakePlayer();
});
const hidden = { includeHiddenElements: true };
/** An iPhone with a Dynamic Island, held in portrait: the app's window. */
const PHONE: Size = { width: 393, height: 852 };
const PHONE_INSETS: Insets = { top: 59, right: 0, bottom: 34, left: 0 };

/** A point of the stage, in the window's points: the stage turns about its centre. */
function toWindow(window: Size, x: number, y: number) {
  const s = stageFor(window.width, window.height);
  const cx = s.left + s.width / 2;
  const cy = s.top + s.height / 2;
  const dx = x - s.width / 2;
  const dy = y - s.height / 2;
  return s.rotate === '0deg' ? { x: cx + dx, y: cy + dy } : { x: cx - dy, y: cy + dx };
}

function windowBox(window: Size, box: Box) {
  const a = toWindow(window, box.left, box.top);
  const b = toWindow(window, box.left + box.width, box.top + box.height);
  return {
    left: Math.min(a.x, b.x),
    top: Math.min(a.y, b.y),
    right: Math.max(a.x, b.x),
    bottom: Math.max(a.y, b.y),
  };
}

describe('the exit control', () => {
  it('sits inside the safe area of a portrait phone, clear of the status bar and the island', () => {
    const exit = exitArea(PHONE_INSETS, true);
    expect(exit).toEqual({
      left: 59 + EXIT_GAP,
      top: EXIT_GAP,
      width: EXIT_WIDTH,
      height: EXIT_HEIGHT,
    });
    const onScreen = windowBox(PHONE, exit);
    expect(onScreen.top).toBeGreaterThanOrEqual(PHONE_INSETS.top);
    expect(onScreen.right).toBeLessThanOrEqual(PHONE.width - PHONE_INSETS.right);
    expect(onScreen.left).toBeGreaterThanOrEqual(PHONE_INSETS.left);
    expect(onScreen.bottom).toBeLessThanOrEqual(PHONE.height - PHONE_INSETS.bottom);
  });

  it('was under the status bar before W69: the old fixed spot at 16, 16 lands in the top inset', () => {
    const old = windowBox(PHONE, { left: 16, top: 16, width: 44, height: 44 });
    expect(old.top).toBeLessThan(PHONE_INSETS.top);
  });

  it('shows on the light lesson pictures: white on its ink pill, where white alone vanished', () => {
    expect(contrastOver(colors.onInk, palette.paper)).toBeLessThan(1.1);
    const disc = composite(colors.controlOnVideo, palette.surface);
    const discOverWhite = `#${disc.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')}`;
    expect(contrastOver(colors.onInk, discOverWhite)).toBeGreaterThanOrEqual(4.5);
  });

  it('follows the safe area of a landscape window, where the stage is not turned', () => {
    const insets = { top: 0, right: 59, bottom: 21, left: 59 };
    expect(exitArea(insets, false)).toMatchObject({ left: 59 + EXIT_GAP, top: EXIT_GAP });
    const onScreen = windowBox({ width: 852, height: 393 }, exitArea(insets, false));
    expect(onScreen.left).toBeGreaterThanOrEqual(insets.left);
  });
});

function Lesson() {
  const [full, setFull] = useState(false);
  return (
    <>
      {full ? null : <Text testID="inline-view">inline</Text>}
      <Pressable accessibilityRole="button" onPress={() => setFull(true)}>
        <Text>open</Text>
      </Pressable>
      <FullScreenVideo
        visible={full}
        player={fake as unknown as VideoPlayer}
        watermark="omar.k"
        onClose={() => setFull(false)}
      />
    </>
  );
}

async function openFullScreen() {
  await render(<Lesson />);
  await fireEvent.press(screen.getByText('open'));
  expect(screen.getByTestId('full-screen-stage')).toBeTruthy();
  expect(screen.queryByTestId('inline-view')).toBeNull();
}

function backToInline() {
  expect(screen.queryByTestId('full-screen-stage')).toBeNull();
  expect(screen.getByTestId('inline-view')).toBeTruthy();
}

describe('leaving full screen', () => {
  it('returns to the inline view with the worded exit control', async () => {
    await openFullScreen();
    const exit = screen.getByTestId('full-screen-close');
    expect(exit.props.hitSlop).toBe(EXIT_HIT_SLOP);
    expect(exit.props.accessibilityLabel).toBe('Exit full screen');
    expect(screen.getByText('Exit full screen')).toBeTruthy();
    await fireEvent.press(exit);
    backToInline();
  });

  it('returns by itself when the video reaches its end', async () => {
    await openFullScreen();
    await act(async () => fake.emit('playToEnd'));
    backToInline();
  });

  it("returns with Android's back button", async () => {
    await openFullScreen();
    await act(async () => screen.getByTestId('full-screen-modal', hidden).props.onRequestClose());
    backToInline();
  });

  it("returns with the screen reader's escape gesture", async () => {
    await openFullScreen();
    await fireEvent(screen.getByTestId('full-screen-stage'), 'accessibilityEscape');
    backToInline();
  });

  it('can be opened and closed again and again, and leaves no listener behind', async () => {
    await openFullScreen();
    for (let i = 0; i < 3; i += 1) {
      await fireEvent.press(screen.getByTestId('full-screen-close'));
      backToInline();
      expect(fake.listening('playToEnd')).toBe(0);
      await fireEvent.press(screen.getByText('open'));
      expect(screen.getByTestId('full-screen-stage')).toBeTruthy();
    }
  });
});

describe('nothing native sits above our controls', () => {
  it('turns the native controls off in full screen, so the native player takes no touches', async () => {
    // Before W72 the full-screen video had the native controls on: the native player, not our
    // code, owned every touch on the picture, and the only way out was one small button.
    await openFullScreen();
    expect(screen.getByTestId('full-screen-video').props.nativeControls).toBe(false);
  });

  it('puts a tap layer over the whole picture and the exit control above everything', async () => {
    await openFullScreen();
    const stage = screen.getByTestId('full-screen-stage');
    const children = stage.children.filter((c) => typeof c !== 'string');
    expect(children[0]).toBe(screen.getByTestId('full-screen-video'));
    expect(children[children.length - 1]).toBe(screen.getByTestId('full-screen-close'));
    const tap = StyleSheet.flatten(screen.getByTestId('full-screen-tap').props.style);
    expect(tap).toMatchObject({ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 });
    expect(screen.getByTestId('video-watermark-layer', hidden).props.pointerEvents).toBe('none');
    expect(screen.getByTestId('video-watermark', hidden)).toBeTruthy();
  });
});

describe('the full-screen controls', () => {
  beforeEach(() => jest.useFakeTimers());
  // Unmount while the timers are still fake, then go back to real ones.
  afterEach(async () => {
    await cleanup();
    jest.useRealTimers();
  });

  it('show at first, hide while playing, and come back with a tap anywhere on the video', async () => {
    await openFullScreen();
    expect(screen.getByTestId('full-screen-controls')).toBeTruthy();
    await act(async () => fake.play());
    await act(async () => jest.advanceTimersByTime(CONTROLS_HIDE_MS));
    expect(screen.queryByTestId('full-screen-controls')).toBeNull();
    expect(screen.getByTestId('full-screen-close')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('full-screen-tap'));
    expect(screen.getByTestId('full-screen-controls')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('full-screen-tap'));
    expect(screen.queryByTestId('full-screen-controls')).toBeNull();
  });

  it('stay while paused', async () => {
    await openFullScreen();
    await act(async () => jest.advanceTimersByTime(CONTROLS_HIDE_MS * 3));
    expect(screen.getByTestId('full-screen-controls')).toBeTruthy();
  });

  it('play, pause and skip ten seconds', async () => {
    await openFullScreen();
    await fireEvent.press(screen.getByTestId('full-screen-play'));
    expect(fake.playing).toBe(true);
    expect(screen.getByLabelText('Pause video')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('full-screen-play'));
    expect(fake.playing).toBe(false);
    await fireEvent.press(screen.getByTestId('full-screen-forward'));
    expect(fake.currentTime).toBe(40);
    await fireEvent.press(screen.getByTestId('full-screen-back'));
    await fireEvent.press(screen.getByTestId('full-screen-back'));
    expect(fake.currentTime).toBe(20);
    expect(screen.getByText('0:20 / 10:00')).toBeTruthy();
  });

  it('keep a skip inside the video', () => {
    expect(skipTo(4, -10, 600)).toBe(0);
    expect(skipTo(595, 10, 600)).toBe(600);
    expect(skipTo(5, 10, 0)).toBe(15);
  });
});

describe('the stage', () => {
  const still: FullScreenPlayer = {
    playing: false,
    time: 0,
    duration: 600,
    shown: false,
    toggle: () => undefined,
    playPause: () => undefined,
    skip: () => undefined,
  };
  function stage(window: Size) {
    return (
      <FullScreenStage
        window={window}
        insets={PHONE_INSETS}
        watermark="omar.k"
        video={null}
        onClose={() => undefined}
        state={still}
        moving={false}
      />
    );
  }

  it('moves the exit control when the window turns', async () => {
    const view = await render(stage(PHONE));
    const portrait = StyleSheet.flatten(screen.getByTestId('full-screen-close').props.style);
    await view.rerender(stage({ width: PHONE.height, height: PHONE.width }));
    const landscape = StyleSheet.flatten(screen.getByTestId('full-screen-close').props.style);
    expect(portrait.left).toBe(PHONE_INSETS.top + EXIT_GAP);
    expect(landscape.left).toBe(PHONE_INSETS.left + EXIT_GAP);
    expect(landscape.backgroundColor).toBe(colors.controlOnVideo);
  });
});

describe('the name on a resized stage', () => {
  it('settles: rounding in a new measure does not set state again', async () => {
    const renders = jest.fn();
    await render(
      <Profiler id="name" onRender={renders}>
        <Watermark text="abdelrahman.mostafa_elsayed.07" corner="topRight" moving={false} />
      </Profiler>,
    );
    const layer = screen.getByTestId('video-watermark-layer', hidden);
    const text = screen.getByTestId('video-watermark', hidden);
    const layout = (target: typeof layer, width: number, height: number) =>
      fireEvent(target, 'layout', { nativeEvent: { layout: { width, height } } });
    // A text measure the way a phone gives it: the name's width follows its font size, with
    // the rounding of real text layout on top.
    const measure = async (jitter: number) => {
      const size = StyleSheet.flatten(text.props.style).fontSize as number;
      await layout(text, 400 * (size / first) + jitter, 16);
    };
    const first = StyleSheet.flatten(text.props.style).fontSize as number;
    await layout(layer, 852, 393);
    await measure(0);
    await layout(layer, 393, 221);
    for (let i = 0; i < 4; i += 1) await measure(0);
    const settled = renders.mock.calls.length;
    for (const jitter of [0.2, -0.2, 0.1, -0.1]) {
      await measure(jitter);
      await layout(layer, 393 + jitter, 221);
    }
    expect(renders.mock.calls.length).toBe(settled);
  });
});
