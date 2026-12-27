// Angles moved for a sketch by an amount drawn at random: right and straight angles stay, every
// unknown one moves by LEAST_MOVE degrees or more, up or down. The moves tried are always the same
// ones, so whether a sketch exists never depends on chance; which one is used does.
import { jitter, type RandomSource, shuffled } from './random.ts';
import { FigureError } from './text.ts';

/**
 * Least change of an unknown angle on a sketch, in degrees. Options are often 10° apart: read with
 * a protractor, the sketch then points at a wrong one.
 */
export const LEAST_MOVE = 10;
/** Least change of an angle that is written on the sketch. */
const LEAST_GIVEN = 6;
const LEAST_ANGLE = 16;
const both = (sizes: readonly number[]) => sizes.flatMap((s) => [s, -s]);
const MOVES = both([10, 12, 14, 16, 18, 20, 22, 24, 26, 28]);
const GIVEN_MOVES = both([6, 8, 10, 14, 18, 22, 26]);
const JITTER = 1.8;
const sameKind = (a: number, b: number) => a > 90 === b > 90 && a > 180 === b > 180;

/** Whether an angle may be drawn `move` degrees away from what it is. */
export function mayMove(from: number, move: number, least = LEAST_MOVE): boolean {
  const to = from + move;
  return (
    Math.abs(move) >= least &&
    Math.abs(move) <= 30 &&
    to >= Math.min(LEAST_ANGLE, from) &&
    Math.abs(to - 90) > 2 &&
    Math.abs(to - 180) > 2 &&
    sameKind(from, to)
  );
}

/** Angles round a point, on a line or in a pie, moved; their total stays. */
export function moveAngles(
  angles: readonly number[],
  unknown: readonly boolean[],
  what: string,
  random: RandomSource,
): number[] {
  const free = angles.flatMap((size, i) =>
    Math.abs(size - 90) < 1e-6 || Math.abs(size - 180) < 1e-6
      ? []
      : [{ i, size, least: unknown[i] ? LEAST_MOVE : LEAST_GIVEN }],
  );
  const choices = free.map((f) =>
    shuffled(unknown[f.i] ? MOVES : GIVEN_MOVES, random).filter((m) => mayMove(f.size, m, f.least)),
  );
  const fits = (moves: readonly number[]) =>
    free.every((f, k) => mayMove(f.size, moves[k] ?? 0, f.least));
  const walk = (moves: number[]): number[] | null => {
    const rest = -moves.reduce((t, m) => t + m, 0);
    const last = free[moves.length];
    if (moves.length === free.length - 1)
      return last && mayMove(last.size, rest, last.least) ? [...moves, rest] : null;
    for (const m of choices[moves.length] ?? []) {
      const found = walk([...moves, m]);
      if (found) return found;
    }
    return null;
  };
  const moves = free.length > 1 ? walk([]) : null;
  if (!moves)
    throw new FigureError(`${what} cannot be drawn out of scale: its other angles fix it`);
  // Off the round steps too, the total kept: the drawn size then fits any true size in reach.
  const small = moves.map(() => jitter(JITTER, random));
  const mean = small.reduce((t, v) => t + v, 0) / small.length;
  const fine = moves.map((m, k) => m + (small[k] ?? 0) - mean);
  const used = fits(fine) ? fine : moves;
  return angles.map((size, i) => {
    const k = free.findIndex((f) => f.i === i);
    return k < 0 ? size : size + (used[k] ?? 0);
  });
}

/** One angle between crossing lines, moved but on the same side of 90°. */
export function moveAngle(angle: number, what: string, random: RandomSource): number {
  const inReach = (to: number) => to >= 28 && to <= 152;
  const move = shuffled(MOVES, random).find((m) => mayMove(angle, m) && inReach(angle + m));
  if (Math.abs(angle - 90) < 1e-6 || move === undefined)
    throw new FigureError(`${what} cannot be drawn out of scale: a right angle stays true`);
  const fine = move + jitter(JITTER, random);
  const used = mayMove(angle, fine) && inReach(angle + fine) ? fine : move;
  return Math.round((angle + used) * 10) / 10;
}
