import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { colors, palette } from '@/ui';
import { VIDEO_SURFACE, Watermark } from '../components/Watermark';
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
import {
  WATERMARK_PAD,
  canBlend,
  contrast,
  fallbackTone,
  fitScale,
  hexToRgb,
  invertedName,
  rgbToHex,
  watermarkFontSize,
} from '../model/watermark';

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

/** The colours the lesson videos are drawn with (tooling/lesson-video/src/runtime.js). */
const VIDEO_COLOURS = {
  paper: '#F5F7FA',
  surface: '#FFFFFF',
  tile: '#E8F1FA',
  line: '#DCE2EA',
  successSoft: '#E3F6EF',
  dangerSoft: '#FBEAEA',
  ink: '#0F2542',
  inkDeep: '#0A1A30',
  muted: '#51607A',
  brass: '#C9A35B',
  brassDeep: '#8A6A24',
  sky: '#3498DB',
  skyDeep: '#1C6FB7',
  success: '#0E7A5B',
  danger: '#C23B3B',
};
/** The large areas: backgrounds, tiles and the player's dark frame. */
const AREAS = ['paper', 'surface', 'tile', 'line', 'successSoft', 'dangerSoft', 'inkDeep'] as const;

/** How well the letters stand out: the fill from the picture, or the ring from either. */
function legibility(hex: string): number {
  const under = hexToRgb(hex);
  const fill = invertedName(under);
  const ring = hexToRgb(colors.ink);
  return Math.max(contrast(fill, under), contrast(ring, under), contrast(ring, fill));
}

