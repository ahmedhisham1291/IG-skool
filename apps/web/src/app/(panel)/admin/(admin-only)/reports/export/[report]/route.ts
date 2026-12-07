// Downloads a report as CSV. Route handlers skip the admin-only layout, so the export checks the
// caller itself (getUsage: admins with a strong session only); anyone else gets an error and no
// file. Never cached.

import { AppError, toAppError } from '@ig-skool/shared';

import { CSV_REPORTS, exportReportCsv, type CsvReport } from '@/features/reports';

function isReport(value: string): value is CsvReport {
  return (CSV_REPORTS as readonly string[]).includes(value);
}

export async function GET(
  _request: Request,
  { params }: RouteContext<'/admin/reports/export/[report]'>,
) {
  const { report } = await params;
  try {
    if (!isReport(report)) throw new AppError('not_found');
    const file = await exportReportCsv(report);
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
