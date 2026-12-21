// The kid's outline is counted and read whole (docs/adr/0079): the Data API answers at most 1,000
// rows per request, so every list is read in pages of 1,000 in a stable order, and a list that
// stays shorter than the server counted fails as the app's error instead of an outline with
// lessons missing, or a recap past row 1,000 read as a lesson.
import { PROGRESS_RPC } from '@ig-skool/shared';
import { fetchOutline } from '../api/outline';
import { sampleId, sampleLessonRows, sampleSectionRows, sampleSubjectRows } from '../model/samples';

type Answer = { data: unknown[]; error: null; count: number | null };
interface Request {
  name: string;
  counted: boolean;
  order: string[];
  from: number;
  to: number;
}

const mockRows: Record<string, unknown[]> = {};
/** Added to the true count of a list: a server that keeps counting rows that never arrive. */
const mockCountShift: Record<string, number> = {};
const mockRequests: Request[] = [];

/** A fake request builder: max_rows 1,000, `.order()` and `.range()` as PostgREST pages. */
function mockBuilder(name: string, options: unknown) {
  const request: Request = {
    name,
    counted: (options as { count?: string } | undefined)?.count === 'exact',
    order: [],
    from: 0,
    to: Number.MAX_SAFE_INTEGER,
  };
  /** `.not('lab_slug', 'is', null)`: the lessons that name a lab. */
  let withLab = false;
  const builder = {
    not(column: string, op: string, value: unknown) {
      if (column !== 'lab_slug' || op !== 'is' || value !== null) throw new Error('fake: not');
      withLab = true;
      return builder;
    },
    order(column: string) {
      request.order.push(column);
      return builder;
    },
    range(from: number, to: number) {
      request.from = from;
      request.to = to;
      return builder;
    },
    then<R>(resolve: (answer: Answer) => R) {
      mockRequests.push(request);
      const all = mockRows[name] ?? [];
      const rows = withLab
        ? all.filter((r) => (r as { lab_slug: unknown }).lab_slug !== null)
        : all;
      const end = Math.min(request.to + 1, request.from + 1000, rows.length);
      const count = request.counted ? rows.length + (mockCountShift[name] ?? 0) : null;
      return Promise.resolve(resolve({ data: rows.slice(request.from, end), error: null, count }));
    },
  };
  return builder;
}

jest.mock('@/lib/db', () => ({
  ...jest.requireActual('@/lib/db'),
  db: () => ({
    from: (table: string) => ({
      select: (_columns: string, options?: unknown) => mockBuilder(table, options),
    }),
    rpc: (name: string, _args: unknown, options?: unknown) => mockBuilder(name, options),
  }),
}));

/** Every lesson names a lab, so the list of lesson labs is as long as the lessons. */
const labs = (rows: readonly { lesson_id: string }[]) =>
  rows.map((r) => ({ id: r.lesson_id, lab_slug: 'y8-1-3-square-cube-roots' }));

/** Every list whole, from the samples. */
function answerSamples() {
  for (const key of Object.keys(mockRows)) delete mockRows[key];
  for (const key of Object.keys(mockCountShift)) delete mockCountShift[key];
  mockRows[PROGRESS_RPC.kidSubjects] = sampleSubjectRows;
  mockRows[PROGRESS_RPC.kidSections] = sampleSectionRows;
  mockRows[PROGRESS_RPC.kidLessons] = sampleLessonRows;
  mockRows.lessons = labs(sampleLessonRows);
}

/** 2,300 lessons in the first sample section, the last of them a recap item over the first. */
function answerLong() {
  const base = sampleLessonRows[0];
  if (!base) throw new Error('sample');
  const long = Array.from({ length: 2300 }, (_, i) => ({
    ...base,
    lesson_id: sampleId(10_000 + i),
    lesson_title: `Lesson ${i + 1}`,
    lesson_position: i + 1,
    kind: i === 2299 ? ('recap' as const) : ('lesson' as const),
  }));
  mockRows[PROGRESS_RPC.kidLessons] = long;
  mockRows.lessons = labs(long);
  mockRows.lesson_recap_covers = [{ recap_id: sampleId(12_299), lesson_id: sampleId(10_000) }];
  return long;
}

const ALL_LISTS = [
  'lesson_recap_covers',
  'lessons',
  PROGRESS_RPC.kidLessons,
  PROGRESS_RPC.kidPlacements,
  PROGRESS_RPC.kidSections,
  PROGRESS_RPC.kidSubjects,
  PROGRESS_RPC.kidUnitTests,
].sort();

beforeEach(() => {
  mockRequests.length = 0;
  answerSamples();
});

describe("the kid's outline read whole", () => {
  it('counts and orders every list it reads, in one request each when it fits', async () => {
    const outline = await fetchOutline('a kid of the class', false);
    expect(outline.lessonCount).toBe(sampleLessonRows.length);
    expect(mockRequests.map((r) => r.name).sort()).toEqual(ALL_LISTS);
    for (const request of mockRequests) {
      expect(request).toMatchObject({ counted: true, from: 0, to: 999 });
      expect(request.order.length).toBeGreaterThan(0);
    }
  });

  it('reads a list of 2,300 rows whole and in order, in pages of 1,000', async () => {
    const long = answerLong();
    const outline = await fetchOutline('a kid of the class', false);
    expect(outline.lessonCount).toBe(2300);
    const section = outline.subjects
      .flatMap((s) => s.sections)
      .find((s) => s.id === long[0]?.section_id);
    const ids = new Set(long.map((l) => l.lesson_id));
    expect(section?.lessons.map((l) => l.id).filter((id) => ids.has(id))).toEqual(
      long.map((l) => l.lesson_id),
    );
    const last = section?.lessons.find((l) => l.id === sampleId(12_299));
    expect(last).toMatchObject({ kind: 'recap', coversCount: 1 });
    expect(section?.lessons.find((l) => l.id === sampleId(12_000))).toMatchObject({
      labSlug: 'y8-1-3-square-cube-roots',
    });
    const pages = (name: string) =>
      mockRequests.filter((r) => r.name === name).map((r) => [r.from, r.to]);
    expect(pages(PROGRESS_RPC.kidLessons)).toEqual([
      [0, 999],
      [1000, 1999],
      [2000, 2999],
    ]);
    expect(pages('lessons')).toHaveLength(3);
    expect(pages(PROGRESS_RPC.kidSubjects)).toEqual([[0, 999]]);
  });

  it.each([PROGRESS_RPC.kidLessons, 'lessons', 'lesson_recap_covers'])(
    'fails as the app error when %s never arrives as long as the server counted',
    async (name) => {
      mockCountShift[name] = 1000;
      await expect(fetchOutline('a kid of the class', false)).rejects.toMatchObject({
        code: 'internal',
      });
    },
  );
});
