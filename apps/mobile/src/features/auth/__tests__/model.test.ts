import { strings } from '@/strings';
import { secondsLeft } from '../model/cooldown';
import { isAuthReason, reasonFromSupabaseCode, sharedCodeFromSupabase } from '../model/errors';
import { meterLevel } from '../model/password';
import { toE164 } from '../model/phone';
import {
  adultSignInSchema,
  codeSchema,
  kidSignInSchema,
  newPasswordSchema,
  phoneSchema,
  signUpSchema,
} from '../model/schemas';
import { groupKey, isOtpauthUri } from '../model/totp';
import {
  SAMPLE_EASY_PASSWORD,
  SAMPLE_EMAIL,
  SAMPLE_NAMED_PASSPHRASE,
  SAMPLE_PASSPHRASE,
  SAMPLE_SHORT_PASSWORD,
} from '../model/samples';

describe('phone numbers', () => {
  it('accepts international numbers only', () => {
    expect(toE164('+20 100 123 4567')).toBe('+201001234567');
    expect(toE164('0020 100 123 4567')).toBe('+201001234567');
    expect(toE164('0100 123 4567')).toBeNull();
    expect(toE164('+20 12')).toBeNull();
    expect(toE164('+0 100 123 4567')).toBeNull();
  });

  it('reads a number typed with Arabic-Indic digits', () => {
    expect(toE164('+٢٠ ١٠٠ ١٢٣ ٤٥٦٧')).toBe('+201001234567');
    expect(toE164('٠٠٢٠ ۱۰۰ ۱۲۳ ۴۵۶۷')).toBe('+201001234567');
    expect(toE164('٠١٠٠ ١٢٣ ٤٥٦٧')).toBeNull();
  });
});

describe('password words', () => {
  it('uses the shared policy and our words', () => {
    const schema = newPasswordSchema({ email: SAMPLE_EMAIL });
    const messages = (password: string, confirm = password) =>
      schema.safeParse({ code: '123456', password, confirm }).error?.issues.map((i) => i.message);
    expect(messages(SAMPLE_SHORT_PASSWORD)).toEqual([strings.password.too_short]);
    expect(messages('tall green river boats!')).toEqual([strings.password.no_uppercase]);
    expect(messages('Tall green river boats')).toEqual([strings.password.no_special]);
    expect(messages(SAMPLE_NAMED_PASSPHRASE)).toEqual([strings.password.contains_email_name]);
    expect(messages(SAMPLE_EASY_PASSWORD)).toEqual([strings.password.too_easy]);
    expect(messages(SAMPLE_PASSPHRASE, 'Tall green river boat!')).toEqual([
      strings.password.mismatch,
    ]);
    expect(messages(SAMPLE_PASSPHRASE)).toBeUndefined();
  });

  it('shows at least "Too weak" once something is typed', () => {
    expect(meterLevel('')).toBe(0);
    expect(meterLevel('a')).toBe(1);
    expect(meterLevel('Compass, ruler and 3 pencils')).toBeGreaterThanOrEqual(3);
  });
});

