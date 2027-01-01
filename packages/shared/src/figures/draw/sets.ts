import { bounds, polar } from '../geometry.ts';
import type { Pen } from '../pen.ts';
import { num, type Point, type Scene, textWidth, wrap } from '../scene.ts';
import { type DrawnOf, FULL } from '../schema/drawn.ts';
import { FILLS } from './charts.ts';

/** A rounded frame around `x, y, w, h`. */
function round(
  pen: Pen,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  s: Parameters<Pen['path']>[1],
) {
  const q = Math.min(r, w / 2, h / 2);
  pen.path(
    `M${x + q} ${y}L${x + w - q} ${y}A${q} ${q} 0 0 1 ${x + w} ${y + q}L${x + w} ${y + h - q}A${q} ${q} 0 0 1 ${x + w - q} ${y + h}L${x + q} ${y + h}A${q} ${q} 0 0 1 ${x} ${y + h - q}L${x} ${y + q}A${q} ${q} 0 0 1 ${x + q} ${y}Z`,
    s,
  );
}

/** Bars cut into parts, all to one scale: shares, ratios, 100% beside 120%. */
export function drawStrips(f: DrawnOf<'strips'>, pen: Pen): Scene {
  const size = pen.font;
  const h = Math.max(34, size * 2.2);
  let y = 4;
  for (const s of f.strips) {
    if (s.name) {
      pen.text([1, y + size * 0.7], s.name, { anchor: 'start', weight: 500 });
      y += size * 1.6;
    }
    let x = 1;
    for (const p of s.parts) {
      const w = (p.width / FULL) * (pen.o.width - 2);
      pen.rect(x, y, w, h, {
        fill: p.fill === 'shaded' ? 'fill3' : p.fill === 'second' ? 'fill2' : 'paper',
      });
      if (p.text) pen.text([x + w / 2, y + h / 2], p.text, { weight: 500 });
      x += w;
    }
    y += h + 12;
  }
  return pen.scene(y - 6);
}

type Pattern = DrawnOf<'pattern'>['pattern'];
/** The size of pattern `i` in cells, and how to draw it with its corner at `x, y`. */
function piece(
  p: Pattern,
  i: number,
  pen: Pen,
): { w: number; h: number; draw: (x: number, y: number, c: number) => void } {
  if (p.form === 'tiles') {
    const rows = p.patterns[i] ?? [];
    return {
      w: Math.max(...rows.map((r) => r.length)),
      h: rows.length,
      draw: (x, y, c) =>
        rows.forEach((r, j) =>
          [...r].forEach((ch, k) => {
            if (ch === '.') return;
            const fill = ch === 'a' ? 'fill3' : ch === 'b' ? 'fill2' : 'paper';
            if (p.shape === 'circle')
              pen.disc([x + (k + 0.5) * c, y + (j + 0.5) * c], c * 0.4, { fill, w: 1.25 });
            else pen.rect(x + k * c, y + j * c, c, c, { fill, w: 1.25 });
          }),
        ),
    };
  }
  // Shapes of matchsticks in a row, each sharing one side with the next.
  const n = p.counts[i] ?? 1;
  const tri = p.sides === 3;
  const hex = p.sides === 6;
  const unit: Point[] = tri
    ? [[0, 0], [1, 0], polar([0, 0], 1, 60)]
    : p.sides === 4
      ? [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ]
      : [0, 1, 2, 3, 4, 5].map((k) => polar([0, 0], 1, 30 + 60 * k));
  const step = tri ? 0.5 : hex ? Math.sqrt(3) : 1;
  const shapes = Array.from({ length: n }, (_, k) =>
    unit.map((q): Point => [q[0] + k * step, tri && k % 2 ? Math.sqrt(3) / 2 - q[1] : q[1]]),
  );
  const b = bounds(shapes.flat());
  return {
    w: b.x1 - b.x0,
    h: b.y1 - b.y0,
    draw: (x, y, c) => {
      const to = (q: Point): Point => [x + (q[0] - b.x0) * c, y + (b.y1 - q[1]) * c];
      for (const s of shapes) pen.shape(s.map(to), { w: 2.25 });
      for (const s of shapes) for (const q of s) pen.disc(to(q), 2.75);
    },
  };
}

