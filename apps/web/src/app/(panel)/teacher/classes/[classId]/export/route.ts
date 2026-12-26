// Downloads a class's progress as CSV. The export reads through the same guarded functions as
// the class page: a teacher gets only their own class (any other id is 404), and the file holds
// kids' names and grades, so it is never cached.

import { AppError, toAppError } from '@ig-skool/shared';

import { exportClassCsv } from '@/features/classes';
import { featureOn } from '@/lib/feature-switches';

export async function GET(
  _request: Request,
  { params }: RouteContext<'/teacher/classes/[classId]/export'>,
) {
  const { classId } = await params;
  try {
    if (!(await featureOn('teachers'))) throw new AppError('not_found');
    const file = await exportClassCsv(classId);
    return new Response(file.body, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${file.fileName}"`,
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
