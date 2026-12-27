import type { Axis } from '../axes.ts';
import { dropEnd } from '../plain-text.ts';
import { num } from '../scene.ts';
import type { DrawnOf } from '../schema/drawn.ts';
import { at, list, named, partOfCircle, plural, say, SKETCH } from './words.ts';

const axis = (name: string, a: Axis) =>
  `${name} axis${a.label ? `, ${a.label},` : ''} from ${num(a.min)} to ${num(a.max)} in steps of ${num(a.step)}.`;
const titled = (kind: string, title: string | undefined) =>
  `${kind}${title ? `: ${dropEnd(title, '.!')}` : ''}.`;

export function describeGrid(f: DrawnOf<'grid'>): string {
  const hidden = f.axes === 'hidden';
  return say(
    titled(hidden ? 'Squared paper' : 'Graph', f.title),
    !hidden && axis('Horizontal', f.x),
    !hidden && axis('Vertical', f.y),
    ...f.shapes.map(
      (s, i) => `${named(s.name, `Shape ${i + 1}`)} has corners at ${list(s.points.map(at))}.`,
    ),
    ...f.lines.map(
      (l) =>
        `A ${l.style === 'mirror' ? 'dashed' : 'straight'} line${l.name ? ` marked ${l.name}` : ''} from ${at(l.from)} to ${at(l.to)}.`,
    ),
    ...f.curves.map((c) => {
      const step = Math.max(1, Math.floor(c.points.length / 6));
      return `A curve${c.name ? ` marked ${c.name}` : ''} through ${list(c.points.filter((_, i) => i % step === 0).map(at))}.`;
    }),
    ...f.paths.map(
      (p) => `A line${p.name ? ` marked ${p.name}` : ''} joins ${list(p.points.map(at))}.`,
    ),
    ...f.points.map(
      (p) =>
        `${p.mark === 'cross' ? 'A cross' : 'A point'}${p.name ? ` marked ${p.name}` : ''} at ${at(p.at)}.`,
    ),
  );
}

export function describeBars(f: DrawnOf<'bars'>): string {
  const kind = { single: 'Bar chart', dual: 'Dual bar chart', compound: 'Compound bar chart' }[
    f.form
  ];
  const across = f.direction === 'across';
  return say(
    titled(kind, f.title),
    axis(across ? 'Horizontal' : 'Vertical', f.y),
    ...f.series.map((s) => {
      const values = f.categories.map((c, i) => {
        const v = s.values[i];
        return `${c}: ${v === null || v === undefined ? 'no bar' : num(v)}`;
      });
      return `${s.name ? `${s.name}. ` : ''}${values.join('; ')}.`;
    }),
  );
}

export function describeFrequency(f: DrawnOf<'frequency'>): string {
  const classes = (values: readonly number[]) =>
    values
      .map((v, i) => `${num(f.edges[i] ?? 0)} to ${num(f.edges[i + 1] ?? 0)}: ${num(v)}`)
      .join('; ');
  const middles = (values: readonly number[]) =>
    list(values.map((v, i) => at([((f.edges[i] ?? 0) + (f.edges[i + 1] ?? 0)) / 2, v])));
  return say(
    titled(f.bars ? 'Frequency diagram' : 'Frequency polygon', f.title),
    axis('Horizontal', f.x),
    axis('Vertical', f.y),
    f.bars && `Bars: ${classes(f.bars)}.`,
    ...f.polygons.map(
      (p) => `A line${p.name ? ` marked ${p.name}` : ''} joins ${middles(p.values)}.`,
    ),
  );
}

export function describeLine(f: DrawnOf<'line'>): string {
  return say(
    titled('Line graph', f.title),
    axis('Vertical', f.y),
    f.time_label && `Along the bottom: ${f.time_label}.`,
    ...f.series.map(
      (s) =>
        `${s.name ? `${s.name}. ` : ''}${f.times.map((t, i) => `${t}: ${num(s.values[i] ?? 0)}`).join('; ')}.`,
    ),
  );
}

export function describePie(f: DrawnOf<'pie'>): string {
  const total = f.sectors.reduce((t, s) => t + s.sweep, 0);
  return say(
    titled('Pie chart', f.title),
    // What the eye sees of a sector: its label when it has one, else about how big it is.
    ...f.sectors.map(
      (s) => `${s.name}: ${s.text ? `marked ${s.text}` : partOfCircle(s.sweep / total)}.`,
    ),
    f.sketch && SKETCH,
  );
}

export function describeScatter(f: DrawnOf<'scatter'>): string {
  return say(
    titled('Scatter graph', f.title),
    axis('Horizontal', f.x),
    axis('Vertical', f.y),
    `${plural(f.points.length, 'cross', 'crosses')}: ${list(f.points.map(at))}.`,
    ...f.lines.map(
      (l) =>
        `A straight line${l.name ? ` marked ${l.name}` : ''} from ${at(l.from)} to ${at(l.to)}.`,
    ),
  );
}

export function describeNumberLine(f: DrawnOf<'number_line'>): string {
  const end = (e: { at: number; included: boolean }) =>
    `${e.included ? 'a closed' : 'an open'} circle at ${num(e.at)}`;
  const steps = Math.round((f.axis.max - f.axis.min) / f.axis.step);
  const marks =
    f.label_every > 1
      ? `, with a number at the first mark and then after every ${f.label_every}`
      : '';
  /** A point is told as the eye finds it: marks counted from the last number, never the number. */
  const where = (v: number) => {
    const n = (v - f.axis.min) / f.axis.step;
    const from = Math.floor(n / f.label_every + 1e-9) * f.label_every;
    const past = Math.round((n - from) * 100) / 100;
    const label = num(Math.round((f.axis.min + from * f.axis.step) * 1e6) / 1e6);
    return past === 0 ? `at ${label}` : `${plural(past, 'mark')} after ${label}`;
  };
  return say(
    `Number line from ${num(f.axis.min)} to ${num(f.axis.max)}, cut into ${steps} equal spaces${marks}.`,
    ...f.ranges.map((r) => {
      if (r.from && r.to) return `A thick line from ${end(r.from)} to ${end(r.to)}.`;
      const only = r.from ?? r.to;
      return only
        ? `A thick line from ${end(only)}, with an arrow to the ${r.from ? 'right' : 'left'}.`
        : 'A thick line with an arrow at both ends.';
    }),
    ...f.points.map((p) => `A point${p.name ? ` marked ${p.name}` : ''} ${where(p.at)}.`),
  );
}
