// Requests and answers of the account Edge Functions (W03). The functions parse requests with
// these schemas, and the apps use them to build requests and read answers. Request objects are
// strict: unknown fields are refused.
import { z } from 'zod';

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

/** Checked against the password policy by the function, where the names are known. */
export const passwordInputSchema = z.string().min(1).max(200);

/** A random id the phone app makes once per install and keeps in secure storage. */
export const deviceIdSchema = z.string().regex(/^[A-Za-z0-9._:-]{16,200}$/);

export const oneTimeCodeSchema = z.string().regex(/^\d{6}$/);

/** Roles set-role may give. A kid is made only by create-kid. */
export const ASSIGNABLE_ROLES = ['parent', 'teacher', 'editor', 'admin'] as const;

/** The internal address of a kid's auth user. Never shown and never emailed. */
export function kidAuthEmail(username: string): string {
  return `${username}@kids.igskool.invalid`;
}

const ok = z.literal(true);

// register-session -----------------------------------------------------------------------------

export const registerSessionRequest = z
  .strictObject({
    device_id: deviceIdSchema,
    code: oneTimeCodeSchema.optional(),
    send_whatsapp: z.boolean().optional(),
    /** Turnstile pass for a WhatsApp code request; checked while Turnstile is set up. */
    captcha_token: z.string().min(1).max(2048).optional(),
  })
  .refine((v) => !(v.code !== undefined && v.send_whatsapp === true), {
    message: 'Send either a code or send_whatsapp, not both.',
    path: ['send_whatsapp'],
  });
export const registerSessionResponse = z.discriminatedUnion('status', [
  z.object({ status: z.literal('registered') }),
  z.object({
    status: z.literal('code_required'),
    whatsapp_available: z.boolean(),
    sent_to: z.string().nullable(),
  }),
]);

// device-code ----------------------------------------------------------------------------------

export const deviceCodeRequest = z.strictObject({ kid_id: z.uuid() });
export const deviceCodeResponse = z.object({ code: oneTimeCodeSchema, expires_at: z.string() });

// Kids -----------------------------------------------------------------------------------------

/** Most kids one family may have: a guard against abuse, far above a real family (adr 0005). */
export const MAX_KIDS_PER_FAMILY = 8;

export const createKidRequest = z.strictObject({
  first_name: firstNameSchema,
  username: usernameSchema,
  password: passwordInputSchema,
  /** The version of the guardian consent text the parent accepted. Blank means not accepted. */
  consent_text_version: z.string().trim().max(40),
});
export const kidSummary = z.object({ id: z.uuid(), username: z.string(), first_name: z.string() });
export const createKidResponse = z.object({ kid: kidSummary });

export const updateKidRequest = z
  .strictObject({
    kid_id: z.uuid(),
    first_name: firstNameSchema.optional(),
    password: passwordInputSchema.optional(),
  })
  .refine((v) => v.first_name !== undefined || v.password !== undefined, {
    message: 'Send a first_name or a password.',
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

export const setRoleRequest = z.strictObject({ user_id: z.uuid(), role: z.enum(ASSIGNABLE_ROLES) });
export const setRoleResponse = z.object({ ok });

export const resetTwoStepRequest = z.strictObject({ user_id: z.uuid() });
export const resetTwoStepResponse = z.object({ ok });

export type RegisterSessionRequest = z.infer<typeof registerSessionRequest>;
export type RegisterSessionResponse = z.infer<typeof registerSessionResponse>;
export type DeviceCodeRequest = z.infer<typeof deviceCodeRequest>;
export type DeviceCodeResponse = z.infer<typeof deviceCodeResponse>;
export type CreateKidRequest = z.infer<typeof createKidRequest>;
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
