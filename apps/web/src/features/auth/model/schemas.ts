// Form schemas of the sign-in flow. The same schema checks the form in the browser and the
// input of the server action.

import { z } from 'zod';

import {
  e164Schema,
  SECOND_STEP_METHODS,
  toAsciiDigits,
  refineNewPassword,
  type NewPasswordFields,
  type NewPasswordProblem,
  type PasswordContext,
} from '@ig-skool/shared';
import { strings } from '@/strings';

const v = strings.auth.validation;

const emailField = z
  .string()
  .trim()
  .min(1, v.emailRequired)
  .max(254, v.emailInvalid)
  .pipe(z.email(v.emailInvalid))
  .transform((e) => e.toLowerCase());

export const signInSchema = z.strictObject({
  email: emailField,
  password: z.string().min(1, v.passwordRequired).max(200, v.passwordLong),
  next: z.string().max(512).optional(),
  /** The Turnstile pass, while Turnstile is configured. Supabase Auth checks it. */
  captchaToken: z.string().min(1).max(2048).optional(),
});
export type SignInInput = z.input<typeof signInSchema>;

export const codeField = z.string().regex(/^\d{6}$/, v.codeLength);

const captchaToken = z.string().min(1).max(2048).optional();

/** "Forgot password?": the address the reset code goes to. */
export const resetRequestSchema = z.strictObject({ email: emailField, captchaToken });
export type ResetRequestInput = z.input<typeof resetRequestSchema>;

/** The reset code from the email, with the address it was sent to. */
export const resetCodeSchema = z.strictObject({ email: emailField, code: codeField });
export type ResetCodeInput = z.input<typeof resetCodeSchema>;

/** The code from the sign-up email: the same two fields. */
export const emailCodeSchema = resetCodeSchema;
export type EmailCodeInput = ResetCodeInput;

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

/** The words for a problem the shared password policy found. */
export function passwordProblemMessage(problem: NewPasswordProblem): string {
  if (problem === 'too_short') return v.passwordShort;
  if (problem === 'too_long') return v.passwordLong;
  if (problem === 'no_uppercase') return v.passwordUppercase;
  if (problem === 'no_special') return v.passwordSpecial;
  if (problem === 'too_easy') return v.passwordEasy;
  if (problem === 'mismatch') return v.passwordMismatch;
  return v.passwordPersonal;
}

/** The shared check of a new password and its repeat, in the panel's words, for `superRefine`. */
export function newPasswordRule<T extends NewPasswordFields>(
  context: PasswordContext | ((values: T) => PasswordContext) = {},
) {
  return refineNewPassword<T>(passwordProblemMessage, context);
}

// Longer than any accepted password; the policy names the real limit.
const passwordField = z.string().max(1024, v.passwordLong);
export const newPasswordFields = z.strictObject({
  password: passwordField,
  confirm: passwordField,
});

/** Choosing a password: the form and the server action both check it, each with the context. */
export function passwordSchema(context: PasswordContext) {
  return newPasswordFields.superRefine(newPasswordRule(context));
}
export type PasswordInput = z.input<typeof newPasswordFields>;

/** A parent's new account: the shared rule with the email typed in the same form. */
export const signUpSchema = newPasswordFields
  .extend({ email: emailField, captchaToken })
  .superRefine(newPasswordRule((values) => ({ email: values.email })));
export type SignUpInput = z.input<typeof signUpSchema>;
