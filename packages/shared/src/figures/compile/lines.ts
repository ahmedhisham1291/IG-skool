// Lines and angles, and bearings, as they are drawn.
import { heading, polar } from '../geometry.ts';
import type { Point } from '../scene.ts';
import type { DrawnOf } from '../schema/drawn.ts';
import type { FigureOf } from '../schema/index.ts';
import { proportions } from './shape.ts';
import { jitter, type RandomSource, shuffled } from './random.ts';
import { LEAST_MOVE, moveAngle, moveAngles } from './sizes.ts';
import { degrees, FigureError, readLabel } from './text.ts';
import type { Compiled } from './types.ts';

type Spot = 'above_right' | 'above_left' | 'below_left' | 'below_right';
/** The angle at a spot of two lines that cross at `angle`. */
export const angleAtSpot = (angle: number, spot: Spot) =>
  spot === 'above_right' || spot === 'below_left' ? angle : 180 - angle;

export function compileLines(f: FigureOf<'lines'>, random: RandomSource): Compiled<'lines'> {
  const sketch = f.scale === 'sketch';
  const letters: string[] = [];
  const read = (typed: string | undefined, value: number) => {
    const label = readLabel(typed, value, degrees(value), 'An angle');
    if (label.unknown) letters.push(label.text);
    return label.text;
  };
  const g = f.figure;
  let figure: DrawnOf<'lines'>['figure'];
  if (g.form === 'point') {
    const unknown: boolean[] = [];
    const texts = g.angles.map((a) => {
      const known = letters.length;
      const text = read(a.text, a.size);
      unknown.push(letters.length > known);
      return text;
    });
    const sizes = g.angles.map((a) => a.size);
    const shown = sketch ? moveAngles(sizes, unknown, 'These angles', random) : sizes;
    figure = { form: 'point', angles: shown.map((size, i) => ({ size, text: texts[i] ?? '' })) };
  } else {
    const angle = sketch ? moveAngle(g.angle, 'These lines', random) : g.angle;
    const text = (l: { spot: Spot; text?: string | undefined }) =>
      read(l.text, angleAtSpot(g.angle, l.spot));
    figure =
      g.form === 'cross'
        ? {
            form: 'cross',
            angle,
            turn: g.turn,
            labels: g.labels.map((l) => ({ spot: l.spot, text: text(l) })),
          }
        : {
            form: 'parallel',
            count: g.count,
            angle,
            turn: g.turn,
            labels: g.labels.map((l) => ({ line: l.line, spot: l.spot, text: text(l) })),
          };
  }
  return { drawn: { kind: 'lines', sketch, figure }, letters };
}

const TURNS = [10, 14, 18, 22, 26].flatMap((t) => [t, -t]);
/** How far one bearing is from another, 0 to 180. */
const apart = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);
/** Whether a leg may be turned so: north, east, south and west stay, the others stay between them. */
function mayTurn(b: number, turn: number): boolean {
  const into = b % 90;
  if (into === 0) return turn === 0;
  return Math.abs(turn) >= LEAST_MOVE && into + turn >= 4 && into + turn <= 86;
}

/** The places with every leg turned at random, each bearing in `asked` well off its true one. */
function turnedPlaces(
  f: FigureOf<'bearings'>,
  real: Map<string, Point>,
  asked: readonly [string, string][],
  random: RandomSource,
): Map<string, Point> {
  const hides = (turns: readonly number[]) => {
    const at = placesOf(f, (b, leg) => b + (turns[leg] ?? 0));
    const seen = (m: Map<string, Point>, [a, b]: readonly [string, string]) =>
      bearingBetween(m.get(a) ?? [0, 0], m.get(b) ?? [0, 0]);
    return asked.every((pair) => apart(seen(at, pair), seen(real, pair)) >= LEAST_MOVE - 1e-6)
      ? at
      : null;
  };
  const walk = (turns: number[]): number[] | null => {
    const leg = f.legs[turns.length];
    if (!leg) return hides(turns) ? turns : null;
    for (const t of shuffled([0, ...TURNS], random)) {
      const found = mayTurn(leg.bearing, t) ? walk([...turns, t]) : null;
      if (found) return found;
    }
    return null;
  };
  const turns = walk([]);
  if (!turns || turns.every((t) => t === 0))
    throw new FigureError(
      'These bearings cannot be drawn out of scale: north, east, south and west stay',
    );
  const fine = turns.map((t) => (t === 0 ? 0 : t + jitter(1.8, random)));
  const fits = fine.every((t, i) => mayTurn(f.legs[i]?.bearing ?? 0, t));
  return (fits ? hides(fine) : null) ?? placesOf(f, (b, leg) => b + (turns[leg] ?? 0));
}

/** Where each place is, with north up. Legs start at a place already reached. */
export function placesOf(
  f: FigureOf<'bearings'>,
  turned: (b: number, leg: number) => number = (b) => b,
): Map<string, Point> {
  const at = new Map<string, Point>([[f.start, [0, 0]]]);
  for (const [i, l] of f.legs.entries()) {
    const from = at.get(l.from);
    if (!from) throw new FigureError(`The leg from ${l.from} starts at a place not reached yet`);
    if (at.has(l.to)) throw new FigureError(`${l.to} is reached twice; use join for the way back`);
    at.set(l.to, polar(from, l.distance, 90 - turned(l.bearing, i)));
  }
  return at;
}
export const bearingBetween = (a: Point, b: Point) => (450 - heading(a, b)) % 360;
const threeFigures = (b: number) => `${String(Math.round(b) % 360).padStart(3, '0')}°`;

export function compileBearings(
  f: FigureOf<'bearings'>,
  random: RandomSource,
): Compiled<'bearings'> {
  const sketch = f.scale === 'sketch';
  const real = placesOf(f);
  const names = [...real.keys()];
  const no = (name: string) => {
    const i = names.indexOf(name);
    if (i < 0) throw new FigureError(`There is no place ${name} on this figure`);
    return i;
  };
  const asked: [string, string][] = [];
  const letters: string[] = [];
  const angles = f.angles.map((a) => {
    const [p, q] = [real.get(names[no(a.at)] ?? ''), real.get(names[no(a.to)] ?? '')];
    if (!p || !q || a.at === a.to) throw new FigureError('A bearing is from one place to another');
    const b = bearingBetween(p, q);
    const label = readLabel(a.text, b, threeFigures(b), `The bearing of ${a.to} from ${a.at}`);
    if (label.unknown) {
      letters.push(label.text);
      asked.push([a.at, a.to]);
    }
    return { at: no(a.at), to: no(a.to), text: label.text };
  });
  const drawn = sketch ? turnedPlaces(f, real, asked, random) : real;
  const { to } = proportions([...drawn.values()]);
  return {
    drawn: {
      kind: 'bearings',
      sketch,
      places: names.map((name) => ({ name, at: to(drawn.get(name) ?? [0, 0]) })),
      legs: f.legs.map((l) => ({
        from: no(l.from),
        to: no(l.to),
        ...(l.show_distance ? { text: `${l.distance}${f.unit ? ` ${f.unit}` : ''}` } : {}),
      })),
      north: f.north.map(no),
      angles,
      join: f.join.map(([a, b]): [number, number] => [no(a), no(b)]),
    },
    letters,
  };
}
