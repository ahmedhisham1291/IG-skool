// A kid's attempts on the teacher's kid page are every attempt in the class's subject. They were
// the newest 100 across all subjects, filtered afterwards, so attempts in other subjects pushed
// this subject's out of the list without notice (docs/adr/0076).

import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fakePostgrest, type FakeServer } from '@/lib/data/testing/fake-postgrest';

vi.mock('server-only', () => ({}));
vi.mock('@/lib/env', () => ({ env: { supabase: { url: 'http://db.test', anonKey: 'anon' } } }));

const id = (group: number, n: number) =>
  `${group}0000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const TEACHER = id(1, 1);
const CLASS = id(2, 1);
const MATHS = id(3, 1);
const OTHER = id(3, 2);
const KID = id(5, 1);

const server: FakeServer = { tables: {}, rpcs: {}, maxRows: 1000, requests: [] };
const staff = { id: TEACHER, email: '', displayName: 'Karim', role: 'teacher' };

vi.mock('@/lib/supabase/server', () => ({
  createSupabaseServerClient: async () => fakePostgrest(server),
}));
vi.mock('@/lib/access', () => ({ getCurrentStaff: async () => staff }));

const { getKidDetail } = await import('./progress');

/** One attempt row of v_attempt_history; a larger n is newer. */
function attempt(n: number, subjectId: string) {
  return {
    attempt_id: id(7, n),
    kid_id: KID,
    assessment_id: id(8, 1),
    kind: 'quiz',
    assessment_title: 'Quiz',
    lesson_id: id(6, 1),
    lesson_title: 'Fractions',
    section_id: id(4, 1),
    subject_id: subjectId,
    status: 'submitted',
    attempt_number: n,
    max_attempts: null,
    started_at: new Date(Date.UTC(2026, 10, 1) + n * 60_000).toISOString(),
    deadline_at: null,
    submitted_at: null,
    score: 1,
    max_score: 2,
    percent: 50,
    counts_for_grade: true,
  };
}

/** One kid_lesson_progress row; a recap item (docs/adr/0112) has kind 'recap'. */
function lessonRow(n: number, title: string, kind: 'lesson' | 'recap') {
  return {
    kid_id: KID,
    subject_id: MATHS,
    subject_position: 1,
    section_id: id(4, 1),
    section_position: 1,
    lesson_id: id(6, n),
    lesson_title: title,
    lesson_position: n,
    watched_pct: 0,
    last_position_s: 0,
    quiz_attempts_submitted: 0,
    best_quiz_pct: null,
    exam_attempts_used: 0,
    exam_max_attempts: null,
    best_exam_pct: null,
    completed_at: null,
    last_activity_at: null,
    status: 'not_started',
    kind,
  };
}
let lessonRows: ReturnType<typeof lessonRow>[] = [];

/** `maths` older attempts in the class's subject, then `other` newer ones in another subject. */
function seed(maths: number, other: number) {
  const rows = [
    ...Array.from({ length: maths }, (_, i) => attempt(i + 1, MATHS)),
    ...Array.from({ length: other }, (_, i) => attempt(maths + i + 1, OTHER)),
  ];
  server.tables = {
    classes: [
      {
        id: CLASS,
        name: 'Year 8 blue',
        subject_id: MATHS,
        teacher_id: TEACHER,
        subjects: { title: 'Maths' },
      },
    ],
    class_members: [
      { class_id: CLASS, kid_id: KID, profiles: { username: 'kid_1', display_name: 'Kid 1' } },
    ],
    sections: [{ id: id(4, 1), title: 'Number', subject_id: MATHS, position: 1 }],
    v_attempt_history: rows,
  };
  const newest = [...rows].sort((a, b) => (a.started_at < b.started_at ? 1 : -1));
  server.rpcs = {
    kids_progress_summary: () => [],
    kid_lesson_progress: () => lessonRows,
    kid_unit_test_progress: () => [],
    // What the SQL function answers: the newest p_limit attempts of every subject.
    kid_attempt_history: (args) => newest.slice(0, Number(args.p_limit ?? 50)),
  };
}

beforeEach(() => {
  lessonRows = [];
  server.maxRows = 1000;
  server.requests = [];
});

describe('the teacher’s kid page lists every attempt in the class’s subject', () => {
  it('is not crowded out by newer attempts in other subjects', async () => {
    seed(30, 150);
    const detail = await getKidDetail(CLASS, KID);
    expect(detail?.attempts).toHaveLength(30);
    expect(detail?.attempts.every((a) => a.subject_id === MATHS)).toBe(true);
  });

  it('keeps more than a thousand attempts, newest first', async () => {
    seed(1100, 10);
    const attempts = (await getKidDetail(CLASS, KID))?.attempts ?? [];
    expect(attempts).toHaveLength(1100);
    expect(attempts[0]?.attempt_id).toBe(id(7, 1100));
    expect(attempts.at(-1)?.attempt_id).toBe(id(7, 1));
  });

  it('fails loudly when the server cuts the list', async () => {
    seed(600, 0);
    server.maxRows = 500;
    await expect(getKidDetail(CLASS, KID)).rejects.toMatchObject({ code: 'internal' });
  });
});

describe('the teacher’s kid page lists the counted lessons', () => {
  it('leaves a recap item out, as the kid’s "lessons completed" does (docs/adr/0112)', async () => {
    seed(1, 0);
    lessonRows = [lessonRow(1, 'Fractions', 'lesson'), lessonRow(2, 'Recap: Number', 'recap')];
    const lessons = (await getKidDetail(CLASS, KID))?.lessons ?? [];
    expect(lessons.map((l) => l.lesson_title)).toEqual(['Fractions']);
  });
});
