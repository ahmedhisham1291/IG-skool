// The marks of a geometry drawing: lengths beside sides, angles, right angles, equal and parallel.
import { add, heading, len, mid, mul, sub } from './geometry.ts';
import type { Pen } from './pen.ts';
import { type Point, textWidth } from './scene.ts';

export function sideLabel(
  pen: Pen,
  a: Point,
  b: Point,
  centre: Point,
  text: string,
  arrows = false,
) {
  const m = mid(a, b);
  const d = len(a, b) || 1;
  let n: Point = [-(b[1] - a[1]) / d, (b[0] - a[0]) / d];
  if ((m[0] - centre[0]) * n[0] + (m[1] - centre[1]) * n[1] < 0) n = mul(n, -1);
  // Far enough for the whole text to clear the side, whichever way the side leans.
  const gap =
    (Math.abs(n[0]) * textWidth(text, pen.font)) / 2 +
    Math.abs(n[1]) * pen.font * (/\d\/\d/.test(text) ? 1 : 0.55) +
    6 +
    (arrows ? 9 : 0);
  if (arrows) {
    const [p, q] = [add(a, mul(n, 9)), add(b, mul(n, 9))];
    pen.arrow(mid(p, q), p, { tone: 'muted', w: 1 }, 6);
    pen.arrow(mid(p, q), q, { tone: 'muted', w: 1 }, 6);
  }
  pen.text(add(m, mul(n, gap)), text, { halo: true });
}

/** An arc between two arms, its text on the bisector and further out when the angle is narrow. */
export function angleMark(
  pen: Pen,
  at: Point,
  a: Point,
  b: Point,
  text: string,
  o: { arc?: boolean; reflex?: boolean; far?: number } = {},
) {
  const up = (p: Point) => heading(at, [p[0], 2 * at[1] - p[1]]);
  let [s, e] = [up(a), up(b)];
  if ((e - s + 360) % 360 > 180 !== (o.reflex ?? false)) [s, e] = [e, s];
  const sweep = (e - s + 360) % 360;
  const w = textWidth(text, pen.font);
  const r = Math.max(15, Math.min(22, pen.font * 1.3)) * (o.far ?? 1);
  if (o.arc !== false) pen.arc(at, r, s, s + sweep, { tone: 'accent', w: 1.75 });
  const m = ((s + sweep / 2) * Math.PI) / 180;
  // Clear of the arc, along the bisector, and between the arms.
  const past = r + 3 + (Math.abs(Math.cos(m)) * w) / 2 + Math.abs(Math.sin(m)) * pen.font * 0.5;
  const between =
    sweep >= 150
      ? 0
      : (Math.abs(Math.sin(m)) * w * 0.5 + Math.abs(Math.cos(m)) * pen.font * 0.5 + 2) /
        Math.sin((sweep * Math.PI) / 360);
  const d = Math.max(past, Math.min(between, 60));
  pen.text([at[0] + d * Math.cos(m), at[1] - d * Math.sin(m)], text, { halo: true });
}

export function rightAngle(pen: Pen, at: Point, a: Point, b: Point) {
  const u = mul(sub(a, at), 10 / (len(a, at) || 1));
  const v = mul(sub(b, at), 10 / (len(b, at) || 1));
  pen.poly([add(at, u), add(add(at, u), v), add(at, v)], { w: 1.25 });
}

export function equalMarks(pen: Pen, a: Point, b: Point, count: number) {
  const u = mul(sub(b, a), 1 / (len(a, b) || 1));
  const n: Point = [-u[1] * 5, u[0] * 5];
  for (let i = 0; i < count; i++) {
    const c = add(mid(a, b), mul(u, (i - (count - 1) / 2) * 4));
    pen.line(add(c, n), sub(c, n));
  }
}

export function parallelMarks(pen: Pen, a: Point, b: Point, count: number, where = 0.5) {
  // Both arrows of a pair point the same way, whatever order the side was named in.
  const [p, q] =
    b[0] - a[0] > 0.5 || (Math.abs(b[0] - a[0]) <= 0.5 && a[1] > b[1]) ? [a, b] : [b, a];
  const u = mul(sub(q, p), 1 / (len(p, q) || 1));
  const n: Point = [-u[1] * 4.5, u[0] * 4.5];
  for (let i = 0; i < count; i++) {
    const tip = add(add(p, mul(sub(q, p), where)), mul(u, i * 6 + 3));
    const back = sub(tip, mul(u, 7));
    pen.poly([add(back, n), tip, sub(back, n)]);
  }
}

/** "Not drawn to scale" under a figure `height` points high. Returns the new height. */
export function sketchNote(pen: Pen, height: number): number {
  pen.text([pen.o.width / 2, height + pen.font * 0.6], 'Not drawn to scale', { tone: 'muted' });
  return height + pen.font * 1.6;
}
