// Form schemas of the sign-in flow. The same schema checks the form in the browser and the
// input of the server action.

import { z } from 'zod';

import {
  SECOND_STEP_METHODS,
  readPhone,
  refineNewPassword,
  type NewPasswordFields,
  type NewPasswordProblem,
  readIdentifier,
  resetTicketSchema as ticketSchema,
  type Identifier,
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

const signInPassword = z.string().min(1, v.passwordRequired).max(200, v.passwordLong);

/** The email, or a parent's WhatsApp number while WhatsApp is offered (docs/adr/0131). */
function identifierField(whatsapp: boolean) {
  return z
    .string()
    .trim()
    .min(1, whatsapp ? v.identifierInvalid : v.emailRequired)
    .max(254, v.emailInvalid)
    .transform((value, ctx): Identifier => {
      const read = readIdentifier(value);
      if (read && (whatsapp || read.kind === 'email')) return read;
      ctx.addIssue({
        code: 'custom',
        message: whatsapp ? v.identifierInvalid : v.emailInvalid,
      });
      return z.NEVER;
    });
}

/** The sign-in form: one field for both. It only picks which of the two actions is called. */
export function signInFormSchema(whatsapp: boolean) {
  return z.strictObject({ identifier: identifierField(whatsapp), password: signInPassword });
}
export type SignInFormValues = z.input<ReturnType<typeof signInFormSchema>>;
export type SignInFormResult = z.output<ReturnType<typeof signInFormSchema>>;

const firstStep = {
  password: signInPassword,
  next: z.string().max(512).optional(),
  /** The Turnstile pass, while Turnstile is configured. */
  captchaToken: z.string().min(1).max(2048).optional(),
};

/** Sign-in by email. */
export const signInSchema = z.strictObject({ email: emailField, ...firstStep });
export type SignInInput = z.input<typeof signInSchema>;

export const codeField = z.string().regex(/^\d{6}$/, v.codeLength);

const captchaToken = z.string().min(1).max(2048).optional();

/** "Forgot password?": the address the reset code goes to. */
export const resetRequestSchema = z.strictObject({ email: emailField, captchaToken });
export type ResetRequestInput = z.input<typeof resetRequestSchema>;

/** The reset code from the email, with the address it was sent to. */
export const resetCodeSchema = z.strictObject({ email: emailField, code: codeField, captchaToken });
export type ResetCodeInput = z.input<typeof resetCodeSchema>;

/**
 * The code from the sign-up email, with the password the parent has just typed while the page still
 * holds it. Without one the password is chosen after the code (confirmEmailCode).
 */
export const emailCodeSchema = resetCodeSchema.extend({
  password: z.string().min(1).max(1024).optional(),
});
export type EmailCodeInput = z.input<typeof emailCodeSchema>;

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
const phoneField = z
  .string()
  .max(32, v.phoneInvalid)
  .transform((raw, ctx) => {
    const phone = readPhone(raw);
    if (phone) return phone;
    ctx.addIssue({ code: 'custom', message: v.phoneInvalid });
    return z.NEVER;
  });
export const phoneSchema = z.strictObject({ phone: phoneField, captchaToken });
export type PhoneInput = z.input<typeof phoneSchema>;

/** Sign-in by a parent's WhatsApp number (docs/adr/0131). */
export const numberSignInSchema = z.strictObject({ phone: phoneField, ...firstStep });
export type NumberSignInInput = z.input<typeof numberSignInSchema>;

/** The reset code from WhatsApp, with the number it was sent to. */
export const resetPhoneCodeSchema = z.strictObject({ phone: phoneField, code: codeField });
export type ResetPhoneCodeInput = z.input<typeof resetPhoneCodeSchema>;
export { ticketSchema };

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
/** The last step of a reset by WhatsApp: the ticket of the right code goes with the password. */
export type TicketPasswordInput = PasswordInput & { ticket: string };

export type SignUpInput = PasswordInput & {
  email: string;
  phone?: string;
  captchaToken?: string;
};

/**
 * A parent's new account: the shared rule with the email typed in the same form. The number is
 * needed while WhatsApp is offered (docs/adr/0131) and refused as an unknown field while it is not.
 */
export function signUpSchema(whatsapp: boolean): z.ZodType<SignUpInput, SignUpInput> {
  const account = newPasswordFields.extend({ email: emailField, captchaToken });
  const rule = newPasswordRule<PasswordInput & { email: string }>(({ email }) => ({ email }));
  return whatsapp
    ? account.extend({ phone: phoneField }).superRefine(rule)
    : account.superRefine(rule);
}
