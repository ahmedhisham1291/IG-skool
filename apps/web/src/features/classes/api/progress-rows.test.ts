// E-1: the class grid reads every row of class_lesson_progress. PostgREST answers at most 1,000
// rows per request and cuts the rest with status 200; a class of 30 kids and 40 lessons is 1,200
// rows. A read that comes back short fails loudly: the grid never shows "Not started" for a
// cell that did not arrive. Since docs/adr/0076 the rows come as one row per kid
// (class_progress_by_kid), so the class is computed once: one request up to 1,000 kids.

import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fakePostgrest, type FakeServer } from '@/lib/data/testing/fake-postgrest';

vi.mock('server-only', () => ({}));
vi.mock('@/lib/env', () => ({ env: { supabase: { url: 'http://db.test', anonKey: 'anon' } } }));

const id = (group: number, n: number) =>
  `${group}0000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const TEACHER = id(1, 1);
const CLASS = id(2, 1);
const SUBJECT = id(3, 1);
const SECTION = id(4, 1);

const server: FakeServer = { tables: {}, rpcs: {}, maxRows: 1000, requests: [] };
const staff = { id: TEACHER, email: '', displayName: 'Karim', role: 'teacher' };

vi.mock('@/lib/supabase/server', () => ({
  createSupabaseServerClient: async () => fakePostgrest(server),
}));
vi.mock('@/lib/access', () => ({ getCurrentStaff: async () => staff }));

const { getClassProgress } = await import('./progress');
const { buildClassGrid } = await import('../model/grid');
const { classCsv } = await import('../model/csv');

/**
 * A class of `kids` kids, each with a row for every one of `lessons` live lessons. Without
 * `byKid` the server is one that does not have class_progress_by_kid yet.
 */
function seed(kids: number, lessons: number, byKid = true) {
  const kidIds = Array.from({ length: kids }, (_, k) => id(5, k + 1));
  const lessonIds = Array.from({ length: lessons }, (_, l) => id(6, l + 1));
  server.tables = {
    classes: [
      {
        id: CLASS,
        name: 'Year 8 blue',
        subject_id: SUBJECT,
        teacher_id: TEACHER,
        subjects: { title: 'Maths' },
      },
    ],
    sections: [{ id: SECTION, title: 'Number', subject_id: SUBJECT, position: 1 }],
  };
  const summary = kidIds.map((kidId, k) => ({
    kid_id: kidId,
    username: `kid_${k + 1}`,
    display_name: `Kid ${k + 1}`,
    lessons_total: lessons,
    lessons_completed: lessons,
    completed_pct: 100,
    avg_best_exam_pct: 90,
    last_activity_at: null,
  }));
  // One row per kid and lesson, in the function's order (kid, then lesson); every lesson done.
  const rows = kidIds.flatMap((kidId) =>
    lessonIds.map((lessonId, l) => ({
      kid_id: kidId,
      subject_id: SUBJECT,
      subject_position: 1,
      section_id: SECTION,
      section_position: 1,
      lesson_id: lessonId,
      lesson_title: `Lesson ${l + 1}`,
      lesson_position: l + 1,
      watched_pct: 100,
      last_position_s: 0,
      quiz_attempts_submitted: 1,
      best_quiz_pct: 80,
      exam_attempts_used: 1,
      exam_max_attempts: 2,
      best_exam_pct: 90,
      completed_at: '2026-12-01T10:00:00Z',
      last_activity_at: '2026-12-01T10:00:00Z',
      status: 'completed',
    })),
  );
  server.rpcs = {
    kids_progress_summary: () => summary,
    class_lesson_progress: () => rows,
  };
  if (byKid) {
    server.rpcs.class_progress_by_kid = () =>
      kidIds.map((kidId) => ({ kid_id: kidId, lessons: rows.filter((r) => r.kid_id === kidId) }));
  }
}

const calls = (target: string) => server.requests.filter((r) => r.target === target);
const gridCalls = () => [...calls('class_progress_by_kid'), ...calls('class_lesson_progress')];

beforeEach(() => {
  server.maxRows = 1000;
  server.requests = [];
});

describe('the class grid reads every row', () => {
  it('fills every cell of 30 kids and 40 lessons (1,200 rows)', async () => {
    seed(30, 40);
    const progress = await getClassProgress(CLASS);
    expect(progress?.lessons).toHaveLength(1200);
    const grid = buildClassGrid(progress!);
    expect(grid.kids).toHaveLength(30);
    expect(grid.lessons).toHaveLength(40);
    for (const kid of grid.kids) expect(Object.keys(kid.cells)).toHaveLength(40);
    // Every kid finished every lesson: no lesson average is pulled down by missing kids.
    for (const lesson of grid.lessons) {
      expect(grid.averages.lessons[lesson.id]).toEqual({ completedPct: 100, examPct: 90 });
    }
    // The export writes a status for every cell: no empty lesson column in any kid's line.
    const lines = classCsv(grid).trim().split(/\r?\n/);
    for (const line of lines.slice(1, 31)) expect(line).not.toMatch(/,,,/);
  });

  it('reads 30 kids and 40 lessons in one call that computes the class once', async () => {
    seed(30, 40);
    expect((await getClassProgress(CLASS))?.lessons).toHaveLength(1200);
    expect(gridCalls()).toHaveLength(1);
    expect(calls('class_progress_by_kid')[0]?.counted).toBe(true);
  });

  it('reads 40 kids and 100 lessons in one call', async () => {
    seed(40, 100);
    const progress = await getClassProgress(CLASS);
    expect(progress?.lessons).toHaveLength(4000);
    expect(gridCalls()).toHaveLength(1);
  });

  it('reads 200 kids and 150 lessons in one call', async () => {
    seed(200, 150);
    expect((await getClassProgress(CLASS))?.lessons).toHaveLength(30000);
    expect(gridCalls()).toHaveLength(1);
  });

  it('still reads every kid of a class larger than one request', async () => {
    seed(1200, 1);
    expect((await getClassProgress(CLASS))?.lessons).toHaveLength(1200);
    expect(calls('class_progress_by_kid')).toHaveLength(2);
  });

  it('fails loudly when the server answers fewer kids than it counted', async () => {
    seed(600, 2);
    // A project whose max_rows is lower than the page the panel asks for.
    server.maxRows = 500;
    await expect(getClassProgress(CLASS)).rejects.toMatchObject({ code: 'internal' });
  });

  it('reads every row in pages from a server without the per-kid function', async () => {
    seed(30, 40, false);
    expect((await getClassProgress(CLASS))?.lessons).toHaveLength(1200);
    expect(calls('class_lesson_progress')).toHaveLength(2);
  });

  it('fails loudly on that server too when rows are cut', async () => {
    seed(30, 40, false);
    server.maxRows = 500;
    await expect(getClassProgress(CLASS)).rejects.toMatchObject({ code: 'internal' });
  });
});
