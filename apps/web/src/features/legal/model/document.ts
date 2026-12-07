// The shape of a legal page. The words are content, kept with the feature like a lesson's notes,
// so that the owner's lawyer can review one file per document. Placeholders in square brackets
// (`[Company name]`) are what the owner fills in before launch (docs/SETUP.md, "Legal pages").

export type LegalBlock =
  | { kind: 'p'; text: string }
  | { kind: 'list'; items: readonly string[] }
  /** A question the owner's lawyer must answer; shown on the page while it is a draft. */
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
export const PLACEHOLDERS = [
  '[Company name]',
  '[Company address]',
  '[Contact email]',
  '[Country of law]',
  '[Effective date]',
  '[Hosting provider]',
  '[Data locations]',
  '[Deletion period]',
  '[Backup retention]',
  '[Audit retention]',
] as const;

const PLACEHOLDER = /(\[[A-Z][a-z]+(?: [a-z]+)*\])/;

export interface TextPart {
  text: string;
  placeholder: boolean;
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
