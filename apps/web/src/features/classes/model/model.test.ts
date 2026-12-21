import type { KidSummaryRow, LessonProgressRow } from '@ig-skool/shared';
import { describe, expect, it } from 'vitest';

import { classCsv, csvCell, csvFileName, toCsv } from './csv';
import { average, buildClassGrid, filterGrid, sortKids } from './grid';
import { formatPct, formatScore, formatWatchedPct } from './format';
import { classFormSchema, searchSchema } from './schemas';

const SUBJECT = '00000000-0000-4000-8000-0000000000a0';
const SEC1 = '00000000-0000-4000-8000-0000000000b1';
const SEC2 = '00000000-0000-4000-8000-0000000000b2';
const L1 = '00000000-0000-4000-8000-0000000000c1';
const L2 = '00000000-0000-4000-8000-0000000000c2';
const K1 = '00000000-0000-4000-8000-0000000000d1';
const K2 = '00000000-0000-4000-8000-0000000000d2';
const K3 = '00000000-0000-4000-8000-0000000000d3';

function summary(
  kid: string,
  username: string,
  name: string | null,
  done: number,
  grade: number | null,
): KidSummaryRow {
  return {
    kid_id: kid,
    username,
    display_name: name,
    lessons_total: 2,
    lessons_completed: done,
    completed_pct: done * 50,
    avg_best_exam_pct: grade,
    last_activity_at: null,
  };
}

function lesson(
  kid: string,
  id: string,
  section: string,
  position: number,
  status: LessonProgressRow['status'],
  quiz: number | null,
): LessonProgressRow {
  return {
    kid_id: kid,
    subject_id: SUBJECT,
    subject_position: 1,
    section_id: section,
    section_position: section === SEC1 ? 1 : 2,
    lesson_id: id,
    lesson_title: id === L1 ? 'Area of a circle' : 'Simultaneous equations',
    lesson_position: position,
    watched_pct: status === 'not_started' ? 0 : 95,
    last_position_s: 0,
    quiz_attempts_submitted: quiz === null ? 0 : 1,
    best_quiz_pct: quiz,
    // A one-topic lesson has no exam (docs/adr/0112): the grade of a lesson is its best quiz.
    exam_attempts_used: 0,
    exam_max_attempts: null,
    best_exam_pct: null,
    completed_at: status === 'completed' ? '2026-12-01T10:00:00Z' : null,
    last_activity_at: null,
    status,
  };
}

const progress = {
  info: { id: 'c', name: 'Year 10 Blue', subjectId: SUBJECT, subjectTitle: 'Mathematics' },
  sections: [
    { id: SEC1, title: 'Number' },
    { id: SEC2, title: 'Algebra' },
  ],
  summary: [
    summary(K1, 'omar_h', 'Omar', 2, 80),
    summary(K2, 'laila_m', 'Laila', 1, 60),
    summary(K3, '=cmd', null, 0, null),
  ],
  lessons: [
    // Out of order on purpose: the grid orders lessons by section, then lesson.
    lesson(K1, L2, SEC2, 1, 'completed', 70),
    lesson(K1, L1, SEC1, 1, 'completed', 90),
    lesson(K2, L1, SEC1, 1, 'completed', 60),
    lesson(K2, L2, SEC2, 1, 'in_progress', null),
    lesson(K3, L1, SEC1, 1, 'not_started', null),
    lesson(K3, L2, SEC2, 1, 'not_started', null),
  ],
};

describe('class grid', () => {
  const grid = buildClassGrid(progress);

  it('orders lessons by section and position and fills each kid’s cells', () => {
    expect(grid.lessons.map((l) => l.id)).toEqual([L1, L2]);
    expect(grid.kids.map((k) => k.name)).toEqual(['Omar', 'Laila', '=cmd']);
    expect(grid.kids[0]?.cells[L1]).toEqual({
      status: 'completed',
      watchedPct: 95,
      bestQuizPct: 90,
    });
  });

  it('averages across kids, ignoring grades that do not exist yet', () => {
    expect(grid.averages.completedPct).toBe(50);
    expect(grid.averages.gradePct).toBe(70);
    expect(grid.averages.lessons[L1]?.completedPct).toBeCloseTo(200 / 3, 10);
    expect(grid.averages.lessons[L1]?.quizPct).toBe(75);
    expect(grid.averages.lessons[L2]?.completedPct).toBeCloseTo(100 / 3, 10);
    expect(grid.averages.lessons[L2]?.quizPct).toBe(70);
    expect(average([null, null])).toBeNull();
  });

  it('filters lessons by section and kids by name or username', () => {
    const bySection = filterGrid(grid, { sectionId: SEC2, query: '' });
    expect(bySection.lessons.map((l) => l.id)).toEqual([L2]);
    expect(filterGrid(grid, { sectionId: '', query: 'LAI' }).kids.map((k) => k.id)).toEqual([K2]);
    expect(filterGrid(grid, { sectionId: '', query: 'omar_' }).kids.map((k) => k.id)).toEqual([K1]);
  });

  it('sorts kids; kids without a grade stay last', () => {
    expect(sortKids(grid.kids, { key: 'grade', desc: true }).map((k) => k.id)).toEqual([
      K1,
      K2,
      K3,
    ]);
    expect(sortKids(grid.kids, { key: 'grade', desc: false }).map((k) => k.id)).toEqual([
      K2,
      K1,
      K3,
    ]);
    expect(sortKids(grid.kids, { key: 'name', desc: false }).map((k) => k.name)).toEqual([
      '=cmd',
      'Laila',
      'Omar',
    ]);
  });
});

