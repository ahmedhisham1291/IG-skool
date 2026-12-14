// The class table: kids by lessons, with class averages. Pure: built from the rows of
// kids_progress_summary and class_lesson_progress, which compute every number in SQL. Here they
// are only arranged and averaged across kids.

import type { LessonProgressRow, LessonStatus } from '@ig-skool/shared';

import { kidLabel } from './names';
import type { ClassProgress, SectionInfo } from './types';

export interface GridLesson {
  id: string;
  title: string;
  sectionId: string;
}

export interface GridCell {
  status: LessonStatus;
  watchedPct: number;
  bestQuizPct: number | null;
  bestExamPct: number | null;
}

export interface GridKid {
  id: string;
  name: string;
  username: string;
  completedPct: number;
  gradePct: number | null;
  lastActivityAt: string | null;
  cells: Record<string, GridCell>;
}

export interface LessonAverage {
  completedPct: number | null;
  examPct: number | null;
}

export interface ClassGrid {
  sections: SectionInfo[];
  lessons: GridLesson[];
  kids: GridKid[];
  averages: {
    completedPct: number | null;
    gradePct: number | null;
    lessons: Record<string, LessonAverage>;
  };
}

export interface GridFilters {
  /** Only the lessons of this section; all when empty. */
  sectionId: string;
  /** Only the kids whose name or username holds this text; all when empty. */
  query: string;
}

/** The mean of the numbers that exist, to one decimal; null when there are none. */
export function average(values: ReadonlyArray<number | null>): number | null {
  const present = values.filter((v): v is number => v !== null && Number.isFinite(v));
  if (present.length === 0) return null;
  return Math.round((present.reduce((a, b) => a + b, 0) / present.length) * 10) / 10;
}

/**
 * Whether the lesson rows hold exactly one cell for every kid and live lesson, so the grid never
 * draws "Not started" for a cell that did not arrive. Every kid that has rows has one for each
 * lesson, no pair comes twice, and every kid the summary counts lessons for has rows. A kid
 * with no lesson of the subject in their school year has neither.
 */
export function isCompleteGrid(
  summary: ClassProgress['summary'],
  rows: readonly LessonProgressRow[],
): boolean {
  const kids = new Set(rows.map((row) => row.kid_id));
  const lessons = new Set(rows.map((row) => row.lesson_id));
  const pairs = new Set(rows.map((row) => `${row.kid_id}/${row.lesson_id}`));
  return (
    pairs.size === rows.length &&
    pairs.size === kids.size * lessons.size &&
    summary.every((kid) => kid.lessons_total === 0 || kids.has(kid.kid_id))
  );
}

function lessonsInOrder(rows: readonly LessonProgressRow[]): GridLesson[] {
  const seen = new Map<string, LessonProgressRow>();
  for (const row of rows) if (!seen.has(row.lesson_id)) seen.set(row.lesson_id, row);
  return [...seen.values()]
    .sort(
      (a, b) =>
        a.section_position - b.section_position ||
        a.lesson_position - b.lesson_position ||
        a.lesson_title.localeCompare(b.lesson_title),
    )
    .map((row) => ({ id: row.lesson_id, title: row.lesson_title, sectionId: row.section_id }));
}

export function buildClassGrid({ sections, summary, lessons }: ClassProgress): ClassGrid {
  const gridLessons = lessonsInOrder(lessons);
  const cellsByKid = new Map<string, Record<string, GridCell>>();
  for (const row of lessons) {
    const cells = cellsByKid.get(row.kid_id) ?? {};
    cells[row.lesson_id] = {
      status: row.status,
      watchedPct: row.watched_pct,
      bestQuizPct: row.best_quiz_pct,
      bestExamPct: row.best_exam_pct,
    };
    cellsByKid.set(row.kid_id, cells);
  }

  const kids: GridKid[] = summary.map((row) => ({
    id: row.kid_id,
    name: kidLabel({ displayName: row.display_name, username: row.username }),
    username: row.username,
    completedPct: row.completed_pct,
    gradePct: row.avg_best_exam_pct,
    lastActivityAt: row.last_activity_at,
    cells: cellsByKid.get(row.kid_id) ?? {},
  }));

  const lessonAverages: Record<string, LessonAverage> = {};
  for (const lesson of gridLessons) {
    const cells = kids.map((kid) => kid.cells[lesson.id]).filter((c) => c !== undefined);
    lessonAverages[lesson.id] = {
      completedPct: average(cells.map((c) => (c.status === 'completed' ? 100 : 0))),
      examPct: average(cells.map((c) => c.bestExamPct)),
    };
  }

  const usedSections = new Set(gridLessons.map((l) => l.sectionId));
  return {
    sections: sections.filter((s) => usedSections.has(s.id)),
    lessons: gridLessons,
    kids,
    averages: {
      completedPct: average(kids.map((k) => k.completedPct)),
      gradePct: average(kids.map((k) => k.gradePct)),
      lessons: lessonAverages,
    },
  };
}

/** The grid with only the chosen section's lessons and the kids that match the search. */
export function filterGrid(grid: ClassGrid, { sectionId, query }: GridFilters): ClassGrid {
  const text = query.trim().toLowerCase();
  return {
    ...grid,
    lessons: sectionId ? grid.lessons.filter((l) => l.sectionId === sectionId) : grid.lessons,
    kids: text
      ? grid.kids.filter(
          (k) => k.name.toLowerCase().includes(text) || k.username.toLowerCase().includes(text),
        )
      : grid.kids,
  };
}

export type GridSortKey = 'name' | 'completed' | 'grade';
export interface GridSort {
  key: GridSortKey;
  desc: boolean;
}

/** Kids in the chosen order. Kids without a grade come last either way; ties go by name. */
export function sortKids(kids: readonly GridKid[], { key, desc }: GridSort): GridKid[] {
  const byName = (a: GridKid, b: GridKid) =>
    a.name.localeCompare(b.name) || a.id.localeCompare(b.id);
  return [...kids].sort((a, b) => {
    if (key === 'name') return desc ? byName(b, a) : byName(a, b);
    const x = key === 'completed' ? a.completedPct : a.gradePct;
    const y = key === 'completed' ? b.completedPct : b.gradePct;
    if (x === null || y === null) return x === y ? byName(a, b) : x === null ? 1 : -1;
    return (desc ? y - x : x - y) || byName(a, b);
  });
}
