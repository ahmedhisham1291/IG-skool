// How a revision card's parts look (docs/adr/0112, docs/CONTENT_AGENT_BRIEF.md section 7, the
// checker tooling/content-check/card.mjs). The one rule both apps draw by: notes split at their
// `##` headings; `## Key formulas` is a formula box, `## Remember` is a formula box on a lesson's
// card (the one rule or formula) and plain on a recap's card (one line per topic, with or without
// Key formulas), `## Watch out` is a warning card. The caller says which card it is by the
// lesson's `kind` (`lessons.kind`, never null, `'lesson'` by default); a value other than
// `'recap'` draws as a lesson's card. Notes with no such part draw as before. The parts stay
// untrusted Markdown: this only cuts the text; the renderers escape and render it as ever.

export const CARD_HEADINGS = {
  remember: 'Remember',
  keyFormulas: 'Key formulas',
  watchOut: 'Watch out',
} as const;

/** The lesson's `kind`, which picks the card. */
export type CardKind = 'lesson' | 'recap';

/** `formula`: a coloured box; `warning`: a warning card; `plain`: as any notes. */
export type CardLook = 'formula' | 'warning' | 'plain';

export interface CardPart {
  /** The `##` heading of the part; null for text before the first heading. */
  heading: string | null;
  look: CardLook;
  /** The part's Markdown without its heading line. */
  md: string;
}

// A closing run of `#` counts only after a space, so `## C#` keeps its `#`.
const HEADING = /^##[ \t]+(.+?)(?:[ \t]+#+)?[ \t]*$/;
const FENCE = /^\s*(`{3,}|~{3,})(.*)$/;

/**
 * The fence still open after `line`: a fence closes only with the same mark, at least as long,
 * and nothing after it; inside a fence a shorter or other fence is text.
 */
function fenceAfter(open: string | null, line: string): string | null {
  const m = FENCE.exec(line);
  if (!m?.[1]) return open;
  if (open === null) return m[1];
  const closes = m[1][0] === open[0] && m[1].length >= open.length && m[2]?.trim() === '';
  return closes ? null : open;
}

/** A part's text: blank lines around it go, the indent of its first line stays. */
const partText = (lines: string[]) =>
  lines
    .join('\n')
    .replace(/^(?:[ \t]*\n)+/, '')
    .trimEnd();

/** The notes cut at their `##` headings (not inside a code fence), each with its look. */
export function cardParts(md: string, kind: CardKind): CardPart[] {
  const raw: { heading: string | null; lines: string[] }[] = [];
  let current: { heading: string | null; lines: string[] } = { heading: null, lines: [] };
  let fence: string | null = null;
  for (const line of md.replace(/\r\n?/g, '\n').split('\n')) {
    const wasFenced = fence !== null;
    fence = fenceAfter(fence, line);
    const heading = wasFenced || fence !== null ? null : HEADING.exec(line);
    if (heading?.[1]) {
      raw.push(current);
      current = { heading: heading[1].trim(), lines: [] };
    } else current.lines.push(line);
  }
  raw.push(current);
  const recap = kind === 'recap';
  return raw
    .map((p) => ({ heading: p.heading, md: partText(p.lines) }))
    .filter((p) => p.heading !== null || p.md !== '')
    .map((p) => ({ ...p, look: lookOf(p.heading, recap) }));
}

function lookOf(heading: string | null, recap: boolean): CardLook {
  if (heading === CARD_HEADINGS.watchOut) return 'warning';
  if (heading === CARD_HEADINGS.keyFormulas) return 'formula';
  if (heading === CARD_HEADINGS.remember && !recap) return 'formula';
  return 'plain';
}

/** Whether the notes have a part drawn differently from plain Markdown. */
export function isStyledCard(parts: readonly CardPart[]): boolean {
  return parts.some((p) => p.look !== 'plain');
}

/** A plain part as Markdown again, its heading included, for the ordinary renderer. */
export function plainMarkdown(part: CardPart): string {
  return part.heading === null ? part.md : `## ${part.heading}\n\n${part.md}`;
}
