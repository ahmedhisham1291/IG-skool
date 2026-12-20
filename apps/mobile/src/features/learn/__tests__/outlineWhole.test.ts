// The kid's outline is counted and read whole (docs/adr/0079): the Data API answers at most 1,000
// rows, so a list that arrives shorter than the server counted fails as the app's error instead
// of an outline with lessons missing, or a recap past row 1,000 read as a lesson.
import { PROGRESS_RPC } from '@ig-skool/shared';
import { fetchOutline } from '../api/outline';
import { sampleLessonRows, sampleSectionRows, sampleSubjectRows } from '../model/samples';

type Answer = { data: unknown[]; error: null; count?: number };

const lessonFacts = sampleLessonRows.map((r) => ({
  id: r.lesson_id,
  kind: 'lesson',
  lab_slug: null,
}));
const mockAnswers: Record<string, Answer> = {};
const mockCounted: string[] = [];

function mockAnswer(name: string, options: unknown): Promise<Answer> {
  if ((options as { count?: string } | undefined)?.count === 'exact') mockCounted.push(name);
  return Promise.resolve(mockAnswers[name] ?? { data: [], error: null });
}

jest.mock('@/lib/db', () => ({
  ...jest.requireActual('@/lib/db'),
  db: () => ({
    from: (table: string) => ({
      select: (_columns: string, options?: unknown) => mockAnswer(table, options),
    }),
    rpc: (name: string, _args: unknown, options?: unknown) => mockAnswer(name, options),
  }),
}));

/** Every list whole: the server counts exactly what arrives. */
function answerWhole() {
  const whole = (data: unknown[]): Answer => ({ data, error: null, count: data.length });
  mockAnswers[PROGRESS_RPC.kidSubjects] = whole(sampleSubjectRows);
  mockAnswers[PROGRESS_RPC.kidSections] = whole(sampleSectionRows);
  mockAnswers[PROGRESS_RPC.kidLessons] = whole(sampleLessonRows);
  mockAnswers[PROGRESS_RPC.kidPlacements] = whole([]);
  mockAnswers[PROGRESS_RPC.kidUnitTests] = whole([]);
  mockAnswers.lessons = whole(lessonFacts);
  mockAnswers.lesson_recap_covers = whole([]);
}

beforeEach(() => {
  mockCounted.length = 0;
  answerWhole();
});

describe("the kid's outline read whole", () => {
  it('counts every list it reads and builds the outline', async () => {
    const outline = await fetchOutline('a kid of the class', false);
    expect(outline.lessonCount).toBe(sampleLessonRows.length);
    expect([...mockCounted].sort()).toEqual(
      [
        'lesson_recap_covers',
        'lessons',
        PROGRESS_RPC.kidLessons,
        PROGRESS_RPC.kidPlacements,
        PROGRESS_RPC.kidSections,
        PROGRESS_RPC.kidSubjects,
        PROGRESS_RPC.kidUnitTests,
      ].sort(),
    );
  });

  it.each([PROGRESS_RPC.kidLessons, 'lessons', 'lesson_recap_covers'])(
    'fails as the app error when %s arrives shorter than the server counted',
    async (name) => {
      const answer = mockAnswers[name];
      if (!answer) throw new Error('answer');
      mockAnswers[name] = { ...answer, count: answer.data.length + 1000 };
      await expect(fetchOutline('a kid of the class', false)).rejects.toMatchObject({
        code: 'internal',
      });
    },
  );
});
