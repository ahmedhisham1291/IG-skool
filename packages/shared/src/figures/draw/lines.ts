import { clearest, heading, polar } from '../geometry.ts';
import { angleMark, parallelMarks } from '../marks.ts';
import { num, type Pen, type Point, type Scene, textWidth } from '../scene.ts';
import type { FigureOf } from '../schema.ts';

type F = FigureOf<'lines'>;

function finish(pen: Pen, height: number, sketch: boolean): Scene {
  if (!sketch) return pen.scene(height);
  pen.text([pen.o.width / 2, height + pen.font * 0.6], 'Not drawn to scale', { tone: 'muted' });
  return pen.scene(height + pen.font * 1.6);
}
const away = (c: Point, r: number, a: number): Point => { const p = polar([0, 0], r, a); return [c[0] + p[0], c[1] - p[1]]; };

export function drawLines(f: F, pen: Pen): Scene {
  return f.figure.form === 'point' ? atPoint(f.figure, f.scale === 'sketch', pen) : crossing(f.figure, f.scale === 'sketch', pen);
}

/** A few degrees from the largest free angle to the smallest, keeping the total and any 90°. */
function sketched(a: number[]): number[] {
  const free = a.map((v, i) => ({ v, i })).filter((x) => x.v !== 90 && x.v !== 180).sort((x, y) => x.v - y.v);
  const [small, big] = [free[0], free.at(-1)];
  if (!small || !big || small.i === big.i) return a;
  return a.map((v, i) => (i === big.i ? v - 12 : i === small.i ? v + 12 : v));
}

function atPoint(g: Extract<F['figure'], { form: 'point' }>, sketch: boolean, pen: Pen): Scene {
  const true_ = g.angles.map((a) => a.size);
  const full = true_.reduce((t, a) => t + a, 0) > 200;
  const sizes = sketch ? sketched(true_) : true_;
  const c: Point = [pen.o.width / 2, full ? 98 : 104];
  const R = Math.min(94, pen.o.width * 0.42);
  let a = 180;
  g.angles.forEach((x, i) => {
    const s = sizes[i] ?? 0;
    const [p, q] = [away(c, R, a), away(c, R, a - s)];
    pen.line(c, p, { w: 1.75 });
    pen.line(c, q, { w: 1.75 });
    angleMark(pen, c, p, q, x.text ?? `${num(x.size)}°`, { reflex: s > 180, far: i % 2 ? 1.25 : 1 });
    a -= s;
  });
  return finish(pen, full ? 200 : 118, sketch);
}

function crossing(g: Extract<F['figure'], { form: 'parallel' | 'cross' }>, sketch: boolean, pen: Pen): Scene {
  // On a sketch the drawn angle moves 11° from the true one but stays on its side of 90°.
  const move = (v: number) => (v < 58 || (v > 90 && v < 122) ? v + 11 : v - 11);
  const A = sketch && g.angle !== 90 ? move(g.angle) : g.angle;
  const count = g.form === 'parallel' ? g.count : 1;
  const gap = 84;
  const half = Math.min(pen.o.width / 2 - 8, 138);
  const reach = 42 / Math.sin((A * Math.PI) / 180);
  // Everything is placed around the middle of the figure and then turned as one piece.
  const T = g.turn;
  const spin = (x: number, y: number): Point => { const p = polar([0, 0], Math.hypot(x, y), heading([0, 0], [x, y]) + T); return p; };
  const cross = (i: number): [number, number] => { const y = ((count - 1) / 2 - i) * gap; return [y / Math.tan((A * Math.PI) / 180), y]; };
  const cut = T === 0 ? half : Math.min(half, 92 + 12 * count);
  const rows = Array.from({ length: count }, (_, i): [Point, Point] => { const [x, y] = cross(i); return T === 0 ? [spin(-half, y), spin(half, y)] : [spin(x - cut, y), spin(x + cut, y)]; });
  const [t0, t1] = [cross(0), cross(count - 1)];
  const u = polar([0, 0], reach, A);
  const through: [Point, Point] = [spin(t0[0] + u[0], t0[1] + u[1]), spin(t1[0] - u[0], t1[1] - u[1])];
  const all = [...rows.flat(), ...through];
  const [lo, hi] = [Math.min(...all.map((p) => p[1])), Math.max(...all.map((p) => p[1]))];
  const [xl, xr] = [Math.min(...all.map((p) => p[0])), Math.max(...all.map((p) => p[0]))];
  const k = Math.min(1, (pen.o.width - 8) / (xr - xl));
  const to = (p: Point): Point => [pen.o.width / 2 + (p[0] - (xl + xr) / 2) * k, 6 + (hi - p[1]) * k];
  for (const [l, r] of rows) {
    pen.line(to(l), to(r), { w: 1.75 });
    if (count > 1) parallelMarks(pen, to(l), to(r), 1, 0.88);
  }
  pen.line(to(through[0]), to(through[1]), { w: 1.75 });
  const arms = { above_right: [0, A], above_left: [A, 180], below_left: [180, 180 + A], below_right: [180 + A, 360] } as const;
  for (const l of g.labels) {
    const at = to(spin(...cross(('line' in l ? l.line : 1) - 1)));
    const [a, b] = arms[l.spot];
    const size = l.spot === 'above_right' || l.spot === 'below_left' ? g.angle : 180 - g.angle;
    angleMark(pen, at, away(at, 50, a + T), away(at, 50, b + T), l.text ?? `${num(size)}°`);
  }
  return finish(pen, 12 + (hi - lo) * k, sketch);
}

