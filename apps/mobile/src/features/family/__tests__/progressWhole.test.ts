// The parent's reads of one child are counted and read whole (docs/adr/0079): the Data API answers
// at most 1,000 rows per request and cuts the rest without an error, so each list is read in pages
// of 1,000 in the order the kid's own outline uses, and a list that stays short fails.
import { AppError, PROGRESS_RPC } from '@ig-skool/shared';
import { fetchLessons, fetchPlacements, fetchSections, fetchUnitTests } from '../api/progress';
import { sampleLessons, sampleSections, sampleUnitTest } from '../model/samples';

type Answer = { data: unknown[]; error: null; count: number | null };
interface Request {
  name: string;
  counted: boolean;
  order: string[];
  from: number;
  to: number;
}

const mockRows: Record<string, unknown[]> = {};
/** Added to the true count: a server that counts rows it never sends. */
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
  const builder = {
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
      const rows = mockRows[name] ?? [];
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
    rpc: (name: string, _args: unknown, options?: unknown) => mockBuilder(name, options),
  }),
}));

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

/** 2,300 lessons of the first sample unit, in course order. */
function longLessons() {
  const base = sampleLessons[0];
  if (!base) throw new Error('samples');
  return Array.from({ length: 2300 }, (_, i) => ({
    ...base,
    lesson_id: id(10_000 + i),
    lesson_title: `Lesson ${i + 1}`,
    lesson_position: i + 1,
  }));
}

beforeEach(() => {
  mockRequests.length = 0;
  for (const key of Object.keys(mockRows)) delete mockRows[key];
  for (const key of Object.keys(mockCountShift)) delete mockCountShift[key];
});

describe("the parent's reads of a child, whole", () => {
  it('reads 2,300 lessons whole and in order, in pages of 1,000, as the outline does', async () => {
    const long = longLessons();
    mockRows[PROGRESS_RPC.kidLessons] = long;
    const rows = await fetchLessons('a child');
    expect(rows).toHaveLength(2300);
    expect(rows.map((r) => r.lesson_id)).toEqual(long.map((r) => r.lesson_id));
    expect(mockRequests.map((r) => [r.from, r.to])).toEqual([
      [0, 999],
      [1000, 1999],
      [2000, 2999],
    ]);
    for (const request of mockRequests) {
      expect(request.counted).toBe(true);
      expect(request.order).toEqual([
        'subject_position',
        'section_position',
        'lesson_position',
        'lesson_title',
        'lesson_id',
      ]);
    }
  });

  it('reads placements past 1,000 whole', async () => {
    const placements = Array.from({ length: 1200 }, (_, i) => ({
      lesson_id: id(20_000 + i),
      section_id: id(9),
      position: i,
    }));
    mockRows[PROGRESS_RPC.kidPlacements] = placements;
    expect(await fetchPlacements('a child')).toHaveLength(1200);
    expect(mockRequests.every((r) => r.counted && r.order.length === 3)).toBe(true);
  });

  it('counts and orders the units and unit tests too', async () => {
    mockRows[PROGRESS_RPC.kidSections] = sampleSections;
    mockRows[PROGRESS_RPC.kidUnitTests] = [sampleUnitTest];
    expect(await fetchSections('a child')).toHaveLength(sampleSections.length);
    expect(await fetchUnitTests('a child')).toEqual([sampleUnitTest]);
    for (const request of mockRequests) {
      expect(request).toMatchObject({ counted: true, from: 0, to: 999 });
      expect(request.order.length).toBeGreaterThan(0);
    }
  });

  it('fails as the app’s error when the server keeps counting rows it does not send', async () => {
    mockRows[PROGRESS_RPC.kidLessons] = longLessons();
    mockCountShift[PROGRESS_RPC.kidLessons] = 1;
    await expect(fetchLessons('a child')).rejects.toEqual(expect.any(AppError));
  });
});
