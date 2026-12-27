import type { Pen } from '../pen.ts';
import { num, type Point, type Scene, textWidth } from '../scene.ts';
import type { DrawnOf } from '../schema/drawn.ts';

function isPrime(n: number) {
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return n > 1;
}
type Tree = DrawnOf<'tree'>['tree'];

export const drawTree = (f: DrawnOf<'tree'>, pen: Pen): Scene =>
  f.tree.form === 'factor' ? factorTree(f.tree, pen) : outcomes(f.tree, pen);

function factorTree(t: Extract<Tree, { form: 'factor' }>, pen: Pen): Scene {
  const nodes = new Map<string, number | null>([['', t.root]]);
  for (const s of t.splits) {
    nodes.set(`${s.of}L`, s.into[0]);
    nodes.set(`${s.of}R`, s.into[1]);
  }
  const depth = Math.max(...[...nodes.keys()].map((k) => k.length));
  // The ends share the width evenly; a parent sits over the middle of its two branches.
  const ends = [...nodes.keys()].filter((k) => !nodes.has(`${k}L`)).sort();
  const step = Math.min(pen.o.width / ends.length, 72);
  const x = (k: string): number =>
    nodes.has(`${k}L`)
      ? (x(`${k}L`) + x(`${k}R`)) / 2
      : (pen.o.width - step * (ends.length - 1)) / 2 + ends.indexOf(k) * step;
  const at = (k: string): Point => [x(k), 18 + k.length * 58];
  for (const k of nodes.keys())
    if (k) pen.line([at(k.slice(0, -1))[0], at(k.slice(0, -1))[1] + 13], [at(k)[0], at(k)[1] - 16]);
  for (const [k, v] of nodes) {
    if (v === null) pen.disc(at(k), 16, { fill: 'paper', tone: 'muted' });
    else if (isPrime(v)) pen.disc(at(k), 16, { fill: 'fill1' });
    if (v !== null) pen.text(at(k), num(v), { size: pen.font + 2, weight: 500 });
  }
  return pen.scene(18 + depth * 58 + 20);
}

function outcomes(t: Extract<Tree, { form: 'outcomes' }>, pen: Pen): Scene {
  const size = pen.font + 1;
  const row = size * 3.1;
  const top = t.heads ? size * 1.8 : 6;
  const all = t.branches.flatMap((b) => b.next);
  const wide = (l: { text: string | null }[]) =>
    Math.max(0, ...l.map((b) => textWidth(b.text ?? '...', size)));
  const head = (i: number) => (t.heads?.[i] ? textWidth(t.heads[i], size) : 0);
  const [w1, w2] = [wide(t.branches), Math.max(wide(all), all.length ? head(1) : 0)];
  const span = (pen.o.width - 12 - w1 - w2 - (all.length ? 20 : 8)) / (all.length ? 2 : 1.5);
  const x1 = 6 + span;
  const x2 = x1 + w1 + 14 + span;
  // Beside the middle of its branch, on the outer side.
  const chance = (a: Point, b: Point, text: string) => {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const up = b[1] <= a[1] ? -1 : 1;
    const [nx, ny] = [Math.abs(b[1] - a[1]) / d, (b[0] - a[0]) / d];
    const gap = (nx * textWidth(text, pen.font)) / 2 + ny * pen.font * 0.5 + 4;
    pen.text(
      [
        Math.max(textWidth(text, pen.font) / 2, (a[0] + b[0]) / 2 - nx * gap),
        (a[1] + b[1]) / 2 + up * ny * gap,
      ],
      text,
    );
  };
  const rows = t.branches.map((b) => Math.max(1, b.next.length));
  const H = rows.reduce((a, b) => a + b, 0) * row;
  const start: Point = [6, top + H / 2];
  t.heads?.forEach((h, i) =>
    pen.text([(i ? x2 : x1) + 6, size * 0.8], h, { weight: 500, anchor: 'start' }),
  );
  let y = top;
  t.branches.forEach((b, i) => {
    const h = (rows[i] ?? 1) * row;
    const p: Point = [x1, y + h / 2];
    pen.line(start, p);
    if (b.chance !== undefined) chance(start, p, b.chance ?? '...');
    pen.text([x1 + 6, p[1]], b.text ?? '...', { size, weight: 500, anchor: 'start' });
    b.next.forEach((c, k) => {
      const q: Point = [x2, y + (k + 0.5) * row];
      const s: Point = [x1 + 12 + textWidth(b.text ?? '...', size), p[1]];
      pen.line(s, q);
      if (c.chance !== undefined) chance(s, q, c.chance ?? '...');
      pen.text([x2 + 6, q[1]], c.text ?? '...', { size, weight: 500, anchor: 'start' });
    });
    y += h;
  });
  pen.disc(start, 3);
  return pen.scene(top + H + 4);
}