/** Pattern 1, Pattern 2, Pattern 3, all to one scale, over as many rows as they need. */
export function drawPattern(f: DrawnOf<'pattern'>, pen: Pen): Scene {
  const p = f.pattern;
  const count = p.form === 'tiles' ? p.patterns.length : p.counts.length;
  const all = Array.from({ length: count }, (_, i) => piece(p, i, pen));
  const names = all.map((_, i) => `Pattern ${num(f.first + i)}`);
  const gap = 18;
  // The dots at the ends of the sticks stand out by their radius, so the row keeps 3 on each side.
  const room = pen.o.width - 6;
  const label = textWidth(names.at(-1) ?? '', pen.font);
  const least = p.form === 'tiles' ? 17 : 24;
  const cell = Math.min(26, room / Math.max(...all.map((a) => a.w)));
  const fits = (c: number) =>
    all.reduce((t, a) => t + Math.max(a.w * c, label), 0) + gap * (count - 1) <= room;
  let c = cell;
  while (c > least && !fits(c)) c -= 0.5;
  const rows: number[][] = [[]];
  let used = 0;
  all.forEach((a, i) => {
    const w = Math.max(a.w * c, label);
    if (used > 0 && used + w > room) {
      rows.push([]);
      used = 0;
    }
    rows.at(-1)?.push(i);
    used += w + gap;
  });
  let y = 6;
  for (const r of rows) {
    const widths = r.map((i) => Math.max((all[i]?.w ?? 0) * c, label));
    const h = Math.max(...r.map((i) => (all[i]?.h ?? 0) * c));
    let x = (pen.o.width - widths.reduce((a, b) => a + b, 0) - gap * (r.length - 1)) / 2;
    r.forEach((i, k) => {
      const a = all[i];
      const w = widths[k] ?? 0;
      if (!a) return;
      a.draw(x + (w - a.w * c) / 2, y + h - a.h * c, c);
      pen.text([x + w / 2, y + h + 6 + pen.font * 0.8], names[i] ?? '', { tone: 'muted' });
      x += w + gap;
    });
    y += h + pen.font * 1.6 + 20;
  }
  return pen.scene(y - 10);
}

/** All outcomes of two things, the first along the bottom and the second up the side. */
export function drawOutcomes(f: DrawnOf<'outcomes'>, pen: Pen): Scene {
  const size = pen.font;
  const lines = f.up_label ? 1 : 0;
  // The side label may be longer than a low grid is high; it is centred on it all the same.
  const left = lines * size * 1.3 + Math.max(...f.up.map((t) => textWidth(t, size))) + 12;
  const cell = Math.min(36, (pen.o.width - left - 6) / f.across.length);
  const x0 = left + (pen.o.width - left - 6 - cell * f.across.length) / 2;
  const h = cell * f.up.length;
  const at = (i: number, j: number): Point => [x0 + (i + 0.5) * cell, 6 + h - (j + 0.5) * cell];
  for (const l of f.loops) {
    // One loop holds a straight or slanting run, or a block: it is drawn from the first to the last.
    const [a, b] = [at(l.from[0], l.from[1]), at(l.to[0], l.to[1])];
    const r = cell * 0.4;
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (a[0] === b[0] || a[1] === b[1] || !l.slant)
      round(
        pen,
        Math.min(a[0], b[0]) - r,
        Math.min(a[1], b[1]) - r,
        Math.abs(b[0] - a[0]) + 2 * r,
        Math.abs(b[1] - a[1]) + 2 * r,
        r,
        { tone: 'accent', w: 2 },
      );
    else {
      const n: Point = [(-(b[1] - a[1]) / d) * r, ((b[0] - a[0]) / d) * r];
      pen.path(
        `M${a[0] + n[0]} ${a[1] + n[1]}A${r} ${r} 0 0 1 ${a[0] - n[0]} ${a[1] - n[1]}L${b[0] - n[0]} ${b[1] - n[1]}A${r} ${r} 0 0 1 ${b[0] + n[0]} ${b[1] + n[1]}Z`,
        { tone: 'accent', w: 2 },
      );
    }
  }
  f.across.forEach((t, i) =>
    f.up.forEach((u, j) => {
      const [x, y] = at(i, j);
      if (f.show === 'cross') {
        pen.line([x - 4, y - 4], [x + 4, y + 4], { w: 1.75 });
        pen.line([x - 4, y + 4], [x + 4, y - 4], { w: 1.75 });
      } else
        pen.text(
          [x, y],
          f.show === 'pair'
            ? `${t}${u}`
            : num(f.show === 'sum' ? Number(t) + Number(u) : Number(t) * Number(u)),
        );
    }),
  );
  pen.line([x0, 6], [x0, 6 + h]);
  pen.line([x0, 6 + h], [x0 + cell * f.across.length, 6 + h]);
  f.across.forEach((t, i) => pen.text([at(i, 0)[0], 6 + h + size], t, { weight: 500 }));
  f.up.forEach((t, j) => pen.text([x0 - 7, at(0, j)[1]], t, { weight: 500, anchor: 'end' }));
  if (f.up_label)
    pen.text([x0 - left + size * 0.65, 6 + h / 2], f.up_label, { turn: -90, tone: 'muted' });
  if (f.across_label)
    pen.text([x0 + (cell * f.across.length) / 2, 6 + h + size * 2.4], f.across_label, {
      tone: 'muted',
    });
  return pen.scene(6 + h + size * (f.across_label ? 3.2 : 1.8));
}

