import { add, angleAt, bounds, foot, heading, len, mid, mul, polar, sub } from '../geometry.ts';
import { angleMark, equalMarks, parallelMarks, rightAngle, sideLabel } from '../marks.ts';
import { num, type Pen, type Point, type Scene, textWidth } from '../scene.ts';
import type { FigureOf } from '../schema.ts';

type F = FigureOf<'shape'>;
type Part = F['parts'][number];
type Points = Map<string, Point>;
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** The corners of a part before it is placed, anticlockwise from its lower left corner. */
export function corners(p: Part): Point[] {
  switch (p.shape) {
    case 'triangle': {
      const g = p.given;
      if ('sides' in g) {
        const [c, a, b] = g.sides; // AB, BC, CA
        const x = (b * b + c * c - a * a) / (2 * c);
        return [[0, 0], [c, 0], [x, Math.sqrt(Math.max(0, b * b - x * x))]];
      }
      if ('apex' in g) return [[0, 0], [g.base, 0], [g.apex, g.height]];
      const side = 'left_side' in g ? g.left_side : (g.base * Math.sin((g.right_angle * Math.PI) / 180)) / Math.sin(((g.left_angle + g.right_angle) * Math.PI) / 180);
      return [[0, 0], [g.base, 0], polar([0, 0], side, g.left_angle)];
    }
    case 'rectangle': return [[0, 0], [p.width, 0], [p.width, p.height], [0, p.height]];
    case 'parallelogram': return [[0, 0], [p.base, 0], [p.base + p.shift, p.height], [p.shift, p.height]];
    case 'trapezium': return [[0, 0], [p.base, 0], [p.shift + p.top, p.height], [p.shift, p.height]];
    case 'kite': return [[0, 0], [p.width / 2, p.down], [0, p.down + p.up], [-p.width / 2, p.down]];
    case 'regular': {
      const out: Point[] = [[0, 0]];
      for (let i = 0; i < p.sides - 1; i++) out.push(polar(out.at(-1) ?? [0, 0], p.side, (i * 360) / p.sides));
      return out;
    }
    case 'polygon': return [...p.points];
    default: return [];
  }
}

const placed = (p: Part): Point[] => corners(p).map((q) => {
  const r = Math.hypot(q[0], q[1]);
  return add(p.at ?? [0, 0], r === 0 ? q : polar([0, 0], r, heading([0, 0], q) + (p.turn ?? 0)));
});

