// A class's progress as a CSV file, for the download route. It reads through getClassProgress,
// so it has the same guard as the class page: the caller's role is checked, and a class that
// is not theirs is not_found.

import 'server-only';
import { AppError } from '@ig-skool/shared';

import { classCsv, csvFileName } from '../model/csv';
import { buildClassGrid } from '../model/grid';
import { getClassProgress } from './progress';

export async function exportClassCsv(
  classId: string,
  now: Date = new Date(),
): Promise<{ fileName: string; body: string }> {
  const progress = await getClassProgress(classId);
  if (!progress) throw new AppError('not_found');
  return {
    fileName: csvFileName(progress.info.name, now),
    body: classCsv(buildClassGrid(progress)),
  };
}
