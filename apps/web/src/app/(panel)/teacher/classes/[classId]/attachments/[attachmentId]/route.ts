// Opens an attachment: asks attachment-url for a short signed link (a file) or the link itself,
// then redirects to it. Only for the teacher of the class and only what they may read; anything
// else is 404. Never cached: the signed link lasts minutes.

import { AppError, toAppError } from '@ig-skool/shared';

import { openAttachment } from '@/features/attachments';
import { featureOn } from '@/lib/feature-switches';

export async function GET(
  _request: Request,
  { params }: RouteContext<'/teacher/classes/[classId]/attachments/[attachmentId]'>,
) {
  const { classId, attachmentId } = await params;
  try {
    if (!(await featureOn('teachers'))) throw new AppError('not_found');
    const url = await openAttachment(classId, attachmentId);
    return new Response(null, {
      status: 303,
      headers: { Location: url, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' },
    });
  } catch (error) {
    const appError = toAppError(error);
    return Response.json(
      { error: { code: appError.code } },
      { status: appError.status, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
