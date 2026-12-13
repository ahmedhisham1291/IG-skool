'use server';

// Server actions of the attachments page. Each parses its input again, checks that the class is
// the caller's and the kid is in it, then calls attachment-url with the caller's session; the
// function checks the scope, the file and the limits again and writes the audit log.

import {
  attachmentAddResponse,
  attachmentRemoveResponse,
  attachmentUploadResponse,
} from '@ig-skool/shared';
import { revalidatePath } from 'next/cache';
import type { z } from 'zod';

import { getClassRoster } from '@/features/classes';
import type { StaffClient } from '@/lib/data/staff-client';
import { fail, failureOf, ok, type ActionResult } from '@/lib/results';
import { callFunction } from '@/lib/supabase/functions';
import { scopeFields } from '../model/items';
import { ATTACHMENT_ROUTES } from '../model/routes';
import { addFileSchema, addLinkSchema, removeSchema, uploadSchema } from '../model/schemas';
import type { AttachmentActions, Target } from '../model/types';

const FUNCTION = 'attachment-url';

type Input<K extends Exclude<keyof AttachmentActions, 'upload'>> = Parameters<
  AttachmentActions[K]
>[0];

/** The caller's client when the class is theirs and the kid (if any) is in it. */
async function classClient(classId: string, target?: Target): Promise<StaffClient | null> {
  const roster = await getClassRoster(classId);
  if (!roster) return null;
  if (target?.kind === 'kid' && !roster.members.some((m) => m.kidId === target.kidId)) return null;
  return roster.client;
}

async function run<S extends z.ZodType, T>(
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

export async function requestUpload(
  input: Input<'requestUpload'>,
): Promise<ActionResult<{ uploadUrl: string; storagePath: string }>> {
  return run(uploadSchema, input, async (v) => {
    const client = await classClient(v.classId, v.target);
    if (!client) return fail('not_found');
    const answer = await callFunction(
      client.supabase,
      FUNCTION,
      {
        action: 'upload',
        lesson_id: v.lessonId,
        ...scopeFields(v.classId, v.target),
        file_name: v.fileName,
        content_type: v.contentType,
        size_bytes: v.sizeBytes,
      },
      attachmentUploadResponse,
    );
    return ok({ uploadUrl: answer.upload_url, storagePath: answer.storage_path });
  });
}

export async function addFile(input: Input<'addFile'>): Promise<ActionResult> {
  return run(addFileSchema, input, async (v) => {
    const client = await classClient(v.classId, v.target);
    if (!client) return fail('not_found');
    await callFunction(
      client.supabase,
      FUNCTION,
      {
        action: 'add_file',
        lesson_id: v.lessonId,
        ...scopeFields(v.classId, v.target),
        storage_path: v.storagePath,
        file_name: v.fileName,
        note: v.note,
      },
      attachmentAddResponse,
    );
    revalidatePath(ATTACHMENT_ROUTES.list(v.classId));
    return ok(undefined);
  });
}

export async function addLink(input: Input<'addLink'>): Promise<ActionResult> {
  return run(addLinkSchema, input, async (v) => {
    const client = await classClient(v.classId, v.target);
    if (!client) return fail('not_found');
    await callFunction(
      client.supabase,
      FUNCTION,
      {
        action: 'add_link',
        lesson_id: v.lessonId,
        ...scopeFields(v.classId, v.target),
        url: v.url,
        note: v.note,
      },
      attachmentAddResponse,
    );
    revalidatePath(ATTACHMENT_ROUTES.list(v.classId));
    return ok(undefined);
  });
}

export async function removeAttachment(input: Input<'remove'>): Promise<ActionResult> {
  return run(removeSchema, input, async (v) => {
    const client = await classClient(v.classId);
    if (!client) return fail('not_found');
    await callFunction(
      client.supabase,
      FUNCTION,
      { action: 'remove', attachment_id: v.attachmentId },
      attachmentRemoveResponse,
    );
    revalidatePath(ATTACHMENT_ROUTES.list(v.classId));
    return ok(undefined);
  });
}
