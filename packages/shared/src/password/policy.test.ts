import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import {
  checkPassword,
  passwordLength,
  passwordStrength,
  PASSWORD_MAX_BYTES,
  PASSWORD_MIN_LENGTH,
  PASSWORD_MIN_STRENGTH,
  PASSWORD_SPECIAL_CHARACTERS,
  refineNewPassword,
  utf8ByteLength,
} from './index.ts';
import { guessesLog10 } from './strength.ts';

const GOOD = 'Blue kettle rides!';
const problemsOf = (password: string, context = {}) => checkPassword(password, context).problems;

describe('checkPassword: length', () => {
  it('takes 8 to 72 characters', () => {
    expect(PASSWORD_MIN_LENGTH).toBe(8);
    expect(problemsOf('k7Q!2mV')).toEqual(['too_short']);
    expect(problemsOf('k7Q!2mVp')).toEqual([]);
    const longest = `${GOOD} `.repeat(5).slice(0, PASSWORD_MAX_BYTES);
    expect(problemsOf(longest)).toEqual([]);
    expect(problemsOf(`${longest}x`)).toEqual(['too_long']);
  });

  it('counts characters for the minimum and bytes for the maximum', () => {
    const emoji = '😀'.repeat(10);
    expect(passwordLength(emoji)).toBe(10);
    expect(utf8ByteLength(emoji)).toBe(40);
    expect(problemsOf(`A!${'😀'.repeat(18)}`)).toEqual(['too_long']);
  });
});

describe('checkPassword: a capital letter and a special character', () => {
  it('names what is missing', () => {
    expect(problemsOf('blue kettle rides!')).toEqual(['no_uppercase']);
    expect(problemsOf('Blue kettle rides')).toEqual(['no_special']);
    expect(problemsOf('blue kettle rides')).toEqual(['no_uppercase', 'no_special']);
    // A capital of another alphabet is not A to Z; a space and a digit are not special.
    expect(problemsOf('Éblue kettle 47!')).toEqual(['no_uppercase']);
  });

  it('takes every sign of an English keyboard', () => {
    expect(new Set(PASSWORD_SPECIAL_CHARACTERS).size).toBe(32);
    for (let code = 33; code < 127; code++) {
      const sign = String.fromCharCode(code);
      const special = !/[A-Za-z0-9]/.test(sign);
      expect(PASSWORD_SPECIAL_CHARACTERS.includes(sign), sign).toBe(special);
      if (special) expect(problemsOf(`Blue kettle${sign} rides`), sign).toEqual([]);
    }
  });

  it('forces no digit', () => {
    expect(/\d/.test(GOOD)).toBe(false);
    expect(problemsOf(GOOD)).toEqual([]);
  });
});

describe('checkPassword: only good and very good', () => {
  it.each([
    'Password123!',
    'P@ssw0rd2024',
    'Ahmed@2010',
    'Egypt2024!',
    'Zamalek!1911',
    'Iloveyou!forever',
    'Qwertyuiop12!',
    'Abc!Abc!Abc!',
    'Mango#47',
    'Aaaaaaaaaa!',
  ])('refuses %s although it has a capital, a sign and the length', (password) => {
    expect(problemsOf(password)).toEqual(['too_easy']);
  });

  it.each([GOOD, 'k7Q!2mVp', 'Mangotree#92x', 'A! قطة زرقاء تطير'])('accepts %s', (password) => {
    expect(problemsOf(password)).toEqual([]);
  });

  it('judges a very long input quickly', () => {
    expect(guessesLog10('ab1 '.repeat(5000))).toBeGreaterThan(0);
  });
});

describe('checkPassword: personal words', () => {
  const email = 'mona.saleh@example.com';

  it('refuses the username in any case', () => {
    expect(problemsOf('xx!SARA_K12yy', { username: 'sara_k12' })).toEqual(['contains_username']);
  });

  it('refuses the email name and its words of 3 letters or more, not the domain', () => {
    expect(problemsOf('Mona.saleh-1990', { email })).toEqual(['contains_email_name']);
    expect(problemsOf('Saleh-garden-42', { email })).toEqual(['contains_email_name']);
    expect(problemsOf('Example-garden-key', { email })).toEqual([]);
  });

  it('refuses the first name, also in full-width letters, and ignores names under 3 letters', () => {
    expect(problemsOf('I-am-omar-2026', { firstName: 'Omar' })).toEqual(['contains_first_name']);
    expect(problemsOf('ＯＭＡＲ-River-stone', { firstName: 'omar' })).toEqual([
      'contains_first_name',
    ]);
    expect(problemsOf('Alpine-meadow', { firstName: 'Al' })).toEqual([]);
  });

  it('reports every problem at once and treats missing context as nothing to refuse', () => {
    expect(problemsOf('omar', { username: 'omar', firstName: 'Omar' })).toEqual([
      'too_short',
      'no_uppercase',
      'no_special',
      'contains_username',
      'contains_first_name',
    ]);
    expect(problemsOf(GOOD, { username: null, email: '', firstName: undefined })).toEqual([]);
  });
});

describe('refineNewPassword', () => {
  const schema = z
    .object({ email: z.string(), password: z.string(), confirm: z.string() })
    .superRefine(
      refineNewPassword(
        (problem) => problem,
        (values) => ({ email: values.email }),
      ),
    );
  const problems = (password: string, confirm: string) =>
    schema
      .safeParse({ email: 'mona@example.com', password, confirm })
      .error?.issues.map((i) => [i.path[0], i.message]);

  it('accepts a good password typed twice', () => {
    expect(problems(GOOD, GOOD)).toBeUndefined();
  });

  it('puts a mismatch under the second field, in any difference', () => {
    expect(problems(GOOD, GOOD.toLowerCase())).toEqual([['confirm', 'mismatch']]);
    expect(problems(GOOD, '')).toEqual([['confirm', 'mismatch']]);
  });

  it('reads the context from the values of the form', () => {
    expect(problems('Mona by the river!', 'Mona by the river!')).toEqual([
      ['password', 'contains_email_name'],
    ]);
  });
});

describe('passwordStrength', () => {
  it('grows with length and variety', () => {
    expect(passwordStrength('')).toBe(0);
    expect(passwordStrength('1234567890')).toBeLessThanOrEqual(1);
    expect(passwordStrength('Mango#47')).toBe(2);
    expect(passwordStrength('k7Q!2mVp')).toBe(3);
    expect(passwordStrength('Maple-tiger 47 orbit!')).toBe(4);
  });

  it('is good or very good (3 or 4) exactly when the policy accepts the password', () => {
    expect(passwordStrength('Maple tiger 47 orbit')).toBe(2);
    expect(passwordStrength('Omar-Maple-tiger 47 orbit!', { firstName: 'Omar' })).toBe(2);
    for (const pw of ['a', 'Mango#47', GOOD, 'k7Q!2mVp', 'Tr0ub4dor&3', ' '.repeat(12)]) {
      expect(passwordStrength(pw) >= PASSWORD_MIN_STRENGTH, pw).toBe(checkPassword(pw).ok);
    }
  });
});
