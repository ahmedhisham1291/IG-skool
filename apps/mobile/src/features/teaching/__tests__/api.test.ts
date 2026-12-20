// The class read: one row per kid through class_progress_by_kid, counted, and checked whole
// before the screen draws it (docs/adr/0079).
import type { KidSummaryRow, LessonProgressRow } from '@ig-skool/shared';
import { fetchClassDetail } from '../api/teaching';
import { NOW, sampleId, sampleKidRows, sampleLessonRows } from '../model/samples';

type Answer = { data: unknown; error: { code?: string } | null; count?: number | null };

const mockRpc = jest.fn<Promise<Answer>, [string, unknown, unknown?]>();
jest.mock('@/lib/supabase', () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({
            data: { id: '00000000-0000-4000-8000-000000000077', name: 'Year 10 Blue' },
            error: null,
          }),
        }),
      }),
    }),
    rpc: (name: string, args: unknown, options?: unknown) => mockRpc(name, args, options),
  },
}));

const CLASS = sampleId(77);
const kids = sampleKidRows.slice(0, 3);

function byKid(rows: LessonProgressRow[], summary: KidSummaryRow[] = kids) {
  return summary
    .map((k) => ({ kid_id: k.kid_id, lessons: rows.filter((r) => r.kid_id === k.kid_id) }))
    .filter((k) => k.lessons.length > 0);
}

function answer(
  grid: ReturnType<typeof byKid>,
  count: number | null = grid.length,
  kidCount: number | null = kids.length,
) {
  mockRpc.mockImplementation(async (name) => {
    if (name === 'kids_progress_summary') return { data: kids, error: null, count: kidCount };
    if (name === 'class_progress_by_kid') return { data: grid, error: null, count };
    // The old function: the first 1,000 rows of the class, with status 200.
    return { data: sampleLessonRows(kids).slice(0, 7), error: null };
  });
}

describe('fetchClassDetail', () => {
  beforeEach(() => mockRpc.mockReset());

  it('reads the class one row per kid, counted, and draws every lesson', async () => {
    answer(byKid(sampleLessonRows(kids)));
    const detail = await fetchClassDetail(CLASS, NOW);
    expect(mockRpc).toHaveBeenCalledWith(
      'class_progress_by_kid',
      { p_class: CLASS },
      { count: 'exact' },
    );
    expect(mockRpc.mock.calls.map((c) => c[0])).not.toContain('class_lesson_progress');
    expect(detail?.kids).toHaveLength(3);
    expect(detail?.lessons).toHaveLength(5);
  });

  it('fails when the server counted more kids than arrived', async () => {
    const grid = byKid(sampleLessonRows(kids));
    answer(grid.slice(0, 2), 3);
    await expect(fetchClassDetail(CLASS, NOW)).rejects.toMatchObject({ code: 'internal' });
  });

  it('fails when the class summary is cut: the kids are counted too (docs/adr/0079)', async () => {
    answer(byKid(sampleLessonRows(kids)), undefined, kids.length + 1);
    await expect(fetchClassDetail(CLASS, NOW)).rejects.toMatchObject({ code: 'internal' });
  });

  it('fails when a kid of the class has no rows, or a kid misses a lesson', async () => {
    answer(byKid(sampleLessonRows(kids.slice(0, 2))));
    await expect(fetchClassDetail(CLASS, NOW)).rejects.toMatchObject({ code: 'internal' });
    answer(byKid(sampleLessonRows(kids).slice(1)));
    await expect(fetchClassDetail(CLASS, NOW)).rejects.toMatchObject({ code: 'internal' });
  });

  it('fails without the function on the server instead of drawing a wrong grid', async () => {
    mockRpc.mockImplementation(async (name) =>
      name === 'class_progress_by_kid'
        ? { data: null, error: { code: 'PGRST202' }, count: null }
        : { data: kids, error: null },
    );
    await expect(fetchClassDetail(CLASS, NOW)).rejects.toMatchObject({ code: 'internal' });
  });
});