/** Names in rows, each joined to the ones below it: a family of shapes, a chart of questions. */
export function drawFamily(f: DrawnOf<'family'>, pen: Pen): Scene {
  const gap = 10;
  // The text gets smaller only when the longest word would not fit in its box.
  const size = Math.min(
    pen.font,
    ...f.rows.flatMap((r) =>
      r.flatMap((t) =>
        (t ?? '')
          .split(' ')
          .map(
            (w) =>
              (pen.font * ((pen.o.width - 2 - gap * (r.length - 1)) / r.length - 6)) /
              Math.max(1, textWidth(w, pen.font)),
          ),
      ),
    ),
  );
  const place = new Map<string, { x: number; top: number; bottom: number }>();
  let y = 2;
  for (const row of f.rows) {
    const w = (pen.o.width - 2 - gap * (row.length - 1)) / row.length;
    const box = Math.min(w, 150);
    const texts = row.map((t) => wrap(t ?? '', size, box - 6));
    const h = Math.max(...texts.map((t) => t.length)) * size * 1.3 + 14;
    row.forEach((t, i) => {
      if (t === null) return;
      const x = 1 + i * (w + gap) + w / 2;
      place.set(t, { x, top: y, bottom: y + h });
      round(pen, x - box / 2, y, box, h, 10, { fill: 'fill1', w: 1.5 });
      const l = texts[i] ?? [];
      l.forEach((s, k) =>
        pen.text([x, y + h / 2 + (k - (l.length - 1) / 2) * size * 1.3], s, { weight: 500, size }),
      );
    });
    y += h + 38;
  }
  for (const l of f.links) {
    const [a, b] = [place.get(l.from), place.get(l.to)];
    if (!a || !b) continue;
    pen.arrow([a.x, a.bottom], [b.x, b.top - 1], { w: 1.5 }, 6);
    if (l.text) pen.text([(a.x + b.x) / 2, (a.bottom + b.top) / 2], l.text, { halo: true });
  }
  return pen.scene(y - 36);
}

/** Sets, each inside the one before it, with the numbers that belong in each ring. */
export function drawVenn(f: DrawnOf<'venn'>, pen: Pen): Scene {
  const size = pen.font;
  const pad = 9;
  const n = f.sets.length;
  // Each number stands on its own, well apart: "-9  -1" must not read as a subtraction.
  const slot = (s: { items: string[] }) =>
    Math.max(0, ...s.items.map((t) => textWidth(t, size))) + size * 1.6;
  const perRow = f.sets.map((s, i) =>
    Math.max(1, Math.floor((pen.o.width - 2 - 2 * pad * (i + 2)) / slot(s))),
  );
  const rowH = size * (f.sets.some((s) => s.items.some((t) => t.includes('/'))) ? 2.3 : 1.7);
  const band = (i: number) =>
    size * 2 + Math.ceil((f.sets[i]?.items.length ?? 0) / (perRow[i] ?? 1)) * rowH;
  let y = 1;
  let height = f.sets.reduce((t, _, i) => t + band(i) + pad, 0) + 2;
  f.sets.forEach((s, i) => {
    const x = 1 + i * pad;
    round(pen, x, y, pen.o.width - 2 * x, height, 20, {
      fill: FILLS[(n - i) % 2 ? 4 : 5] ?? 'paper',
      w: 1.5,
    });
    pen.text([x + 14, y + size * 1.2], s.name, { weight: 500, anchor: 'start' });
    const per = perRow[i] ?? 1;
    s.items.forEach((t, k) => {
      const inRow = Math.min(per, s.items.length - Math.floor(k / per) * per);
      pen.text(
        [
          pen.o.width / 2 + ((k % per) - (inRow - 1) / 2) * slot(s),
          y + size * 2 + (Math.floor(k / per) + 0.5) * rowH,
        ],
        t,
      );
    });
    y += band(i);
    height -= band(i) + pad;
  });
  return pen.scene(y + n * pad + 4);
}