const get = (m: Points, k: string): Point => {
  const p = m.get(k);
  if (!p) throw new Error(`No corner ${k}`);
  return p;
};
const ends = (m: Points, s: string): [Point, Point] => { const [a, b] = s.match(/[A-Z]['′]?/g) ?? []; return [get(m, a ?? ''), get(m, b ?? '')]; };

/** Every named point of the figure, in its own units. */
export function namedPoints(f: F): Points {
  const at: Points = new Map();
  let next = 0;
  for (const p of f.parts) {
    const c = placed(p);
    c.forEach((q, i) => { const n = p.names ? p.names[i] : LETTERS[next + i]; if (n && !at.has(n)) at.set(n, q); });
    if (!p.names) next += c.length;
  }
  for (const e of f.points) {
    if ('on' in e) { const [a, b] = ends(at, e.on); at.set(e.name, add(a, mul(sub(b, a), e.ratio))); continue; }
    const p = f.parts[e.circle];
    if (p && 'radius' in p) at.set(e.name, e.angle === null ? (p.at ?? [0, 0]) : polar(p.at ?? [0, 0], p.radius, e.angle));
  }
  return at;
}

const measured = (v: number, f: F, decimals = 1) => `${num(Math.round(v * 10 ** decimals) / 10 ** decimals)}${f.unit ? ` ${f.unit}` : ''}`;
const SPAN = { circle: [0, 360], semicircle: [0, 180], quarter: [0, 90] } as const;

export function drawShape(f: F, pen: Pen): Scene {
  const pts = namedPoints(f);
  const size = pen.font;
  // A sketch is stretched one way, so that nothing on it can be measured (ADR 0131).
  const sx = f.scale === 'sketch' ? 1.22 : 1;
  const all: Point[] = [...pts.values(), ...f.parts.flatMap(placed)];
  for (const p of f.parts) if ('radius' in p) {
    const [a0, a1] = SPAN[p.shape];
    for (let a: number = a0; a <= a1; a += 15) all.push(polar(p.at ?? [0, 0], p.radius, a + (p.turn ?? 0)));
  }
  const b = bounds(all.map((q): Point => [q[0] * sx, q[1]]));
  // Room at the sides only for the labels that stand beside a steep side.
  const steep = (s: string) => { const [p, q] = ends(pts, s); return Math.abs(q[1] - p[1]) > 0.35 * len(p, q); };
  const side = Math.max(24, ...f.lengths.filter((l) => steep(l.of)).map((l) => textWidth(l.text ?? measured(len(...ends(pts, l.of)), f, l.decimals), size) + (l.arrows ? 22 : 12)));
  const k = Math.min((pen.o.width - 2 * side) / (b.x1 - b.x0), Math.min(205, pen.o.width * 0.75) / (b.y1 - b.y0));
  const pad = size * (f.lengths.some((l) => l.arrows) ? 2.4 : 1.8);
  const X = (pen.o.width - (b.x1 - b.x0) * k) / 2;
  const to = (q: Point): Point => [X + (q[0] * sx - b.x0) * k, pad + (b.y1 - q[1]) * k];
  const S = (n: string) => to(get(pts, n));
  const E = (s: string) => ends(pts, s).map(to) as [Point, Point];
  const centre = to([(b.x0 + b.x1) / 2 / sx, (b.y0 + b.y1) / 2]);

  for (const p of f.parts) {
    const style = { fill: p.fill === 'shaded' ? 'fill1' : p.fill === 'cut' ? 'paper' : 'none', w: 1.75 } as const;
    if (!('radius' in p)) pen.shape(placed(p).map(to), style);
    else if (p.shape === 'circle') pen.disc(to(p.at ?? [0, 0]), p.radius * k, style);
    else { const t = p.turn ?? 0; pen.arc(to(p.at ?? [0, 0]), p.radius * k, t, t + SPAN[p.shape][1], style, p.shape === 'semicircle' ? 'chord' : 'pie'); }
  }
  for (const l of f.lines) pen.line(S(l.from), S(l.to), l.dashed ? { w: 1.25, dash: '5 4' } : { w: 1.75 });
  for (const r of f.round) drawRound(f, r, pen, to);
  for (const h of f.heights) {
    const p = get(pts, h.from);
    const [a, c] = ends(pts, h.to);
    const q = foot(p, a, c);
    // A height that falls outside its side meets the side made longer.
    if (len(a, q) + len(q, c) - len(a, c) > 1e-6) pen.line(to(len(a, q) < len(c, q) ? a : c), to(q), { w: 1.25, dash: '5 4' });
    pen.line(to(p), to(q), { w: 1.25, dash: '5 4' });
    rightAngle(pen, to(q), to(p), to(len(a, q) > len(c, q) ? a : c));
    const text = h.text ?? measured(len(p, q), f);
    const m = mid(to(p), to(q));
    pen.text([m[0] + textWidth(text, size) / 2 + 7, m[1]], text, { halo: true });
  }
  f.equal.forEach((g, i) => g.forEach((s) => equalMarks(pen, ...E(s), i + 1)));
  f.parallel.forEach((g, i) => g.forEach((s) => parallelMarks(pen, ...E(s), i + 1)));
  for (const a of f.angles) {
    const [x, y, z] = [...a.at].map((n) => get(pts, n)) as [Point, Point, Point];
    if (a.right) rightAngle(pen, to(y), to(x), to(z));
    if (!a.right || a.text) angleMark(pen, to(y), to(x), to(z), a.text ?? `${num(Math.round(angleAt(x, y, z) * 10) / 10)}°`, { arc: !a.right });
  }
  for (const l of f.lengths) sideLabel(pen, ...E(l.of), centre, l.text ?? measured(len(...ends(pts, l.of)), f, l.decimals), l.arrows);
  if (f.names_shown) for (const [n, q] of pts) {
    const p = to(q);
    const d = len(p, centre) || 1;
    pen.text(add(p, d < 4 ? [-size * 0.7, -size * 0.7] : mul(sub(p, centre), (size * 0.85) / d)), n, { weight: 500, halo: true });
  }
  let bottom = pad * 2 + (b.y1 - b.y0) * k;
  if (f.scale === 'sketch') { pen.text([pen.o.width / 2, bottom + size * 0.5], 'Not drawn to scale', { tone: 'muted' }); bottom += size * 1.4; }
  return pen.scene(bottom);
}

function drawRound(f: F, r: F['round'][number], pen: Pen, to: (q: Point) => Point) {
  const p = f.parts[r.part];
  if (!p || !('radius' in p)) return;
  const o = p.at ?? [0, 0];
  const t = p.turn ?? 0;
  const text = r.text ?? measured(p.radius * (r.show === 'radius' ? 1 : 2), f);
  if (p.shape !== 'circle') {
    // The straight side is the radius or the diameter: label it from outside with arrows.
    const a = polar(o, p.radius, t);
    const b = r.show === 'diameter' ? polar(o, p.radius, t + 180) : o;
    sideLabel(pen, to(a), to(b), to(polar(o, p.radius / 2, t + SPAN[p.shape][1] / 2)), text, true);
    return;
  }
  const a = r.show === 'radius' ? o : polar(o, p.radius, 180);
  const b = polar(o, p.radius, 0);
  pen.line(to(a), to(b), { w: 1.25 });
  pen.disc(to(o), 2.5);
  pen.text(add(mid(to(a), to(b)), [0, -pen.font * 0.8]), text, { halo: true });
}
