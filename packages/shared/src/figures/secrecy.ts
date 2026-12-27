// The numbers that stand in a drawn figure, drawn or not: the answer must not be one of them unless
// reading it off is the task (docs/adr/0135, "Security", rule 4).
import { readNumber } from './check/worked.ts';
import { type DrawnFigure, type DrawnSingle, drawnSingles } from './schema/drawn.ts';

/** Fields that set the scale of a picture, not a number of the question. */
const SCALE = new Set(['x', 'y', 'axis', 'label_every', 'first', 'pointer', 'loops']);

function numbersOf(value: unknown, skip: ReadonlySet<string>): number[] {
  if (typeof value === 'number') return [value];
  if (typeof value === 'string') {
    // `12 cm`, `3 3/4`, `0 ≤ t < 5` and `20%`, as 20 and as 0.2.
    const found = value.match(/[−-]?\d+(?:\.\d+)?(?: \d+\/\d+|\/\d+)?%?/g) ?? [];
    return found.flatMap((t) => {
      const v = readNumber(t);
      return t.endsWith('%') ? [v, Math.abs(v), readNumber(t.slice(0, -1))] : [v, Math.abs(v)];
    });
  }
  if (Array.isArray(value)) return value.flatMap((v) => numbersOf(v, skip));
  if (value === null || typeof value !== 'object') return [];
  return Object.entries(value).flatMap(([k, v]) => (skip.has(k) ? [] : numbersOf(v, skip)));
}

function ofOne(f: DrawnSingle): number[] {
  switch (f.kind) {
    // Proportions: only what is written on these is a number of the question.
    case 'shape':
      return numbersOf(
        [f.lengths, f.heights.map((h) => h.text), f.round.map((r) => r.text), f.angles],
        SCALE,
      );
    case 'bearings':
      return numbersOf(
        [f.places.map((p) => p.name), f.legs.map((l) => l.text ?? ''), f.angles.map((a) => a.text)],
        SCALE,
      );
    case 'solid':
      return numbersOf(
        [f.show, f.solid.form === 'prism' ? f.solid.sides.map((s) => s.text) : []],
        SCALE,
      );
    case 'net':
      return numbersOf(f.show, SCALE);
    case 'views':
      return [];
    case 'spinner':
      return numbersOf(
        f.sectors.map((s) => s.name),
        SCALE,
      );
    case 'strips':
      return numbersOf(
        f.strips.map((s) => [s.name ?? '', s.parts.map((p) => p.text ?? '')]),
        SCALE,
      );
    // Drawn to scale, these carry the true angles; on a sketch they are moved.
    case 'pie':
      return numbersOf(
        [f.title ?? '', f.sectors.map((s) => [s.name, s.text ?? '', f.sketch ? '' : s.sweep])],
        SCALE,
      );
    case 'lines': {
      const g = f.figure;
      if (g.form === 'point')
        return numbersOf(
          g.angles.map((a) => [a.text, f.sketch ? '' : a.size]),
          SCALE,
        );
      return numbersOf(
        [g.labels.map((l) => l.text), f.sketch ? [] : [g.angle, 180 - g.angle]],
        SCALE,
      );
    }
    default:
      return numbersOf(f, SCALE);
  }
}

export const figureNumbers = (f: DrawnFigure): number[] =>
  drawnSingles(f)
    .flatMap(ofOne)
    .filter((v) => !Number.isNaN(v));
