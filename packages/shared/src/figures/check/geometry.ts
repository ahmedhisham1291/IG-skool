// The checks of shapes, angles, bearings, solids, nets and views.
import {
  centreOf,
  ends,
  get,
  isRound,
  type Part,
  place,
  placed,
  SPAN,
  split,
} from '../compile/corners.ts';
import { viewsOf } from '../compile/cubes.ts';
import { angleAtSpot, bearingBetween, placesOf } from '../compile/lines.ts';
import { measuresOf, slopes } from '../compile/solids.ts';
import { angleAt, area as polygonArea, foot, len, polar } from '../geometry.ts';
import type { Point } from '../scene.ts';
import type { FigureOf, Single } from '../schema/index.ts';
import type { Fact, MeasureOf } from './schema.ts';
import { holds, need, only, refuse, sum, type Worked } from './worked.ts';

const partArea = (p: Part): number =>
  isRound(p) ? (Math.PI * p.radius ** 2 * SPAN[p.shape]) / 360 : polygonArea(placed(p));

export function area(f: Single, c: MeasureOf<'area' | 'shaded_area'>): Worked {
  const { parts } = only(f, 'shape');
  const shaded = c.measure === 'shaded_area';
  if (shaded && !parts.some((p) => p.fill === 'shaded')) refuse('nothing is shaded');
  const signed = (p: Part) => (p.fill === 'cut' ? -1 : shaded && p.fill !== 'shaded' ? 0 : 1);
  return { number: sum(parts.map((p) => signed(p) * partArea(p))) };
}

/** The straight edges of a part, and the length of its curved one. */
function edges(p: Part): { straight: [Point, Point][]; curved: number } {
  if (!isRound(p)) {
    const c = placed(p);
    return { straight: c.map((q, i) => [q, c[(i + 1) % c.length] ?? q]), curved: 0 };
  }
  const o = centreOf(p);
  const [a, b] = [
    polar(o, p.radius, p.turn ?? 0),
    polar(o, p.radius, (p.turn ?? 0) + SPAN[p.shape]),
  ];
  const straight: [Point, Point][] =
    p.shape === 'circle'
      ? []
      : p.shape === 'semicircle'
        ? [[b, a]]
        : [
            [o, a],
            [b, o],
          ];
  return { straight, curved: (2 * Math.PI * p.radius * SPAN[p.shape]) / 360 };
}
/** How much of two edges is the same stretch of one line. */
function shared([a, b]: [Point, Point], [c, d]: [Point, Point]): number {
  const l = len(a, b);
  const along = (p: Point) => ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / l;
  if (len(foot(c, a, b), c) > 1e-6 || len(foot(d, a, b), d) > 1e-6) return 0;
  const [lo, hi] = [Math.min(along(c), along(d)), Math.max(along(c), along(d))];
  return Math.max(0, Math.min(l, hi) - Math.max(0, lo));
}
/** Round the outside: a stretch where two parts meet is inside, so it counts for neither. */
export function perimeter(f: Single): Worked {
  const { parts } = only(f, 'shape');
  if (parts.some((p) => p.fill === 'cut')) refuse('a shape with a piece cut out has two edges');
  const all = parts.map(edges);
  const flat = all.flatMap((e, i) => e.straight.map((s) => ({ s, i })));
  const inside = sum(
    flat.flatMap((x, k) => flat.slice(k + 1).map((y) => (x.i === y.i ? 0 : 2 * shared(x.s, y.s)))),
  );
  return { number: sum(all.map((e) => e.curved)) + sum(flat.map((x) => len(...x.s))) - inside };
}

export function angle(f: Single, c: MeasureOf<'angle'>): Worked {
  if (f.kind === 'pie') {
    const s = need(
      f.sectors.find((x) => x.text === c.of),
      c.of,
    );
    return { number: (360 * s.value) / sum(f.sectors.map((x) => x.value)) };
  }
  if (f.kind === 'lines') {
    const g = f.figure;
    if (g.form === 'point')
      return {
        number: need(
          g.angles.find((a) => a.text === c.of),
          c.of,
        ).size,
      };
    return {
      number: angleAtSpot(
        g.angle,
        need(
          g.labels.find((l) => l.text === c.of),
          c.of,
        ).spot,
      ),
    };
  }
  const g = only(f, 'shape');
  const points = place(g).points;
  const [x, y, z] = split(g.angles.find((a) => a.text === c.of)?.at ?? c.of);
  if (!x || !y || !z) return need<Worked>(null, c.of);
  return { number: angleAt(get(points, x), get(points, y), get(points, z)) };
}

