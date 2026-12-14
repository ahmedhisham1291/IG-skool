import { beforeEach, describe, expect, it, vi } from 'vitest';

// saveLesson as a plain function over a small in-memory lessons table: a save carries the
// version (updated_at) its form was loaded with and is refused when the row changed since
// (review of 14 Dec, E-3).
vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));

const LESSON = '40000000-0000-4000-8000-000000000031';
const LOADED = '2026-12-14T09:00:00.123456+00:00';
const CHANGED = '2026-12-14T09:30:00.654321+00:00';
const SAVED = '2026-12-14T10:00:00.000001+00:00';

interface LessonRow {
  title: string;
  notes_md: string;
  status: string;
  updated_at: string;
}
const table = new Map<string, LessonRow>();

type Filters = Record<string, string>;
function chain<T>(run: (filters: Filters) => T) {
  const filters: Filters = {};
  const self = {
    eq(column: string, value: string) {
      filters[column] = value;
      return self;
    },
    select: async () => run(filters),
    maybeSingle: async () => run(filters),
  };
  return self;
}

const fake = {
  from: () => ({
    // An update matches every filter, like PostgREST; the trigger moves updated_at.
    update: (values: Partial<LessonRow>) =>
      chain((filters) => {
        const row = filters.id ? table.get(filters.id) : undefined;
        if (
          !row ||
          Object.entries(filters).some(([k, v]) => k !== 'id' && row[k as keyof LessonRow] !== v)
        ) {
          return { data: [], error: null };
        }
        Object.assign(row, values, { updated_at: SAVED });
        return { data: [{ updated_at: SAVED }], error: null };
      }),
    select: () =>
      chain((filters) => ({
        data: filters.id && table.has(filters.id) ? { id: filters.id } : null,
        error: null,
      })),
  }),
};
vi.mock('./session', () => ({ editorSession: async () => ({ ok: true, supabase: fake }) }));

const { saveLesson } = await import('./actions');

const input = (expectedUpdatedAt: string) => ({
  id: LESSON,
  title: 'Ratio',
  summary: '',
  notesMd: 'Notes typed in the panel',
  labSlug: '',
  status: 'published' as const,
  expectedUpdatedAt,
});

beforeEach(() => {
  table.clear();
  table.set(LESSON, { title: 'Ratio', notes_md: 'Notes', status: 'draft', updated_at: LOADED });
});

describe('saveLesson', () => {
  it('saves over the version the form was loaded with and answers the new one', async () => {
    const result = await saveLesson(input(LOADED));
    expect(result).toEqual({ ok: true, data: { updatedAt: SAVED } });
    expect(table.get(LESSON)).toMatchObject({ notes_md: 'Notes typed in the panel' });
  });

  it('refuses a save over a lesson that changed since the form was loaded', async () => {
    // Someone else, or the publishing pipeline, set the lesson to draft with new notes.
    table.set(LESSON, {
      title: 'Ratio',
      notes_md: 'Fixed notes',
      status: 'draft',
      updated_at: CHANGED,
    });
    const result = await saveLesson(input(LOADED));
    expect(result).toEqual({ ok: false, failure: 'conflict' });
    expect(table.get(LESSON)).toMatchObject({ notes_md: 'Fixed notes', status: 'draft' });
  });

  it('answers not found for a lesson that is gone', async () => {
    table.clear();
    expect(await saveLesson(input(LOADED))).toEqual({ ok: false, failure: 'not_found' });
  });

  it('refuses a save without the version', async () => {
    const stale = { ...input(LOADED), expectedUpdatedAt: undefined };
    expect(await saveLesson(stale as never)).toEqual({ ok: false, failure: 'bad_request' });
    expect(table.get(LESSON)).toMatchObject({ notes_md: 'Notes' });
  });
});
