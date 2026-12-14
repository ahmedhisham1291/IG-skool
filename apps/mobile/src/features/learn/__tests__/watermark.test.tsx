import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { colors, palette } from '@/ui';
import { WATERMARK_MAX_FONT_SCALE, Watermark } from '../components/Watermark';
import {
  WATERMARK_INSET,
  WATERMARK_MOVE_MS,
  pictureBox,
  stageFor,
  watermarkMaxWidth,
  watermarkOrigin,
  type Box,
  type Size,
} from '../model/playback';

const STEPS = [0, 1, 2, 3, 4, 5, 6, 11];

/** Frames the player is drawn in: inline on phones, the turned full-screen stage, a tablet. */
const FRAMES: Size[] = [
  { width: 390, height: 390 / (16 / 9) },
  { width: 320, height: 180 },
  stageFor(390, 844),
  stageFor(932, 430),
  { width: 1032, height: 1376 },
];

/** Labels: a short name, the 30-character maximum at 150% text size, a wrapped one. */
const LABELS: Size[] = [
  { width: 64, height: 22 },
  { width: 300, height: 30 },
  { width: 304, height: 56 },
];

function inside(picture: Box, label: Size, step: number) {
  const fitted = { width: Math.min(label.width, watermarkMaxWidth(picture)), height: label.height };
  const o = watermarkOrigin(step, picture, fitted);
  expect(o.left).toBeGreaterThanOrEqual(picture.left + WATERMARK_INSET - 1e-9);
  expect(o.top).toBeGreaterThanOrEqual(picture.top + WATERMARK_INSET - 1e-9);
  expect(o.left + fitted.width).toBeLessThanOrEqual(
    picture.left + picture.width - WATERMARK_INSET + 1e-9,
  );
  expect(o.top + fitted.height).toBeLessThanOrEqual(
    picture.top + picture.height - WATERMARK_INSET + 1e-9,
  );
  return o;
}

describe('watermark position', () => {
  it('fits a 16:9 picture inside any frame, with bars only where the shapes differ', () => {
    expect(pictureBox({ width: 320, height: 180 })).toEqual({
      left: 0,
      top: 0,
      width: 320,
      height: 180,
    });
    const wide = pictureBox({ width: 852, height: 393 });
    expect(wide.top).toBe(0);
    expect(wide.height).toBe(393);
    expect(wide.width).toBeCloseTo(698.67, 1);
    expect(wide.left).toBeCloseTo(76.67, 1);
    const tall = pictureBox({ width: 1032, height: 1376 });
    expect(tall.left).toBe(0);
    expect(tall.height).toBeCloseTo(580.5, 1);
    expect(tall.top).toBeCloseTo(397.75, 1);
    expect(pictureBox({ width: 0, height: 0 })).toEqual({ left: 0, top: 0, width: 0, height: 0 });
  });

  it('keeps every spot inside the picture, for every frame and every label length', () => {
    for (const frame of FRAMES) {
      const picture = pictureBox(frame);
      for (const label of LABELS) {
        for (const step of STEPS) inside(picture, label, step);
      }
    }
  });

  it('stays off the bars of the full-screen stage, at the left and the right edge', () => {
    const picture = pictureBox(stageFor(390, 844));
    const label = { width: 300, height: 30 };
    const left = watermarkOrigin(0, picture, label);
    const right = watermarkOrigin(3, picture, label);
    expect(left.left).toBeCloseTo(picture.left + WATERMARK_INSET + 0.06 * (picture.width - 316), 6);
    expect(right.left + label.width).toBeLessThan(picture.left + picture.width - WATERMARK_INSET);
    expect(right.left).toBeGreaterThan(left.left);
  });

  it('keeps a short name clear of the controls along the bottom', () => {
    for (const frame of FRAMES) {
      const picture = pictureBox(frame);
      for (const step of STEPS) {
        const o = inside(picture, LABELS[0]!, step);
        expect(o.top + LABELS[0]!.height).toBeLessThanOrEqual(picture.top + 0.7 * picture.height);
      }
    }
  });

  it('pins a label larger than the picture to the inset instead of pushing it out', () => {
    const picture = pictureBox({ width: 160, height: 90 });
    const o = watermarkOrigin(3, picture, { width: 400, height: 120 });
    expect(o).toEqual({ left: WATERMARK_INSET, top: WATERMARK_INSET });
    expect(watermarkMaxWidth(picture)).toBe(160 - 2 * WATERMARK_INSET);
    expect(watermarkMaxWidth({ width: 10, height: 6 })).toBe(0);
  });
});

