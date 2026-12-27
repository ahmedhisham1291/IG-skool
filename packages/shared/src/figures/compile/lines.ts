// Lines and angles, and bearings, as they are drawn.
import { heading, polar } from '../geometry.ts';
import type { Point } from '../scene.ts';
import type { DrawnOf } from '../schema/drawn.ts';
import type { FigureOf } from '../schema/index.ts';
import { proportions } from './shape.ts';
import { moveAngle, moveAngles } from './sizes.ts';
import { degrees, FigureError, readLabel } from './text.ts';
import type { Compiled } from './types.ts';

type Spot = 'above_right' | 'above_left' | 'below_left' | 'below_right';
/** The angle at a spot of two lines that cross at `angle`. */
export const angleAtSpot = (angle: number, spot: Spot) =>
  spot === 'above_right' || spot === 'below_left' ? angle : 180 - angle;

export function compileLines(f: FigureOf<'lines'>): Compiled<'lines'> {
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
    const texts = g.angles.map((a) => read(a.text, a.size));
    const sizes = g.angles.map((a) => a.size);
    const shown = sketch ? moveAngles(sizes, 'These angles') : sizes;
    figure = { form: 'point', angles: shown.map((size, i) => ({ size, text: texts[i] ?? '' })) };
  } else {
    const angle = sketch ? moveAngle(g.angle, 'These lines') : g.angle;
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

/** A bearing on a sketch: a few degrees off, still between the same two compass points. */
function offBearing(b: number): number {
  const into = b % 90;
  if (into === 0) return b;
  return into <= 45 ? b + 10 : b - 10;
}

/** Where each place is, with north up. Legs start at a place already reached. */
export function placesOf(
  f: FigureOf<'bearings'>,
  turned: (b: number) => number = (b) => b,
): Map<string, Point> {
  const at = new Map<string, Point>([[f.start, [0, 0]]]);
  for (const l of f.legs) {
    const from = at.get(l.from);
    if (!from) throw new FigureError(`The leg from ${l.from} starts at a place not reached yet`);
    if (at.has(l.to)) throw new FigureError(`${l.to} is reached twice; use join for the way back`);
    at.set(l.to, polar(from, l.distance, 90 - turned(l.bearing)));
  }
  return at;
}
export const bearingBetween = (a: Point, b: Point) => (450 - heading(a, b)) % 360;
const threeFigures = (b: number) => `${String(Math.round(b) % 360).padStart(3, '0')}°`;

export function compileBearings(f: FigureOf<'bearings'>): Compiled<'bearings'> {
  const sketch = f.scale === 'sketch';
  const real = placesOf(f);
  const names = [...real.keys()];
  const no = (name: string) => {
    const i = names.indexOf(name);
    if (i < 0) throw new FigureError(`There is no place ${name} on this figure`);
    return i;
  };
  const drawn = sketch ? placesOf(f, offBearing) : real;
  const { to } = proportions([...drawn.values()]);
  const letters: string[] = [];
  const angles = f.angles.map((a) => {
    const [p, q] = [real.get(names[no(a.at)] ?? ''), real.get(names[no(a.to)] ?? '')];
    if (!p || !q || a.at === a.to) throw new FigureError('A bearing is from one place to another');
    const b = bearingBetween(p, q);
    const label = readLabel(a.text, b, threeFigures(b), `The bearing of ${a.to} from ${a.at}`);
    if (label.unknown) {
      letters.push(label.text);
      const [dp, dq] = [drawn.get(a.at), drawn.get(a.to)];
      const off = dp && dq ? Math.abs(((bearingBetween(dp, dq) - b + 540) % 360) - 180) : 0;
      if (sketch && off < 5)
        throw new FigureError(`The bearing of ${a.to} from ${a.at} cannot be drawn out of scale`);
    }
    return { at: no(a.at), to: no(a.to), text: label.text };
  });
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
