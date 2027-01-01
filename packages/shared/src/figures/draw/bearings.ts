import { bounds, clearest, heading } from '../geometry.ts';
import { sketchNote } from '../marks.ts';
import { overlap, type Segment, textBox } from '../boxes.ts';
import type { Pen } from '../pen.ts';
import { type Point, type Scene, textWidth } from '../scene.ts';
import type { DrawnOf } from '../schema/drawn.ts';

type F = DrawnOf<'bearings'>;
/** The length of a north line, in points. */
const NORTH = 52;
const rad = (d: number) => (d * Math.PI) / 180;
/** The direction from one point of the page to another, anticlockwise from the right. */
const towards = (p: Point, q: Point) => heading([p[0], -p[1]], [q[0], -q[1]]);

export function drawBearings(f: F, pen: Pen): Scene {
  const W = pen.o.width;
  const b = bounds(f.places.map((p) => p.at));
  const top = NORTH + pen.font * 1.6;
  const widest = Math.max(...f.places.map((p) => textWidth(p.name, pen.font)));
  const side = Math.min(W * 0.22, widest / 2 + 16);
  const at0 = (i: number): Point => f.places[i]?.at ?? [0, 0];
  const longest = Math.max(
    ...f.legs.map((l) => Math.hypot(at0(l.to)[0] - at0(l.from)[0], at0(l.to)[1] - at0(l.from)[1])),
  );
  const [wide, high] = [b.x1 - b.x0, b.y1 - b.y0];
  const k = Math.min(
    (W - 2 * side) / Math.max(wide, 1e-6),
    165 / Math.max(high, 1e-6),
    150 / longest,
  );
  const S = (i: number): Point => [
    (W - wide * k) / 2 + (at0(i)[0] - b.x0) * k,
    top + (b.y1 - at0(i)[1]) * k,
  ];
  const middle: Point = [W / 2, top + (high * k) / 2];

  const drawn: Segment[] = [];
  for (const l of f.legs) {
    const ends: Segment = [S(l.from), S(l.to)];
    drawn.push(ends);
    pen.line(...ends, { w: 1.75 });
  }
  for (const [p, q] of f.join) {
    drawn.push([S(p), S(q)]);
    pen.line(S(p), S(q), { w: 1.25, dash: '5 4' });
  }
  for (const i of f.north) {
    const p = S(i);
    const tip: Point = [p[0], p[1] - NORTH];
    drawn.push([p, tip]);
    pen.arrow(p, tip, { w: 1.25, tone: 'muted' });
    pen.text([p[0], tip[1] - pen.font * 0.75], 'N', { tone: 'muted' });
  }
  for (const a of f.angles) bearingMark(pen, S(a.at), S(a.to), a.text);
  for (const l of f.legs)
    if (l.text) legLabel(pen, [S(l.from), S(l.to)], l.text, middle, f.legs.length > 1);
  // The names last: each goes where the lines, the distances and the angles leave room.
  f.places.forEach((place, i) => {
    const p = S(i);
    pen.disc(p, 3.5);
    const used = drawn.flatMap(([a, c]) =>
      same(a, p) ? [towards(p, c)] : same(c, p) ? [towards(p, a)] : [],
    );
    for (const a of f.angles)
      if (a.at === i) used.push(90 - ((450 - towards(p, S(a.to))) % 360) / 2);
    pen.beside(p, place.name, clearest(used), drawn);
  });
  // The text of an angle over 180 degrees can stand below the lowest place.
  const lowest = Math.max(...pen.boxes().map((box) => box.y1));
  const bottom = Math.max(top + high * k + pen.font * 1.8, lowest + pen.font * 0.6);
  return pen.scene(f.sketch ? sketchNote(pen, bottom) : bottom);
}
const same = (a: Point, b: Point) => a[0] === b[0] && a[1] === b[1];

/**
 * Beside its leg: on the outer side of a journey, below a single leg. It moves along the leg, or to
 * the other side, when a bearing or another distance is in the way.
 */
function legLabel(pen: Pen, [a, b]: Segment, text: string, middle: Point, journey: boolean) {
  const h = rad(heading(a, b));
  const [nx, ny] = [-Math.sin(h), Math.cos(h)];
  const m: Point = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const out = journey ? nx * (m[0] - middle[0]) + ny * (m[1] - middle[1]) : ny;
  const s = out < 0 ? -1 : 1;
  const d = (Math.abs(nx) * textWidth(text, pen.font) + Math.abs(ny) * pen.font) / 2 + 6;
  const places = [s, -s].flatMap((side) =>
    [0.5, 0.6, 0.4, 0.7, 0.3].map((t): Point => [
      a[0] + t * (b[0] - a[0]) + side * nx * d,
      a[1] + t * (b[1] - a[1]) + side * ny * d,
    ]),
  );
  const taken = pen.boxes();
  const free = places.find((p) => {
    const box = textBox({ x: p[0], y: p[1], text, size: pen.font, anchor: 'middle' });
    return !taken.some((t) => overlap(t, box, 2)) && box.x0 > 0 && box.x1 < pen.o.width;
  });
  pen.text(free ?? places[0] ?? m, text, { halo: true });
}

/** The arc clockwise from north, with its text on the bisector. */
function bearingMark(pen: Pen, p: Point, q: Point, text: string) {
  const b = (450 - towards(p, q)) % 360;
  pen.arc(p, 20, 90, 90 - b, { tone: 'accent', w: 1.75 });
  const m = rad(90 - b / 2);
  const [c, s] = [Math.cos(m), Math.sin(m)];
  const w = textWidth(text, pen.font);
  // Between the north line and the leg when the angle is wide enough, else further out.
  const half = Math.sin(rad(Math.min(b, 180) / 2)) || 1;
  const between = (Math.abs(s) * w * 0.5 + Math.abs(c) * pen.font * 0.5 + 2) / half;
  const past = 23 + (Math.abs(c) * w + Math.abs(s) * pen.font) / 2;
  const d = b >= 150 ? past : Math.max(past, Math.min(between, NORTH));
  pen.text([p[0] + d * c, p[1] - d * s], text, { halo: true });
}