// A recap item over the lessons of the first section (docs/adr/0112): it never completes and is
// never counted, so the grid, its averages and its export leave it out.
const RECAP = '00000000-0000-4000-8000-0000000000c9';
const withRecap = {
  ...progress,
  lessons: [
    ...progress.lessons,
    ...[K1, K2, K3].map((kid) => ({
      ...lesson(kid, RECAP, SEC1, 9, 'not_started', null),
      lesson_title: 'Recap: number',
      kind: 'recap' as const,
    })),
  ],
};

describe('recap items', () => {
  it('are left out of the grid, its cells and its averages', () => {
    const grid = buildClassGrid(withRecap);
    expect(grid.lessons.map((l) => l.id)).toEqual([L1, L2]);
    expect(grid.kids[0]?.cells[RECAP]).toBeUndefined();
    expect(grid.averages.lessons[RECAP]).toBeUndefined();
    expect(grid).toEqual(buildClassGrid(progress));
  });

  it('are left out of the CSV', () => {
    const csv = classCsv(buildClassGrid(withRecap));
    expect(csv).not.toContain('Recap: number');
    expect(csv).toBe(classCsv(buildClassGrid(progress)));
  });
});

// A coming-soon lesson in the second section (docs/adr/0117): published with nothing to complete
// yet. The kids' "X of Y" (lessons_total 2) leaves it out, so the grid and the CSV do too.
const SOON = '00000000-0000-4000-8000-0000000000c8';
const withSoon = {
  ...progress,
  lessons: [
    ...progress.lessons.map((row) => ({ ...row, kind: 'lesson' as const, completable: true })),
    ...[K1, K2, K3].map((kid) => ({
      ...lesson(kid, SOON, SEC2, 9, 'not_started', null),
      lesson_title: 'Coming next',
      kind: 'lesson' as const,
      completable: false,
    })),
  ],
};

describe('coming-soon lessons', () => {
  it('are left out of the grid, which lists as many lessons as each kid\'s "X of Y" counts', () => {
    const grid = buildClassGrid(withSoon);
    expect(grid.lessons.map((l) => l.id)).toEqual([L1, L2]);
    expect(grid.kids[0]?.cells[SOON]).toBeUndefined();
    expect(grid.averages.lessons[SOON]).toBeUndefined();
    for (const kid of withSoon.summary) expect(grid.lessons).toHaveLength(kid.lessons_total);
  });

  it('are left out of the CSV', () => {
    const csv = classCsv(buildClassGrid(withSoon));
    expect(csv).not.toContain('Coming next');
    expect(csv).toBe(classCsv(buildClassGrid(progress)));
  });
});

describe('csv', () => {
  it('quotes separators and neutralises formulas', () => {
    expect(csvCell('a,b')).toBe('"a,b"');
    expect(csvCell('say "hi"')).toBe('"say ""hi"""');
    expect(csvCell('=HYPERLINK("x")')).toBe(`"'=HYPERLINK(""x"")"`);
    expect(csvCell('+1')).toBe("'+1");
    expect(csvCell('@sum')).toBe("'@sum");
    expect(csvCell(12.5)).toBe('12.5');
    expect(csvCell(null)).toBe('');
  });

  it('writes a UTF-8 file with CRLF rows', () => {
    expect(
      toCsv([
        ['a', 1],
        ['b', null],
      ]),
    ).toBe('﻿a,1\r\nb,\r\n');
  });

  it('writes one row per kid and the class averages', () => {
    const lines = classCsv(buildClassGrid(progress)).replace('﻿', '').trimEnd().split('\r\n');
    expect(lines).toHaveLength(5);
    expect(lines[0]).toBe(
      'Student,Username,Lessons completed (%),Average unit test grade (%),Last active (UTC),' +
        'Area of a circle: status,Area of a circle: best quiz (%),' +
        'Simultaneous equations: status,Simultaneous equations: best quiz (%)',
    );
    expect(lines[1]).toBe('Omar,omar_h,100,80,,Completed,90,Completed,70');
    expect(lines[3]?.startsWith("'=cmd,'=cmd,0,,")).toBe(true);
    expect(lines[4]).toBe('Class average,,50,70,,66.7,75,33.3,70');
  });

  it('names the file from the class with safe characters only', () => {
    const now = new Date('2026-12-07T09:00:00Z');
    expect(csvFileName('Year 10 "Blue"', now)).toBe('year-10-blue-progress-2026-12-07.csv');
    expect(csvFileName('صف', now)).toBe('class-progress-2026-12-07.csv');
  });
});

describe('format and schemas', () => {
  it('formats percentages and scores', () => {
    expect(formatPct(82.46)).toBe('82%');
    expect(formatPct(null)).toBe('—');
    expect(formatPct(99.5)).toBe('99%');
    expect(formatPct(100)).toBe('100%');
    expect(formatWatchedPct(89.6)).toBe('89%');
    expect(formatWatchedPct(null)).toBe('—');
    expect(formatScore(7.25, 10)).toBe('7.3 of 10');
  });

  it('checks the class form and the search', () => {
    expect(
      classFormSchema.safeParse({ name: ' ', subjectId: SUBJECT, teacherId: '' }).success,
    ).toBe(false);
    expect(
      classFormSchema.safeParse({ name: 'Y10', subjectId: SUBJECT, teacherId: '' }).success,
    ).toBe(true);
    expect(searchSchema.safeParse({ query: 'a' }).success).toBe(false);
    expect(searchSchema.safeParse({ query: 'om', extra: 1 }).success).toBe(false);
    expect(searchSchema.safeParse({ query: 'x'.repeat(255) }).success).toBe(false);
  });
});
