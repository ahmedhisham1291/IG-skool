// Moving and resizing the mini window (docs/adr/0073, W130): the allowed area, the sizes, and the
// touches as pure steps.
import { endGesture, moveGesture, startGesture, MINI_SLOP } from '../model/miniGesture';
import {
  clampFrame,
  cornerPlacement,
  defaultPlacement,
  miniBounds,
  miniLimits,
  placeFrame,
  placementOf,
  resizeFrame,
  sizePercent,
  stepFrame,
  type MiniBounds,
} from '../model/miniPlace';
import { MINI_CONTROL, MINI_MIN, miniHeight, type MiniFrame } from '../model/miniPlayer';

const phone = miniBounds(
  { width: 390, height: 760 },
  { top: 47, right: 0, bottom: 34, left: 0 },
  60,
);
const landscape = miniBounds(
  { width: 844, height: 330 },
  { top: 0, right: 47, bottom: 21, left: 47 },
  56,
);
const tablet = miniBounds(
  { width: 1024, height: 1300 },
  { top: 24, right: 0, bottom: 20, left: 0 },
  64,
);
const tiny = miniBounds({ width: 200, height: 150 }, { top: 0, right: 0, bottom: 0, left: 0 }, 40);

function inside(frame: MiniFrame, b: MiniBounds) {
  const e = 1e-6;
  expect(frame.left).toBeGreaterThanOrEqual(b.left - e);
  expect(frame.top).toBeGreaterThanOrEqual(b.top - e);
  expect(frame.left + frame.width).toBeLessThanOrEqual(b.right + e);
  expect(frame.top + frame.height).toBeLessThanOrEqual(b.bottom + e);
  expect(frame.height).toBeCloseTo(miniHeight(frame.width));
}

describe('the allowed area', () => {
  it('keeps a margin from the safe area and stays below the pinned row', () => {
    expect(phone).toEqual({ left: 16, top: 76, right: 374, bottom: 710 });
    expect(landscape).toEqual({ left: 63, top: 72, right: 781, bottom: 293 });
  });

  it('runs from the smallest size with room for 44-point controls to the width less margins', () => {
    expect(miniLimits(phone)).toEqual({ min: MINI_MIN, max: 358 });
    expect(miniHeight(MINI_MIN)).toBeGreaterThanOrEqual(2 * MINI_CONTROL);
    // A short landscape area: as wide as its height allows.
    expect(miniLimits(landscape)).toEqual({ min: MINI_MIN, max: Math.floor((221 * 16) / 9) });
    expect(miniLimits(tablet).max).toBe(992);
    // An area too small for the smallest window gets what fits.
    expect(miniLimits(tiny)).toEqual({ min: 138, max: 138 });
  });

  it('clamps any drop point and any size fully inside, 16:9', () => {
    for (const b of [phone, landscape, tablet, tiny]) {
      for (const width of [0, 100, 160, 200, 300, 500, 2000]) {
        for (let left = -600; left <= 1600; left += 137) {
          for (let top = -600; top <= 1600; top += 151) {
            const frame = clampFrame({ left, top, width }, b);
            inside(frame, b);
            const { min, max } = miniLimits(b);
            expect(frame.width).toBeGreaterThanOrEqual(min);
            expect(frame.width).toBeLessThanOrEqual(max);
          }
        }
      }
    }
  });

  it('leaves a frame already inside where it is', () => {
    const frame = { left: 40, top: 300, width: 240, height: miniHeight(240) };
    expect(clampFrame(frame, phone)).toEqual(frame);
  });
});

describe('the kept placement', () => {
  it('starts small in the bottom right corner', () => {
    const frame = placeFrame(defaultPlacement({ width: 390, height: 760 }), phone);
    expect(frame.width).toBe(MINI_MIN);
    expect(frame.left + frame.width).toBe(374);
    expect(frame.top + frame.height).toBeCloseTo(710);
  });

  it('round-trips a frame and keeps a corner a corner on a new screen size', () => {
    const frame = clampFrame({ left: 50, top: 200, width: 220 }, phone);
    const kept = placementOf(frame, phone);
    const again = placeFrame(kept, phone);
    expect(again.left).toBeCloseTo(frame.left);
    expect(again.top).toBeCloseTo(frame.top);
    const corner = placeFrame(cornerPlacement(kept, 'topRight'), phone);
    expect(corner.left + corner.width).toBeCloseTo(374);
    expect(corner.top).toBeCloseTo(76);
    for (const b of [landscape, tablet, tiny]) {
      inside(placeFrame(kept, b), b);
      const moved = placeFrame(cornerPlacement(kept, 'bottomLeft'), b);
      expect(moved.left).toBeCloseTo(b.left);
      expect(moved.top + moved.height).toBeCloseTo(b.bottom);
    }
    // A wide window on the phone becomes as wide as fits in landscape.
    inside(placeFrame({ width: 358, x: 0.5, y: 0.5 }, landscape), landscape);
  });
});

