// Form schemas. Messages come from strings.ts; the rules from the policy in password.ts.
import { z } from 'zod';
import { strings } from '@/strings';
import {
  kidCodeSchema,
  normalizeKidCode,
  oneTimeCodeSchema,
  readIdentifier,
  type Identifier,
} from '@ig-skool/shared';
import { newPasswordRule } from './password';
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

/** The kid's code as typed or pasted ("1234 5678"); the digits are what is sent. */
export const kidSignInSchema = z.object({
  code: z.string().transform(normalizeKidCode).pipe(matches(kidCodeSchema, v.kidCode)),
});

/** An email, or a WhatsApp number while WhatsApp is offered. */
function identifier(whatsapp: boolean) {
  return z.string().transform((value, ctx): Identifier => {
    const read = readIdentifier(value);
    if (read && (whatsapp || read.kind === 'email')) return read;
    ctx.addIssue({ code: 'custom', message: whatsapp ? v.emailOrNumber : v.email });
    return z.NEVER;
  });
}

export function adultSignInSchema(whatsapp: boolean) {
  return z.object({ identifier: identifier(whatsapp), password: currentPassword });
}
export type AdultSignInValues = z.output<ReturnType<typeof adultSignInSchema>>;

const phoneField = z.string().transform((value, ctx) => {
  const e164 = toE164(value);
  if (!e164) {
    ctx.addIssue({ code: 'custom', message: strings.auth.whatsapp.invalidNumber });
    return z.NEVER;
  }
  return e164;
});

/** A new password, checked against the policy with the email as context. */
export function signUpSchema(whatsapp: boolean) {
  return z
    .object({
      email,
      // Asked only while WhatsApp is offered; an empty field is then an error.
      phone: whatsapp ? phoneField : z.string(),
      password: z.string(),
      confirm: z.string(),
    })
    .superRefine(newPasswordRule((values) => ({ email: values.email })));
}
export type SignUpValues = z.output<ReturnType<typeof signUpSchema>>;

export const emailOnlySchema = z.object({ email });

export function newPasswordSchema(context: { email?: string }) {
  return z
    .object({ code: codeSchema, password: z.string(), confirm: z.string() })
    .superRefine(newPasswordRule(context));
}
/** A new password alone, where the code is already proven. */
export function chosenPasswordSchema(context: { email?: string }) {
  return z
    .object({ password: z.string(), confirm: z.string() })
    .superRefine(newPasswordRule(context));
}
export type NewPasswordValues = { code: string; password: string; confirm: string };

export const phoneSchema = z.object({ phone: phoneField });
export type PhoneInput = z.input<typeof phoneSchema>;
