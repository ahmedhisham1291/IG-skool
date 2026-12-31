// What a chapter certificate says (docs/adr/0175).
export interface CertificateData {
  /** The child's first name. */
  name: string;
  chapter: string;
  book: string | null;
  /** The day the last lesson was finished. */
  finishedAt: string;
  /** The best chapter exam; null before one counts. */
  examPct: number | null;
}

/** Words shared out over lines of at most `most` letters; a longer word keeps a line of its own. */
export function linesOf(text: string, most: number): string[] {
  const lines: string[] = [];
  for (const word of text.trim().split(/\s+/)) {
    const last = lines.at(-1);
    if (last !== undefined && last.length + 1 + word.length <= most)
      lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

/** The latest of the days, or null without one. */
export function latest(days: readonly (string | null)[]): string | null {
  return days.reduce<string | null>(
    (best, day) => (day !== null && (best === null || day > best) ? day : best),
    null,
  );
}
