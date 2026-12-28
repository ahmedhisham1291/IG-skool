import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fakePostgrest, type FakeServer } from '@/lib/data/testing/fake-postgrest';
import { mockAttempt, mockId, mockLesson, mockSection, mockSubject } from '../model/gallery-mocks';

// The parent's reads. The database enforces who sees what (supabase/tests/030_parent.test.sql,
// 090_progress_grades.test.sql); these tests prove the pages ask for the caller's own children
// only and answer another family's id like an id that does not exist.
vi.mock('server-only', () => ({}));
vi.mock('@/lib/env', () => ({ env: { supabase: { url: 'http://db.test', anonKey: 'anon' } } }));

const PARENT = mockId(90);
const OTHER_PARENT = mockId(91);
const OMAR = mockId(1);
const LAILA = mockId(2);
const STRANGER = mockId(3);

const server: FakeServer = { tables: {}, rpcs: {}, maxRows: 1000, requests: [] };
/** The children each call of subject_progress_of_kids named. */
let askedKids: string[][];
let parent: { id: string; role: 'parent' } | null;
vi.mock('@/lib/supabase/server', () => ({
  createSupabaseServerClient: async () => fakePostgrest(server),
}));
let weeklyEmailOn = true;
vi.mock('@/lib/feature-switches', () => ({ featureOn: async () => weeklyEmailOn }));
vi.mock('@/lib/access', () => ({ getCurrentParent: async () => parent }));

const { ATTEMPTS_PER_PAGE, getChildDetail, getMyConsentText, getMySettings, listChildren } =
  await import('./queries');

const kid = (id: string, parentId: string, over: Record<string, unknown> = {}) => ({
  id,
  parent_id: parentId,
  role: 'kid',
  display_name: 'Omar',
  username: `user_${id.slice(-2)}`,
  school_year: 9,
  deactivated_at: null,
  created_at: `2026-12-0${id.slice(-1)}T00:00:00Z`,
  ...over,
});

beforeEach(() => {
  parent = { id: PARENT, role: 'parent' };
  weeklyEmailOn = true;
  server.requests = [];
  askedKids = [];
  // As if row-level security failed: another family's rows are here for the taking.
  server.tables = {
    profiles: [
      kid(LAILA, PARENT, { display_name: '  ', school_year: 7 }),
      kid(OMAR, PARENT),
      kid(STRANGER, OTHER_PARENT),
      kid(mockId(4), PARENT, { deactivated_at: '2026-12-10T00:00:00Z' }),
    ],
    subjects: [{ id: mockId(10), school_year: 9 }],
    v_lesson_progress: [mockLesson(), mockLesson({ kid_id: STRANGER, lesson_id: mockId(39) })],
    v_attempt_history: [mockAttempt(), mockAttempt({ kid_id: STRANGER, attempt_id: mockId(59) })],
  };
  const subjectRows = [
    mockSubject(),
    mockSubject({ subject_id: mockId(11), subject_position: 2, lessons_total: 0 }),
    mockSubject({ kid_id: STRANGER }),
  ];
  server.rpcs = {
    subject_progress_of_kids: ({ p_kids }) => {
      askedKids.push(p_kids as string[]);
      return subjectRows.filter((row) => (p_kids as string[]).includes(row.kid_id));
    },
    kid_section_progress: ({ p_kid }) => (p_kid === OMAR ? [mockSection()] : []),
    kid_lesson_placements: () => [],
    kid_consent: ({ p_kid }) =>
      p_kid === OMAR
        ? [
            {
              version: 'v1',
              words: 'Sample words.',
              accepted_at: '2026-12-08T10:00:00Z',
              recorded_by_admin: true,
            },
          ]
        : [],
  };
});

