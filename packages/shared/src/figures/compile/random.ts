// Chance for the sketches (docs/adr/0135): how far a sketch is from the truth is drawn anew each time a
// figure is stored, so that no rule known from this public repository undoes it.
import type { RandomSource } from '../../pools/index.ts';

export type { RandomSource };

export function shuffled<T>(items: readonly T[], random: RandomSource): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const k = Math.min(i, Math.floor(random() * (i + 1)));
    const [a, b] = [out[i], out[k]];
    if (a !== undefined && b !== undefined) [out[i], out[k]] = [b, a];
  }
  return out;
}
/** A number from `-by` to `by`. */
export const jitter = (by: number, random: RandomSource) => (2 * random() - 1) * by;

/**
 * The same numbers every time, for checks and tests that only ask whether a sketch can be drawn.
 * Never for a figure that is stored: whoever knows the seed can undo it.
 */
export function repeatable(seed = 1): RandomSource {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}