export function drawMachine(f: DrawnOf<'machine'>, pen: Pen): Scene {
  const m = f.machine;
  const W = pen.o.width;
  const size = pen.font + 2;
  if (m.form === 'steps') {
    const [a, b] = m.reverse ? [m.output, m.input] : [m.input, m.output];
    const steps = m.reverse ? [...m.steps].reverse() : m.steps;
    const [wa, wb] = [textWidth(a, size) + 6, textWidth(b, size) + 6];
    const gap = 28;
    const box = Math.min(72, (W - wa - wb - gap * (steps.length + 1)) / steps.length);
    let x = (W - wa - wb - steps.length * box - gap * (steps.length + 1)) / 2;
    const y = 30;
    const r = 23;
    const arrow = () => {
      const [p, q]: [Point, Point] = [
        [x + 3, y],
        [x + gap - 3, y],
      ];
      if (m.reverse) pen.arrow(q, p);
      else pen.arrow(p, q);
      x += gap;
    };
    pen.text([x + wa / 2, y], a, { size, weight: 500 });
    x += wa;
    for (const s of steps) {
      arrow();
      // The books' machine: flat where a number goes in, round where it comes out.
      const [flat, round] = m.reverse ? [x + box, x] : [x, x + box];
      const d = m.reverse ? r : -r;
      pen.path(
        `M${flat} ${y - r}L${round + d} ${y - r}A${r} ${r} 0 0 ${m.reverse ? 0 : 1} ${round + d} ${y + r}L${flat} ${y + r}Z`,
        { fill: 'fill1' },
      );
      if (s) pen.text([x + box / 2 + (m.reverse ? 3 : -3), y], s, { size, weight: 500 });
      x += box;
    }
    arrow();
    pen.text([x + wb / 2, y], b, { size, weight: 500 });
    return pen.scene(y + r + 6);
  }
  const left = textWidth('output', pen.font) + 18;
  const x = (v: number) => left + ((v - m.from) / (m.to - m.from)) * (W - left - 12);
  for (const [name, y] of [
    ['input', 22],
    ['output', 112],
  ] as const) {
    pen.text([0, y], name, { anchor: 'start', tone: 'muted' });
    pen.line([left - 8, y], [W - 2, y], { w: 1.25 });
    const need = Math.max(textWidth(num(m.from), pen.font), textWidth(num(m.to), pen.font)) + 5;
    const every = Math.ceil(need / (x(m.from + 1) - x(m.from)));
    for (let v = m.from; v <= m.to; v++) {
      pen.line([x(v), y - 4], [x(v), y + 4], { w: 1.25 });
      if ((v - m.from) % every === 0) pen.text([x(v), name === 'input' ? y - 14 : y + 15], num(v));
    }
  }
  for (const [from, to] of m.arrows)
    pen.arrow([x(from), 27], [x(to), 107], { tone: 'second', w: 1.75 });
  return pen.scene(136);
}

export function drawBricks(f: DrawnOf<'bricks'>, pen: Pen): Scene {
  const n = f.rows.length;
  const w = Math.min(84, (pen.o.width - 4) / n);
  const h = pen.font * (f.rows.flat().some((t) => t && /\d\/\d/.test(t)) ? 3 : 2.4);
  f.rows.forEach((r, i) =>
    r.forEach((t, k) => {
      const x = (pen.o.width - w * r.length) / 2 + k * w;
      pen.rect(x, 2 + i * h, w, h, { fill: t === null ? 'paper' : 'fill1' });
      if (t !== null) pen.text([x + w / 2, 2 + (i + 0.5) * h], t, { weight: 500 });
    }),
  );
  return pen.scene(n * h + 4);
}
