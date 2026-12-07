// A link to open an attachment, for the open route: a signed link of a few minutes for a file,
// or the link itself. The class must be the caller's; attachment-url decides whether the
// caller may read the attachment and answers not_found otherwise.

import 'server-only';
import { AppError, attachmentOpenResponse } from '@ig-skool/shared';
import { z } from 'zod';

import { getClassRoster } from '@/features/classes';
import { callFunction } from '@/lib/supabase/functions';

export async function openAttachment(classId: string, attachmentId: string): Promise<string> {
  if (!z.uuid().safeParse(attachmentId).success) throw new AppError('not_found');
  const roster = await getClassRoster(classId);
  if (!roster) throw new AppError('not_found');
  const answer = await callFunction(
    roster.client.supabase,
    'attachment-url',
    { action: 'open', attachment_id: attachmentId },
    attachmentOpenResponse,
  );
  // Only web addresses leave this route (the schema already requires a URL; links are https).
  if (!/^https?:\/\//.test(answer.url)) throw new AppError('not_found');
  return answer.url;
}
