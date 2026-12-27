import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  DISPLAY_CODES,
  ERROR_REASONS,
  displayCode,
  isOurFault,
  newReference,
  referenceOf,
} from './error-codes.ts';
import { ERROR_CODES } from './errors.ts';
import { safeText } from './monitoring/index.ts';

const codes = Object.values(DISPLAY_CODES);

describe('the codes people see', () => {
  it('has one code for every error, each used once, in one form', () => {
    expect(Object.keys(DISPLAY_CODES).sort()).toEqual([...ERROR_CODES, ...ERROR_REASONS].sort());
    expect(new Set(codes).size).toBe(codes.length);
    for (const code of codes) expect(code).toMatch(/^[A-Z]{2}-[12]\d\d$/);
  });

  it('is the table of docs/ERROR_CODES.md, no more and no less', () => {
    const page = readFileSync(new URL('../../../docs/ERROR_CODES.md', import.meta.url), 'utf8');
    const rows = [...page.matchAll(/^\| ([A-Z]{2}-\d{3}) \|/gm)].map((row) => row[1]);
    expect(rows.sort()).toEqual([...codes].sort());
  });

  it('marks the faults on our side', () => {
    expect(isOurFault('captcha_failed')).toBe(false);
    expect(isOurFault('captcha_unavailable')).toBe(true);
    expect(isOurFault('network')).toBe(false);
    expect(displayCode('internal', 'KTRWMX')).toBe('SV-203-KTRWMX');
    expect(displayCode('invalid_credentials')).toBe('SI-101');
  });
});

describe('references', () => {
  it('are six letters that the monitoring scrubber lets through', () => {
    for (const at of [0, 0.5, 0.999999]) {
      const ref = newReference(() => at);
      expect(ref).toMatch(/^[B-DF-HJ-NP-TV-XZ]{6}$/);
      expect(safeText(ref)).toBe(ref);
    }
  });

  it('stay with their error', () => {
    const error = new Error('x');
    const first = referenceOf(error);
    expect(first.fresh).toBe(true);
    expect(referenceOf(error)).toEqual({ ref: first.ref, fresh: false });
    expect(referenceOf('a string').fresh).toBe(true);
  });
});
