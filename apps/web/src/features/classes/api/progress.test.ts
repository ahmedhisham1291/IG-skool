// The teacher's pages must not show another class, kid or attempt by an id in the address.
// The database enforces it (supabase/tests/115_classes.test.sql); these tests prove the pages'
// reads also answer "not found" for such ids, with a fake client that returns rows the way
// RLS would, and even when it would not.

import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
vi.mock('@/lib/env', () => ({ env: { supabase: { url: 'http://db.test', anonKey: 'anon' } } }));

const T1 = '10000000-0000-4000-8000-000000000003';
const T2 = '10000000-0000-4000-8000-000000000004';
const C1 = '20000000-0000-4000-8000-000000000008';
const C2 = '20000000-0000-4000-8000-000000000009';
const K1 = '10000000-0000-4000-8000-000000000007';
const K3 = '10000000-0000-4000-8000-000000000009';
const SUBJECT = '20000000-0000-4000-8000-000000000001';
const ATTEMPT3 = '20000000-0000-4000-8000-000000000011';

type Row = Record<string, unknown>;
const staff = { current: { id: T1, email: '', displayName: 'Karim', role: 'teacher' as string } };
const calls: string[] = [];
let rlsOn = true;

const world: Record<string, Row[]> = {
  classes: [
    { id: C1, name: 'Class 1', subject_id: SUBJECT, teacher_id: T1, subjects: { title: 'Maths' } },
    { id: C2, name: 'Class 2', subject_id: SUBJECT, teacher_id: T2, subjects: { title: 'Maths' } },
  ],
  class_members: [
    { class_id: C1, kid_id: K1, profiles: { username: 't_kid1', display_name: 'Omar' } },
    { class_id: C2, kid_id: K3, profiles: { username: 't_kid3', display_name: 'Nour' } },
  ],
  sections: [{ id: 'S', title: 'Number', subject_id: SUBJECT }],
};

/** What RLS lets the current teacher read. */
function visible(table: string, row: Row): boolean {
  if (!rlsOn) return true;
  const mine = world.classes!.filter((c) => c.teacher_id === staff.current.id).map((c) => c.id);
  if (table === 'classes') return mine.includes(row.id);
  if (table === 'class_members') return mine.includes(row.class_id);
  return true;
}

function from(table: string) {
  const filters: Array<[string, unknown]> = [];
  const rows = () =>
    (world[table] ?? []).filter((r) => visible(table, r) && filters.every(([c, v]) => r[c] === v));
  const builder = {
    select: () => builder,
    order: () => builder,
    range: () => builder,
    eq: (column: string, value: unknown) => (filters.push([column, value]), builder),
    maybeSingle: async () => ({ data: rows()[0] ?? null, error: null }),
    then: (resolve: (value: { data: Row[]; error: null; count: number }) => void) =>
      resolve({ data: rows(), error: null, count: rows().length }),
  };
  return builder;
}

const K1_LESSON = {
  kid_id: K1,
  subject_id: SUBJECT,
  subject_position: 1,
  section_id: '20000000-0000-4000-8000-000000000002',
  section_position: 1,
  lesson_id: '20000000-0000-4000-8000-000000000003',
  lesson_title: 'Fractions',
  lesson_position: 1,
  watched_pct: 100,
  last_position_s: 0,
  quiz_attempts_submitted: 1,
  best_quiz_pct: 90,
  exam_attempts_used: 1,
  exam_max_attempts: 2,
  best_exam_pct: 80,
  completed_at: '2026-12-01T10:10:00Z',
  last_activity_at: '2026-12-01T10:10:00Z',
  status: 'completed',
  kind: 'lesson',
  completable: true,
};

// A coming-soon lesson (docs/adr/0117): published with nothing to complete yet, so the server's
// "X of Y" (lessons_total 1 above) leaves it out.
const K1_SOON = {
  ...K1_LESSON,
  lesson_id: '20000000-0000-4000-8000-000000000030',
  lesson_title: 'Coming next',
  lesson_position: 2,
  watched_pct: 0,
  quiz_attempts_submitted: 0,
  best_quiz_pct: null,
  exam_attempts_used: 0,
  exam_max_attempts: null,
  best_exam_pct: null,
  completed_at: null,
  last_activity_at: null,
  status: 'not_started',
  completable: false,
};

/** What the progress functions answer the current teacher. */
function rpcAnswer(name: string, args: Record<string, unknown>) {
  calls.push(name);
  const classId = args.p_class;
  const mine = world.classes!.some((c) => c.id === classId && c.teacher_id === staff.current.id);
  if (classId && !mine) return { data: null, error: { code: '42501' } };
  if (name === 'kids_progress_summary')
    return {
      data: [
        {
          kid_id: K1,
          username: 't_kid1',
          display_name: 'Omar',
          lessons_total: 1,
          lessons_completed: 1,
          completed_pct: 100,
          avg_best_exam_pct: 80,
          last_activity_at: null,
        },
      ],
      error: null,
    };
  if (name === 'class_progress_by_kid')
    return { data: [{ kid_id: K1, lessons: [K1_LESSON, K1_SOON] }], error: null };
  if (name === 'kid_lesson_progress') return { data: [K1_LESSON, K1_SOON], error: null };
  return { data: [], error: null };
}

/** An RPC call as the client's builder: an order and a range are taken, the answer is the same. */
function rpc(name: string, args: Record<string, unknown>) {
  const chain = {
    order: () => chain,
    range: () => chain,
    then: <T>(resolve: (value: unknown) => T, reject?: (reason: unknown) => T) =>
      Promise.resolve()
        .then(() => {
          const answer = rpcAnswer(name, args);
          return { ...answer, count: answer.data?.length ?? null };
        })
        .then(resolve, reject),
  };
  return chain;
}