describe('form schemas', () => {
  it('reads a typed or pasted kid code and needs all 8 digits', () => {
    expect(kidSignInSchema.parse({ code: '4820 7153' }).code).toBe('48207153');
    expect(kidSignInSchema.parse({ code: ' 4820-7153 ' }).code).toBe('48207153');
    const short = kidSignInSchema.safeParse({ code: '4820' });
    expect(short.success).toBe(false);
    expect(short.error?.issues[0]?.message).toBe(strings.auth.validation.kidCode);
    expect(kidSignInSchema.safeParse({ code: '4820 715a' }).success).toBe(false);
  });

  it('needs an email and a password to sign in', () => {
    const result = adultSignInSchema(false).safeParse({ identifier: 'mona@', password: '' });
    expect(result.success).toBe(false);
    const messages = result.success ? [] : result.error.issues.map((i) => i.message);
    expect(messages).toEqual([
      strings.auth.validation.email,
      strings.auth.validation.passwordRequired,
    ]);
  });

  it('reads an email or a WhatsApp number, the number only while WhatsApp is offered', () => {
    const read = (whatsapp: boolean, identifier: string) =>
      adultSignInSchema(whatsapp).safeParse({ identifier, password: 'x' });
    expect(read(true, '٠٠٢٠ ١٠٠ ١٢٣ ٤٥٦٧').data?.identifier).toEqual({
      kind: 'phone',
      phone: '+201001234567',
    });
    expect(read(true, 'Mona@Example.com').data?.identifier).toEqual({
      kind: 'email',
      email: 'mona@example.com',
    });
    expect(read(false, '+20 100 123 4567').error?.issues[0]?.message).toBe(
      strings.auth.validation.email,
    );
    expect(read(true, '0100 123 4567').error?.issues[0]?.message).toBe(
      strings.auth.validation.emailOrNumber,
    );
  });

  it('asks for a number at sign-up only while WhatsApp is offered', () => {
    const values = {
      email: SAMPLE_EMAIL,
      phone: '',
      password: SAMPLE_PASSPHRASE,
      confirm: SAMPLE_PASSPHRASE,
    };
    expect(signUpSchema(false).safeParse(values).success).toBe(true);
    expect(signUpSchema(true).safeParse(values).success).toBe(false);
    expect(signUpSchema(true).parse({ ...values, phone: '+20 100 123 4567' }).phone).toBe(
      '+201001234567',
    );
  });

  it('checks a new password against the policy with the email as context', () => {
    const result = signUpSchema(false).safeParse({
      email: SAMPLE_EMAIL,
      phone: '',
      password: SAMPLE_NAMED_PASSPHRASE,
      confirm: SAMPLE_NAMED_PASSPHRASE,
    });
    expect(result.success).toBe(false);
    expect(
      signUpSchema(false).safeParse({
        email: 'Mona@Example.com',
        phone: '',
        password: SAMPLE_PASSPHRASE,
        confirm: SAMPLE_PASSPHRASE,
      }).success,
    ).toBe(true);
  });

  it('takes six digits as a code and a phone in E.164', () => {
    expect(codeSchema.safeParse('123456').success).toBe(true);
    expect(codeSchema.safeParse('12345').success).toBe(false);
    expect(phoneSchema.parse({ phone: '+20 100 123 4567' }).phone).toBe('+201001234567');
    expect(phoneSchema.safeParse({ phone: '0100' }).success).toBe(false);
  });
});

describe('error mapping', () => {
  it('keeps two sign-in reasons of our own', () => {
    expect(reasonFromSupabaseCode('invalid_credentials')).toBe('invalid_credentials');
    expect(reasonFromSupabaseCode('email_not_confirmed')).toBe('email_not_confirmed');
    expect(reasonFromSupabaseCode('otp_expired')).toBeNull();
    expect(isAuthReason('code_invalid')).toBe(false);
  });

  it('maps Supabase Auth codes to shared codes', () => {
    expect(sharedCodeFromSupabase('otp_expired')).toBe('code_expired');
    expect(sharedCodeFromSupabase('mfa_verification_failed')).toBe('code_invalid');
    expect(sharedCodeFromSupabase('weak_password')).toBe('password_weak');
    expect(sharedCodeFromSupabase('over_sms_send_rate_limit')).toBe('rate_limited');
    expect(sharedCodeFromSupabase('mfa_phone_enroll_not_enabled')).toBe('not_configured');
    expect(sharedCodeFromSupabase('something_else')).toBeNull();
    expect(sharedCodeFromSupabase(undefined)).toBeNull();
  });
});

describe('small helpers', () => {
  it('counts down the resend wait', () => {
    expect(secondsLeft(null, 1000, 60)).toBe(0);
    expect(secondsLeft(0, 1000, 60)).toBe(59);
    expect(secondsLeft(0, 61_000, 60)).toBe(0);
  });

  it('groups the setup key and only opens otpauth links', () => {
    expect(groupKey('AAAABBBBCCCCDDDD')).toBe('AAAA BBBB CCCC DDDD');
    expect(isOtpauthUri('otpauth://totp/IG:me?secret=X')).toBe(true);
    expect(isOtpauthUri('https://example.com')).toBe(false);
  });
});