/** WCAG contrast of two colours, with `rgba(...)` laid over `under`. */
function channels(color: string, under: number[] = [255, 255, 255]): number[] {
  const rgba = /rgba\((\d+),(\d+),(\d+),([\d.]+)\)/.exec(color);
  if (rgba) {
    const a = Number(rgba[4]);
    return [1, 2, 3].map((i) => a * Number(rgba[i]) + (1 - a) * (under[i - 1] ?? 0));
  }
  const hex = color.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
}

function luminance(rgb: number[]): number {
  const [r = 0, g = 0, b = 0] = rgb.map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: number[], b: number[]): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return ((hi ?? 0) + 0.05) / ((lo ?? 0) + 0.05);
}

describe('watermark colours', () => {
  const grounds = {
    surface: palette.surface,
    paper: palette.paper,
    line: palette.line,
    sky: palette.sky,
    brass: palette.brass,
    inkDeep: palette.inkDeep,
  };

  it('keeps white text at AA (4.5:1) on its chip over light, coloured and dark pictures', () => {
    for (const ground of Object.values(grounds)) {
      const chip = channels(colors.watermark, channels(ground));
      expect(contrast(channels(colors.onInk), chip)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('sets the chip apart from a light picture (3:1) and lets the picture show through', () => {
    for (const ground of [palette.surface, palette.paper, palette.line]) {
      expect(
        contrast(channels(colors.watermark, channels(ground)), channels(ground)),
      ).toBeGreaterThan(3);
    }
    const alpha = Number(/,([\d.]+)\)$/.exec(colors.watermark)?.[1]);
    expect(alpha).toBeGreaterThanOrEqual(0.6);
    expect(alpha).toBeLessThanOrEqual(0.7);
  });
});

describe('Watermark', () => {
  afterEach(() => jest.useRealTimers());

  const hidden = { includeHiddenElements: true };

  async function layout(testID: string, width: number, height: number) {
    await fireEvent(screen.getByTestId(testID, hidden), 'layout', {
      nativeEvent: { layout: { width, height } },
    });
  }

  function chipStyle() {
    return StyleSheet.flatten(screen.getByTestId('video-watermark-chip', hidden).props.style);
  }

  it('draws white text on the ink chip, hidden from touches and the screen reader', async () => {
    await render(<Watermark text="omar.k" moving={false} />);
    const text = screen.getByTestId('video-watermark', hidden);
    expect(text).toHaveTextContent('omar.k');
    expect(StyleSheet.flatten(text.props.style).color).toBe(colors.onInk);
    expect(text.props.maxFontSizeMultiplier).toBe(WATERMARK_MAX_FONT_SCALE);
    expect(chipStyle().backgroundColor).toBe(colors.watermark);
    const layer = screen.getByTestId('video-watermark-layer', hidden);
    expect(layer.props.pointerEvents).toBe('none');
    expect(layer.props.accessibilityElementsHidden).toBe(true);
    expect(layer.props.importantForAccessibility).toBe('no-hide-descendants');
    expect(screen.queryByTestId('video-watermark')).toBeNull();
  });

  it('places the chip inside the picture of the full-screen stage, then moves it every 10 s', async () => {
    jest.useFakeTimers();
    await render(<Watermark text="abdelrahman.mostafa_elsayed.07" />);
    const stage = stageFor(390, 844);
    await layout('video-watermark-layer', stage.width, stage.height);
    await layout('video-watermark-chip', 300, 30);
    const picture = pictureBox(stage);
    const label = { width: 300, height: 30 };
    const first = chipStyle();
    expect(first.left).toBeCloseTo(watermarkOrigin(0, picture, label).left);
    expect(first.top).toBeCloseTo(watermarkOrigin(0, picture, label).top);
    expect(first.maxWidth).toBe(watermarkMaxWidth(picture));
    await act(async () => jest.advanceTimersByTime(WATERMARK_MOVE_MS));
    const second = chipStyle();
    expect(second.left).toBeCloseTo(watermarkOrigin(1, picture, label).left);
    expect(second.top).not.toBe(first.top);
  });

  it('stays still in the gallery', async () => {
    jest.useFakeTimers();
    await render(<Watermark text="omar.k" step={3} moving={false} />);
    await layout('video-watermark-layer', 320, 180);
    await layout('video-watermark-chip', 64, 22);
    const before = chipStyle();
    await act(async () => jest.advanceTimersByTime(WATERMARK_MOVE_MS * 3));
    expect(chipStyle()).toEqual(before);
  });
});
