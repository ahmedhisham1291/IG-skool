// Inputs of the attachment actions, parsed again on the server. The link, note, file and size
// rules come from the shared schemas of attachment-url, so they are written once. The fields of
// an upload, a file and a link are the same for a class (or one kid of it) and for a whole lesson.

import {
  attachmentNoteSchema,
  attachmentUrlSchema,
  attachmentFileNameSchema,
  attachmentContentTypeSchema,
  attachmentPathSchema,
  MAX_ATTACHMENT_BYTES,
} from '@ig-skool/shared';
import { z } from 'zod';

const target = z.discriminatedUnion('kind', [
  z.strictObject({ kind: z.literal('class') }),
  z.strictObject({ kind: z.literal('kid'), kidId: z.uuid() }),
]);

const classScope = { classId: z.uuid(), lessonId: z.uuid(), target };
const lessonScope = { lessonId: z.uuid() };

const uploadFields = {
  fileName: attachmentFileNameSchema,
  contentType: attachmentContentTypeSchema,
  sizeBytes: z.int().min(1).max(MAX_ATTACHMENT_BYTES),
};
const fileFields = {
  storagePath: attachmentPathSchema,
  fileName: attachmentFileNameSchema,
  note: attachmentNoteSchema,
};
const linkFields = { url: attachmentUrlSchema, note: attachmentNoteSchema };

export const uploadSchema = z.strictObject({ ...classScope, ...uploadFields });
export const addFileSchema = z.strictObject({ ...classScope, ...fileFields });
export const addLinkSchema = z.strictObject({ ...classScope, ...linkFields });
export const removeSchema = z.strictObject({ classId: z.uuid(), attachmentId: z.uuid() });

/** For everyone on a lesson (admins, from the lesson page). */
export const lessonUploadSchema = z.strictObject({ ...lessonScope, ...uploadFields });
export const lessonAddFileSchema = z.strictObject({ ...lessonScope, ...fileFields });
export const lessonAddLinkSchema = z.strictObject({ ...lessonScope, ...linkFields });

/** The link field of the form. */
export const linkField = attachmentUrlSchema;
export const noteField = attachmentNoteSchema;
