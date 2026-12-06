import { describe, expect, it } from 'vitest';
import {
  checkPassword,
  passwordLength,
  passwordStrength,
  PASSWORD_MAX_BYTES,
  PASSWORD_MIN_LENGTH,
  utf8ByteLength,
} from './index.ts';

describe('checkPassword: length', () => {
  it('refuses fewer than 10 characters', () => {
    expect(checkPassword('a'.repeat(PASSWORD_MIN_LENGTH - 1)).problems).toEqual(['too_short']);
  });

  it('accepts exactly 10 and exactly 72', () => {
    expect(checkPassword('river-cloud').ok).toBe(true);
    expect(checkPassword('q'.repeat(PASSWORD_MAX_BYTES)).ok).toBe(true);
  });

  it('refuses more than 72 bytes', () => {
    expect(checkPassword('q'.repeat(PASSWORD_MAX_BYTES + 1)).problems).toEqual(['too_long']);
  });

  it('counts characters for the minimum and bytes for the maximum', () => {
    const emoji = '😀'.repeat(10);
    expect(passwordLength(emoji)).toBe(10);
    expect(utf8ByteLength(emoji)).toBe(40);
    expect(checkPassword(emoji).ok).toBe(true);
    expect(checkPassword('😀'.repeat(19)).problems).toEqual(['too_long']);
  });

  it('does not force symbols, digits or capitals', () => {
    expect(checkPassword('correct horse battery').ok).toBe(true);
  });
});

describe('checkPassword: personal words', () => {
  it('refuses the username in any case', () => {
    expect(checkPassword('xxSARA_K12yy', { username: 'sara_k12' }).problems).toEqual([
      'contains_username',
    ]);
  });

  it('refuses the email name but not the domain', () => {
    expect(checkPassword('mona.saleh-1990', { email: 'mona.saleh@example.com' }).problems).toEqual([
      'contains_email_name',
    ]);
    expect(checkPassword('example-garden-key', { email: 'mona.saleh@example.com' }).ok).toBe(true);
  });

  it('refuses a word of the email name of 3 letters or more', () => {
    expect(checkPassword('saleh-garden-42', { email: 'mona.saleh@example.com' }).problems).toEqual([
      'contains_email_name',
    ]);
  });

  it('refuses the first name and ignores names under 3 letters', () => {
    expect(checkPassword('i-am-omar-2026', { firstName: 'Omar' }).problems).toEqual([
      'contains_first_name',
    ]);
    expect(checkPassword('alpine-meadow', { firstName: 'Al' }).ok).toBe(true);
  });

  it('matches after Unicode normalisation', () => {
    expect(checkPassword('ＯＭＡＲ-river-stone', { firstName: 'omar' }).problems).toEqual([
      'contains_first_name',
    ]);
  });

  it('reports every problem at once', () => {
    expect(checkPassword('omar', { username: 'omar', firstName: 'Omar' }).problems).toEqual([
      'too_short',
      'contains_username',
      'contains_first_name',
    ]);
  });

  it('treats missing context as nothing to refuse', () => {
    expect(
      checkPassword('long enough pass', { username: null, email: '', firstName: undefined }).ok,
    ).toBe(true);
  });
});

describe('passwordStrength', () => {
  it('is 0 for an empty password', () => {
    expect(passwordStrength('')).toBe(0);
  });

  it('grows with length and variety', () => {
    const weak = passwordStrength('abcdefghij');
    const medium = passwordStrength('maple tiger');
    const strong = passwordStrength('Maple-tiger 47 orbit!');
    expect(weak).toBeLessThan(medium);
    expect(medium).toBeLessThan(strong);
    expect(strong).toBe(4);
  });

  it('discounts runs and sequences', () => {
    expect(passwordStrength('aaaaaaaaaaaa')).toBeLessThanOrEqual(1);
    expect(passwordStrength('1234567890')).toBeLessThanOrEqual(1);
  });

  it('is never above 1 when the policy fails', () => {
    expect(passwordStrength('Omar-Maple-tiger 47 orbit!', { firstName: 'Omar' })).toBe(1);
    expect(passwordStrength('Zq9!')).toBeLessThanOrEqual(1);
  });

  it('always returns a value from 0 to 4', () => {
    for (const pw of [
      'a',
      'ab12',
      'pass word here',
      'Tr0ub4dor&3',
      '😀😀😀😀😀😀😀😀😀😀',
      ' '.repeat(12),
    ]) {
      const s = passwordStrength(pw);
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThanOrEqual(4);
    }
  });
});
