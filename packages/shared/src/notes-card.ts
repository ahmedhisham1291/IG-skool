// How a revision card's parts look (docs/adr/0112, docs/CONTENT_AGENT_BRIEF.md section 7, the
// checker tooling/content-check/card.mjs). The one rule both apps draw by: notes split at their
// `##` headings; `## Key formulas` is a formula box, `## Remember` is a formula box on a lesson's
// card (the one rule or formula) and plain on a recap's card (one line per topic, beside its Key
// formulas), `## Watch out` is a warning card. Notes with no such part draw as before. The parts
// stay untrusted Markdown: this only cuts the text; the renderers escape and render it as ever.

export const CARD_HEADINGS = {
  remember: 'Remember',
  keyFormulas: 'Key formulas',
  watchOut: 'Watch out',
} as const;

/** `formula`: a coloured box; `warning`: a warning card; `plain`: as any notes. */
export type CardLook = 'formula' | 'warning' | 'plain';

export interface CardPart {
  /** The `##` heading of the part; null for text before the first heading. */
  heading: string | null;
  look: CardLook;
  /** The part's Markdown without its heading line. */
  md: string;
}

const HEADING = /^##[ \t]+(.+?)[ \t]*#*[ \t]*$/;
const FENCE = /^\s*(```|~~~)/;

/** The notes cut at their `##` headings (not inside a code fence), each with its look. */
export function cardParts(md: string): CardPart[] {
  const raw: { heading: string | null; lines: string[] }[] = [];
  let current: { heading: string | null; lines: string[] } = { heading: null, lines: [] };
  let fenced = false;
  for (const line of md.replace(/\r\n?/g, '\n').split('\n')) {
    if (FENCE.test(line)) fenced = !fenced;
    const heading = fenced ? null : HEADING.exec(line);
    if (heading?.[1]) {
      raw.push(current);
      current = { heading: heading[1].trim(), lines: [] };
    } else current.lines.push(line);
  }
  raw.push(current);
  const recap = raw.some((p) => p.heading === CARD_HEADINGS.keyFormulas);
  return raw
    .map((p) => ({ heading: p.heading, md: p.lines.join('\n').trim() }))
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
