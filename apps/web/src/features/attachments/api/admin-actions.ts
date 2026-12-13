'use server';

// Removing an attachment from the admins' page. attachment-url checks again that the caller may
// remove it (its author or an admin), deletes the row and the file, and writes the audit log.

import { attachmentRemoveResponse } from '@ig-skool/shared';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { staffClient } from '@/lib/data/staff-client';
import { fail, failureOf, ok, type ActionResult } from '@/lib/results';
import { callFunction } from '@/lib/supabase/functions';
import { ADMIN_ATTACHMENTS_PATH } from '../model/admin';

const input = z.strictObject({ attachmentId: z.uuid() });

export async function adminRemoveAttachment(value: {
  attachmentId: string;
}): Promise<ActionResult> {
  const parsed = input.safeParse(value);
  if (!parsed.success) return fail('bad_request');
  try {
    const { supabase } = await staffClient(['admin']);
    await callFunction(
      supabase,
      'attachment-url',
      { action: 'remove', attachment_id: parsed.data.attachmentId },
      attachmentRemoveResponse,
    );
    revalidatePath(ADMIN_ATTACHMENTS_PATH);
    return ok(undefined);
  } catch (error) {
    return failureOf(error);
  }
}
