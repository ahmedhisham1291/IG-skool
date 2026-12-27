// Solids and nets as they are drawn: proportions out of 1000 and the texts of the measures shown.
import { len } from '../geometry.ts';
import type { Point } from '../scene.ts';
import { type DrawnOf, FULL } from '../schema/drawn.ts';
import type { FigureOf } from '../schema/index.ts';
import { viewsOf, visibleFaces } from './cubes.ts';
import { jitter, type RandomSource, shuffled } from './random.ts';
import { FACTORS, LEAST_STRETCH } from './shape-sketch.ts';
import { proportions } from './shape.ts';
import { FigureError, readLabel, withUnit } from './text.ts';
import type { Compiled } from './types.ts';

type Solid = Exclude<FigureOf<'solid'>['solid'], { form: 'cubes' }>;
type Net = Exclude<FigureOf<'net'>['net'], { form: 'squares' }>;
export type Measured = Solid | Net;
type Dims = Record<string, number>;

const ACROSS = 2 * Math.PI;
/** How much longer or shorter a cylinder's rectangle is drawn on a sketch. */
const ACROSS_FACTORS = [0.6, 0.68, 0.76, 0.82, 1.25, 1.35, 1.45];
/** Every measure that can be written on a solid or its net. */
export function measuresOf(s: Measured, net = false): Dims {
  switch (s.form) {
    case 'cuboid':
      return { width: s.width, height: s.height, depth: s.depth };
    case 'triangular_prism':
      return { base: s.base, height: s.height, length: s.length, slope: slopes(s)[net ? 0 : 1] };
    case 'prism':
      return {
        length: s.length,
        ...Object.fromEntries(
          s.section.map((p, i) => [
            `side ${i}`,
            len(p, s.section[(i + 1) % s.section.length] ?? p),
          ]),
        ),
      };
    case 'cylinder':
      return {
        radius: s.radius,
        diameter: 2 * s.radius,
        height: s.height,
        ...(net ? { across: ACROSS * s.radius } : {}),
      };
    case 'cone':
      return {
        radius: s.radius,
        diameter: 2 * s.radius,
        height: s.height,
        slant: Math.hypot(s.radius, s.height),
      };
    case 'sphere':
      return { radius: s.radius, diameter: 2 * s.radius };
    case 'square_pyramid':
      return 'slant' in s
        ? { base: s.base, slant: s.slant }
        : { base: s.base, height: s.height, slant: Math.hypot(s.height, s.base / 2) };
    case 'triangular_pyramid':
      return 'height' in s
        ? {
            base: s.base,
            height: s.height,
            slant: Math.hypot(s.height, (s.base * Math.sqrt(3)) / 6),
          }
        : { base: s.base };
  }
}
/** The two sloping sides of a triangular cross-section, right and left. */
export const slopes = (s: { base: number; height: number; apex: number }): [number, number] => [
  len([s.base, 0], [s.apex, s.height]),
  len([0, 0], [s.apex, s.height]),
];

/** The solid with one measure `k` times as long: the others stay, right angles too. */
function stretched(s: Measured, what: string, k: number): Measured {
  const t = structuredCopy(s);
  const d = t as unknown as Dims;
  const by = (name: string) => {
    d[name] = (d[name] ?? 0) * k;
  };
  if (what === 'diameter' || what === 'radius') by('radius');
  else if (what === 'slope' || (what === 'slant' && !('slant' in t))) by('height');
  else if (what === 'base' && t.form === 'triangular_prism') {
    by('base');
    by('apex');
  } else if (what.startsWith('side ') && t.form === 'prism') {
    const i = Number(what.slice(5));
    const [p, q] = [t.section[i], t.section[(i + 1) % t.section.length]];
    if (p && q) {
      const across = Math.abs(q[0] - p[0]) > Math.abs(q[1] - p[1]) ? 0 : 1;
      const [lo, hi] = [Math.min(p[across], q[across]), Math.max(p[across], q[across])];
      for (const c of t.section)
        c[across] += (Math.min(Math.max(c[across], lo), hi) - lo) * (k - 1);
    }
  } else by(what);
  return t;
}
const structuredCopy = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

/** Changes the unknown measures until none can be measured against a given one. */
function sketchSolid(
  s: Measured,
  unknown: string[],
  given: string[],
  net: boolean,
  random: RandomSource,
): { solid: Measured; across: number } {
  const real = measuresOf(s, net);
  const targets =
    unknown.length > 0 ? unknown.filter((u) => u !== 'across') : Object.keys(real).slice(0, 1);
  const attempt = (k: number, across: number) => {
    const solid = targets.reduce((t, u) => stretched(t, u, k), s);
    const now = measuresOf(solid, net);
    if (now.across) now.across *= across;
    const hidden = unknown.every((u) =>
      given.every((g) => {
        const ratio = (now[u] ?? 1) / (now[g] ?? 1) / ((real[u] ?? 1) / (real[g] ?? 1));
        return Math.abs(Math.log(ratio)) >= LEAST_STRETCH;
      }),
    );
    return hidden ? { solid, across } : null;
  };
  const wide = unknown.includes('across') ? shuffled(ACROSS_FACTORS, random) : [1];
  for (const k of shuffled(FACTORS, random))
    for (const across of wide)
      if (attempt(k, across)) {
        const near = (v: number) => v * Math.exp(jitter(0.05, random));
        return (
          attempt(near(k), across === 1 ? 1 : near(across)) ?? {
            solid: attempt(k, across)?.solid ?? s,
            across,
          }
        );
      }
  throw new FigureError(
    'This solid cannot be drawn out of scale: a given measure fixes the unknown one',
  );
}

