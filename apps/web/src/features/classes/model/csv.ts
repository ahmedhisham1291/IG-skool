// The class table as a CSV file for spreadsheets. Cells are escaped against formula injection
// by the shared writer in src/lib/csv.ts.

import { csvFileName as fileName, toCsv } from '@/lib/csv';
import { strings } from '@/strings';
import type { ClassGrid } from './grid';

/** A class average as the file writes it: to one decimal. */
const tenth = (value: number | null) => (value === null ? null : Math.round(value * 10) / 10);

export { csvCell, toCsv } from '@/lib/csv';

/** One row per kid, then the class averages. Percentages as numbers, times in UTC (ISO 8601). */
export function classCsv(grid: ClassGrid): string {
  const t = strings.classes.csv;
  const header = [
    t.student,
    t.username,
    t.completed,
    t.grade,
    t.lastActivity,
    ...grid.lessons.flatMap((l) => [
      t.lessonStatus(l.title),
      t.lessonQuiz(l.title),
      t.lessonExam(l.title),
    ]),
  ];
  const kids = grid.kids.map((kid) => [
    kid.name,
    kid.username,
    kid.completedPct,
    kid.gradePct,
    kid.lastActivityAt,
    ...grid.lessons.flatMap((l) => {
      const cell = kid.cells[l.id];
      return cell
        ? [strings.classes.status[cell.status], cell.bestQuizPct, cell.bestExamPct]
        : [null, null, null];
    }),
  ]);
  const averages = [
    t.classAverage,
    null,
    tenth(grid.averages.completedPct),
    tenth(grid.averages.gradePct),
    null,
    ...grid.lessons.flatMap((l) => {
      const a = grid.averages.lessons[l.id];
      return [tenth(a?.completedPct ?? null), null, tenth(a?.examPct ?? null)];
    }),
  ];
  return toCsv([header, ...kids, averages]);
}

/** "year-10-blue-progress-2026-12-07.csv"; a name with no Latin letters or digits is "class". */
export function csvFileName(className: string, now: Date): string {
  const latin = /[a-z0-9]/i.test(className.normalize('NFKD')) ? className : 'class';
  return fileName(`${latin} progress`, now);
}
