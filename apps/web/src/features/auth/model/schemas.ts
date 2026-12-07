// Form schemas of the sign-in flow. The same schema checks the form in the browser and the
// input of the server action.

import { z } from 'zod';

import {
  PASSWORD_MAX_BYTES,
  PASSWORD_MIN_LENGTH,
  utf8ByteLength,
  type PasswordProblem,
} from '@ig-skool/shared';
import { strings } from '@/strings';

const v = strings.auth.validation;

export const signInSchema = z.strictObject({
  email: z
    .string()
    .trim()
    .min(1, v.emailRequired)
    .pipe(z.email(v.emailInvalid))
    .transform((e) => e.toLowerCase()),
  password: z.string().min(1, v.passwordRequired).max(200, v.passwordLong),
  next: z.string().max(512).optional(),
  /** The Turnstile pass, while Turnstile is configured. Supabase Auth checks it. */
  captchaToken: z.string().min(1).max(2048).optional(),
});
export type SignInInput = z.input<typeof signInSchema>;

export const codeField = z.string().regex(/^\d{6}$/, v.codeLength);

export const verifySchema = z.strictObject({
  factorId: z.uuid(),
  challengeId: z.uuid(),
  code: codeField,
  next: z.string().max(512).optional(),
});
export type VerifyInput = z.input<typeof verifySchema>;

export const challengeSchema = z.strictObject({ factorId: z.uuid() });

/** International numbers only: a plus, a country code, up to 15 digits. Spaces are ignored. */
export function normalisePhone(raw: string): string {
  const trimmed = raw.trim();
  const digits = trimmed.replace(/\D/g, '');
  return trimmed.startsWith('+') || trimmed.startsWith('00')
    ? `+${trimmed.startsWith('00') ? digits.slice(2) : digits}`
    : digits;
}

export const phoneSchema = z.strictObject({
  phone: z
    .string()
    .max(32)
    .transform(normalisePhone)
    .pipe(z.string().regex(/^\+[1-9]\d{7,14}$/, v.phoneInvalid)),
});
export type PhoneInput = z.input<typeof phoneSchema>;

// Length only: the full policy (checkPassword in packages/shared) needs the user's name and
// email, so the form and the action run it with those.
export const passwordSchema = z.strictObject({
  password: z
    .string()
    .min(PASSWORD_MIN_LENGTH, v.passwordShort)
    .refine((value) => utf8ByteLength(value) <= PASSWORD_MAX_BYTES, v.passwordLong),
});

/** The message for the first problem the shared password policy found. */
export function passwordProblemMessage(problem: PasswordProblem): string {
  if (problem === 'too_short') return v.passwordShort;
  if (problem === 'too_long') return v.passwordLong;
  return v.passwordPersonal;
}
export type PasswordInput = z.input<typeof passwordSchema>;