const fakeClient = {
  from,
  rpc,
  functions: {
    invoke: async (_name: string, { body }: { body: { attempt_id: string } }) => ({
      data: {
        data: {
          kid_id: body.attempt_id === ATTEMPT3 ? K3 : K1,
          attempt: {
            id: body.attempt_id,
            assessment_id: SUBJECT,
            kind: 'exam',
            title: 'Exam',
            status: 'submitted',
            started_at: '2026-12-01T10:00:00Z',
            deadline_at: null,
            submitted_at: '2026-12-01T10:10:00Z',
            score: 5,
            max_score: 10,
            percent: 50,
          },
          solutions_open: true,
          attempts_left: 1,
          questions: [],
        },
      },
      error: null,
    }),
  },
};

vi.mock('@/lib/supabase/server', () => ({ createSupabaseServerClient: async () => fakeClient }));
vi.mock('@/lib/access', () => ({ getCurrentStaff: async () => staff.current }));
const switches = vi.hoisted(() => ({ teachers: true }));
vi.mock('@/lib/feature-switches', () => ({ featureOn: async () => switches.teachers }));

const { getAttemptReview, getClassProgress, getKidDetail } = await import('./progress');
const { exportClassCsv } = await import('./export');
const { GET } = await import('@/app/(panel)/teacher/classes/[classId]/export/route');

beforeEach(() => {
  calls.length = 0;
  rlsOn = true;
  staff.current = { ...staff.current, id: T1, role: 'teacher' };
});

const exportParams = (classId: string) => ({ params: Promise.resolve({ classId }) });

describe('a teacher reaches only their own class by id', () => {
  it('shows their own class', async () => {
    const progress = await getClassProgress(C1);
    expect(progress?.info.name).toBe('Class 1');
    expect(progress?.summary.map((k) => k.kid_id)).toEqual([K1]);
  });

  it('answers not found for another teacher’s class, before any progress is read', async () => {
    expect(await getClassProgress(C2)).toBeNull();
    expect(calls).toEqual([]);
  });

  it('answers not found even if row security let the class through', async () => {
    rlsOn = false;
    expect(await getClassProgress(C2)).toBeNull();
    expect(await getKidDetail(C2, K3)).toBeNull();
    expect(calls).toEqual([]);
  });

  it('answers not found for a kid of another class under their own class id', async () => {
    expect(await getKidDetail(C1, K3)).toBeNull();
    expect(await getKidDetail(C2, K3)).toBeNull();
    expect((await getKidDetail(C1, K1))?.kid.username).toBe('t_kid1');
  });

  it('answers not found for another kid’s attempt under their kid', async () => {
    expect(await getAttemptReview(C1, K1, ATTEMPT3)).toBeNull();
    expect((await getAttemptReview(C1, K1, SUBJECT))?.review.kid_id).toBe(K1);
  });

  it('answers not found for ids that are not ids', async () => {
    expect(await getClassProgress('../admin')).toBeNull();
    expect(await getKidDetail(C1, 'nope')).toBeNull();
    expect(await getAttemptReview(C1, K1, '1 or 1=1')).toBeNull();
  });

  it('refuses other staff roles', async () => {
    staff.current = { ...staff.current, role: 'editor' };
    await expect(getClassProgress(C1)).rejects.toMatchObject({ code: 'forbidden' });
  });
});

describe('the CSV export', () => {
  it('is not found while teachers are off (docs/adr/0124)', async () => {
    switches.teachers = false;
    const response = await GET(new Request('http://panel.test/export'), {
      params: Promise.resolve({ classId: C1 }),
    });
    switches.teachers = true;
    expect(response.status).toBe(404);
    expect(calls).toHaveLength(0);
  });

  it('downloads the teacher’s own class, never cached', async () => {
    const response = await GET(new Request('http://panel.test'), exportParams(C1));
    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toBe('text/csv; charset=utf-8');
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(response.headers.get('Content-Disposition')).toMatch(
      /^attachment; filename="class-1-progress-\d{4}-\d{2}-\d{2}\.csv"$/,
    );
    expect(await response.text()).toContain('Omar,t_kid1,100,80');
  });

  it('is not found for another class, and says nothing about it', async () => {
    await expect(exportClassCsv(C2)).rejects.toMatchObject({ code: 'not_found' });
    const response = await GET(new Request('http://panel.test'), exportParams(C2));
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: { code: 'not_found' } });
  });

  it('is refused without a strong staff session', async () => {
    staff.current = null as unknown as typeof staff.current;
    const response = await GET(new Request('http://panel.test'), exportParams(C1));
    expect(response.status).toBe(401);
  });
});

describe('coming-soon lessons (docs/adr/0117)', () => {
  it('are not on the kid page, which lists as many lessons as its "X of Y" counts', async () => {
    const detail = await getKidDetail(C1, K1);
    expect(detail?.lessons.map((l) => l.lesson_title)).toEqual(['Fractions']);
    expect(detail?.lessons).toHaveLength(detail?.summary?.lessons_total ?? -1);
  });

  it('are not in the class grid nor in its CSV', async () => {
    const progress = await getClassProgress(C1);
    expect(progress?.lessons.map((l) => l.lesson_title)).toEqual(['Fractions', 'Coming next']);
    const response = await GET(new Request('http://panel.test'), exportParams(C1));
    const csv = await response.text();
    expect(csv).toContain('Fractions');
    expect(csv).not.toContain('Coming next');
  });
});
