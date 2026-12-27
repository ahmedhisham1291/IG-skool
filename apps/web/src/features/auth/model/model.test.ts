import { describe, expect, it } from 'vitest';
import { groupSecret } from './enrolment';
import { AppError } from '@ig-skool/shared';
import { strings } from '@/strings';
import { allMethods, methodsFrom } from './factors';
import { authFailureFrom, failureFromAppError } from './failures';
import { formatCountdown, idlePhase } from './idle-timer';
import { readNotice, readSignInReason, withNotice } from './notices';
import {
  phoneSchema,
  sendSchema,
  signInFormSchema,
  signInSchema,
  signUpSchema,
  verifySchema,
} from './schemas';
import { canRemove, changePasswordSchema, hasMethod } from './security';

describe('authFailureFrom', () => {
  it('maps Supabase codes to messages that do not reveal accounts', () => {
    expect(authFailureFrom({ code: 'invalid_credentials', status: 400 })).toBe(
      'invalid_credentials',
    );
    expect(authFailureFrom({ code: 'user_not_found' })).toBe('invalid_credentials');
    expect(authFailureFrom({ code: 'otp_expired' })).toBe('code_expired');
    expect(authFailureFrom({ code: 'weak_password' })).toBe('weak_password');
  });

  it('falls back on status and error names', () => {
    expect(authFailureFrom({ status: 429 })).toBe('rate_limited');
    expect(authFailureFrom({ name: 'AuthRetryableFetchError' })).toBe('network');
    expect(authFailureFrom({ name: 'AuthSessionMissingError' })).toBe('session_expired');
    expect(authFailureFrom({ code: 'something_new', status: 500 })).toBe('internal');
  });
});

describe('methodsFrom', () => {
  const state = {
    strong: false,
    methods: { whatsapp: { masked: '+20 ••• ••• 4821' }, totp: true },
    can_replace_number: false,
    second_step_required: true,
    can_claim: false,
    whatsapp_available: true,
    totp_available: true,
  };

  it('lists confirmed methods, authenticator app first', () => {
    expect(methodsFrom(state).map((m) => m.kind)).toEqual(['totp', 'whatsapp']);
    expect(methodsFrom(state)[1]?.maskedPhone).toBe('+20 ••• ••• 4821');
  });

  it('hides a method the server does not offer, unless it is the only way', () => {
    expect(methodsFrom({ ...state, whatsapp_available: false }).map((m) => m.kind)).toEqual([
      'totp',
    ]);
    const onlyPhone = { ...state, methods: { ...state.methods, totp: false } };
    expect(methodsFrom({ ...onlyPhone, whatsapp_available: false }).map((m) => m.kind)).toEqual([
      'whatsapp',
    ]);
    expect(allMethods({ ...state, whatsapp_available: false })).toHaveLength(2);
  });
});

