// Numbers as the class pages show them. Percentages take the one rule of packages/shared
// (docs/adr/0099), so a teacher reads the number the child and the parent read on the phone.
import { wholePercent, wholeWatched } from '@ig-skool/shared';

/** 82.46 -> "82%", 99.5 -> "99%"; null -> the dash that marks "nothing yet". */
export function formatPct(value: number | null): string {
  return value === null ? '—' : `${wholePercent(value)}%`;
}

/** A watched share: 89.6 -> "89%", never the 90% that completes a lesson before it is reached. */
export function formatWatchedPct(value: number | null): string {
  return value === null ? '—' : `${wholeWatched(value)}%`;
}

/** 82.46 -> 0.8246, for an arc; null counts as nothing drawn. */
export function toFraction(value: number | null): number {
  return value === null ? 0 : value / 100;
}

/** "7.5 of 10" with at most one decimal. */
export function formatScore(score: number | null, max: number | null): string {
  if (score === null || max === null) return '—';
  const round = (n: number) => Math.round(n * 10) / 10;
  return `${round(score)} of ${round(max)}`;
}
