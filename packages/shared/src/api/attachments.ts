// Requests and answers of attachment-url (W16), the attachments row the screens list, and the
// upload rules. Request objects are strict: unknown fields are refused. Times are ISO 8601 in UTC.
// Who may add, read and remove an attachment is decided in SQL (attachment_may_*), not here.
import { z } from 'zod';

// Rules -----------------------------------------------------------------------------------------

/** Private Storage bucket for attachment files. Reached only through signed links. */
export const ATTACHMENTS_BUCKET = 'attachments';
/** Largest attachment file, in bytes (20 MB). The bucket refuses larger uploads too. */
export const MAX_ATTACHMENT_BYTES = 20 * 1024 * 1024;
/** Lifetime of a signed read link, in seconds (security rules: 10 minutes at most). */
export const ATTACHMENT_READ_URL_TTL_S = 300;
/** Lifetime of a signed upload link, in seconds. Fixed by Supabase Storage. */
export const ATTACHMENT_UPLOAD_URL_TTL_S = 7200;
/** Attachments one author may add in any 24 hours (links and files; enforced in SQL). */
export const MAX_ATTACHMENTS_PER_DAY = 50;
/** Upload links one person may ask for in a day. */
export const MAX_UPLOAD_LINKS_PER_DAY = 60;
export const MAX_ATTACHMENT_NOTE = 1000;
export const MAX_ATTACHMENT_URL = 2000;
export const MAX_ATTACHMENT_FILE_NAME = 120;

/** The file types an attachment may have, with the extension of its stored name. */
export const ATTACHMENT_TYPES = {
  'application/pdf': 'pdf',
  'image/png': 'png',
  'image/jpeg': 'jpg',
} as const;
export type AttachmentContentType = keyof typeof ATTACHMENT_TYPES;
export const ATTACHMENT_CONTENT_TYPES = Object.keys(ATTACHMENT_TYPES) as [
  AttachmentContentType,
  ...AttachmentContentType[],
];

/**
 * A file name attachment-url accepts: no folders or control characters, at most
 * MAX_ATTACHMENT_FILE_NAME characters, a short extension kept when it has to be shortened. An
 * empty name becomes `file`, with the type's extension when the type is given.
 */
export function cleanFileName(name: string, type?: AttachmentContentType): string {
  // eslint-disable-next-line no-control-regex -- control characters are what it removes
  const flat = name.replace(/[/\\\u0000-\u001f\u007f]+/g, ' ').trim();
  const base = flat === '' ? (type ? `file.${ATTACHMENT_TYPES[type]}` : 'file') : flat;
  if (base.length <= MAX_ATTACHMENT_FILE_NAME) return base;
  const dot = base.lastIndexOf('.');
  const ext = dot > 0 && base.length - dot <= 6 ? base.slice(dot) : '';
  return base.slice(0, MAX_ATTACHMENT_FILE_NAME - ext.length).trimEnd() + ext;
}

const SIGNATURES: readonly { type: AttachmentContentType; bytes: readonly number[] }[] = [
  { type: 'application/pdf', bytes: [0x25, 0x50, 0x44, 0x46, 0x2d] },
  { type: 'image/png', bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
  { type: 'image/jpeg', bytes: [0xff, 0xd8, 0xff] },
];
/** How many leading bytes sniffAttachmentType needs. */
export const ATTACHMENT_SNIFF_BYTES = 8;

/** The type a file really has, from its first bytes; null when it is none of the allowed types. */
export function sniffAttachmentType(head: Uint8Array): AttachmentContentType | null {
  const match = SIGNATURES.find((s) => s.bytes.every((b, i) => head[i] === b));
  return match?.type ?? null;
}

const UUID = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}';
const PATH_RE = new RegExp(`^(${UUID})/(${UUID})/(${UUID})\\.(pdf|png|jpg)$`);

/** Where a file goes: `<lesson id>/<uploader id>/<random id>.<ext>`. */
export function attachmentPath(
  lessonId: string,
  uploaderId: string,
  fileId: string,
  type: AttachmentContentType,
): string {
  return `${lessonId}/${uploaderId}/${fileId}.${ATTACHMENT_TYPES[type]}`;
}

/** The parts of a path made by attachmentPath; null for anything else. */
export function parseAttachmentPath(
  path: string,
): { lessonId: string; uploaderId: string; ext: string } | null {
  const [, lessonId, uploaderId, , ext] = PATH_RE.exec(path) ?? [];
  return lessonId && uploaderId && ext ? { lessonId, uploaderId, ext } : null;
}

// Fields ----------------------------------------------------------------------------------------

export const attachmentContentTypeSchema = z.enum(ATTACHMENT_CONTENT_TYPES);
export const attachmentKindSchema = z.enum(['file', 'link']);

export const attachmentPathSchema = z.string().regex(PATH_RE);

