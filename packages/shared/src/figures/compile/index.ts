// The author's figure as the drawn form (docs/adr/0135, "Security"): what a phone may know of it.
import type { Point } from '../scene.ts';
import {
  DRAWN_VERSION,
  type DrawnFigure,
  drawnFigureSchema,
  type DrawnOf,
  type DrawnSingle,
  FULL,
} from '../schema/drawn.ts';
import type { Figure, FigureOf, Single } from '../schema/index.ts';
import { compileBearings, compileLines } from './lines.ts';
import type { RandomSource } from './random.ts';
import { compileShape } from './shape.ts';
import { moveAngles } from './sizes.ts';
import { compileNet, compileSolid, compileViews } from './solids.ts';
import { degrees, FigureError, readLabel, withUnit } from './text.ts';
import type { Compiled, CompiledSingle } from './types.ts';

export { repeatable } from './random.ts';
export { FigureError } from './text.ts';

const round = (v: number, step = 1e4) => Math.round(v * step) / step + 0;

/** The part of y = mx + c inside the grid. */
export function clip(
  m: number,
  c: number,
  f: Pick<FigureOf<'grid'>, 'x' | 'y'>,
): [Point, Point] | null {
  const at = (x: number): Point => [x, m * x + c];
  const all: Point[] = [at(f.x.min), at(f.x.max)];
  if (m !== 0) all.push([(f.y.min - c) / m, f.y.min], [(f.y.max - c) / m, f.y.max]);
  const e = 1e-9;
  const ok = all
    .filter(
      (p) =>
        p[0] >= f.x.min - e && p[0] <= f.x.max + e && p[1] >= f.y.min - e && p[1] <= f.y.max + e,
    )
    .sort((a, b) => a[0] - b[0]);
  const [a, b] = [ok[0], ok.at(-1)];
  return a && b && b[0] - a[0] > e ? [a, b] : null;
}

const CURVE_STEPS = 40;
function compileGrid(f: FigureOf<'grid'>): Compiled<'grid'> {
  const lines = f.lines.map((l) => {
    const ends: [Point, Point] | null =
      'x' in l
        ? [
            [l.x, f.y.min],
            [l.x, f.y.max],
          ]
        : clip(l.m, l.c, f);
    if (!ends) throw new FigureError('A line does not cross the grid');
    const at = (p: Point): [number, number] => [round(p[0]), round(p[1])];
    return {
      from: at(ends[0]),
      to: at(ends[1]),
      style: l.style,
      ...(l.name ? { name: l.name } : {}),
    };
  });
  const curves = f.curves.map((c) => {
    const points: [number, number][] = [];
    for (let i = 0; i <= CURVE_STEPS; i++) {
      const x = f.x.min + ((f.x.max - f.x.min) * i) / CURVE_STEPS;
      const y = c.a * x * x + c.b * x + c.c;
      if (y >= f.y.min - 1e-9 && y <= f.y.max + 1e-9) points.push([round(x, 100), round(y, 100)]);
    }
    return { points, ...(c.name ? { name: c.name } : {}) };
  });
  return { drawn: { ...f, lines, curves }, letters: [] };
}

function compilePie(f: FigureOf<'pie'>, random: RandomSource): Compiled<'pie'> {
  const total = f.sectors.reduce((t, s) => t + s.value, 0);
  const angles = f.sectors.map((s) => (s.value / total) * 360);
  const letters: string[] = [];
  const unknown = f.sectors.map(() => false);
  const texts = f.sectors.map((s, i) => {
    const angle = angles[i] ?? 0;
    if (s.text !== undefined) {
      const label = readLabel(s.text, angle, degrees(angle), `The sector ${s.name}`);
      if (label.unknown) {
        letters.push(label.text);
        unknown[i] = true;
      }
      return label.text;
    }
    return {
      none: undefined,
      value: withUnit(s.value, undefined),
      percent: `${withUnit((100 * s.value) / total, undefined, 1)}%`,
      angle: degrees(angle),
    }[s.show];
  });
  const sketch = f.scale === 'sketch';
  const sweeps = sketch ? moveAngles(angles, unknown, 'This pie chart', random) : angles;
  const sectors = f.sectors.map((s, i) => {
    const text = texts[i];
    return {
      name: s.name,
      sweep: round(sweeps[i] ?? 0, 10),
      ...(text === undefined ? {} : { text }),
    };
  });
  return {
    drawn: { kind: 'pie', ...(f.title ? { title: f.title } : {}), sketch, sectors },
    letters,
  };
}

