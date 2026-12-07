// Numbers as the class pages show them.

/** 82.46 -> "82%"; null -> the dash that marks "nothing yet". */
export function formatPct(value: number | null): string {
  return value === null ? '—' : `${Math.round(value)}%`;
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