export function length(f: Single, c: MeasureOf<'length'>): Worked {
  if (f.kind === 'solid' || f.kind === 'net') {
    const s = f.kind === 'solid' ? f.solid : f.net;
    if (s.form === 'cubes' || s.form === 'squares') return refuse('this figure has no measures');
    const letter = Object.entries(f.show).find(([, v]) => v === c.of)?.[0];
    const side =
      s.form === 'prism' && 'sides' in s ? s.sides.find((l) => l.text === c.of) : undefined;
    const real: Record<string, number | undefined> = measuresOf(s, f.kind === 'net');
    return { number: need(real[side ? `side ${side.side}` : (letter ?? c.of)], c.of) };
  }
  const g = only(f, 'shape');
  const points = place(g).points;
  const height = g.heights.find((h) => h.text === c.of);
  if (height) {
    const p = get(points, height.from);
    return { number: len(p, foot(p, ...ends(points, height.to))) };
  }
  const round = g.round.find((r) => r.text === c.of);
  if (round) {
    const p = g.parts[round.part];
    return {
      number:
        need(p && isRound(p) ? p.radius : null, 'that circle') * (round.show === 'radius' ? 1 : 2),
    };
  }
  return { number: len(...ends(points, g.lengths.find((l) => l.text === c.of)?.of ?? c.of)) };
}

const OPPOSITE = {
  above_right: 'below_left',
  below_left: 'above_right',
  above_left: 'below_right',
  below_right: 'above_left',
} as const;
export function pairOf(f: Single, c: Extract<Fact, { pair: string }>): Worked {
  const g = only(f, 'lines').figure;
  if (g.form === 'point') return refuse('a pair of angles is at crossing lines');
  const [a, b] = c.of.map((t) => {
    const l = need(
      g.labels.find((x) => x.text === t),
      t,
    );
    return { line: 'line' in l ? Number(l.line) : 1, spot: l.spot };
  });
  if (!a || !b) return need<Worked>(null, 'two angles');
  const [first, second] = a.line <= b.line ? [a, b] : [b, a];
  const inner =
    first.spot.startsWith('below') && second.spot.startsWith('above') && first.line !== second.line;
  const across = OPPOSITE[first.spot] === second.spot;
  const ok = {
    corresponding: a.line !== b.line && a.spot === b.spot,
    alternate: inner && across,
    interior: inner && !across,
    vertically_opposite: a.line === b.line && across,
    on_a_line: a.line === b.line && !across && a.spot !== b.spot,
  }[c.pair];
  holds(ok, `${c.of.join(' and ')} are not ${c.pair.replaceAll('_', ' ')} angles`);
  return { words: [c.of[1]] };
}

export function bearing(f: Single, c: MeasureOf<'bearing'>): Worked {
  const at = placesOf(only(f, 'bearings'));
  return { number: bearingBetween(need(at.get(c.from), c.from), need(at.get(c.to), c.to)) };
}
export const distance = (f: Single): Worked => ({
  number: sum(only(f, 'bearings').legs.map((l) => l.distance)),
});

type Heights = FigureOf<'views'>['heights'];
const cubesOf = (f: Single): Heights => {
  if (f.kind === 'views') return f.heights;
  const s = only(f, 'solid').solid;
  return s.form === 'cubes' ? s.heights : refuse('this solid is not made from cubes');
};
export const cubes = (f: Single): Worked => ({ number: sum(cubesOf(f).flat()) });
export const planSquares = (f: Single): Worked => ({
  number: cubesOf(f)
    .flat()
    .filter((h) => h > 0).length,
});

/** The number of cubes, when no other shape has the same three views. */
export function onlyCubes(f: Single): Worked {
  const h = only(f, 'views').heights;
  const [cols, rows] = [h[0]?.length ?? 1, h.length];
  const front = Array.from({ length: cols }, (_, c) => Math.max(...h.map((r) => r[c] ?? 0)));
  const side = h.map((r) => Math.max(...r));
  // A tower can be as high as its column and its row allow; one cube is enough for the plan.
  const most = h.map((r, i) =>
    r.map((v, c) => (v > 0 ? Math.min(front[c] ?? 0, side[i] ?? 0) : 0)),
  );
  const towers = most.flatMap((r, i) => r.flatMap((v, c) => (v > 1 ? [{ i, c, v }] : [])));
  // Lowering any tower by one must change a view: then the tallest shape is the only one.
  const seen = JSON.stringify(viewsOf(most));
  for (const t of towers) {
    const less = most.map((r, i) => r.map((v, c) => (i === t.i && c === t.c ? v - 1 : v)));
    if (JSON.stringify(viewsOf(less)) === seen) refuse('another shape has the same views');
  }
  if (rows * cols === 0 || JSON.stringify(viewsOf(h)) !== seen)
    refuse('another shape has the same views');
  return { number: sum(most.flat()) };
}