export function drawBearings(f: FigureOf<'bearings'>, pen: Pen): Scene {
  // A sketch turns every leg a little more than it should.
  const turn = f.scale === 'sketch' ? 9 : 0;
  const at = new Map<string, Point>([[f.start, [0, 0]]]);
  for (const l of f.legs) {
    const s = at.get(l.from);
    if (s && !at.has(l.to)) at.set(l.to, polar(s, l.distance, 90 - l.bearing - (l.bearing % 90 === 0 ? 0 : turn)));
  }
  const [xs, ys] = [[...at.values()].map((p) => p[0]), [...at.values()].map((p) => p[1])];
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const W = pen.o.width;
  const N = 52;
  const top = N + pen.font * 1.6;
  const side = Math.min(W * 0.2, Math.max(...[...at.keys()].map((n) => textWidth(n, pen.font))) + 14);
  const k = Math.min((W - 2 * side) / Math.max(x1 - x0, 1e-6), 165 / Math.max(y1 - y0, 1e-6), 150 / Math.max(...f.legs.map((l) => l.distance)));
  const S = (n: string): Point => { const p = at.get(n) ?? [0, 0]; return [(W - (x1 - x0) * k) / 2 + (p[0] - x0) * k, top + (y1 - p[1]) * k]; };
  for (const l of f.legs) {
    const [a, b] = [S(l.from), S(l.to)];
    pen.line(a, b, { w: 1.75 });
    if (!l.show_distance) continue;
    const t = `${num(l.distance)}${f.unit ? ` ${f.unit}` : ''}`;
    const h = (heading(a, b) * Math.PI) / 180;
    const [nx, ny] = [-Math.sin(h), Math.cos(h)];
    // On the outer side of the journey; a single leg is labelled below.
    const m: Point = [(a[0] + b[0]) / 2 - W / 2, (a[1] + b[1]) / 2 - top - ((y1 - y0) * k) / 2];
    const out = f.legs.length > 1 ? nx * m[0] + ny * m[1] : ny;
    const s = out < 0 ? -1 : 1;
    const d = Math.abs(nx) * textWidth(t, pen.font) * 0.5 + Math.abs(ny) * pen.font * 0.5 + 6;
    pen.text([(a[0] + b[0]) / 2 + s * nx * d, (a[1] + b[1]) / 2 + s * ny * d], t, { halo: true });
  }
  for (const [a, b] of f.join) pen.line(S(a), S(b), { w: 1.25, dash: '5 4' });
  for (const n of f.north) {
    const p = S(n);
    pen.arrow(p, [p[0], p[1] - N], { w: 1.25, tone: 'muted' });
    pen.text([p[0], p[1] - N - pen.font * 0.75], 'N', { tone: 'muted' });
  }
  for (const a of f.angles) {
    const [p, q] = [S(a.at), S(a.to)];
    const b = (450 - heading([0, 0], [q[0] - p[0], p[1] - q[1]])) % 360;
    const true_ = f.legs.find((l) => l.from === a.at && l.to === a.to)?.bearing ?? b;
    const text = a.text ?? `${String(Math.round(true_)).padStart(3, '0')}°`;
    pen.arc(p, 20, 90, 90 - b, { tone: 'accent', w: 1.75 });
    const m = ((90 - b / 2) * Math.PI) / 180;
    const d = 23 + (Math.abs(Math.cos(m)) * textWidth(text, pen.font)) / 2 + Math.abs(Math.sin(m)) * pen.font * 0.5;
    pen.text([p[0] + d * Math.cos(m), p[1] - d * Math.sin(m)], text, { halo: true });
  }
  for (const n of at.keys()) {
    const p = S(n);
    pen.disc(p, 3.5);
    const dir = (m: string) => { const q = S(m); return heading([p[0], -p[1]], [q[0], -q[1]]); };
    const used = [...f.legs.map((l) => [l.from, l.to]), ...f.join].flatMap(([a, b]) => (a === n && b ? [dir(b)] : b === n && a ? [dir(a)] : []));
    if (f.north.includes(n)) used.push(90);
    for (const a of f.angles) if (a.at === n) used.push(90 - ((450 - dir(a.to)) % 360) / 2);
    pen.beside(p, n, clearest(used), 6);
  }
  return finish(pen, top + (y1 - y0) * k + pen.font * 1.8, f.scale === 'sketch');
}