describe('listChildren', () => {
  it("lists the caller's active children, oldest first, with the subjects that have lessons", async () => {
    const children = await listChildren();
    expect(children.map((c) => [c.id, c.name, c.schoolYear])).toEqual([
      [OMAR, 'Omar', 9],
      [LAILA, 'user_02', 7],
    ]);
    expect(children[0]?.subjects.map((s) => s.school_year)).toEqual([9]);
    expect(children[1]?.subjects).toEqual([]);
  });

  it('reads the subjects of all the children in one call that names them, never the view by list', async () => {
    await listChildren();
    expect(askedKids).toEqual([[OMAR, LAILA]]);
    // 13-P1: with a list of kids that view costs more with every profile of the service.
    expect(server.requests.map((r) => r.target)).not.toContain('v_subject_progress');
  });

  it('asks nothing more for a parent without children', async () => {
    server.tables.profiles = [];
    await expect(listChildren()).resolves.toEqual([]);
    expect(server.requests.map((r) => r.target)).toEqual(['profiles']);
  });

  it('refuses everyone who is not a parent with a strong session, before any read', async () => {
    parent = null;
    await expect(listChildren()).rejects.toMatchObject({ code: 'unauthenticated' });
    await expect(getChildDetail(OMAR, { tab: 'lessons', page: 1 })).rejects.toMatchObject({
      code: 'unauthenticated',
    });
    expect(server.requests).toEqual([]);
  });
});

describe('getMySettings', () => {
  it('reads the weekly email from my_notification_prefs, on while nothing is saved', async () => {
    server.rpcs = { my_notification_prefs: () => [{ push: true, weekly_email: false }] };
    await expect(getMySettings()).resolves.toEqual({ kind: 'ready', weeklyEmail: false });
    server.rpcs = { my_notification_prefs: () => [] };
    await expect(getMySettings()).resolves.toEqual({ kind: 'ready', weeklyEmail: true });
  });

  it('offers no switch while the weekly email is off for everyone', async () => {
    weeklyEmailOn = false;
    await expect(getMySettings()).resolves.toEqual({ kind: 'off' });
    expect(server.requests).toEqual([]);
  });

  it('refuses everyone who is not a parent with a strong session, before any read', async () => {
    parent = null;
    await expect(getMySettings()).rejects.toMatchObject({ code: 'unauthenticated' });
    await expect(getMyConsentText()).rejects.toMatchObject({ code: 'unauthenticated' });
    expect(server.requests).toEqual([]);
  });
});

describe('getChildDetail', () => {
  it('reads the chapters and lessons of a child', async () => {
    const detail = await getChildDetail(OMAR, { tab: 'lessons', page: 1 });
    if (detail?.view.tab !== 'lessons') throw new Error('expected lessons');
    expect(detail.consent?.recorded_by_admin).toBe(true);
    expect(detail.view.books[0]?.chapters[0]?.lessons.map((l) => l.lesson_id)).toEqual([
      mockId(30),
    ]);
  });

  it("answers another family's child, an unknown id and a broken or oversized id alike", async () => {
    for (const id of [STRANGER, mockId(77), 'x', "' or 1=1", 'a'.repeat(100_000)]) {
      server.requests = [];
      await expect(getChildDetail(id, { tab: 'attempts', page: 1 })).resolves.toBeNull();
      // At most the one lookup of the child: none of their progress is asked for.
      expect(server.requests.filter((r) => r.target !== 'profiles')).toEqual([]);
    }
  });

  it('reads attempts a page at a time, newest first, the same on every call', async () => {
    server.tables.v_attempt_history = Array.from({ length: 30 }, (_, i) =>
      mockAttempt({
        attempt_id: mockId(100 + i),
        started_at: new Date(Date.UTC(2026, 11, 1, 0, i)).toISOString(),
      }),
    );
    const read = async (page: number) => {
      const detail = await getChildDetail(OMAR, { tab: 'attempts', page });
      if (detail?.view.tab !== 'attempts') throw new Error('expected attempts');
      return detail.view.attempts;
    };
    const first = await read(1);
    expect(first).toMatchObject({ total: 30, page: 1, pages: 2 });
    expect(first.rows).toHaveLength(ATTEMPTS_PER_PAGE);
    expect(first.rows[0]?.attempt_id).toBe(mockId(129));
    expect((await read(2)).rows).toHaveLength(5);
    await expect(read(1)).resolves.toEqual(first);
  });
});
