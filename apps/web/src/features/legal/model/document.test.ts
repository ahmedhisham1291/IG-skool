import { describe, expect, it } from 'vitest';

import { PLACEHOLDERS, documentTexts, splitPlaceholders } from './document';
import { privacyPolicy } from './privacy';
import { termsOfUse } from './terms';

const docs = [privacyPolicy, termsOfUse];

describe('legal documents', () => {
  it('marks placeholders inside text', () => {
    expect(splitPlaceholders('Run by [Company name], [Company address].')).toEqual([
      { text: 'Run by ', placeholder: false },
      { text: '[Company name]', placeholder: true },
      { text: ', ', placeholder: false },
      { text: '[Company address]', placeholder: true },
      { text: '.', placeholder: false },
    ]);
    expect(splitPlaceholders('No brackets here.')).toEqual([
      { text: 'No brackets here.', placeholder: false },
    ]);
  });

  it('uses only the placeholders listed for the owner in docs/SETUP.md', () => {
    const used = new Set(
      docs.flatMap((doc) => documentTexts(doc).flatMap((text) => text.match(/\[[^\]]+\]/g) ?? [])),
    );
    expect([...used].filter((p) => !(PLACEHOLDERS as readonly string[]).includes(p))).toEqual([]);
    expect(used.has('[Effective date]')).toBe(true);
    expect(used.has('[Country of law]')).toBe(true);
  });

  it('gives each section a unique anchor and some words', () => {
    for (const doc of docs) {
      const ids = doc.sections.map((s) => s.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const section of doc.sections) expect(section.blocks.length).toBeGreaterThan(0);
    }
  });

  it('names the publisher and its contact email', () => {
    for (const doc of docs) {
      const words = documentTexts(doc).join(' ');
      expect(words).toContain('vehiclecoders, Giza, Egypt');
      expect(words).toContain('info@vehiclecoders.com');
    }
  });

  it('names the deletion path, the guardian consent and the data protection law for review', () => {
    const privacy = documentTexts(privacyPolicy).join(' ');
    expect(privacy).toContain('Delete family account');
    expect(privacy).toContain('guardian consent');
    expect(privacy).toContain('Law No. 151 of 2020');
  });
});
