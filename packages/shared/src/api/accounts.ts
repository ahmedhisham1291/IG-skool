// Requests and answers of the account Edge Functions (W03). The functions parse requests with
// these schemas, and the apps use them to build requests and read answers. Request objects are
// strict: unknown fields are refused.
import { z } from 'zod';
import { toAsciiDigits } from '../digits.ts';
import { schoolYearSchema } from '../school-year.ts';

// Fields ---------------------------------------------------------------------------------------

/** Same rule as the `profiles.username` check in SQL. Input is trimmed and lower-cased. */
export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9][a-z0-9_.]{2,29}$/);

/** A kid's first name: letters, spaces, hyphens and apostrophes, at most 40 characters. */
export const firstNameSchema = z
  .string()
  .trim()
  .regex(/^\p{L}[\p{L}\p{M} '-]{0,39}$/u);

/** A random id the phone app makes once per install and keeps in secure storage. */
export const deviceIdSchema = z.string().regex(/^[A-Za-z0-9._:-]{16,200}$/);

export const oneTimeCodeSchema = z.string().regex(/^\d{6}$/);

/** A kid's sign-in code: 8 random digits made by device-code (adr 0025). */
export const KID_CODE_LENGTH = 8;
export const kidCodeSchema = z.string().regex(/^\d{8}$/);

/**
 * The digits of a typed or pasted kid code: Arabic-Indic digits become 0-9, and spaces, dashes and
 * dots are dropped, so "1234 5678", "1234-5678" and "١٢٣٤ ٥٦٧٨" read as "12345678". Anything else
 * stays and fails kidCodeSchema.
 */
export function normalizeKidCode(value: string): string {
  return toAsciiDigits(value).replace(/[\s.\u2010-\u2015-]/g, '');
}

/** A kid code as it is shown and typed: two groups of four digits, "1234 5678". */
export function formatKidCode(value: string): string {
  const digits = toAsciiDigits(value).replace(/\D/g, '').slice(0, KID_CODE_LENGTH);
  return digits.length > 4 ? `${digits.slice(0, 4)} ${digits.slice(4)}` : digits;
}

/** Roles set-role may give. A kid is made only by create-kid. */
export const ASSIGNABLE_ROLES = ['parent', 'teacher', 'editor', 'admin'] as const;

/** The domain of kids' internal Auth addresses (`.invalid` never resolves). */
export const KID_AUTH_DOMAIN = 'kids.igskool.invalid';

/**
 * The internal address of a kid's auth user, from 32 random hex digits that only the functions
 * know: never the username, which is not secret, so Auth's public endpoints cannot name a kid
 * (W29). Never shown and never emailed.
 */
export function kidAuthEmail(randomHex: string): string {
  if (!/^[0-9a-f]{32}$/.test(randomHex)) throw new Error('kidAuthEmail: 32 hex digits');
  return `kid-${randomHex}@${KID_AUTH_DOMAIN}`;
}

const ok = z.literal(true);

// kid-sign-in --------------------------------------------------------------------------------

/** Called with the publishable key and no session: the code is the only key (adr 0025). */
export const kidSignInRequest = z.strictObject({
  code: kidCodeSchema,
  device_id: deviceIdSchema,
  /** Turnstile pass; required and checked while Turnstile is set up. */
  turnstile_token: z.string().min(1).max(2048).optional(),
});
export const kidSignInResponse = z.object({
  access_token: z.string().min(1),
  refresh_token: z.string().min(1),
});

// kid-sign-out ---------------------------------------------------------------------------------

export const kidSignOutRequest = z.strictObject({ kid_id: z.uuid() });
export const kidSignOutResponse = z.object({ ok });

// device-code ----------------------------------------------------------------------------------

export const deviceCodeRequest = z.strictObject({ kid_id: z.uuid() });
export const deviceCodeResponse = z.object({
  code: kidCodeSchema,
  expires_at: z.string(),
  /**
   * How long the code still lives, in seconds, for a client that counts from its arrival and does
   * not trust its own clock (adr 0142). Missing from a server before it.
   */
  expires_in_s: z.number().int().min(0).optional(),
});

// Kids -----------------------------------------------------------------------------------------

/** Most kids one parent may add (owner, 26 December 2026; adr 0127). */
export const MAX_KIDS_PER_FAMILY = 10;

export const createKidRequest = z.strictObject({
  first_name: firstNameSchema,
  username: usernameSchema,
  /** The kid's school year (adr 0033): they see the subjects of this year only. */
  school_year: schoolYearSchema,
  /** The version of the guardian consent text the parent accepted. Blank means not accepted. */
  consent_text_version: z.string().trim().max(40),
});
/** An admin adds a kid under a parent (adr 0130), confirming that the parent agreed. */
export const adminCreateKidRequest = createKidRequest.extend({
  parent_id: z.uuid(),
  /** The admin's statement: the parent asked for this and agreed to the consent text. */
  parent_agreed: z.literal(true),
});
export const kidSummary = z.object({ id: z.uuid(), username: z.string(), first_name: z.string() });
export const createKidResponse = z.object({ kid: kidSummary });

/** kid_consent() in SQL: the consent kept for one kid of the caller, with the words agreed to. */
export const KID_CONSENT_RPC = 'kid_consent';
export const kidConsentRow = z.object({
  version: z.string(),
  words: z.string(),
  accepted_at: z.string(),
  /** Recorded by an administrator who confirmed that the parent agreed (adr 0130). */
  recorded_by_admin: z.boolean(),
});
export type KidConsent = z.infer<typeof kidConsentRow>;

/** A new first name, a new school year, or both. */
export const updateKidRequest = z
  .strictObject({
    kid_id: z.uuid(),
    first_name: firstNameSchema.optional(),
    school_year: schoolYearSchema.optional(),
  })
  .refine((body) => body.first_name !== undefined || body.school_year !== undefined, {
    message: 'Nothing to change.',
  });
export const updateKidResponse = z.object({ ok });

export const deleteKidRequest = z.strictObject({ kid_id: z.uuid() });
export const deleteKidResponse = z.object({ ok });

export const deleteFamilyRequest = z.strictObject({ confirm: z.literal('DELETE') });
export const deleteFamilyResponse = z.object({ ok });

// Staff ----------------------------------------------------------------------------------------

export const inviteTeacherRequest = z.strictObject({
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  display_name: z.string().trim().min(1).max(80),
});
export const inviteTeacherResponse = z.object({ ok, user_id: z.uuid() });

export const inviteParentRequest = inviteTeacherRequest;
export const inviteParentResponse = inviteTeacherResponse;

export const setRoleRequest = z.strictObject({ user_id: z.uuid(), role: z.enum(ASSIGNABLE_ROLES) });
export const setRoleResponse = z.object({ ok });

export const resetTwoStepRequest = z.strictObject({ user_id: z.uuid() });
export const resetTwoStepResponse = z.object({ ok });

export type KidSignInRequest = z.infer<typeof kidSignInRequest>;
export type KidSignInResponse = z.infer<typeof kidSignInResponse>;
export type KidSignOutRequest = z.infer<typeof kidSignOutRequest>;
export type KidSignOutResponse = z.infer<typeof kidSignOutResponse>;
export type DeviceCodeRequest = z.infer<typeof deviceCodeRequest>;
export type DeviceCodeResponse = z.infer<typeof deviceCodeResponse>;
export type CreateKidRequest = z.infer<typeof createKidRequest>;
export type AdminCreateKidRequest = z.infer<typeof adminCreateKidRequest>;
export type CreateKidResponse = z.infer<typeof createKidResponse>;
export type UpdateKidRequest = z.infer<typeof updateKidRequest>;
export type UpdateKidResponse = z.infer<typeof updateKidResponse>;
export type DeleteKidRequest = z.infer<typeof deleteKidRequest>;
export type DeleteKidResponse = z.infer<typeof deleteKidResponse>;
export type DeleteFamilyRequest = z.infer<typeof deleteFamilyRequest>;
export type DeleteFamilyResponse = z.infer<typeof deleteFamilyResponse>;
export type InviteTeacherRequest = z.infer<typeof inviteTeacherRequest>;
export type InviteTeacherResponse = z.infer<typeof inviteTeacherResponse>;
export type SetRoleRequest = z.infer<typeof setRoleRequest>;
export type SetRoleResponse = z.infer<typeof setRoleResponse>;
export type ResetTwoStepRequest = z.infer<typeof resetTwoStepRequest>;
export type ResetTwoStepResponse = z.infer<typeof resetTwoStepResponse>;