function labels(
  show: Partial<Record<string, string | true>>,
  sides: { side: number; text?: string | undefined }[],
  real: Dims,
  unit: string | undefined,
) {
  const [unknown, given, letters]: [string[], string[], string[]] = [[], [], []];
  const read = (key: string, typed: string | true | undefined) => {
    const v = real[key];
    if (v === undefined) throw new FigureError(`This solid has no ${key}`);
    const label = readLabel(typed, v, withUnit(v, unit), `The ${key}`);
    (label.unknown ? unknown : given).push(key);
    if (label.unknown) letters.push(label.text);
    return label.text;
  };
  return {
    show: Object.fromEntries(
      Object.entries(show).flatMap(([k, v]) => (v === undefined ? [] : [[k, read(k, v)]])),
    ),
    sides: sides.map((l) => ({ side: l.side, text: read(`side ${l.side}`, l.text) })),
    unknown,
    given,
    letters,
  };
}

/** Every length of the solid as a proportion of its longest. */
function shrink(
  s: Measured,
  sides: { side: number; text: string }[],
  across: number | null,
): unknown {
  const flat = s.form === 'prism' ? s.section.flat().map(Math.abs) : [];
  const own = Object.entries(s).flatMap(([, v]) => (typeof v === 'number' ? [Math.abs(v)] : []));
  const k = FULL / Math.max(...flat, ...own, across ?? 0);
  const small = (v: number) => Math.round(v * k * 10) / 10;
  if (s.form === 'prism') {
    // The corners start at 0, so that nothing says where the author put them.
    const at = proportions(s.section as Point[]);
    const back = (v: number) => (v / at.k) * k;
    return {
      form: s.form,
      section: s.section.map((p) => at.to(p).map((v) => Math.round(back(v) * 10) / 10)),
      length: small(s.length),
      sides,
    };
  }
  return {
    ...Object.fromEntries(
      Object.entries(s).map(([key, v]) => [key, typeof v === 'number' ? small(v) : v]),
    ),
    ...(across === null ? {} : { across: small(across) }),
  };
}

export function compileSolid(f: FigureOf<'solid'>, random: RandomSource): Compiled<'solid'> {
  const s = f.solid;
  if (s.form === 'cubes') {
    if (Object.keys(f.show).length > 0)
      throw new FigureError('A shape made from cubes has no labels');
    const size: [number, number] = [s.heights[0]?.length ?? 1, s.heights.length];
    const cubes = { form: 'cubes' as const, size, faces: visibleFaces(s.heights), paper: s.paper };
    return {
      drawn: { kind: 'solid', sketch: false, solid: cubes, show: {}, shade: 'none' },
      letters: [],
    };
  }
  const l = labels(f.show, s.form === 'prism' ? s.sides : [], measuresOf(s), f.unit);
  const sketch = f.scale === 'sketch';
  const shown = sketch ? (sketchSolid(s, l.unknown, l.given, false, random).solid as Solid) : s;
  const solid = shrink(shown, l.sides, null) as DrawnOf<'solid'>['solid'];
  return {
    drawn: { kind: 'solid', sketch, solid, show: l.show, shade: f.shade },
    letters: l.letters,
  };
}

export function compileNet(f: FigureOf<'net'>, random: RandomSource): Compiled<'net'> {
  const s = f.net;
  if (s.form === 'squares') {
    if (Object.keys(f.show).length > 0) throw new FigureError('Joined squares have no labels');
    return { drawn: { kind: 'net', sketch: false, net: s, show: {} }, letters: [] };
  }
  const l = labels(f.show, [], measuresOf(s, true), f.unit);
  const sketch = f.scale === 'sketch';
  const { solid, across } = sketch
    ? sketchSolid(s, l.unknown, l.given, true, random)
    : { solid: s as Measured, across: 1 };
  const wide = solid.form === 'cylinder' ? ACROSS * solid.radius * across : null;
  const net = shrink(solid, [], wide) as DrawnOf<'net'>['net'];
  return { drawn: { kind: 'net', sketch, net, show: l.show }, letters: l.letters };
}

export function compileViews(f: FigureOf<'views'>): Compiled<'views'> {
  const all = viewsOf(f.heights);
  const names = { plan: 'Plan', front: 'Front', side: 'Side' } as const;
  return {
    drawn: {
      kind: 'views',
      views: f.show.map((k) => ({ ...(f.names ? { name: names[k] } : {}), rows: all[k] })),
    },
    letters: [],
  };
}