describe('failureFromAppError', () => {
  it('maps the second-step functions to words the user can act on', () => {
    expect(failureFromAppError(new AppError('code_invalid'))).toBe('code_wrong');
    expect(failureFromAppError(new AppError('code_locked'))).toBe('code_locked');
    expect(failureFromAppError(new AppError('last_step'))).toBe('last_method');
    expect(failureFromAppError(new AppError('phone_unsupported'))).toBe('phone_unsupported');
    expect(failureFromAppError(new AppError('not_configured'))).toBe('step_unavailable');
    expect(failureFromAppError(new Error('boom'))).toBe('internal');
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

  it('reads a WhatsApp number only while WhatsApp is offered (docs/adr/0131)', () => {
    const typed = { identifier: '0020 100 123 4821', password: 'x' };
    expect(signInFormSchema(true).parse(typed).identifier).toEqual({
      kind: 'phone',
      phone: '+201001234821',
    });
    expect(signInFormSchema(false).safeParse(typed).success).toBe(false);
    const account = {
      email: 'mona@school.example',
      password: 'A long new phrase!',
      confirm: 'A long new phrase!',
    };
    expect(signUpSchema(false).safeParse(account).success).toBe(true);
    expect(signUpSchema(true).safeParse({ ...account, phone: '' }).success).toBe(false);
    expect(signUpSchema(true).parse({ ...account, phone: '+20 100 123 4821' }).phone).toBe(
      '+201001234821',
    );
  });

  it('refuses unknown fields', () => {
    expect(signInSchema.safeParse({ email: 'a@b.co', password: 'x', role: 'admin' }).success).toBe(
      false,
    );
  });

  it('accepts only six digits as a code', () => {
    const base = { method: 'totp' };
    expect(verifySchema.safeParse({ ...base, code: '123456' }).success).toBe(true);
    expect(verifySchema.safeParse({ ...base, code: '12345' }).success).toBe(false);
    expect(verifySchema.safeParse({ ...base, code: '12345a' }).success).toBe(false);
  });

  it('reads international numbers by the shared E.164 rule', () => {
    expect(phoneSchema.parse({ phone: '+20 100 123 4821' }).phone).toBe('+201001234821');
    expect(phoneSchema.parse({ phone: '0020 100 123 4821' }).phone).toBe('+201001234821');
    expect(phoneSchema.safeParse({ phone: '0100 123 4821' }).success).toBe(false);
    expect(phoneSchema.parse({ phone: '+٢٠ ١٠٠ ١٢٣ ٤٨٢١' }).phone).toBe('+201001234821');
    expect(phoneSchema.parse({ phone: '۰۰۲۰ ۱۰۰ ۱۲۳ ۴۸۲۱' }).phone).toBe('+201001234821');
    expect(verifySchema.safeParse({ method: 'sms', code: '123456' }).success).toBe(false);
    expect(sendSchema.safeParse({ phone: '+201001234821' }).success).toBe(false);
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
  const totp = { kind: 'totp' as const };
  const phone = { kind: 'whatsapp' as const, maskedPhone: '+20 ••• ••• 4821' };

  it('never lets the last second step go', () => {
    expect(canRemove([totp], 'totp')).toBe(false);
    expect(canRemove([totp, phone], 'totp')).toBe(true);
    expect(canRemove([totp], 'whatsapp')).toBe(false);
    expect(hasMethod([phone], 'totp')).toBe(false);
  });

  it('maps the new Auth answers to words the user can act on', () => {
    expect(authFailureFrom({ code: 'captcha_failed', status: 400 })).toBe('captcha_failed');
    expect(authFailureFrom({ code: 'current_password_mismatch', status: 400 })).toBe(
      'current_wrong',
    );
    expect(authFailureFrom({ code: 'reauthentication_needed', status: 400 })).toBe(
      'reauthenticate',
    );
  });

  it('asks for the current password and a new one of the policy, typed twice', () => {
    const messages = (current: string, password: string, confirm = password) =>
      changePasswordSchema({ firstName: 'Mona' })
        .safeParse({ current, password, confirm })
        .error?.issues.map((i) => i.message);
    const v = strings.auth.validation;
    expect(messages('', 'A long new phrase!')).toEqual([v.passwordRequired]);
    expect(messages('old', 'A long new phrase!')).toBeUndefined();
    expect(messages('old', 'a long new phrase!')).toEqual([v.passwordUppercase]);
    expect(messages('old', 'A long new phrase')).toEqual([v.passwordSpecial]);
    expect(messages('old', 'Short!')).toEqual([v.passwordShort]);
    expect(messages('old', 'Summer sunshine!')).toEqual([v.passwordEasy]);
    expect(messages('old', 'Mona by the river!')).toEqual([v.passwordPersonal]);
    expect(messages('old', 'A long new phrase!', 'A long new phrasé!')).toEqual([
      v.passwordMismatch,
    ]);
  });

  it('tells a leaked password from a weak one', () => {
    const refused = { code: 'weak_password', status: 422 };
    expect(authFailureFrom({ ...refused, reasons: ['pwned'] })).toBe('leaked_password');
    expect(authFailureFrom({ ...refused, reasons: ['length'] })).toBe('weak_password');
    expect(failureFromAppError(new AppError('phone_taken'))).toBe('phone_taken');
  });

  it('carries an optional Turnstile pass on sign-in', () => {
    const base = { email: 'a@b.co', password: 'pw' };
    expect(signInSchema.safeParse(base).success).toBe(true);
    expect(signInSchema.safeParse({ ...base, captchaToken: 'pass' }).success).toBe(true);
    expect(signInSchema.safeParse({ ...base, captchaToken: 'x'.repeat(3000) }).success).toBe(false);
  });
});