describe('watermark colour', () => {
  it('gives the opposite colour: black over white, white over black, yellow over blue', () => {
    expect(rgbToHex(invertedName(hexToRgb('#FFFFFF')))).toBe('#000000');
    expect(rgbToHex(invertedName(hexToRgb('#000000')))).toBe('#FFFFFF');
    expect(rgbToHex(invertedName(hexToRgb('#0000FF')))).toBe('#FFFF00');
    expect(rgbToHex(invertedName(hexToRgb(VIDEO_COLOURS.paper)))).toBe('#0A0805');
    expect(rgbToHex(invertedName(hexToRgb(VIDEO_COLOURS.sky)))).toBe('#CB6724');
  });

  it('keeps the name at AA (4.5:1) by its colour alone over every large area of a lesson', () => {
    for (const area of AREAS) {
      const under = hexToRgb(VIDEO_COLOURS[area]);
      expect(contrast(invertedName(under), under)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('needs the ink ring over mid-tones, and with it every lesson colour stays readable', () => {
    const sky = hexToRgb(VIDEO_COLOURS.sky);
    expect(contrast(invertedName(sky), sky)).toBeLessThan(1.5);
    for (const hex of Object.values(VIDEO_COLOURS)) {
      expect(legibility(hex)).toBeGreaterThanOrEqual(4.5);
    }
    expect(legibility('#808080')).toBeGreaterThan(3.8);
  });

  it('blends on iOS, the web and Android 10 or later, and uses a TextureView only there', () => {
    expect(canBlend('ios', '18.0')).toBe(true);
    expect(canBlend('web', 0)).toBe(true);
    expect(canBlend('android', 29)).toBe(true);
    expect(canBlend('android', 28)).toBe(false);
    expect(canBlend('windows', 10)).toBe(false);
    expect(['textureView', 'surfaceView']).toContain(VIDEO_SURFACE);
  });

  it('falls back to the opposite of what is known: white on the dark frame, ink on paper', () => {
    expect(fallbackTone('dark')).toBe('onInk');
    expect(fallbackTone('light')).toBe('ink');
    expect(contrast(hexToRgb(colors.onInk), hexToRgb(palette.inkDeep))).toBeGreaterThan(15);
    expect(contrast(hexToRgb(colors.ink), hexToRgb(VIDEO_COLOURS.paper))).toBeGreaterThan(14);
  });

  it('follows the text size from 100% to 150% and shrinks a name that would not fit', () => {
    expect(watermarkFontSize(13, 0.8)).toBe(13);
    expect(watermarkFontSize(13, 1.2)).toBeCloseTo(15.6);
    expect(watermarkFontSize(13, 3)).toBe(19.5);
    expect(watermarkFontSize(13, Number.NaN)).toBe(13);
    expect(fitScale(100, 300)).toBe(1);
    expect(fitScale(296, 150)).toBeCloseTo(150 / (296 + 2 * WATERMARK_PAD));
    expect(fitScale(0, 0)).toBe(1);
  });
});

describe('Watermark', () => {
  afterEach(() => jest.useRealTimers());

  const hidden = { includeHiddenElements: true };

  async function layout(width: number, height: number, label: Size) {
    await fireEvent(screen.getByTestId('video-watermark-layer', hidden), 'layout', {
      nativeEvent: { layout: { width, height } },
    });
    await fireEvent(screen.getByTestId('video-watermark-measure', hidden), 'layout', {
      nativeEvent: { layout: label },
    });
  }

  /** react-native-svg hands colours to the native side as ARGB numbers. */
  function paint(hex: string) {
    return { type: 0, payload: (0xff000000 + parseInt(hex.slice(1), 16)) >>> 0 };
  }

  function fillOf(id: string) {
    return screen.getByTestId(id, hidden).props.fill;
  }

  function placed() {
    return StyleSheet.flatten(screen.getByTestId('video-watermark-chip', hidden).props.style);
  }

  it('draws white letters blended by difference over an ink ring, hidden and touch-free', async () => {
    await render(<Watermark text="omar.k" moving={false} blend />);
    expect(fillOf('video-watermark')).toEqual(paint(colors.onInk));
    const blend = screen.getByTestId('video-watermark-blend', hidden);
    expect(StyleSheet.flatten(blend.props.style).mixBlendMode).toBe('difference');
    for (const id of ['video-watermark-blend', 'video-watermark-layer']) {
      const layer = screen.getByTestId(id, hidden);
      expect(layer.props.pointerEvents).toBe('none');
      expect(layer.props.accessibilityElementsHidden).toBe(true);
      expect(layer.props.importantForAccessibility).toBe('no-hide-descendants');
    }
    expect(screen.queryByTestId('video-watermark')).toBeNull();
    expect(screen.getByTestId('video-watermark-ring-text', hidden).props.stroke).toEqual(
      paint(colors.ink),
    );
  });

  it('without blending, uses white over the dark frame and ink over the lesson', async () => {
    const view = await render(
      <Watermark text="omar.k" moving={false} blend={false} picture="dark" />,
    );
    const blend = screen.getByTestId('video-watermark-blend', hidden);
    expect(StyleSheet.flatten(blend.props.style).mixBlendMode).toBeUndefined();
    expect(fillOf('video-watermark')).toEqual(paint(colors.onInk));
    await view.rerender(<Watermark text="omar.k" moving={false} blend={false} picture="light" />);
    expect(fillOf('video-watermark')).toEqual(paint(colors.ink));
  });

  it('places the name inside the picture of the full-screen stage, then moves it every 10 s', async () => {
    jest.useFakeTimers();
    await render(<Watermark text="abdelrahman.mostafa_elsayed.07" blend />);
    const stage = stageFor(390, 844);
    await layout(stage.width, stage.height, { width: 296, height: 27 });
    const picture = pictureBox(stage);
    const first = placed();
    const label = { width: first.width as number, height: first.height as number };
    expect(label.width).toBe(296 + 2 * WATERMARK_PAD);
    expect(first.left).toBeCloseTo(watermarkOrigin(0, picture, label).left);
    expect(first.top).toBeCloseTo(watermarkOrigin(0, picture, label).top);
    await act(async () => jest.advanceTimersByTime(WATERMARK_MOVE_MS));
    const second = placed();
    expect(second.left).toBeCloseTo(watermarkOrigin(1, picture, label).left);
    expect(second.top).not.toBe(first.top);
  });

  it('shrinks a name wider than a small picture so it stays whole and inside', async () => {
    await render(<Watermark text="abdelrahman.mostafa_elsayed.07" moving={false} step={3} blend />);
    await layout(200, 112.5, { width: 296, height: 27 });
    const box = placed();
    expect(box.width).toBeCloseTo(watermarkMaxWidth({ width: 200, height: 112.5 }));
    expect((box.left as number) + (box.width as number)).toBeLessThanOrEqual(
      200 - WATERMARK_INSET + 1e-9,
    );
  });

  it('stays still in the gallery', async () => {
    jest.useFakeTimers();
    await render(<Watermark text="omar.k" step={3} moving={false} blend />);
    await layout(320, 180, { width: 40, height: 18 });
    const before = placed();
    await act(async () => jest.advanceTimersByTime(WATERMARK_MOVE_MS * 3));
    expect(placed()).toEqual(before);
  });
});
