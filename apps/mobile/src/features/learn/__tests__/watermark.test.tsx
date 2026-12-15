import {
  WATERMARK_CAPTION_BAND,
  WATERMARK_CORNERS,
  WATERMARK_MOVE_MS,
  usernameSchema,
  type WatermarkCorner,
} from '@ig-skool/shared';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Dimensions, StyleSheet } from 'react-native';
import { colors, fonts, palette } from '@/ui';
import { Watermark } from '../components/Watermark';
import { contrastOver } from '../model/contrast';
import { MINI_MIN, miniControlBoxes, miniHeight } from '../model/miniPlayer';
import { pictureBox, stageFor, type Box, type Size } from '../model/playback';
import {
  CONTROLS_BAR,
  WATERMARK_FONT_SIZE,
  WATERMARK_INSET,
  WATERMARK_LINE_HEIGHT,
  allowedCorners,
  cornerBox,
  fitScale,
  watermarkMaxWidth,
  watermarkScale,
} from '../model/watermark';

/** Frames the player is drawn in: inline on phones, the turned full-screen stage, a tablet. */
const FRAMES: Size[] = [
  { width: 390, height: 390 / (16 / 9) },
  { width: 320, height: 180 },
  stageFor(390, 844),
  stageFor(932, 430),
  { width: 1032, height: 1376 },
];
const SHORT = { width: 40, height: 14 };
const CLOSE: Box = { left: 16, top: 16, width: 44, height: 44 };
const EPS = 1e-9;
/** The text size the test renderer reports, as the component reads it. */
const SCALE = watermarkScale(Dimensions.get('window').fontScale);

describe('watermark corners', () => {
  it('puts the name in a corner, inside the picture, never in the middle', () => {
    for (const frame of FRAMES) {
      const p = pictureBox(frame);
      for (const corner of WATERMARK_CORNERS) {
        const b = cornerBox(corner, p, SHORT);
        expect(b.left).toBeGreaterThanOrEqual(p.left + WATERMARK_INSET - EPS);
        expect(b.top).toBeGreaterThanOrEqual(p.top + WATERMARK_INSET - EPS);
        expect(b.left + b.width).toBeLessThanOrEqual(p.left + p.width - WATERMARK_INSET + EPS);
        expect(b.top + b.height).toBeLessThanOrEqual(p.top + p.height - WATERMARK_INSET + EPS);
        const centreX = b.left + b.width / 2 - p.left;
        const centreY = b.top + b.height / 2 - p.top;
        const middleX = centreX > p.width / 3 && centreX < (2 * p.width) / 3;
        const middleY = centreY > p.height / 3 && centreY < (2 * p.height) / 3;
        expect(middleX && middleY).toBe(false);
        expect(centreX < p.width / 2).toBe(corner.endsWith('Left'));
        expect(centreY < p.height / 2).toBe(corner.startsWith('top'));
      }
    }
  });

  it('keeps the bottom corners above the caption band and the controls bar', () => {
    for (const frame of FRAMES) {
      const p = pictureBox(frame);
      for (const corner of ['bottomLeft', 'bottomRight'] as const) {
        const b = cornerBox(corner, p, SHORT);
        const bottom = p.top + p.height - (b.top + b.height);
        expect(bottom).toBeGreaterThanOrEqual(
          WATERMARK_CAPTION_BAND * p.height + WATERMARK_INSET - EPS,
        );
        expect(bottom).toBeGreaterThanOrEqual(CONTROLS_BAR + WATERMARK_INSET - EPS);
      }
    }
  });

  it('skips the corner under the full-screen close button only where the picture reaches it', () => {
    const wide = pictureBox(stageFor(390, 844));
    expect(allowedCorners(wide, SHORT, [CLOSE])).toEqual([...WATERMARK_CORNERS]);
    const exact = pictureBox(stageFor(375, 667));
    expect(allowedCorners(exact, SHORT, [CLOSE])).toEqual([
      'topRight',
      'bottomLeft',
      'bottomRight',
    ]);
  });

  it('follows the text size from 100% to 130% and shrinks a name that would not fit', () => {
    expect(watermarkScale(0.8)).toBe(1);
    expect(watermarkScale(1.2)).toBeCloseTo(1.2);
    expect(watermarkScale(3)).toBe(1.3);
    expect(watermarkScale(Number.NaN)).toBe(1);
    expect(fitScale(100, 300)).toBe(1);
    expect(fitScale(300, 150)).toBe(0.5);
    expect(fitScale(0, 0)).toBe(1);
    expect(watermarkMaxWidth({ width: 320, height: 180 })).toBe(320 - 2 * WATERMARK_INSET);
  });

  it('never shrinks a name below the 11-point floor', () => {
    expect(fitScale(300, 150, WATERMARK_FONT_SIZE / 14.3)).toBeCloseTo(11 / 14.3);
    expect(fitScale(300, 250, WATERMARK_FONT_SIZE / 14.3)).toBeCloseTo(250 / 300);
  });

  it('keeps the longest username at the floor and clear of the controls at the smallest window', () => {
    // 30 characters at 0.65 em, Inter's widest lowercase glyph after m and w (measured from the
    // bundled font): wider than a real long name such as mohamed.abdelrahman_2013_cairo (16.7 em).
    const longestEm = 30 * 0.65;
    const window = { width: MINI_MIN, height: miniHeight(MINI_MIN) };
    const picture = pictureBox(window);
    const size = WATERMARK_FONT_SIZE * watermarkScale(1.3);
    const k = fitScale(longestEm * size, watermarkMaxWidth(picture), WATERMARK_FONT_SIZE / size);
    expect(size * k).toBeGreaterThanOrEqual(WATERMARK_FONT_SIZE);
    const label = { width: longestEm * size * k, height: WATERMARK_LINE_HEIGHT * 1.3 * k };
    expect(label.width).toBeLessThanOrEqual(watermarkMaxWidth(picture));
    expect(allowedCorners(picture, label, miniControlBoxes(window))).toEqual([
      'bottomLeft',
      'bottomRight',
    ]);
  });
});

