import { describe, expect, it } from 'vitest';

import { strings } from '@/strings';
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

  it('claims a second sign-in step for staff only: a parent may have none (docs/adr/0132)', () => {
    for (const doc of docs) {
      const words = documentTexts(doc).join(' ');
      expect(words).not.toMatch(/(?:adults|parents) sign in with two steps/i);
      expect(words).toContain('Our staff sign in with two steps.');
    }
    // Every other sentence about that step, and the support page, says whom it is for.
    const sentences = [
      ...documentTexts(privacyPolicy),
      ...strings.support.questions.map((q) => q.body),
    ].filter((text) => /authenticator|second (?:sign-in )?step|sign-in steps/i.test(text));
    expect(sentences.length).toBeGreaterThan(0);
    for (const text of sentences) {
      expect(text).toMatch(/account has (?:one|a second sign-in step)|From our staff/);
    }
  });

  it('names the identifier of the phone a parent signs in on', () => {
    expect(documentTexts(privacyPolicy).join(' ')).toMatch(
      /When a parent signs in through the phone app, we also keep a scrambled form of a random identifier/,
    );
  });

  it('names the installation identifiers and the failed start that Expo receives', () => {
    const expo = documentTexts(privacyPolicy).find((text) => text.startsWith('Expo: '));
    const [push, updates] = expo?.split('For updates it receives') ?? [];
    // Two values: expo-notifications makes its own, expo-updates sends the EAS-Client-ID.
    expect(push).toContain('the push token, a random installation identifier,');
    expect(updates).toContain('another random installation identifier');
    expect(updates).toContain('the error message and the identifier of that update');
  });

  it("says when a parent's name is kept, and promises no emails that use it", () => {
    const name = documentTexts(privacyPolicy).find((text) => text.startsWith('Name, '));
    expect(name).toContain('if an administrator entered it when they invited you');
    expect(name).toContain('We do not ask for a name when you sign up.');
    expect(name).not.toContain('email');
  });
});