/** A file name to show: no folders and no control characters. */
export const attachmentFileNameSchema = z
  .string()
  .trim()
  .min(1)
  .max(MAX_ATTACHMENT_FILE_NAME)
  // eslint-disable-next-line no-control-regex
  .regex(/^[^/\\\u0000-\u001f\u007f]+$/);

/** An https link without a user name or password in it. */
export const attachmentUrlSchema = z
  .url({ protocol: /^https$/, hostname: z.regexes.domain })
  .max(MAX_ATTACHMENT_URL)
  .refine((v) => !/^https:\/\/[^/]*@/.test(v), 'No credentials in links.');

export const attachmentNoteSchema = z.string().trim().max(MAX_ATTACHMENT_NOTE);

/** For everyone on the lesson (no class, no kid), for one class, or for one kid. */
const scope = {
  lesson_id: z.uuid(),
  class_id: z.uuid().nullable().default(null),
  kid_id: z.uuid().nullable().default(null),
};

// attachment-url --------------------------------------------------------------------------------
// One function for the actions on attachments, chosen by `action`.

/** Teachers, editors, admins: a signed link to upload one file (then call add_file). */
export const attachmentUploadRequest = z.strictObject({
  action: z.literal('upload'),
  ...scope,
  file_name: attachmentFileNameSchema,
  content_type: attachmentContentTypeSchema,
  size_bytes: z.int().min(1).max(MAX_ATTACHMENT_BYTES),
});

/** Teachers, editors, admins: the uploaded file becomes an attachment. Same scope as the upload. */
export const attachmentAddFileRequest = z.strictObject({
  action: z.literal('add_file'),
  ...scope,
  storage_path: attachmentPathSchema,
  file_name: attachmentFileNameSchema,
  note: attachmentNoteSchema.default(''),
});

/** Teachers, editors, admins: an https link as an attachment. */
export const attachmentAddLinkRequest = z.strictObject({
  action: z.literal('add_link'),
  ...scope,
  url: attachmentUrlSchema,
  note: attachmentNoteSchema.default(''),
});

/** Anyone who may read the attachment: a link to open it. */
export const attachmentOpenRequest = z.strictObject({
  action: z.literal('open'),
  attachment_id: z.uuid(),
});

/** Its author (while staff) or an admin: removes the attachment and its file. */
export const attachmentRemoveRequest = z.strictObject({
  action: z.literal('remove'),
  attachment_id: z.uuid(),
});

export const attachmentUrlRequest = z
  .discriminatedUnion('action', [
    attachmentUploadRequest,
    attachmentAddFileRequest,
    attachmentAddLinkRequest,
    attachmentOpenRequest,
    attachmentRemoveRequest,
  ])
  .refine((v) => !('class_id' in v) || v.class_id === null || v.kid_id === null, {
    message: 'Choose a class or a kid, not both.',
    path: ['kid_id'],
  });
export type AttachmentUrlRequest = z.input<typeof attachmentUrlRequest>;

/** An attachments row as the screens read it (select ATTACHMENT_COLUMNS). */
export const attachmentSchema = z.object({
  id: z.uuid(),
  lesson_id: z.uuid(),
  class_id: z.uuid().nullable(),
  kid_id: z.uuid().nullable(),
  created_by: z.uuid().nullable(),
  kind: attachmentKindSchema,
  url: z.string().nullable(),
  note: z.string(),
  file_name: z.string().nullable(),
  content_type: attachmentContentTypeSchema.nullable(),
  size_bytes: z.number().nullable(),
  created_at: z.string(),
});
export type Attachment = z.infer<typeof attachmentSchema>;

/** Columns for `from('attachments').select(ATTACHMENT_COLUMNS)`; the storage path stays out. */
export const ATTACHMENT_COLUMNS =
  'id, lesson_id, class_id, kid_id, created_by, kind, url, note, file_name, content_type, size_bytes, created_at';

export const attachmentUploadResponse = z.object({
  action: z.literal('upload'),
  storage_path: attachmentPathSchema,
  /** Secret: do not log. Use with `storage.from(ATTACHMENTS_BUCKET).uploadToSignedUrl`. */
  token: z.string(),
  upload_url: z.url(),
  expires_at: z.string(),
});

export const attachmentAddResponse = z.object({
  action: z.enum(['add_file', 'add_link']),
  attachment: attachmentSchema,
});

export const attachmentOpenResponse = z.object({
  action: z.literal('open'),
  attachment_id: z.uuid(),
  kind: attachmentKindSchema,
  /** A file: a signed link that lasts ATTACHMENT_READ_URL_TTL_S. A link: the link itself. */
  url: z.url(),
  /** Null for a link. */
  expires_at: z.string().nullable(),
});

export const attachmentRemoveResponse = z.object({
  action: z.literal('remove'),
  attachment_id: z.uuid(),
});

export const attachmentUrlResponse = z.union([
  attachmentUploadResponse,
  attachmentAddResponse,
  attachmentOpenResponse,
  attachmentRemoveResponse,
]);
export type AttachmentUrlResponse = z.infer<typeof attachmentUrlResponse>;
