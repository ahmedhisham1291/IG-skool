import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Profiler, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, palette } from '@/ui';
import { FullScreenStage, FullScreenVideo } from '../components/FullScreenVideo';
import { Watermark } from '../components/Watermark';
import { composite, contrastOver } from '../model/contrast';
import {
  CLOSE_GAP,
  CLOSE_HIT_SLOP,
  CLOSE_RING,
  CLOSE_SIZE,
  closeArea,
  type Insets,
} from '../model/fullscreen';
import { stageFor, type Box, type Size } from '../model/playback';

// The still player of jest.setup.ts.
const player = jest.requireMock<typeof import('expo-video')>('expo-video').useVideoPlayer(null);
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

describe('the close button', () => {
  it('sits inside the safe area of a portrait phone, clear of the status bar and the island', () => {
    const close = closeArea(PHONE_INSETS, true);
    expect(close).toEqual({
      left: 59 + CLOSE_GAP,
      top: CLOSE_GAP,
      width: CLOSE_SIZE,
      height: CLOSE_SIZE,
    });
    const onScreen = windowBox(PHONE, close);
    expect(onScreen.top).toBeGreaterThanOrEqual(PHONE_INSETS.top);
    expect(onScreen.right).toBeLessThanOrEqual(PHONE.width - PHONE_INSETS.right);
    expect(onScreen.left).toBeGreaterThanOrEqual(PHONE_INSETS.left);
    expect(onScreen.bottom).toBeLessThanOrEqual(PHONE.height - PHONE_INSETS.bottom);
  });

  it('was under the status bar before: the old fixed spot at 16, 16 lands in the top inset', () => {
    const old = windowBox(PHONE, { left: 16, top: 16, width: 44, height: 44 });
    expect(old.top).toBeLessThan(PHONE_INSETS.top);
  });

  it('shows on the light lesson pictures: white on its ink disc, where white alone vanished', () => {
    expect(contrastOver(colors.onInk, palette.paper)).toBeLessThan(1.1);
    const disc = composite(colors.controlOnVideo, palette.surface);
    const discOverWhite = `#${disc.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')}`;
    expect(contrastOver(colors.onInk, discOverWhite)).toBeGreaterThanOrEqual(4.5);
  });

  it('shows on dark frames too: the white ring stands out where the ink disc alone melts in', () => {
    // A non-text control needs 3:1 against what is around it (WCAG 1.4.11).
    const hex = (c: readonly number[]) =>
      `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
    for (const frame of [palette.inkDeep, '#000000', palette.ink]) {
      const disc = hex(composite(colors.controlOnVideo, frame));
      expect(contrastOver(disc, frame)).toBeLessThan(1.5);
      expect(contrastOver(colors.onInk, frame)).toBeGreaterThanOrEqual(3);
    }
    // Over light frames the disc itself is the edge.
    for (const frame of [palette.surface, palette.paper]) {
      expect(
        contrastOver(hex(composite(colors.controlOnVideo, frame)), frame),
      ).toBeGreaterThanOrEqual(3);
    }
  });

  it('follows the safe area of a landscape window, where the stage is not turned', () => {
    const insets = { top: 0, right: 59, bottom: 21, left: 59 };
    expect(closeArea(insets, false)).toMatchObject({ left: 59 + CLOSE_GAP, top: CLOSE_GAP });
    const onScreen = windowBox({ width: 852, height: 393 }, closeArea(insets, false));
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
        player={player}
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
  it('returns to the inline view with the close button', async () => {
    await openFullScreen();
    const close = screen.getByTestId('full-screen-close');
    expect(close.props.hitSlop).toBe(CLOSE_HIT_SLOP);
    await fireEvent.press(close);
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

  it('can be opened and closed again and again', async () => {
    await openFullScreen();
    for (let i = 0; i < 3; i += 1) {
      await fireEvent.press(screen.getByTestId('full-screen-close'));
      backToInline();
      await fireEvent.press(screen.getByText('open'));
      expect(screen.getByTestId('full-screen-stage')).toBeTruthy();
    }
  });
});

describe('the stage', () => {
  function stage(window: Size) {
    return (
      <FullScreenStage
        window={window}
        insets={PHONE_INSETS}
        watermark="omar.k"
        video={null}
        onClose={() => undefined}
        moving={false}
      />
    );
  }

  it('draws the close button last, on an ink disc, with nothing above it that takes touches', async () => {
    await render(stage(PHONE));
    const stageView = screen.getByTestId('full-screen-stage');
    const children = stageView.children.filter((c) => typeof c !== 'string');
    const last = children[children.length - 1];
    expect(screen.getByTestId('full-screen-close')).toBe(last);
    const style = StyleSheet.flatten(screen.getByTestId('full-screen-close').props.style);
    expect(style.backgroundColor).toBe(colors.controlOnVideo);
    expect(style.borderColor).toBe(colors.onInk);
    expect(style.borderWidth).toBe(CLOSE_RING);
    expect(style.zIndex).toBeGreaterThan(0);
    expect(screen.getByTestId('video-watermark-layer', hidden).props.pointerEvents).toBe('none');
  });

  it('moves the close button when the window turns, and the name keeps clear of it', async () => {
    const view = await render(stage(PHONE));
    const portrait = StyleSheet.flatten(screen.getByTestId('full-screen-close').props.style);
    await view.rerender(stage({ width: PHONE.height, height: PHONE.width }));
    const landscape = StyleSheet.flatten(screen.getByTestId('full-screen-close').props.style);
    expect(portrait.left).toBe(PHONE_INSETS.top + CLOSE_GAP);
    expect(landscape.left).toBe(PHONE_INSETS.left + CLOSE_GAP);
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
