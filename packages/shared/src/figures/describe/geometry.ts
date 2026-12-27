import type { DrawnOf } from '../schema/drawn.ts';
import { list, plural, say, SKETCH } from './words.ts';

const ROUND = { circle: 'circle', semicircle: 'semicircle', quarter: 'quarter circle' } as const;
const SIDES: Record<number, string> = { 3: 'triangle', 4: 'four-sided shape' };
const FILL = { none: '', shaded: ', shaded', cut: ', cut out' } as const;
const pairs = (sides: readonly (readonly [string, string])[]) => list(sides.map((s) => s.join('')));

export function describeShape(f: DrawnOf<'shape'>): string {
  const parts = f.parts.map((p) => {
    const n = 'points' in p ? p.points.length : 0;
    const what = 'points' in p ? (SIDES[n] ?? `shape with ${n} sides`) : ROUND[p.shape];
    return `A ${what}${FILL[p.fill]}.`;
  });
  // Sides are named by letters the picture may not show: then only their marks are told.
  const side = (s: readonly [string, string]) =>
    f.names.length > 0 ? `Side ${s.join('')}` : 'A side';
  const angle = (a: { at: readonly string[] }) =>
    f.names.length > 0 ? `Angle ${a.at.join('')}` : 'An angle';
  return say(
    ...parts,
    f.names.length > 0 && `The points are named ${list(f.names)}.`,
    ...f.lines.map(
      (l) =>
        f.names.length > 0 && `A ${l.dashed ? 'dashed ' : ''}line joins ${l.from} and ${l.to}.`,
    ),
    ...f.lengths.map((l) => `${side(l.of)} is marked ${l.text}.`),
    ...f.heights.map(
      (h) =>
        `A dashed height${f.names.length > 0 ? ` from ${h.from} to ${h.to.join('')}` : ''} is marked ${h.text}.`,
    ),
    ...f.round.map((r) => `A ${r.show} is marked ${r.text}.`),
    ...f.angles.map(
      (a) =>
        `${angle(a)} is ${a.right ? 'a right angle' : 'marked'}${a.right && a.text ? ', marked' : ''}${a.text ? ` ${a.text}` : ''}.`,
    ),
    ...f.equal.map((g) =>
      f.names.length > 0 ? `${pairs(g)} are marked equal.` : `${g.length} sides are marked equal.`,
    ),
    ...f.parallel.map((g) =>
      f.names.length > 0
        ? `${pairs(g)} are marked parallel.`
        : `${g.length} sides are marked parallel.`,
    ),
    f.sketch && SKETCH,
  );
}

const spoken = (spot: string) => spot.replace('_', ' and to the ');
export function describeLines(f: DrawnOf<'lines'>): string {
  const g = f.figure;
  if (g.form === 'point') {
    const whole = g.angles.reduce((t, a) => t + a.size, 0) > 200;
    return say(
      `${plural(g.angles.length, 'angle')} ${whole ? 'around a point' : 'on a straight line'}, in order, marked ${list(g.angles.map((a) => a.text))}.`,
      f.sketch && SKETCH,
    );
  }
  const parallel = g.form === 'parallel';
  return say(
    parallel
      ? `${g.count} parallel lines, crossed by a straight line.`
      : 'Two straight lines that cross.',
    ...g.labels.map((l) => {
      const where = 'line' in l && parallel ? ` at line ${l.line}` : '';
      return `The angle${where}, ${spoken(l.spot)} of the crossing, is marked ${l.text}.`;
    }),
    f.sketch && SKETCH,
  );
}

export function describeBearings(f: DrawnOf<'bearings'>): string {
  const place = (i: number) => f.places[i]?.name ?? '';
  return say(
    `Places: ${list(f.places.map((p) => p.name))}.`,
    `North lines at ${list(f.north.map(place))}.`,
    ...f.legs.map(
      (l) => `A line from ${place(l.from)} to ${place(l.to)}${l.text ? `, marked ${l.text}` : ''}.`,
    ),
    ...f.join.map(([a, b]) => `A dashed line joins ${place(a)} and ${place(b)}.`),
    ...f.angles.map(
      (a) =>
        `The angle at ${place(a.at)}, clockwise from north to ${place(a.to)}, is marked ${a.text}.`,
    ),
    f.sketch && SKETCH,
  );
}

const SOLID = {
  cuboid: 'cuboid',
  triangular_prism: 'triangular prism',
  prism: 'prism',
  cylinder: 'cylinder',
  cone: 'cone',
  sphere: 'sphere',
  square_pyramid: 'square-based pyramid',
  triangular_pyramid: 'triangular-based pyramid',
} as const;
const SHADE = {
  none: '',
  section: 'Its cross-section is shaded.',
  plane_across: 'A plane cuts it from front to back, halfway across.',
  plane_along: 'A plane cuts it from left to right, halfway back.',
  plane_flat: 'A plane cuts it flat, halfway up.',
} as const;
const NAMES: Record<string, string> = {
  slope: 'sloping side',
  slant: 'slanted height',
  across: 'length across',
};
const marked = (show: Partial<Record<string, string>>) =>
  Object.entries(show).map(([k, text]) => `The ${NAMES[k] ?? k} is marked ${text ?? ''}.`);

export function describeSolid(f: DrawnOf<'solid'>): string {
  const s = f.solid;
  if (s.form === 'cubes') return describeCubes(s);
  const sides = s.form === 'prism' ? s.sides.map((l) => l.text) : [];
  return say(
    `A ${SOLID[s.form]}${s.form === 'prism' ? ` with a cross-section of ${s.section.length} sides` : ''}.`,
    ...marked(f.show),
    sides.length > 0 && `Sides of the cross-section are marked ${list(sides)}.`,
    SHADE[f.shade],
    f.sketch && SKETCH,
  );
}

/** The tops that can be seen, row by row: the same as the eye gets, and no count. */
function describeCubes(s: Extract<DrawnOf<'solid'>['solid'], { form: 'cubes' }>): string {
  const [cols, rows] = s.size;
  const top = (c: number, r: number) =>
    s.faces.find(([k, col, row]) => k === 'top' && col === c && row === r);
  const lines = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => {
      const face = top(c, r);
      return face ? `height ${face[3] + 1}` : 'no top to be seen';
    }).join(', '),
  );
  return say(
    `A shape made from cubes, seen from above, with its front to the left and its side to the right${s.paper ? ', on dotty paper' : ''}.`,
    ...lines.map((l, r) => `Row ${r + 1} from the back, left to right: ${l}.`),
  );
}

const rowsOf = (rows: readonly string[], square: (c: string) => string) =>
  rows.map((r, i) => `Row ${i + 1}: ${[...r].map(square).join(', ')}.`);
export function describeNet(f: DrawnOf<'net'>): string {
  const s = f.net;
  if (s.form === 'squares')
    return say(
      'Joined squares.',
      ...rowsOf(s.rows, (c) => (c === '.' ? 'gap' : c === '#' ? 'square' : `square ${c}`)),
    );
  return say(`The net of a ${SOLID[s.form]}.`, ...marked(f.show), f.sketch && SKETCH);
}
export const describeViews = (f: DrawnOf<'views'>): string =>
  say(
    ...f.views.map((v) =>
      say(
        `${v.name ?? 'A view'} made of squares.`,
        ...rowsOf(v.rows, (c) => (c === '#' ? 'square' : 'gap')),
      ),
    ),
  );
