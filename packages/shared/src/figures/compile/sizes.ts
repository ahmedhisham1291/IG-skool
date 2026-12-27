// Angles round a point, on a line or in a pie, moved for a sketch: the total and every 90° and 180°
// stay, every other angle moves by several degrees.
import { FigureError } from './text.ts';

const MOVES = [8, -8, 12, -12, 17, -17];
/** Least change of an angle on a sketch, in degrees: more than a kid's protractor is out by. */
export const LEAST_MOVE = 6;
const LEAST_ANGLE = 18;
const sameKind = (a: number, b: number) => a > 90 === b > 90 && a > 180 === b > 180;

export function moveAngles(angles: readonly number[], what: string): number[] {
  const free = angles.flatMap((a, i) =>
    Math.abs(a - 90) < 1e-6 || Math.abs(a - 180) < 1e-6 ? [] : [i],
  );
  let best: { cost: number; moves: number[] } | null = null;
  const fits = (i: number, move: number) => {
    const from = angles[free[i] ?? 0] ?? 0;
    return (
      Math.abs(move) >= LEAST_MOVE &&
      from + move >= Math.min(LEAST_ANGLE, from) &&
      sameKind(from, from + move)
    );
  };
  const walk = (moves: number[]) => {
    const sum = moves.reduce((t, m) => t + m, 0);
    if (moves.length === free.length - 1) {
      if (!fits(moves.length, -sum)) return;
      const all = [...moves, -sum];
      const cost = Math.max(...all.map(Math.abs)) * 100 + all.reduce((t, m) => t + Math.abs(m), 0);
      if (!best || cost < best.cost) best = { cost, moves: all };
      return;
    }
    for (const m of MOVES) if (fits(moves.length, m)) walk([...moves, m]);
  };
  if (free.length > 1) walk([]);
  const found = best as { moves: number[] } | null;
  if (!found)
    throw new FigureError(`${what} cannot be drawn out of scale: its other angles fix it`);
  return angles.map((a, i) => (free.includes(i) ? a + (found.moves[free.indexOf(i)] ?? 0) : a));
}

/** One angle between crossing lines, moved to a round one on the same side of 90°. */
export function moveAngle(angle: number, what: string): number {
  const choices = [35, 47, 59, 71, 109, 121, 133, 145];
  const near = choices
    .filter((c) => c > 90 === angle > 90 && Math.abs(c - angle) >= LEAST_MOVE)
    .sort((a, b) => Math.abs(a - angle) - Math.abs(b - angle));
  if (Math.abs(angle - 90) < 1e-6 || near[0] === undefined)
    throw new FigureError(`${what} cannot be drawn out of scale: a right angle stays true`);
  return near[0];
}