function compileMachine(f: FigureOf<'machine'>): Compiled<'machine'> {
  const m = f.machine;
  if (m.form === 'steps') return { drawn: { kind: 'machine', machine: m }, letters: [] };
  const arrows = m.arrows.map((x): [number, number] => [x, round(m.a * x * x + m.m * x + m.c)]);
  return {
    drawn: { kind: 'machine', machine: { form: m.form, from: m.from, to: m.to, arrows } },
    letters: [],
  };
}

/** Parts as proportions of the longest strip: a share may be the very number asked for. */
function compileStrips(f: FigureOf<'strips'>): Compiled<'strips'> {
  const longest = Math.max(...f.strips.map((s) => s.parts.reduce((t, p) => t + p.share, 0)));
  const strips = f.strips.map((s) => ({
    ...(s.name ? { name: s.name } : {}),
    parts: s.parts.map((p) => ({
      width: round((p.share / longest) * FULL, 10),
      fill: p.fill,
      ...(p.text ? { text: p.text } : {}),
    })),
  }));
  return { drawn: { kind: 'strips', strips } as DrawnOf<'strips'>, letters: [] };
}

/** The shares as angles: a share may be the very number asked for. */
function compileSpinner(f: FigureOf<'spinner'>): Compiled<'spinner'> {
  const total = f.sectors.reduce((t, s) => t + s.share, 0);
  const sectors = f.sectors.map((s) => ({
    name: s.name,
    sweep: round((360 * s.share) / total, 10),
  }));
  return { drawn: { kind: 'spinner', sectors, pointer: f.pointer }, letters: [] };
}

function compileSingle(f: Single, random: RandomSource): CompiledSingle {
  switch (f.kind) {
    case 'grid':
      return compileGrid(f);
    case 'pie':
      return compilePie(f, random);
    case 'shape':
      return compileShape(f, random);
    case 'lines':
      return compileLines(f, random);
    case 'bearings':
      return compileBearings(f, random);
    case 'solid':
      return compileSolid(f, random);
    case 'net':
      return compileNet(f, random);
    case 'views':
      return compileViews(f);
    case 'machine':
      return compileMachine(f);
    case 'spinner':
      return compileSpinner(f);
    case 'strips':
      return compileStrips(f);
    case 'bricks':
      return { drawn: { kind: 'bricks', rows: f.rows }, letters: [] };
    // Every number of these is on the picture.
    case 'bars':
    case 'frequency':
    case 'line':
    case 'scatter':
    case 'stem':
    case 'table':
    case 'number_line':
    case 'tree':
    case 'pattern':
    case 'outcomes':
    case 'family':
    case 'venn':
      return { drawn: f, letters: [] };
  }
}

export interface CompiledFigure {
  figure: DrawnFigure;
  letters: string[];
  /** Whether every figure with a letter on it is drawn out of scale. */
  hidesLetters: boolean;
  /** Whether any of it is drawn out of scale. */
  sketch: boolean;
}
/**
 * Compiles a figure, or throws a FigureError that says what is wrong with it. `random` decides how a
 * sketch is out of scale; whether it can be drawn at all does not depend on it.
 */
export function compileFigure(f: Figure, random: RandomSource): CompiledFigure {
  const v = DRAWN_VERSION;
  const parts =
    'panels' in f
      ? f.panels.map((p) => compileSingle(p.figure, random))
      : [compileSingle(f, random)];
  const [first] = parts;
  if (!first) throw new FigureError('An empty figure');
  const raw =
    'panels' in f
      ? {
          v,
          columns: f.columns,
          panels: f.panels.map((p, i) => ({ label: p.label, figure: (parts[i] ?? first).drawn })),
        }
      : { v, figure: first.drawn };
  // The strict schema is the last word: a field it does not know never leaves.
  const checked = drawnFigureSchema.safeParse(raw);
  if (!checked.success)
    throw new FigureError(`The drawn form is not valid: ${checked.error.issues[0]?.message ?? ''}`);
  const isSketch = (d: DrawnSingle) => 'sketch' in d && d.sketch;
  return {
    figure: checked.data,
    letters: parts.flatMap((p) => p.letters),
    sketch: parts.some((p) => isSketch(p.drawn)),
    hidesLetters: parts.every((p) => p.letters.length === 0 || isSketch(p.drawn)),
  };
}
