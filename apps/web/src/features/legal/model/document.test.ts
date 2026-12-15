import { describe, expect, it } from 'vitest';

import { PLACEHOLDERS, documentTexts, publicBlocks, splitPlaceholders } from './document';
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

  it('is published: no draft version, and the review notes stay off the page', () => {
    for (const doc of docs) {
      expect(doc.version).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      const notes = doc.sections.flatMap((s) => s.blocks).filter((b) => b.kind === 'review');
      expect(notes.length).toBeGreaterThan(0);
      for (const section of doc.sections) {
        expect(publicBlocks(section).some((b) => b.kind === 'review')).toBe(false);
      }
    }
  });

  it('names the deletion path, the guardian consent and the data protection law for review', () => {
    const privacy = documentTexts(privacyPolicy).join(' ');
    expect(privacy).toContain('Delete family account');
    expect(privacy).toContain('guardian consent');
    expect(privacy).toContain('Law No. 151 of 2020');
  });

  it('names every outside service of docs/DATA_MAP.md that receives personal data', () => {
    const privacy = documentTexts(privacyPolicy).join(' ');
    for (const name of [
      'Supabase',
      'Mux',
      'Twilio',
      'Cloudflare Turnstile',
      'Resend',
      'Expo Observe',
      'Sentry',
      'Vercel',
      'Apple and Google',
    ]) {
      expect(privacy).toContain(name);
    }
    expect(privacy).toContain('random identifier for that installation');
    expect(privacy).not.toMatch(/no (advertising or )?analytics/i);
  });
});
