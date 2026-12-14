// E-9: the admins' attachments page lists every kid who has an attachment in its kid filter, and
// every lesson and class in the others, past PostgREST's 1,000 rows per request. Names come with
// the rows, never as one GET whose address grows with every person.

import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fakePostgrest, type FakeServer } from '@/lib/data/testing/fake-postgrest';

vi.mock('server-only', () => ({}));
vi.mock('@/lib/env', () => ({ env: { supabase: { url: 'http://db.test', anonKey: 'anon' } } }));

const id = (group: number, n: number) =>
  `${group}0000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const ADMIN = id(1, 1);
const TEACHER = id(1, 2);
const KIDS = 650;
const LESSONS = 1100;

const server: FakeServer = { tables: {}, rpcs: {}, maxRows: 1000, requests: [] };
const staff = { current: { id: ADMIN, email: '', displayName: 'Mona', role: 'admin' } };

vi.mock('@/lib/supabase/server', () => ({
  createSupabaseServerClient: async () => fakePostgrest(server),
}));
vi.mock('@/lib/access', () => ({
  getCurrentStaff: async () => staff.current,
  canReach: () => true,
}));

const { getAdminAttachments } = await import('./admin-queries');

const kidName = (k: number) => `Kid ${String(k).padStart(4, '0')}`;

function seed() {
  const kids = Array.from({ length: KIDS }, (_, k) => ({
    id: id(5, k + 1),
    role: 'kid',
    display_name: kidName(k + 1),
    username: `kid_${k + 1}`,
  }));
  const teacher = { id: TEACHER, role: 'teacher', display_name: 'Karim', username: null };
  const lessons = Array.from({ length: LESSONS }, (_, l) => ({
    id: id(6, l + 1),
    title: `Lesson ${l + 1}`,
    position: l + 1,
    sections: { title: 'Number', position: 1 },
  }));
  // Two files for every kid, listed kid by kid: the first 1,000 rows hold only 500 kids.
  const attachments = kids.flatMap((kid, k) =>
    [0, 1].map((n) => ({
      id: id(7, k * 2 + n + 1),
      lesson_id: lessons[0]!.id,
      class_id: null,
      kid_id: kid.id,
      created_by: TEACHER,
      kind: 'link',
      storage_path: null,
      url: `https://example.com/${k}/${n}`,
      file_name: null,
      content_type: null,
      size_bytes: null,
      note: '',
      created_at: `2026-12-${String(1 + (k % 28)).padStart(2, '0')}T10:00:00Z`,
      lessons: { title: lessons[0]!.title, sections: { title: 'Number' } },
      classes: null,
      kid: { display_name: kid.display_name, username: kid.username },
      author: { display_name: teacher.display_name, username: teacher.username },
    })),
  );
  server.tables = {
    attachments,
    lessons,
    classes: [{ id: id(2, 1), name: 'Year 8 blue' }],
    profiles: [...kids, teacher],
  };
  server.rpcs = {
    admin_attachment_kids: () =>
      kids.map((k) => ({ kid_id: k.id, display_name: k.display_name, username: k.username })),
  };
}

beforeEach(() => {
  server.maxRows = 1000;
  server.requests = [];
  staff.current = { ...staff.current, role: 'admin' };
  seed();
});

describe('the admins’ attachments page', () => {
  it('offers every kid who has an attachment, each once and by name', async () => {
    const page = await getAdminAttachments({ lesson: null, class: null, kid: null });
    expect(page.kids).toHaveLength(KIDS);
    expect(new Set(page.kids.map((k) => k.id)).size).toBe(KIDS);
    expect(page.kids.every((k) => k.label.startsWith('Kid '))).toBe(true);
    expect(page.kids[0]?.label).toBe(kidName(1));
  });

  it('offers every lesson, past 1,000', async () => {
    const page = await getAdminAttachments({ lesson: null, class: null, kid: null });
    expect(page.lessons).toHaveLength(LESSONS);
  });

  it('names the shown rows without a growing list of ids in one address', async () => {
    const page = await getAdminAttachments({ lesson: null, class: null, kid: null });
    expect(page.rows).toHaveLength(100);
    expect(page.more).toBe(true);
    for (const row of page.rows) {
      expect(row.author).toBe('Karim');
      expect(row.forWhom).toMatchObject({ kind: 'kid', name: expect.stringMatching(/^Kid /) });
    }
    const idsInOneAddress = Math.max(0, ...server.requests.map((r) => r.inValues));
    expect(idsInOneAddress).toBeLessThanOrEqual(100);
  });

  it('is for admins only', async () => {
    staff.current = { ...staff.current, role: 'teacher' };
    await expect(
      getAdminAttachments({ lesson: null, class: null, kid: null }),
    ).rejects.toMatchObject({ code: 'forbidden' });
  });
});
