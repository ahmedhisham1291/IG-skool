import { title } from '../axes.ts';
import type { Pen } from '../pen.ts';
import { num, type Point, type Scene, textWidth, wrap } from '../scene.ts';
import type { DrawnOf } from '../schema/drawn.ts';

export function drawTable(f: DrawnOf<'table'>, pen: Pen): Scene {
  const top = title(pen, f.title);
  const size = pen.font;
  const cols = Array.from({ length: f.rows[0]?.length ?? 1 }, (_, c) =>
    f.rows.map((r) => r[c] ?? ''),
  );
  const pad = cols.length > 6 ? 8 : 14;
  const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
  // The natural widths when they fit; else each column gets its longest word and shares the rest.
  const full = cols.map((c) => Math.max(...c.map((t) => textWidth(t, size)), 12) + pad);
  const word = cols.map(
    (c) => Math.max(...c.flatMap((t) => t.split(' ')).map((w) => textWidth(w, size)), 12) + pad,
  );
  const spare = pen.o.width - 2 - sum(word);
  const widths =
    sum(full) > pen.o.width - 2
      ? word.map(
          (w, i) => w + (Math.max(0, spare) * ((full[i] ?? 0) - w)) / (sum(full) - sum(word) || 1),
        )
      : full.map((w) => w + Math.min((pen.o.width - 2 - sum(full)) / cols.length, 20));
  const xs = widths.reduce<number[]>(
    (a, w) => [...a, (a.at(-1) ?? 0) + w],
    [Math.max(1, (pen.o.width - sum(widths)) / 2)],
  );
  const headTop = f.heads === 'top' || f.heads === 'both';
  const headLeft = f.heads === 'left' || f.heads === 'both';
  const ys = [top];
  f.rows.forEach((row, r) => {
    const y = ys.at(-1) ?? 0;
    const lines = row.map((t, c) =>
      t === null ? [''] : wrap(t, size, (widths[c] ?? 0) - pad / 2),
    );
    const h =
      Math.max(...lines.map((l) => l.length)) * size * 1.3 +
      12 +
      (row.some((t) => t && /\d\/\d/.test(t)) ? size * 0.6 : 0);
    lines.forEach((ls, c) => {
      const head = (headTop && r === 0) || (headLeft && c === 0);
      const x = xs[c] ?? 0;
      const w = widths[c] ?? 0;
      if (head) pen.rect(x, y, w, h, { fill: 'fill5', tone: 'none', w: 0 });
      const left = headLeft && c === 0;
      ls.forEach((l, i) => {
        if (l)
          pen.text(
            [left ? x + pad / 2 : x + w / 2, y + h / 2 + (i - (ls.length - 1) / 2) * size * 1.3],
            l,
            { weight: head ? 500 : 400, anchor: left ? 'start' : 'middle' },
          );
      });
    });
    ys.push(y + h);
  });
  const [x0, x1, y1] = [xs[0] ?? 0, xs.at(-1) ?? 0, ys.at(-1) ?? 0];
  for (const v of ys) pen.line([x0, v], [x1, v], { tone: 'axis', w: 1 });
  for (const v of xs) pen.line([v, top], [v, y1], { tone: 'axis', w: 1 });
  return pen.scene(y1 + 2);
}

