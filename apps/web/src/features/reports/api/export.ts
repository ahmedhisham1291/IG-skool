// The CSV downloads of the reports page, for admins only (getUsage checks the role and a strong
// session). The files hold no personal data: counts, titles and question stems.

import 'server-only';

import { csvFileName } from '@/lib/csv';
import { reportCsv, reportFileBase } from '../model/csv';
import type { CsvReport } from '../model/types';
import { getUsage } from './queries';

export async function exportReportCsv(
  report: CsvReport,
): Promise<{ body: string; fileName: string }> {
  const usage = await getUsage();
  return {
    body: reportCsv(report, usage),
    fileName: csvFileName(reportFileBase(report), new Date()),
  };
}
