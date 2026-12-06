import { describe, expect, it } from 'vitest';
import { isRole, ROLES } from './index.ts';

describe('isRole', () => {
  it('accepts every known role', () => {
    for (const role of ROLES) expect(isRole(role)).toBe(true);
  });

  it('rejects anything else', () => {
    expect(isRole('student')).toBe(false);
    expect(isRole('')).toBe(false);
    expect(isRole(undefined)).toBe(false);
    expect(isRole(1)).toBe(false);
  });
});
