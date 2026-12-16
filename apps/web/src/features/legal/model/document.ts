// The shape of a legal page. The words are content, kept with the feature like a lesson's notes,
// so that a lawyer can review one file per document. Placeholders in square brackets
// (`[Like this]`) are what the owner still fills in (docs/SETUP.md, "Legal pages"); none is left.

export type LegalBlock =
  | { kind: 'p'; text: string }
  | { kind: 'list'; items: readonly string[] }
  /** An open question for a later legal review; internal, never shown on the page. */
  | { kind: 'review'; text: string };

export interface LegalSection {
  id: string;
  heading: string;
  blocks: readonly LegalBlock[];
}

export interface LegalDocument {
  slug: 'privacy' | 'terms';
  title: string;
  summary: string;
  /** The version of the words; change it with the words. */
  version: string;
  sections: readonly LegalSection[];
}

export const p = (text: string): LegalBlock => ({ kind: 'p', text });
export const list = (...items: string[]): LegalBlock => ({ kind: 'list', items });
export const review = (text: string): LegalBlock => ({ kind: 'review', text });

/** Everything the owner must fill in. A placeholder not listed here fails the tests. */
export const PLACEHOLDERS: readonly string[] = [];

const PLACEHOLDER = /(\[[A-Z][a-z]+(?: [a-z]+)*\])/;

export interface TextPart {
  text: string;
  placeholder: boolean;
}

/** The blocks a reader sees: the internal review notes are left out. */
export function publicBlocks(section: LegalSection): LegalBlock[] {
  return section.blocks.filter((block) => block.kind !== 'review');
}

/** Splits text so that placeholders can be marked on the page. */
export function splitPlaceholders(text: string): TextPart[] {
  return text
    .split(PLACEHOLDER)
    .filter((part) => part !== '')
    .map((part) => ({ text: part, placeholder: PLACEHOLDER.test(part) }));
}

/** Every text of a document, for checks and tests. */
export function documentTexts(doc: LegalDocument): string[] {
  return [
    doc.title,
    doc.summary,
    ...doc.sections.flatMap((section) => [
      section.heading,
      ...section.blocks.flatMap((block) => (block.kind === 'list' ? block.items : [block.text])),
    ]),
  ];
}
