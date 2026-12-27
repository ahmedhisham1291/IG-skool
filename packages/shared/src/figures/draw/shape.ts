import { add, bounds, len, mid, mul, polar, sub } from '../geometry.ts';
import {
  angleMark,
  equalMarks,
  parallelMarks,
  rightAngle,
  sideLabel,
  sketchNote,
} from '../marks.ts';
import type { Pen } from '../pen.ts';
import { type Point, type Scene, textWidth } from '../scene.ts';
import type { DrawnOf } from '../schema/drawn.ts';

type F = DrawnOf<'shape'>;
type Side = readonly [string, string];
const SPAN = { circle: 360, semicircle: 180, quarter: 90 } as const;

/** Every point that must fit in the frame: corners, names and the rims of circles. */
function outline(f: F): Point[] {
  return [
    ...Object.values(f.at),
    ...f.parts.flatMap((p): Point[] =>
      'points' in p
        ? p.points
        : Array.from({ length: SPAN[p.shape] / 15 + 1 }, (_, i) =>
            polar(p.centre, p.radius, 15 * i + p.turn),
          ),
    ),
  ];
}

export function drawShape(f: F, pen: Pen): Scene {
  const size = pen.font;
  const at = (n: string): Point => f.at[n] ?? [0, 0];
  const b = bounds(outline(f));
  // Room at the sides only for the labels that stand beside a steep side.
  const steep = ([p, q]: Side) => Math.abs(at(q)[1] - at(p)[1]) > 0.35 * len(at(p), at(q));
  const room = f.lengths
    .filter((l) => steep(l.of))
    .map((l) => textWidth(l.text, size) + (l.arrows ? 22 : 12));
  const side = Math.max(24, ...room);
  const tall = Math.min(205, pen.o.width * 0.75);
  const k = Math.min((pen.o.width - 2 * side) / (b.x1 - b.x0 || 1), tall / (b.y1 - b.y0 || 1));
  const pad = size * (f.lengths.some((l) => l.arrows) ? 2.4 : 1.8);
  const X = (pen.o.width - (b.x1 - b.x0) * k) / 2;
  const to = (q: Point): Point => [X + (q[0] - b.x0) * k, pad + (b.y1 - q[1]) * k];
  const S = (n: string) => to(at(n));
  const E = ([p, q]: Side): [Point, Point] => [S(p), S(q)];
  const centre = to([(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2]);

  for (const p of f.parts) {
    const fill = p.fill === 'shaded' ? 'fill1' : p.fill === 'cut' ? 'paper' : 'none';
    const style = { fill, w: 1.75 } as const;
    if ('points' in p) pen.shape(p.points.map(to), style);
    else if (p.shape === 'circle') pen.disc(to(p.centre), p.radius * k, style);
    else {
      const close = p.shape === 'semicircle' ? 'chord' : 'pie';
      pen.arc(to(p.centre), p.radius * k, p.turn, p.turn + SPAN[p.shape], style, close);
    }
  }
  for (const l of f.lines)
    pen.line(S(l.from), S(l.to), l.dashed ? { w: 1.25, dash: '5 4' } : { w: 1.75 });
  for (const r of f.round) drawRound(f, r, pen, to);
  for (const h of f.heights) drawHeight(h, pen, S(h.from), to(h.foot), E(h.to));
  f.equal.forEach((g, i) => g.forEach((s) => equalMarks(pen, ...E(s), i + 1)));
  f.parallel.forEach((g, i) => g.forEach((s) => parallelMarks(pen, ...E(s), i + 1)));
  for (const a of f.angles) {
    const [x, y, z] = a.at.map(S);
    if (!x || !y || !z) continue;
    if (a.right) rightAngle(pen, y, x, z);
    if (a.text !== undefined) angleMark(pen, y, x, z, a.text, { arc: !a.right });
  }
  for (const l of f.lengths) sideLabel(pen, ...E(l.of), centre, l.text, l.arrows);
  for (const n of f.names) {
    const p = S(n);
    const d = len(p, centre) || 1;
    const out =
      d < 4 ? ([-size * 0.7, -size * 0.7] as const) : mul(sub(p, centre), (size * 0.85) / d);
    pen.text(add(p, out), n, { weight: 500, halo: true });
  }
  const bottom = pad * 2 + (b.y1 - b.y0) * k;
  return pen.scene(f.sketch ? sketchNote(pen, bottom) : bottom);
}

function drawHeight(
  h: F['heights'][number],
  pen: Pen,
  top: Point,
  foot: Point,
  [a, c]: [Point, Point],
) {
  const dashed = { w: 1.25, dash: '5 4' };
  // A height that falls outside its side meets the side made longer.
  if (len(a, foot) + len(foot, c) - len(a, c) > 0.5)
    pen.line(len(a, foot) < len(c, foot) ? a : c, foot, dashed);
  pen.line(top, foot, dashed);
  rightAngle(pen, foot, top, len(a, foot) > len(c, foot) ? a : c);
  const m = mid(top, foot);
  const flat = Math.abs(top[0] - foot[0]) > Math.abs(top[1] - foot[1]);
  const at: Point = flat
    ? [m[0], m[1] - pen.font * 0.9]
    : [m[0] + textWidth(h.text, pen.font) / 2 + 7, m[1]];
  pen.text(at, h.text, { halo: true });
}

function drawRound(f: F, r: F['round'][number], pen: Pen, to: (q: Point) => Point) {
  const p = f.parts[r.part];
  if (!p || 'points' in p) return;
  const o = p.centre;
  if (p.shape !== 'circle') {
    // The straight side is the radius or the diameter: label it from outside with arrows.
    const a = polar(o, p.radius, p.turn);
    const b = r.show === 'diameter' ? polar(o, p.radius, p.turn + 180) : o;
    const inside = to(polar(o, p.radius / 2, p.turn + SPAN[p.shape] / 2));
    sideLabel(pen, to(a), to(b), inside, r.text, true);
    return;
  }
  const a = r.show === 'radius' ? o : polar(o, p.radius, 180);
  const b = polar(o, p.radius, 0);
  pen.line(to(a), to(b), { w: 1.25 });
  pen.disc(to(o), 2.5);
  pen.text(add(mid(to(a), to(b)), [0, -pen.font * 0.8]), r.text, { halo: true });
}
