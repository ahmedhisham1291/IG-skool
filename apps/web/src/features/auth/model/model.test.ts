import { describe, expect, it } from 'vitest';
import { groupSecret } from './enrolment';
import { maskPhone, methodsFrom } from './factors';
import { authFailureFrom } from './failures';
import { formatCountdown, idlePhase } from './idle-timer';
import { readNotice, readSignInReason, withNotice } from './notices';
import { normalisePhone, phoneSchema, signInSchema, verifySchema } from './schemas';
import { canRemove, changePasswordSchema, hasMethod } from './security';

describe('authFailureFrom', () => {
  it('maps Supabase codes to messages that do not reveal accounts', () => {
    expect(authFailureFrom({ code: 'invalid_credentials', status: 400 })).toBe(
      'invalid_credentials',
    );
    expect(authFailureFrom({ code: 'user_not_found' })).toBe('invalid_credentials');
    expect(authFailureFrom({ code: 'mfa_verification_failed' })).toBe('code_wrong');
    expect(authFailureFrom({ code: 'mfa_challenge_expired' })).toBe('code_expired');
    expect(authFailureFrom({ code: 'weak_password' })).toBe('weak_password');
  });

  it('falls back on status and error names', () => {
    expect(authFailureFrom({ status: 429 })).toBe('rate_limited');
    expect(authFailureFrom({ name: 'AuthRetryableFetchError' })).toBe('network');
    expect(authFailureFrom({ name: 'AuthSessionMissingError' })).toBe('session_expired');
    expect(authFailureFrom({ code: 'something_new', status: 500 })).toBe('internal');
  });
});

describe('maskPhone', () => {
  it('keeps the country code and the last four digits', () => {
    expect(maskPhone('+201001234821')).toBe('+20 ••• ••• 4821');
    expect(maskPhone('201001234821')).toBe('+20 ••• ••• 4821');
  });

  it('shows nothing of a short or missing number', () => {
    expect(maskPhone('12345')).toBe('••• •••');
    expect(maskPhone(undefined)).toBe('••• •••');
  });
});

describe('methodsFrom', () => {
  const factors = [
    { id: 'p', factor_type: 'phone', status: 'verified', phone: '201001234821' },
    { id: 't', factor_type: 'totp', status: 'verified' },
    { id: 'u', factor_type: 'totp', status: 'unverified' },
  ];

  it('lists verified methods, authenticator app first', () => {
    expect(methodsFrom(factors, true).map((m) => m.factorId)).toEqual(['t', 'p']);
  });

  it('hides WhatsApp while it is switched off, unless it is the only way', () => {
    expect(methodsFrom(factors, false).map((m) => m.kind)).toEqual(['totp']);
    expect(methodsFrom([factors[0]!], false).map((m) => m.kind)).toEqual(['whatsapp']);
  });
});

describe('idlePhase', () => {
  const timeout = 30 * 60_000;
  const warning = 2 * 60_000;
  it('moves from active to warning to expired', () => {
    expect(idlePhase(0, 10 * 60_000, timeout, warning).phase).toBe('active');
    expect(idlePhase(0, 29 * 60_000, timeout, warning)).toEqual({
      phase: 'warning',
      remainingMs: 60_000,
    });
    expect(idlePhase(0, 31 * 60_000, timeout, warning).phase).toBe('expired');
  });

  it('formats the countdown, rounding up', () => {
    expect(formatCountdown(65_000)).toBe('1:05');
    expect(formatCountdown(400)).toBe('0:01');
    expect(formatCountdown(0)).toBe('0:00');
  });
});

describe('schemas', () => {
  it('trims and lowercases the email', () => {
    const parsed = signInSchema.parse({ email: '  Mona@School.Example ', password: 'x' });
    expect(parsed.email).toBe('mona@school.example');
  });

  it('refuses unknown fields', () => {
    expect(signInSchema.safeParse({ email: 'a@b.co', password: 'x', role: 'admin' }).success).toBe(
      false,
    );
  });

  it('accepts only six digits as a code', () => {
    const base = {
      factorId: '6f1c1f9e-3b7a-4d61-9a0e-6d1f7a8b2c01',
      challengeId: 'c0ffee00-1234-4abc-9def-0123456789ab',
    };
    expect(verifySchema.safeParse({ ...base, code: '123456' }).success).toBe(true);
    expect(verifySchema.safeParse({ ...base, code: '12345' }).success).toBe(false);
    expect(verifySchema.safeParse({ ...base, code: '12345a' }).success).toBe(false);
  });

  it('normalises international numbers', () => {
    expect(normalisePhone('+20 100 123 4821')).toBe('+201001234821');
    expect(normalisePhone('0020 100 123 4821')).toBe('+201001234821');
    expect(phoneSchema.safeParse({ phone: '+20 100 123 4821' }).success).toBe(true);
    expect(phoneSchema.safeParse({ phone: '0100 123 4821' }).success).toBe(false);
  });
});

describe('notices', () => {
  it('reads only known values', () => {
    expect(readSignInReason('idle')).toBe('idle');
    expect(readSignInReason('<script>')).toBeNull();
    expect(readNotice('two_step_on')).toBe('two_step_on');
    expect(readNotice(['two_step_on'])).toBeNull();
  });

  it('adds a notice to a path with or without a query', () => {
    expect(withNotice('/admin/content', 'two_step_on')).toBe('/admin/content?notice=two_step_on');
    expect(withNotice('/admin/q?x=1', 'password_saved')).toBe('/admin/q?x=1&notice=password_saved');
  });

  it('groups a key in fours', () => {
    expect(groupSecret('JBSWY3DPEHPK3PXP')).toBe('JBSW Y3DP EHPK 3PXP');
  });
});

describe('security', () => {
  const totp = { factorId: '00000000-0000-4000-8000-000000000001', kind: 'totp' as const };
  const phone = {
    factorId: '00000000-0000-4000-8000-000000000002',
    kind: 'whatsapp' as const,
    maskedPhone: '+20 ••• ••• 4821',
  };

  it('never lets the last second step go', () => {
    expect(canRemove([totp], totp.factorId)).toBe(false);
    expect(canRemove([totp, phone], totp.factorId)).toBe(true);
    expect(canRemove([totp, phone], '00000000-0000-4000-8000-000000000009')).toBe(false);
    expect(hasMethod([phone], 'totp')).toBe(false);
  });

  it('maps the new Auth answers to words the user can act on', () => {
    expect(authFailureFrom({ code: 'captcha_failed', status: 400 })).toBe('captcha_failed');
    expect(authFailureFrom({ code: 'mfa_verification_rejected', status: 403 })).toBe('code_locked');
    expect(authFailureFrom({ code: 'current_password_mismatch', status: 400 })).toBe(
      'current_wrong',
    );
    expect(authFailureFrom({ code: 'reauthentication_needed', status: 400 })).toBe(
      'reauthenticate',
    );
  });

  it('asks for the current password and a policy-length new one', () => {
    expect(changePasswordSchema.safeParse({ current: '', password: 'x'.repeat(12) }).success).toBe(
      false,
    );
    expect(
      changePasswordSchema.safeParse({ current: 'old', password: 'a long new phrase' }).success,
    ).toBe(true);
  });

  it('carries an optional Turnstile pass on sign-in', () => {
    const base = { email: 'a@b.co', password: 'pw' };
    expect(signInSchema.safeParse(base).success).toBe(true);
    expect(signInSchema.safeParse({ ...base, captchaToken: 'pass' }).success).toBe(true);
    expect(signInSchema.safeParse({ ...base, captchaToken: 'x'.repeat(3000) }).success).toBe(false);
  });
});
