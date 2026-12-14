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
      assessment_questions: [{ marks: 2 }, { marks: 3 }],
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

  it('fails loudly when the server answers fewer rows than it counted', async () => {
    seed(700);
    server.maxRows = 500;
    await expect(listAssessments()).rejects.toMatchObject({ code: 'internal' });
  });
});
