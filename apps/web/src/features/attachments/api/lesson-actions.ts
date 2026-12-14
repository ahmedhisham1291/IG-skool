'use server';

// Adding a file or a link for everyone on a lesson, from the lesson page's Files section. Admins
// only, as that section and the admins' attachments area: the panel checks the role here, and
// attachment-url checks it again with attachment_may_add() (admins and editors may add for a
// whole lesson, teachers never), checks that the lesson exists, checks the file, and writes the
// audit log. The caller is the session's user; the scope is the lesson with no class and no kid.

import { revalidatePath } from 'next/cache';

import { staffClient } from '@/lib/data/staff-client';
import { ok, type ActionResult } from '@/lib/results';
import { ADMIN_ATTACHMENTS_PATH } from '../model/admin';
import { lessonAddFileSchema, lessonAddLinkSchema, lessonUploadSchema } from '../model/schemas';
import type { LessonFileActions } from '../model/types';
import { attachFile, attachLink, runAction, uploadLink } from './add';

type Input<K extends Exclude<keyof LessonFileActions, 'upload'>> = Parameters<
  LessonFileActions[K]
>[0];

const ROLES = ['admin'] as const;

const everyone = (lessonId: string) => ({ lesson_id: lessonId, class_id: null, kid_id: null });

export async function requestLessonUpload(
  input: Input<'requestUpload'>,
): Promise<ActionResult<{ uploadUrl: string; storagePath: string }>> {
  return runAction(lessonUploadSchema, input, async (v) => {
    const { supabase } = await staffClient(ROLES);
    return uploadLink(supabase, everyone(v.lessonId), v);
  });
}

export async function addLessonFile(input: Input<'addFile'>): Promise<ActionResult> {
  return runAction(lessonAddFileSchema, input, async (v) => {
    const { supabase } = await staffClient(ROLES);
    await attachFile(supabase, everyone(v.lessonId), v);
    revalidatePath(ADMIN_ATTACHMENTS_PATH);
    return ok(undefined);
  });
}

export async function addLessonLink(input: Input<'addLink'>): Promise<ActionResult> {
  return runAction(lessonAddLinkSchema, input, async (v) => {
    const { supabase } = await staffClient(ROLES);
    await attachLink(supabase, everyone(v.lessonId), v);
    revalidatePath(ADMIN_ATTACHMENTS_PATH);
    return ok(undefined);
  });
}
