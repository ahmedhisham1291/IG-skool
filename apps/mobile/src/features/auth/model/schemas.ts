// Form schemas. Messages come from strings.ts; the rules from the policy in password.ts.
import { z } from 'zod';
import { strings } from '@/strings';
import { kidAuthEmail, oneTimeCodeSchema, usernameSchema } from '@ig-skool/shared';
import { passwordMessage } from './password';
import { toE164 } from './phone';

const v = strings.auth.validation;

const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email({ message: v.email }));
const currentPassword = z.string().min(1, { message: v.passwordRequired });
/** The shared rules, with our words: the field schemas in packages/shared carry no messages. */
function matches(schema: z.ZodType, message: string) {
  return z.string().refine((value) => schema.safeParse(value).success, { message });
}

export const codeSchema = matches(oneTimeCodeSchema, v.code);

export const kidSignInSchema = z.object({
  username: z.string().trim().toLowerCase().pipe(matches(usernameSchema, v.username)),
  password: currentPassword,
});
export type KidSignInValues = z.infer<typeof kidSignInSchema>;

export const adultSignInSchema = z.object({ email, password: currentPassword });
export type AdultSignInValues = z.infer<typeof adultSignInSchema>;

/** A new password, checked against the policy with the email as context. */
export const signUpSchema = z.object({ email, password: z.string() }).superRefine((values, ctx) => {
  const message = passwordMessage(values.password, { email: values.email });
  if (message) ctx.addIssue({ code: 'custom', path: ['password'], message });
});
export type SignUpValues = z.infer<typeof signUpSchema>;

export const emailOnlySchema = z.object({ email });
export type EmailOnlyValues = z.infer<typeof emailOnlySchema>;

export function newPasswordSchema(context: { email?: string }) {
  return z.object({ code: codeSchema, password: z.string() }).superRefine((values, ctx) => {
    const message = passwordMessage(values.password, context);
    if (message) ctx.addIssue({ code: 'custom', path: ['password'], message });
  });
}
export type NewPasswordValues = { code: string; password: string };

export const phoneSchema = z.object({
  phone: z.string().transform((value, ctx) => {
    const e164 = toE164(value);
    if (!e164) {
      ctx.addIssue({ code: 'custom', message: strings.auth.whatsapp.invalidNumber });
      return z.NEVER;
    }
    return e164;
  }),
});
export type PhoneInput = z.input<typeof phoneSchema>;
export type PhoneValues = z.output<typeof phoneSchema>;

/** The internal sign-in address of a kid. Never shown and never emailed. */
export function kidEmail(username: string): string {
  return kidAuthEmail(username.trim().toLowerCase());
}
