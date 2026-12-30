// The Turnstile page of the web panel (/captcha) and the phone app's WebView talk through
// these messages only (W24). The phone app parses every message with `captchaMessage` and
// ignores anything else, so a page cannot make the app do more than receive a pass.
import { z } from 'zod';

export const CAPTCHA_MESSAGE_SOURCE = 'igs-captcha';
/** The path of the Turnstile page on the web panel. */
export const CAPTCHA_PAGE_PATH = '/captcha';
/** A Turnstile site key as Cloudflare issues them. */
export const turnstileSiteKeySchema = z.string().regex(/^[0-9A-Za-z_-]{8,64}$/);

export const captchaMessage = z.discriminatedUnion('type', [
  z.strictObject({
    source: z.literal(CAPTCHA_MESSAGE_SOURCE),
    type: z.literal('token'),
    token: z.string().min(1).max(2048),
  }),
  z.strictObject({ source: z.literal(CAPTCHA_MESSAGE_SOURCE), type: z.literal('expired') }),
  z.strictObject({ source: z.literal(CAPTCHA_MESSAGE_SOURCE), type: z.literal('error') }),
  // The challenge now waits for a tap of the person. An app without this type ignores it.
  z.strictObject({ source: z.literal(CAPTCHA_MESSAGE_SOURCE), type: z.literal('interactive') }),
  // The tap has come and Cloudflare is checking it. An app without this type ignores it.
  z.strictObject({ source: z.literal(CAPTCHA_MESSAGE_SOURCE), type: z.literal('tapped') }),
  // Cloudflare's own number for a failed check, sent just before `expired`. An app without this type
  // ignores it. Digits only: it is shown to the person, for support.
  z.strictObject({
    source: z.literal(CAPTCHA_MESSAGE_SOURCE),
    type: z.literal('reason'),
    code: z.string().regex(/^\d{1,8}$/),
  }),
]);
export type CaptchaMessage = z.infer<typeof captchaMessage>;

/** Reads a raw WebView message; null for anything that is not one of ours. */
export function parseCaptchaMessage(raw: string): CaptchaMessage | null {
  if (raw.length > 4096) return null;
  try {
    const parsed = captchaMessage.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
