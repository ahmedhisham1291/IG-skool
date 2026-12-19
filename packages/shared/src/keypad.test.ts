import { describe, expect, it } from 'vitest';

import { KEYPAD_TEXTS, keypadCanType, keypadSpelling } from './keypad.ts';
import { mark } from './marking/index.ts';

describe('the answer keypad', () => {
  it('has the signs a pupil needs, each once', () => {
    for (const sign of ['±', '≤', '≥', ',', '+', '=', '<', '>', ':', '%', '°', '×', '÷', 'π'])
      expect(KEYPAD_TEXTS).toContain(sign);
    expect(new Set(KEYPAD_TEXTS).size).toBe(KEYPAD_TEXTS.length);
  });

  it('types keypad signs and letters, and nothing else', () => {
    expect(keypadCanType('x ≥ -4')).toBe(true);
    expect(keypadCanType('±5')).toBe(true);
    expect(keypadCanType('12 cm^(2)')).toBe(true);
    expect(keypadCanType('5!')).toBe(false);
    expect(keypadCanType('11, 13, 15, …')).toBe(false);
    expect(keypadCanType('\\frac{1}{2}')).toBe(false);
  });

  it('spells an answer the way the keypad types it', () => {
    expect(keypadSpelling('+-13')).toBe('±13');
    expect(keypadSpelling('x = +/-9')).toBe('x = ±9');
    expect(keypadSpelling('3+-2')).toBe('3+-2');
    expect(keypadSpelling('-3<=w<4.5')).toBe('-3≤w<4.5');
    expect(keypadSpelling('x >= −4')).toBe('x ≥ -4');
    expect(keypadSpelling('2^2*3*5')).toBe('2^(2)×3×5');
    expect(keypadSpelling('7pi')).toBe('7π');
    expect(keypadSpelling('4sqrt(k)')).toBe('4√(k)');
    expect(keypadSpelling('√5')).toBe('√(5)');
    expect(keypadSpelling('n^2 + 6')).toBe('n^(2) + 6');
    expect(keypadSpelling('10^{12}')).toBe('10^(12)');
    expect(keypadSpelling('cm²')).toBe('cm^(2)');
  });

  it('is read by the engine as typed: both square roots of 25', () => {
    const key = { accepted: ['±5', '5, -5'] };
    const right = (text: string) => mark({ type: 'exact', marks: 1 }, key, { text }).isCorrect;
    for (const text of [
      '±5',
      '5, -5',
      '-5, 5',
      '5 or -5',
      '+5 or -5',
      '-5 and 5',
      '± 5',
      '+5, -5',
      '-5,+5',
    ])
      expect(right(text)).toBe(true);
    for (const text of ['5', '-5', '±25', '5, 5']) expect(right(text)).toBe(false);
  });

  it('reads the ≤ and ≥ keys as <= and >=', () => {
    const key = { accepted: ['x<=7'] };
    const right = (text: string) => mark({ type: 'exact', marks: 1 }, key, { text }).isCorrect;
    for (const text of ['x≤7', 'x ≤ 7', 'x⩽7', 'x<=7']) expect(right(text)).toBe(true);
    expect(right('x<7')).toBe(false);
    expect(right('x≥7')).toBe(false);
  });
});
