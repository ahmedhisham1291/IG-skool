// The kid's outline comes in one answer (docs/adr/0153) and whole: a list longer than the 1,000 rows the
// Data API gives a list request arrives in full (docs/adr/0079), and an answer of another shape fails
// as the app's error instead of an outline with lessons missing.
import { PROGRESS_RPC } from '@ig-skool/shared';
import { fetchOutline } from '../api/outline';
import { sampleId, sampleLessonRows, sampleSectionRows, sampleSubjectRows } from '../model/samples';

let mockData: unknown;
const mockRpc = jest.fn((_name: string, _args: unknown) =>
  Promise.resolve({ data: mockData, error: null }),
);
jest.mock('@/lib/db', () => ({
  ...jest.requireActual('@/lib/db'),
  db: () => ({ rpc: (name: string, args: unknown) => mockRpc(name, args) }),
}));

const answer = (over: object = {}) => ({
  subjects: sampleSubjectRows,
  sections: sampleSectionRows,
  lessons: sampleLessonRows,
  placements: [],
  unit_tests: [],
  labs: [],
  covers: [],
  free_lessons: [],
  free_period: true,
  ...over,
});

beforeEach(() => mockRpc.mockClear());

it('asks once for the whole outline', async () => {
  mockData = answer();
  const outline = await fetchOutline('a kid of the class', false);
  expect(outline.lessonCount).toBe(sampleLessonRows.length);
  expect(mockRpc.mock.calls).toEqual([[PROGRESS_RPC.kidOutline, { p_kid: 'a kid of the class' }]]);
});

it('keeps 2,300 lessons whole and in order, with their labs and recap', async () => {
  const base = sampleLessonRows[0]!;
  const lessons = Array.from({ length: 2300 }, (_, i) => ({
    ...base,
    lesson_id: sampleId(10_000 + i),
    lesson_title: `Lesson ${i + 1}`,
    lesson_position: i + 1,
    kind: i === 2299 ? ('recap' as const) : ('lesson' as const),
  }));
  mockData = answer({
    lessons,
    labs: lessons.map((l) => ({ id: l.lesson_id, lab_slug: 'y8-1-3-square-cube-roots' })),
    covers: [{ recap_id: sampleId(12_299), lesson_id: sampleId(10_000) }],
  });
  const outline = await fetchOutline('a kid of the class', false);
  expect(outline.lessonCount).toBe(2300);
  const section = outline.subjects.flatMap((s) => s.sections).find((s) => s.id === base.section_id);
  expect(section?.lessons.map((l) => l.id)).toEqual(lessons.map((l) => l.lesson_id));
  expect(section?.lessons.at(-1)).toMatchObject({ kind: 'recap', coversCount: 1 });
  expect(section?.lessons[2000]).toMatchObject({ labSlug: 'y8-1-3-square-cube-roots' });
});

it.each(['subjects', 'lessons', 'labs', 'covers'])('fails when %s is missing', async (name) => {
  mockData = answer({ [name]: undefined });
  await expect(fetchOutline('a kid of the class', false)).rejects.toMatchObject({
    code: 'internal',
  });
});
