// Sign-in by email or WhatsApp number, the reset of a forgotten password by a WhatsApp code and
// the change of the account's email (docs/adr/0131). Request objects are strict.
import { z } from 'zod';
import { toAsciiDigits } from '../digits.ts';
import { oneTimeCodeSchema } from './accounts.ts';
import { e164Schema } from './second-step.ts';

/** What a parent types to say who they are: the account's email or its WhatsApp number. */
export type Identifier = { kind: 'email'; email: string } | { kind: 'phone'; phone: string };

export const emailSchema = z.string().trim().toLowerCase().max(254).pipe(z.email());

/** A number as people type it, in E.164: a leading 00 is a plus, Arabic digits are digits. */
export function readPhone(value: string): string | null {
  const typed = toAsciiDigits(value).trim().replace(/^00/, '+');
  const parsed = e164Schema.safeParse(typed);
  return parsed.success ? parsed.data : null;
}

/** Reads the one field of the sign-in form; null when it is neither. */
export function readIdentifier(value: string): Identifier | null {
  if (value.includes('@')) {
    const email = emailSchema.safeParse(value);
    return email.success ? { kind: 'email', email: email.data } : null;
  }
  const phone = readPhone(value);
  return phone ? { kind: 'phone', phone } : null;
}

const ok = z.literal(true);
const turnstileToken = z.string().min(1).max(2048).optional();
/** Sign-in accepts whatever was once accepted; 1 KB is only a bound on the input. */
const passwordField = z.string().min(1).max(1024);

// phone-sign-in: called with the publishable key and no session --------------------------------

export const phoneSignInRequest = z.strictObject({
  phone: e164Schema,
  password: passwordField,
  turnstile_token: turnstileToken,
});
export const phoneSignInResponse = z.object({
  access_token: z.string().min(1),
  refresh_token: z.string().min(1),
});

// whatsapp-reset: called with the publishable key and no session -------------------------------

export const resetTicketSchema = z.string().regex(/^[0-9a-f]{64}$/);
export const whatsappResetRequest = z.discriminatedUnion('action', [
  /** Whether WhatsApp is offered here: a signed-out screen asks before it names it. */
  z.strictObject({ action: z.literal('offered') }),
  /** Sends a code when the number belongs to a parent; the answer is the same when it does not. */
  z.strictObject({
    action: z.literal('start'),
    phone: e164Schema,
    turnstile_token: turnstileToken,
  }),
  /** The code is right: a ticket for one new password. */
  z.strictObject({ action: z.literal('verify'), phone: e164Schema, code: oneTimeCodeSchema }),
  z.strictObject({
    action: z.literal('finish'),
    ticket: resetTicketSchema,
    password: passwordField,
  }),
]);
export const whatsappResetResponse = z.object({
  ok,
  /** verify only. */
  ticket: resetTicketSchema.optional(),
  /** offered only. */
  offered: z.boolean().optional(),
});

// change-email: from a strong session of a parent -----------------------------------------------

export const changeEmailRequest = z.discriminatedUnion('action', [
  z.strictObject({ action: z.literal('start'), email: emailSchema }),
  z.strictObject({ action: z.literal('confirm'), code: oneTimeCodeSchema }),
]);
export const changeEmailResponse = z.object({ ok });

export type PhoneSignInRequest = z.infer<typeof phoneSignInRequest>;
export type WhatsappResetRequest = z.infer<typeof whatsappResetRequest>;
export type ChangeEmailRequest = z.infer<typeof changeEmailRequest>;
