import { describe, expect, it } from 'vitest';
import { Constants, ROLES } from './index.ts';

describe('generated database types', () => {
  it('list the same roles as ROLES', () => {
    expect([...Constants.public.Enums.app_role]).toEqual([...ROLES]);
  });
});