export function drawStem(f: DrawnOf<'stem'>, pen: Pen): Scene {
  let y = title(pen, f.title);
  const size = pen.font + 2;
  const row = size * 1.6;
  const most = (l: number[][] | undefined) => Math.max(0, ...(l ?? []).map((r) => r.length));
  const cell = Math.min(
    size * 1.35,
    (pen.o.width - 48) / Math.max(1, most(f.left) + most(f.right)),
  );
  const stemW = 40;
  const s0 =
    (pen.o.width - (most(f.left) + most(f.right)) * cell - stemW) / 2 + most(f.left) * cell;
  const s1 = s0 + stemW;
  if (f.left_name ?? f.right_name) {
    if (f.left_name)
      pen.text([s0 - 6, y + size * 0.7], f.left_name, { anchor: 'end', weight: 500 });
    if (f.right_name)
      pen.text([s1 + 6, y + size * 0.7], f.right_name, { anchor: 'start', weight: 500 });
    y += size * 1.5;
  }
  const start = y;
  f.stems.forEach((s, i) => {
    const cy = y + row / 2;
    pen.text([(s0 + s1) / 2, cy], num(s), { size, weight: 500 });
    f.right[i]?.forEach((v, k) => pen.text([s1 + cell * (k + 0.5) + 3, cy], num(v), { size }));
    f.left?.[i]?.forEach((v, k) => pen.text([s0 - cell * (k + 0.5) - 3, cy], num(v), { size }));
    y += row;
  });
  pen.line([s1, start], [s1, y], { w: 1.5 });
  if (f.left) pen.line([s0, start], [s0, y], { w: 1.5 });
  y += 8 + pen.font * 0.7;
  const keys = f.left_key
    ? [
        `Key: ${f.left_key.leaf} | ${f.left_key.stem} means ${f.left_key.means} (${f.left_name ?? 'left'})`,
        `${f.key.stem} | ${f.key.leaf} means ${f.key.means} (${f.right_name ?? 'right'})`,
      ]
    : [`Key: ${f.key.stem} | ${f.key.leaf} means ${f.key.means}`];
  for (const k of keys.flatMap((t) => wrap(t, pen.font, pen.o.width))) {
    pen.text([pen.o.width / 2, y], k, { tone: 'muted' });
    y += pen.font * 1.45;
  }
  return pen.scene(y - pen.font * 0.5);
}

export function drawNumberLine(f: DrawnOf<'number_line'>, pen: Pen): Scene {
  const W = pen.o.width;
  const pad = 22;
  const y = f.points.some((p) => p.name) ? 34 : 24;
  const x = (v: number) => pad + ((v - f.axis.min) / (f.axis.max - f.axis.min)) * (W - 2 * pad);
  pen.arrow([W / 2, y], [4, y], { w: 1.25 }, 7);
  pen.arrow([W / 2, y], [W - 4, y], { w: 1.25 }, 7);
  const count = Math.round((f.axis.max - f.axis.min) / f.axis.step);
  // Keeps every k-th label, in steps of the author's own, when the text would touch.
  const need =
    Math.max(textWidth(num(f.axis.min), pen.font), textWidth(num(f.axis.max), pen.font)) + 5;
  const every =
    f.label_every * Math.max(1, Math.ceil(need / ((f.label_every * (W - 2 * pad)) / count)));
  for (let i = 0; i <= count; i++) {
    const v = f.axis.min + i * f.axis.step;
    const big = i % every === 0;
    pen.line([x(v), y - (big ? 6 : 4)], [x(v), y + (big ? 6 : 4)], { w: 1.25 });
    if (big) pen.text([x(v), y + 9 + pen.font * 0.8], num(v));
  }
  for (const r of f.ranges) {
    const a: Point = [r.from ? x(r.from.at) : 4, y];
    const b: Point = [r.to ? x(r.to.at) : W - 4, y];
    const s = { tone: 'second' as const, w: 4 };
    if (!r.from) pen.arrow(b, a, s, 13);
    else if (!r.to) pen.arrow(a, b, s, 13);
    else pen.line(a, b, s);
    for (const [e, p] of [
      [r.from, a],
      [r.to, b],
    ] as const)
      if (e) pen.disc(p, 6, { fill: e.included ? 'second' : 'paper', tone: 'second', w: 2.5 });
  }
  for (const p of f.points) {
    pen.disc([x(p.at), y], 4.5, { fill: 'second', tone: 'second' });
    if (p.name) pen.text([x(p.at), y - 17], p.name, { weight: 500 });
  }
  return pen.scene(y + 12 + pen.font * 1.4);
}