describe('resizing', () => {
  const start = clampFrame({ left: 150, top: 500, width: 200 }, phone);

  it('grows and shrinks from the bottom right corner, within the limits', () => {
    const big = resizeFrame(start, 260, phone);
    expect(big.width).toBe(260);
    expect(big.left + big.width).toBeCloseTo(start.left + start.width);
    expect(big.top + big.height).toBeCloseTo(start.top + start.height);
    expect(resizeFrame(start, 20, phone).width).toBe(MINI_MIN);
    expect(resizeFrame(start, 5000, phone).width).toBe(358);
    inside(resizeFrame(start, 5000, phone), phone);
  });

  it('moves back inside when it cannot grow towards the top left', () => {
    const corner = clampFrame({ left: 0, top: 0, width: 160 }, phone);
    const big = resizeFrame(corner, 300, phone);
    expect(big.width).toBe(300);
    expect(big.left).toBe(16);
    expect(big.top).toBe(76);
  });

  it('steps by a quarter of the range for the screen reader, and says where it stands', () => {
    const limits = miniLimits(phone);
    expect(sizePercent(MINI_MIN, limits)).toBe(0);
    expect(sizePercent(358, limits)).toBe(100);
    let frame = clampFrame({ left: 200, top: 600, width: MINI_MIN }, phone);
    for (let i = 0; i < 4; i += 1) frame = stepFrame(frame, 1, phone);
    expect(frame.width).toBe(358);
    expect(stepFrame(frame, 1, phone).width).toBe(358);
    expect(stepFrame(frame, -1, phone).width).toBeCloseTo(358 - (358 - MINI_MIN) / 4);
    expect(sizePercent(100, { min: 168, max: 168 })).toBe(100);
  });
});

describe('touches', () => {
  const frame = clampFrame({ left: 100, top: 600, width: 260 }, phone);

  it('is a tap while the finger stays within the slop, and never after it left it', () => {
    let g = startGesture(frame, [{ x: 100, y: 100 }], 'press');
    g = moveGesture(g, [{ x: 100 + MINI_SLOP - 1, y: 101 }], phone);
    expect(g.kind).toBe('press');
    expect(endGesture(g, phone)).toEqual({ tap: true, frame });
    g = moveGesture(g, [{ x: 100 + MINI_SLOP + 2, y: 100 }], phone);
    expect(g.kind).toBe('drag');
    // Back where it started: still a drag, not a tap.
    g = moveGesture(g, [{ x: 100, y: 100 }], phone);
    expect(endGesture(g, phone).tap).toBe(false);
  });

  it('follows a drag freely and settles inside when let go', () => {
    let g = startGesture(frame, [{ x: 100, y: 100 }], 'press');
    g = moveGesture(g, [{ x: 400, y: 500 }], phone);
    expect(g.frame.left).toBe(frame.left + 300);
    const end = endGesture(g, phone);
    expect(end.tap).toBe(false);
    inside(end.frame, phone);
    expect(end.frame.left + end.frame.width).toBe(374);
  });

  it('turns into a pinch with a second finger, which is never a tap', () => {
    let g = startGesture(frame, [{ x: 100, y: 100 }], 'press');
    g = moveGesture(
      g,
      [
        { x: 100, y: 100 },
        { x: 140, y: 100 },
      ],
      phone,
    );
    expect(g.kind).toBe('pinch');
    g = moveGesture(
      g,
      [
        { x: 100, y: 100 },
        { x: 150, y: 100 },
      ],
      phone,
    );
    expect(g.frame.width).toBeCloseTo(frame.width * 1.25);
    inside(g.frame, phone);
    // One finger lifted: the size holds.
    const held = moveGesture(g, [{ x: 300, y: 300 }], phone);
    expect(held.frame).toEqual(g.frame);
    expect(endGesture(held, phone).tap).toBe(false);
  });

  it('resizes by the handle along the diagonal and is never a tap', () => {
    const g = startGesture(frame, [{ x: 10, y: 10 }], 'resize');
    expect(endGesture(g, phone).tap).toBe(false);
    const up = moveGesture(g, [{ x: -30, y: 15 }], phone);
    expect(up.frame.width).toBeCloseTo(frame.width + 40);
    const down = moveGesture(g, [{ x: 12, y: 10 + 9 }], phone);
    expect(down.frame.width).toBeCloseTo(frame.width - 16);
    inside(down.frame, phone);
  });
});
