// Downloads a lesson as a lesson pack. Editors and admins only; the file holds answer keys, so
// it is never cached.

import { toAppError } from '@ig-skool/shared';

import { exportLessonPack } from '@/features/questions';

export async function GET(
  _request: Request,
  { params }: RouteContext<'/admin/questions/packs/[lessonId]'>,
) {
  const { lessonId } = await params;
  try {
    const pack = await exportLessonPack(lessonId);
    return new Response(pack.body, {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': `attachment; filename="${pack.fileName}"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    const appError = toAppError(error);
    return Response.json(
      { error: { code: appError.code } },
      { status: appError.status, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
