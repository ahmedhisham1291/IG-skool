// The assessments page lists every assessment. It stopped at the newest 500 without saying so;
// now it reads every row, or fails loudly when the server cuts the list (docs/adr/0056).

import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fakePostgrest, type FakeServer } from '@/lib/data/testing/fake-postgrest';

vi.mock('server-only', () => ({}));
vi.mock('@/lib/env', () => ({ env: { supabase: { url: 'http://db.test', anonKey: 'anon' } } }));

const server: FakeServer = { tables: {}, maxRows: 1000, requests: [] };
const staff = {
  id: '10000000-0000-4000-8000-000000000001',
  email: '',
  displayName: 'Mona',
  role: 'editor',
};

vi.mock('@/lib/supabase/server', () => ({
  createSupabaseServerClient: async () => fakePostgrest(server),
}));
vi.mock('@/lib/access', () => ({ getCurrentStaff: async () => staff }));

const { listAssessments } = await import('./queries');

function seed(count: number) {
  server.tables = {
    assessments: Array.from({ length: count }, (_, i) => ({
      id: `20000000-0000-4000-8000-${String(i + 1).padStart(12, '0')}`,
      kind: 'exam',
      title: `Exam ${i + 1}`,
      published: true,
      updated_at: new Date(Date.UTC(2026, 10, 1) + i * 60_000).toISOString(),
      lessons: { title: `Lesson ${i + 1}` },
      sections: null,
      assessment_questions: [
        { question_id: 'q1', position: 0, marks: 2, slot: null },
        { question_id: 'q2', position: 1, marks: 3, slot: null },
      ],
    })),
  };
}

beforeEach(() => {
  server.maxRows = 1000;
  server.requests = [];
});

describe('listAssessments', () => {
  it('lists every assessment, newest first', async () => {
    seed(1250);
    const rows = await listAssessments();
    expect(rows).toHaveLength(1250);
    expect(rows[0]?.title).toBe('Exam 1250');
    expect(rows.at(-1)?.title).toBe('Exam 1');
    expect(rows[0]).toMatchObject({
      place: { kind: 'lesson', title: 'Lesson 1250' },
      questions: 2,
      marks: 5,
    });
  });

  // docs/adr/0115: a quiz of 3 slots with 2 alternatives each and one question without a slot.
  it('counts one question and the marks of one alternative per slot', async () => {
    const aq = (n: number, slot: number | null, marks: number) => ({
      question_id: `30000000-0000-4000-8000-${String(n).padStart(12, '0')}`,
      position: n,
      marks,
      slot,
    });
    seed(1);
    const [only] = server.tables.assessments ?? [];
    Object.assign(only ?? {}, {
      assessment_questions: [
        aq(0, 1, 2),
        aq(1, 1, 2),
        aq(2, 2, 3),
        aq(3, 2, 3),
        aq(4, 3, 1),
        aq(5, 3, 1),
        aq(6, null, 2),
      ],
    });
    const [row] = await listAssessments();
    expect(row).toMatchObject({ questions: 4, alternatives: 7, marks: 8 });
  });

  it('fails loudly when the server answers fewer rows than it counted', async () => {
    seed(700);
    server.maxRows = 500;
    await expect(listAssessments()).rejects.toMatchObject({ code: 'internal' });
  });
});
