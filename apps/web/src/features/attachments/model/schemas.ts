// Inputs of the attachment actions, parsed again on the server. The link and note rules come
// from the shared schemas of attachment-url, so they are written once.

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

const scope = { classId: z.uuid(), lessonId: z.uuid(), target };

export const uploadSchema = z.strictObject({
  ...scope,
  fileName: attachmentFileNameSchema,
  contentType: attachmentContentTypeSchema,
  sizeBytes: z.int().min(1).max(MAX_ATTACHMENT_BYTES),
});

export const addFileSchema = z.strictObject({
  ...scope,
  storagePath: attachmentPathSchema,
  fileName: attachmentFileNameSchema,
  note: attachmentNoteSchema,
});

export const addLinkSchema = z.strictObject({
  ...scope,
  url: attachmentUrlSchema,
  note: attachmentNoteSchema,
});

export const removeSchema = z.strictObject({ classId: z.uuid(), attachmentId: z.uuid() });

/** The link field of the form. */
export const linkField = attachmentUrlSchema;
export const noteField = attachmentNoteSchema;
