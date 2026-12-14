// Form schemas of the sign-in flow. The same schema checks the form in the browser and the
// input of the server action.

import { z } from 'zod';

import {
  e164Schema,
  SECOND_STEP_METHODS,
  toAsciiDigits,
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

const captchaToken = z.string().min(1).max(2048).optional();

/** A code of the second step: at sign-in, or the last step of a set-up. */
export const verifySchema = z.strictObject({
  method: z.enum(SECOND_STEP_METHODS),
  code: codeField,
  next: z.string().max(512).optional(),
});
export type VerifyInput = z.input<typeof verifySchema>;

/** A WhatsApp sign-in code goes to the stored number: no number in the request. */
export const sendSchema = z.strictObject({ captchaToken });
export type SendInput = z.input<typeof sendSchema>;

/**
 * International numbers only, by the shared E.164 rule; a leading "00" reads as "+", and
 * Arabic-Indic digits as 0-9.
 */
export const phoneSchema = z.strictObject({
  phone: z
    .string()
    .max(32, v.phoneInvalid)
    .transform((raw) => toAsciiDigits(raw).trim().replace(/^00/, '+'))
    .refine((value) => e164Schema.safeParse(value).success, v.phoneInvalid)
    .transform((value) => e164Schema.parse(value)),
  captchaToken,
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
