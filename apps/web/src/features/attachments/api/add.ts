// The calls behind every "add a file or a link" action of the panel, for a class, one kid or a
// whole lesson: parse the input again, then ask attachment-url with the caller's session. The
// function checks the scope, the file type and size, the stored bytes and the limits again,
// and writes the audit log. The actions only choose the client and the scope.

import 'server-only';
import {
  attachmentAddResponse,
  attachmentUploadResponse,
  type AttachmentContentType,
} from '@ig-skool/shared';
import type { z } from 'zod';

import { fail, failureOf, ok, type ActionResult } from '@/lib/results';
import { callFunction } from '@/lib/supabase/functions';
import type { ServerSupabase } from '@/lib/supabase/server';

const FUNCTION = 'attachment-url';

/** Who an attachment is for, as attachment-url takes it: both null is everyone on the lesson. */
export interface AttachScope {
  lesson_id: string;
  class_id: string | null;
  kid_id: string | null;
}

/** Parses the input, runs the body, and turns anything thrown into a failed result. */
export async function runAction<S extends z.ZodType, T>(
  schema: S,
  input: unknown,
  body: (value: z.infer<S>) => Promise<ActionResult<T>>,
): Promise<ActionResult<T>> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return fail('bad_request');
  try {
    return await body(parsed.data);
  } catch (error) {
    return failureOf(error);
  }
}

export async function uploadLink(
  supabase: ServerSupabase,
  scope: AttachScope,
  v: { fileName: string; contentType: AttachmentContentType; sizeBytes: number },
): Promise<ActionResult<{ uploadUrl: string; storagePath: string }>> {
  const answer = await callFunction(
    supabase,
    FUNCTION,
    {
      action: 'upload',
      ...scope,
      file_name: v.fileName,
      content_type: v.contentType,
      size_bytes: v.sizeBytes,
    },
    attachmentUploadResponse,
  );
  return ok({ uploadUrl: answer.upload_url, storagePath: answer.storage_path });
}

export async function attachFile(
  supabase: ServerSupabase,
  scope: AttachScope,
  v: { storagePath: string; fileName: string; note: string },
): Promise<void> {
  await callFunction(
    supabase,
    FUNCTION,
    {
      action: 'add_file',
      ...scope,
      storage_path: v.storagePath,
      file_name: v.fileName,
      note: v.note,
    },
    attachmentAddResponse,
  );
}

export async function attachLink(
  supabase: ServerSupabase,
  scope: AttachScope,
  v: { url: string; note: string },
): Promise<void> {
  await callFunction(
    supabase,
    FUNCTION,
    { action: 'add_link', ...scope, url: v.url, note: v.note },
    attachmentAddResponse,
  );
}
