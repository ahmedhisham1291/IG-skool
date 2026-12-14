'use server';

// Server actions of the teachers' attachments page. Each parses its input again, checks that the
// class is the caller's and the kid is in it, then calls attachment-url with the caller's session
// (api/add.ts); the function checks the scope, the file and the limits again and writes the
// audit log.

import { attachmentRemoveResponse } from '@ig-skool/shared';
import { revalidatePath } from 'next/cache';

import { getClassRoster } from '@/features/classes';
import type { StaffClient } from '@/lib/data/staff-client';
import { fail, ok, type ActionResult } from '@/lib/results';
import { callFunction } from '@/lib/supabase/functions';
import { scopeFields } from '../model/items';
import { ATTACHMENT_ROUTES } from '../model/routes';
import { addFileSchema, addLinkSchema, removeSchema, uploadSchema } from '../model/schemas';
import type { AttachmentActions, ScopeInput, Target } from '../model/types';
import { attachFile, attachLink, runAction, uploadLink, type AttachScope } from './add';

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

const scopeOf = (v: ScopeInput): AttachScope => ({
  lesson_id: v.lessonId,
  ...scopeFields(v.classId, v.target),
});

export async function requestUpload(
  input: Input<'requestUpload'>,
): Promise<ActionResult<{ uploadUrl: string; storagePath: string }>> {
  return runAction(uploadSchema, input, async (v) => {
    const client = await classClient(v.classId, v.target);
    if (!client) return fail('not_found');
    return uploadLink(client.supabase, scopeOf(v), v);
  });
}

export async function addFile(input: Input<'addFile'>): Promise<ActionResult> {
  return runAction(addFileSchema, input, async (v) => {
    const client = await classClient(v.classId, v.target);
    if (!client) return fail('not_found');
    await attachFile(client.supabase, scopeOf(v), v);
    revalidatePath(ATTACHMENT_ROUTES.list(v.classId));
    return ok(undefined);
  });
}

export async function addLink(input: Input<'addLink'>): Promise<ActionResult> {
  return runAction(addLinkSchema, input, async (v) => {
    const client = await classClient(v.classId, v.target);
    if (!client) return fail('not_found');
    await attachLink(client.supabase, scopeOf(v), v);
    revalidatePath(ATTACHMENT_ROUTES.list(v.classId));
    return ok(undefined);
  });
}

export async function removeAttachment(input: Input<'remove'>): Promise<ActionResult> {
  return runAction(removeSchema, input, async (v) => {
    const client = await classClient(v.classId);
    if (!client) return fail('not_found');
    await callFunction(
      client.supabase,
      'attachment-url',
      { action: 'remove', attachment_id: v.attachmentId },
      attachmentRemoveResponse,
    );
    revalidatePath(ATTACHMENT_ROUTES.list(v.classId));
    return ok(undefined);
  });
}
