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
    expect([...used].filter((p) => !PLACEHOLDERS.includes(p))).toEqual([]);
  });

  it('is complete: no placeholder is left, and the terms name the law of Egypt', () => {
    expect(PLACEHOLDERS).toEqual([]);
    const terms = documentTexts(termsOfUse).join(' ');
    expect(terms).toContain('laws of the Arab Republic of Egypt');
    expect(terms).toContain('courts of Giza, Egypt');
  });

  it('gives each section a unique anchor and some words', () => {
    for (const doc of docs) {
      const ids = doc.sections.map((s) => s.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const section of doc.sections) expect(section.blocks.length).toBeGreaterThan(0);
    }
  });

  it('names the person who operates the app and the contact email, and no company', () => {
    for (const doc of docs) {
      const words = documentTexts(doc).join(' ');
      expect(words).toContain('operated by Ahmed Hisham, an individual based in Giza, Egypt');
      expect(words).toContain('support@ig-skool.com');
      expect(words).not.toMatch(/registration number|\b(?:Ltd|LLC)\b/);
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
      'Cloudflare Turnstile',
      'Resend',
      'Expo',
      'Sentry',
      'Vercel',
      'Apple and Google',
    ]) {
      expect(privacy).toContain(name);
    }
  });

  it('describes only what is on at launch: no WhatsApp codes, no Observe, no error reports of children', () => {
    const privacy = documentTexts(privacyPolicy).join(' ');
    // Twilio and WhatsApp are off at launch (docs/adr/0104): the policy says so and names no sender.
    expect(privacy).not.toContain('Twilio');
    expect(privacy).toContain('We do not send sign-in codes by WhatsApp or text message');
    expect(privacy).toContain(
      'Expo Observe, a performance and crash monitoring service of Expo, is switched off',
    );
    expect(privacy).toContain('The phone app sends no error reports while a child is signed in.');
    expect(privacy).toContain('A username, a first name and the school year');
  });

  it('gives parents their rights and the safe-side promises', () => {
    const privacy = documentTexts(privacyPolicy).join(' ');
    for (const words of [
      'We do not sell personal data',
      'See and correct',
      'Delete one child',
      'within two days',
      'within 30 days',
      'tell parents by email or in the app before the change takes effect',
    ]) {
      expect(privacy).toContain(words);
    }
  });
});