function crossSection(s: FigureOf<'solid'>['solid']): number | null {
  if (s.form === 'cuboid') return s.width * s.height;
  if (s.form === 'triangular_prism') return (s.base * s.height) / 2;
  if (s.form === 'prism') return polygonArea(s.section);
  return s.form === 'cylinder' ? Math.PI * s.radius ** 2 : null;
}
export function volume(f: Single): Worked {
  const s = only(f, 'solid').solid;
  const flat = crossSection(s);
  if (flat !== null) {
    const deep =
      s.form === 'cuboid'
        ? s.depth
        : s.form === 'cylinder'
          ? s.height
          : 'length' in s
            ? s.length
            : 0;
    return { number: flat * deep };
  }
  switch (s.form) {
    case 'cone':
      return { number: (Math.PI * s.radius ** 2 * s.height) / 3 };
    case 'sphere':
      return { number: (4 / 3) * Math.PI * s.radius ** 3 };
    case 'square_pyramid':
      return { number: (s.base ** 2 * s.height) / 3 };
    case 'triangular_pyramid':
      return { number: ((Math.sqrt(3) / 4) * s.base ** 2 * s.height) / 3 };
    default:
      return cubes(f);
  }
}
export function surface(f: Single): Worked {
  const s = f.kind === 'net' ? f.net : only(f, 'solid').solid;
  if (s.form === 'cubes' || s.form === 'squares')
    return refuse('this figure has no surface to work out');
  const slant = (measuresOf(s) as Record<string, number | undefined>).slant ?? 0;
  const triangle = (Math.sqrt(3) / 4) * ('base' in s ? s.base ** 2 : 0);
  switch (s.form) {
    case 'cuboid':
      return { number: 2 * (s.width * s.height + s.width * s.depth + s.height * s.depth) };
    case 'triangular_prism':
      return { number: s.base * s.height + s.length * (s.base + sum(slopes(s))) };
    case 'prism': {
      const round = sum(
        s.section.map((p, i) => len(p, s.section[(i + 1) % s.section.length] ?? p)),
      );
      return { number: 2 * polygonArea(s.section) + round * s.length };
    }
    case 'cylinder':
      return { number: 2 * Math.PI * s.radius * (s.radius + s.height) };
    case 'cone':
      return { number: Math.PI * s.radius * (s.radius + Math.hypot(s.radius, s.height)) };
    case 'sphere':
      return { number: 4 * Math.PI * s.radius ** 2 };
    case 'square_pyramid':
      return { number: s.base ** 2 + 2 * s.base * slant };
    case 'triangular_pyramid':
      // The net has four equal triangles; the solid's sloping faces depend on its height.
      return { number: f.kind === 'net' ? 4 * triangle : triangle + (3 * s.base * slant) / 2 };
  }
}

/** Rolls a die over joined squares: they fold into a cube when six different faces are printed. */
export function folds(rows: readonly string[]): boolean {
  const squares = rows.flatMap((r, i) =>
    [...r].flatMap((ch, j) => (ch === '.' ? [] : [`${i},${j}`])),
  );
  const seen = new Map<string, number>();
  const walk = (
    i: number,
    j: number,
    [t, b, n, s, e, w]: [number, number, number, number, number, number],
  ) => {
    const key = `${i},${j}`;
    if (!squares.includes(key) || seen.has(key)) return;
    seen.set(key, b);
    walk(i - 1, j, [s, n, t, b, e, w]);
    walk(i + 1, j, [n, s, b, t, e, w]);
    walk(i, j + 1, [w, e, n, s, t, b]);
    walk(i, j - 1, [e, w, n, s, b, t]);
  };
  const [i, j] = (squares[0] ?? '0,0').split(',').map(Number);
  walk(i ?? 0, j ?? 0, [0, 1, 2, 3, 4, 5]);
  return squares.length === 6 && new Set(seen.values()).size === 6 && seen.size === 6;
}
