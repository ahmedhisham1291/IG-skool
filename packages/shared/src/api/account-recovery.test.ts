import { describe, expect, it } from 'vitest';
import {
  changeEmailRequest,
  phoneSignInRequest,
  readIdentifier,
  whatsappResetRequest,
} from './account-recovery.ts';

describe('readIdentifier', () => {
  it('reads an email in any case', () => {
    expect(readIdentifier(' Mona@Example.com ')).toEqual({
      kind: 'email',
      email: 'mona@example.com',
    });
  });

  it.each(['+20 100 123 4821', '0020 100 123 4821', '+٢٠ ١٠٠ ١٢٣ ٤٨٢١', '+20-100-123-4821'])(
    'reads the number %s',
    (typed) => {
      expect(readIdentifier(typed)).toEqual({ kind: 'phone', phone: '+201001234821' });
    },
  );

  it.each(['', 'mona', 'mona@', '0100 123 4821', '+20 12'])('refuses %s', (typed) => {
    expect(readIdentifier(typed)).toBeNull();
  });
});

describe('requests', () => {
  it('are strict and bounded', () => {
    const phone = '+201001234821';
    expect(phoneSignInRequest.safeParse({ phone, password: 'x' }).success).toBe(true);
    expect(phoneSignInRequest.safeParse({ phone, password: 'x'.repeat(1025) }).success).toBe(false);
    expect(
      phoneSignInRequest.safeParse({ phone, password: 'x', email: 'a@example.com' }).success,
    ).toBe(false);
    expect(
      whatsappResetRequest.safeParse({ action: 'finish', ticket: 'abc', password: 'x' }).success,
    ).toBe(false);
    expect(changeEmailRequest.parse({ action: 'start', email: ' New@Example.com' })).toEqual({
      action: 'start',
      email: 'new@example.com',
    });
  });
});
