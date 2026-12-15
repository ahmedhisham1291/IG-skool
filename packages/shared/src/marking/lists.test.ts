// W120: two values joined by "or" or "and" for a ± key, and "and" in a plain list.
import { describe, expect, it } from 'vitest';

import { mark } from './mark.ts';

const exact = { type: 'exact', marks: 1 } as const;

function correct(key: object, text: string): boolean {
  return mark(exact, key, { text }).isCorrect;
}

describe('± keys', () => {
  const bare = { accepted: ['±8'] };
  const named = { accepted: ['x = ±8'] };

  it.each(['8 or -8', '-8 or 8', '8 and -8', '8, -8', '-8, 8', '8 OR −8', '+8 or -8', '±8', '+-8'])(
    '±8 accepts %s',
    (text) => expect(correct(bare, text)).toBe(true),
  );
  it.each([
    'x = 8 or x = -8',
    'x=8 and x=-8',
    'x = -8 or x = 8',
    'x = 8, x = -8',
    'X = 8 or x = -8',
  ])('x = ±8 accepts %s', (text) => expect(correct(named, text)).toBe(true));
  it.each(['8 or 8', '8 or -9', '8', '-8', '8 or -8 or 0', 'x = 8 or y = -8', '8 or', 'or -8'])(
    '±8 refuses %s',
    (text) => expect(correct(bare, text) || correct(named, text)).toBe(false),
  );
  it('reads expressions too', () => {
    expect(correct({ accepted: ['±2√3'] }, '2√3 or -2√3')).toBe(true);
    expect(correct({ accepted: ['±2√3'] }, '2√3 or -√3')).toBe(false);
  });
  it('a key without ± is not read this way', () => {
    expect(correct({ accepted: ['8'] }, '8 or -8')).toBe(false);
    expect(correct({ accepted: ['(8,-8)'] }, '8 or -8')).toBe(false);
  });
});

describe('plain list keys', () => {
  it.each(['2, 3, 5 and 7', '2, 3, 5, and 7', '2 and 3 and 5 and 7'])('accepts %s', (text) =>
    expect(correct({ accepted: ['2, 3, 5, 7'] }, text)).toBe(true),
  );
  it('keeps the order of a list', () => {
    expect(correct({ accepted: ['-4, 3'] }, '-4 and 3')).toBe(true);
    expect(correct({ accepted: ['-4, 3'] }, '3 and -4')).toBe(false);
  });
  it('does not read "or" as a list', () => {
    expect(correct({ accepted: ['4, 5'] }, '4 or 5')).toBe(false);
  });
  it('does not read "and" for coordinate keys', () => {
    expect(correct({ accepted: ['(1,5)', '1,5'] }, '1 and 5')).toBe(false);
  });
});
