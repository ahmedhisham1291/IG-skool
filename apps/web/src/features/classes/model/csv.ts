// The class table as a CSV file for spreadsheets. Cells that a spreadsheet would run as a
// formula (=, +, -, @, tab, carriage return) are prefixed with an apostrophe, so a username or a
// lesson title can never execute anything on the teacher's computer.

import { strings } from '@/strings';
import type { ClassGrid } from './grid';

const FORMULA_START = /^[=+\-@\t\r]/;

export function csvCell(value: string | number | null): string {
  if (value === null) return '';
  let text = String(value);
  if (typeof value === 'string' && FORMULA_START.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function toCsv(rows: ReadonlyArray<ReadonlyArray<string | number | null>>): string {
  // A byte order mark so spreadsheet apps read the file as UTF-8; CRLF line ends (RFC 4180).
  return `﻿${rows.map((row) => row.map(csvCell).join(',')).join('\r\n')}\r\n`;
}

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
    grid.averages.completedPct,
    grid.averages.gradePct,
    null,
    ...grid.lessons.flatMap((l) => {
      const a = grid.averages.lessons[l.id];
      return [a?.completedPct ?? null, null, a?.examPct ?? null];
    }),
  ];
  return toCsv([header, ...kids, averages]);
}

/** "year-10-blue-progress-2026-12-07.csv": letters and digits only, so the header stays safe. */
export function csvFileName(className: string, now: Date): string {
  const base =
    className
      .normalize('NFKD')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'class';
  return `${base}-progress-${now.toISOString().slice(0, 10)}.csv`;
}
