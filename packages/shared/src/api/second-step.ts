// Requests and answers of the second-step functions (W28, adr 0026): the WhatsApp number, the
// authenticator app and the check at sign-in, all kept by our own Edge Functions. Request
// objects are strict: unknown fields are refused.
import { z } from 'zod';
import { oneTimeCodeSchema } from './accounts.ts';

/**
 * A phone number in E.164: a plus sign, a country calling code that does not start with 0, and
 * 7 to 15 digits in all. Spaces, dashes, dots and brackets that people type are dropped first.
 */
export const e164Schema = z
  .string()
  .max(32)
  .transform((value) => value.replace(/[\s().-]/g, ''))
  .pipe(z.string().regex(/^\+[1-9]\d{6,14}$/));

/** The two second steps. */
export const SECOND_STEP_METHODS = ['whatsapp', 'totp'] as const;
export type SecondStepMethod = (typeof SECOND_STEP_METHODS)[number];

const ok = z.literal(true);
const turnstileToken = z.string().min(1).max(2048).optional();

// two-step-state -------------------------------------------------------------------------------

export const twoStepStateRequest = z.strictObject({});
export const twoStepStateResponse = z.object({
  /** strong_session(): this session may read what its person may. */
  strong: z.boolean(),
  methods: z.object({
    /** The verified number, masked like +20 ••• ••• 4821, or null when there is none. */
    whatsapp: z.object({ masked: z.string() }).nullable(),
    totp: z.boolean(),
  }),
  /**
   * This session began with a code sent to the account's email, and the WhatsApp number is the
   * only second step: a parent who lost the phone may prove a new number (docs/adr/0131).
   */
  can_replace_number: z.boolean().default(false),
  /** False for a parent while `feature.parent_second_step` is off (docs/adr/0132). */
  second_step_required: z.boolean().default(true),
  /** A parent's session that is proven and not yet the parent's one session: call parent-session. */
  can_claim: z.boolean().default(false),
  whatsapp_available: z.boolean(),
  totp_available: z.boolean(),
});

// parent-session --------------------------------------------------------------------------------

/** Makes the caller's session the parent's one session; every older one ends (docs/adr/0132). */
export const parentSessionRequest = z.strictObject({
  /** A random id the app or the website's cookie keeps; the server stores its hash. */
  device_id: z.string().min(8).max(200),
  platform: z.enum(['app', 'web']),
});
export const parentSessionResponse = z.object({ ok });
export type ParentSessionRequest = z.infer<typeof parentSessionRequest>;

// two-step-whatsapp ----------------------------------------------------------------------------

export const twoStepWhatsappRequest = z.discriminatedUnion('action', [
  /** Set up or change the number: stores it as pending and sends a code to it. */
  z.strictObject({
    action: z.literal('start'),
    phone: e164Schema,
    turnstile_token: turnstileToken,
  }),
  /** Proves the pending number with its code. */
  z.strictObject({ action: z.literal('confirm'), code: oneTimeCodeSchema }),
  /** Sends a sign-in code to the verified number. */
  z.strictObject({ action: z.literal('send'), turnstile_token: turnstileToken }),
  z.strictObject({ action: z.literal('remove') }),
]);
export const twoStepWhatsappResponse = z.object({
  ok,
  /** The number the code went to, or the verified number, masked. */
  masked: z.string().optional(),
});

// two-step-app ---------------------------------------------------------------------------------

export const twoStepAppRequest = z.discriminatedUnion('action', [
  z.strictObject({ action: z.literal('start') }),
  z.strictObject({ action: z.literal('confirm'), code: oneTimeCodeSchema }),
  z.strictObject({ action: z.literal('remove') }),
]);
export const twoStepAppResponse = z.object({
  ok,
  /** start only: the setup key (base32), the otpauth link and its QR code as SVG markup. */
  secret: z.string().optional(),
  uri: z.string().optional(),
  qr_svg: z.string().optional(),
});

// two-step-verify ------------------------------------------------------------------------------

export const twoStepVerifyRequest = z.strictObject({
  method: z.enum(SECOND_STEP_METHODS),
  code: oneTimeCodeSchema,
});
export const twoStepVerifyResponse = z.object({ ok });

export type TwoStepStateResponse = z.infer<typeof twoStepStateResponse>;
export type TwoStepWhatsappRequest = z.infer<typeof twoStepWhatsappRequest>;
export type TwoStepWhatsappResponse = z.infer<typeof twoStepWhatsappResponse>;
export type TwoStepAppRequest = z.infer<typeof twoStepAppRequest>;
export type TwoStepAppResponse = z.infer<typeof twoStepAppResponse>;
export type TwoStepVerifyRequest = z.infer<typeof twoStepVerifyRequest>;
export type TwoStepVerifyResponse = z.infer<typeof twoStepVerifyResponse>;

/** True when the person has this second step. */
export function hasSecondStep(
  methods: readonly { kind: SecondStepMethod }[],
  kind: SecondStepMethod,
): boolean {
  return methods.some((m) => m.kind === kind);
}

/** A second step may go only while another one stays: nobody removes their last. */
export function canRemoveSecondStep(
  methods: readonly { kind: SecondStepMethod }[],
  kind: SecondStepMethod,
): boolean {
  return methods.length > 1 && hasSecondStep(methods, kind);
}