describe('watermark colour', () => {
  it('is faint but present over the lesson paper and over the dark frame (1.6:1 to 3:1)', () => {
    for (const under of [palette.paper, palette.surface, palette.inkDeep, palette.ink]) {
      const ratio = contrastOver(colors.watermark, under);
      expect(ratio).toBeGreaterThanOrEqual(1.6);
      expect(ratio).toBeLessThanOrEqual(3);
    }
    expect(contrastOver(colors.watermark, '#000000')).toBeLessThan(3.1);
  });
});

describe('Watermark', () => {
  afterEach(() => jest.useRealTimers());

  const hidden = { includeHiddenElements: true };

  async function layout(frame: Size, label: Size) {
    await fireEvent(screen.getByTestId('video-watermark-layer', hidden), 'layout', {
      nativeEvent: { layout: frame },
    });
    await fireEvent(screen.getByTestId('video-watermark', hidden), 'layout', {
      nativeEvent: { layout: label },
    });
  }

  function placed() {
    const line = StyleSheet.flatten(screen.getByTestId('video-watermark-line', hidden).props.style);
    return { left: line.left as number, top: line.top as number };
  }

  function cornerOf(frame: Size, measured: Size): WatermarkCorner | undefined {
    const at = placed();
    const style = StyleSheet.flatten(screen.getByTestId('video-watermark', hidden).props.style);
    const label = { width: measured.width, height: style.lineHeight as number };
    return WATERMARK_CORNERS.find((c) => {
      const b = cornerBox(c, pictureBox(frame), label);
      return Math.abs(b.left - at.left) < 0.01 && Math.abs(b.top - at.top) < 0.01;
    });
  }

  it('is one plain line: regular Inter, 11 points, grey, no blend, hidden and touch-free', async () => {
    await render(<Watermark text="omar.k" corner="topLeft" moving={false} />);
    const text = screen.getByTestId('video-watermark', hidden);
    const style = StyleSheet.flatten(text.props.style);
    expect(style.color).toBe(colors.watermark);
    expect(style.fontFamily).toBe(fonts.inter);
    expect(style.fontSize).toBeCloseTo(WATERMARK_FONT_SIZE * SCALE);
    expect(style.fontSize).toBeLessThanOrEqual(WATERMARK_FONT_SIZE * 1.3);
    expect(style.mixBlendMode).toBeUndefined();
    expect(style.textShadowColor).toBeUndefined();
    expect(style.backgroundColor).toBeUndefined();
    expect(text.props.allowFontScaling).toBe(false);
    const layer = screen.getByTestId('video-watermark-layer', hidden);
    expect(layer.props.pointerEvents).toBe('none');
    expect(layer.props.accessibilityElementsHidden).toBe(true);
    expect(layer.props.importantForAccessibility).toBe('no-hide-descendants');
    expect(screen.queryByTestId('video-watermark')).toBeNull();
    expect(screen.getAllByText('omar.k', hidden)).toHaveLength(1);
  });

  it('moves to another corner every 10 s, never the same one twice in a row', async () => {
    jest.useFakeTimers();
    const draws = [0.1, 0.9, 0.5, 0.1, 0.7, 0.3, 0.99, 0];
    let i = 0;
    const random = () => draws[i++ % draws.length] ?? 0;
    const frame = { width: 390, height: 390 / (16 / 9) };
    await render(<Watermark text="omar.k" corner="topLeft" random={random} />);
    await layout(frame, SHORT);
    let previous = cornerOf(frame, SHORT);
    expect(previous).toBe('topLeft');
    for (let step = 0; step < 8; step += 1) {
      await act(async () => jest.advanceTimersByTime(WATERMARK_MOVE_MS));
      const now = cornerOf(frame, SHORT);
      expect(now).toBeDefined();
      expect(now).not.toBe(previous);
      previous = now;
    }
  });

  it('never takes a corner under an area it must avoid', async () => {
    jest.useFakeTimers();
    const stage = stageFor(375, 667);
    await render(<Watermark text="omar.k" corner="topLeft" avoid={[CLOSE]} random={() => 0} />);
    await layout(stage, SHORT);
    expect(cornerOf(stage, SHORT)).not.toBe('topLeft');
    for (let step = 0; step < 6; step += 1) {
      await act(async () => jest.advanceTimersByTime(WATERMARK_MOVE_MS));
      expect(cornerOf(stage, SHORT)).not.toBe('topLeft');
    }
  });

  it('shrinks a long name to fit a small picture, and stays still in the gallery', async () => {
    jest.useFakeTimers();
    await render(
      <Watermark text="abdelrahman.mostafa_elsayed.07" corner="topRight" moving={false} />,
    );
    const frame = { width: 240, height: 135 };
    await layout(frame, { width: 230, height: 14 });
    const text = screen.getByTestId('video-watermark', hidden);
    const size = StyleSheet.flatten(text.props.style).fontSize as number;
    expect(size).toBeCloseTo(WATERMARK_FONT_SIZE * SCALE * (watermarkMaxWidth(frame) / 230));
    expect(size).toBeGreaterThanOrEqual(WATERMARK_FONT_SIZE);
    const before = placed();
    expect(before.left).toBeGreaterThanOrEqual(WATERMARK_INSET - EPS);
    await act(async () => jest.advanceTimersByTime(WATERMARK_MOVE_MS * 3));
    expect(placed()).toEqual(before);
  });

  it('keeps the widest allowed username inside the smallest mini player, at the floor', async () => {
    // 30 m: the longest username the rule allows, of Inter's widest lowercase letter. Drawn here
    // at 1 em a letter, wider than Inter's m, and cut at the width the text is given, as a phone
    // draws it.
    const worst = 'm'.repeat(30);
    expect(usernameSchema.parse(worst)).toBe(worst);
    await render(<Watermark text={worst} corner="topRight" moving={false} />);
    const frame = { width: MINI_MIN, height: miniHeight(MINI_MIN) };
    const picture = pictureBox(frame);
    const text = () =>
      StyleSheet.flatten(screen.getByTestId('video-watermark', hidden).props.style);
    const drawnWidth = () => {
      const natural = worst.length * (text().fontSize as number);
      const bound = text().maxWidth as number | undefined;
      return bound === undefined ? natural : Math.min(natural, bound);
    };
    await fireEvent(screen.getByTestId('video-watermark-layer', hidden), 'layout', {
      nativeEvent: { layout: frame },
    });
    for (let i = 0; i < 4; i += 1) {
      await fireEvent(screen.getByTestId('video-watermark', hidden), 'layout', {
        nativeEvent: { layout: { width: drawnWidth(), height: 14 } },
      });
    }
    expect(text().fontSize).toBeGreaterThanOrEqual(WATERMARK_FONT_SIZE);
    const at = placed();
    expect(at.left).toBeGreaterThanOrEqual(picture.left + WATERMARK_INSET - EPS);
    expect(at.left + drawnWidth()).toBeLessThanOrEqual(
      picture.left + picture.width - WATERMARK_INSET + EPS,
    );
    expect(screen.getByTestId('video-watermark', hidden).props.ellipsizeMode).toBe('middle');
  });
});
