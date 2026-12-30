// One rule for "coming soon" (docs/adr/0117, G-26): the outline takes the server's answer from the
// progress row, not from the computed field `lessons.completable` asked for every lesson, and the
// lesson page decides on the same answer, so a row and its page agree for every state a lesson
// can be in. The fake server below is one world: what the progress row says is what the computed
// field says.
import { PROGRESS_RPC } from '@ig-skool/shared';
import { render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { strings } from '@/strings';
import { fetchLesson } from '../api/lesson';
import { fetchOutline } from '../api/outline';
import type { LessonDetail } from '../model/lesson';
import { findLesson, type Outline } from '../model/outline';
import { sampleId, sampleLessonRows, sampleSectionRows, sampleSubjectRows } from '../model/samples';
import { LessonView } from '../screens/LessonScreen';

jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  __esModule: true,
  default: () => ({ width: 390, height: 844, scale: 2, fontScale: 1 }),
}));

type Row = Record<string, unknown>;
interface Request {
  table: string;
  columns: string;
}

const mockTables: Record<string, Row[]> = {};
const mockRequests: Request[] = [];

/** A fake request: `.eq()` and `.not(column, 'is', null)` filter, `.range()` pages. */
function mockBuilder(table: string, columns: string, options: unknown) {
  mockRequests.push({ table, columns });
  const filters: ((row: Row) => boolean)[] = [];
  let range: [number, number] = [0, Number.MAX_SAFE_INTEGER];
  const answer = () => {
    const rows = (mockTables[table] ?? []).filter((row) => filters.every((f) => f(row)));
    const counted = (options as { count?: string } | undefined)?.count === 'exact';
    return {
      data: rows.slice(range[0], range[1] + 1),
      error: null,
      count: counted ? rows.length : null,
    };
  };
  const builder = {
    eq(column: string, value: unknown) {
      filters.push((row) => row[column] === value);
      return builder;
    },
    not(column: string, op: string, value: unknown) {
      if (op !== 'is' || value !== null) throw new Error('fake: only not is null');
      filters.push((row) => row[column] !== null && row[column] !== undefined);
      return builder;
    },
    or() {
      filters.push(() => false);
      return builder;
    },
    order() {
      return builder;
    },
    range(from: number, to: number) {
      range = [from, to];
      return builder;
    },
    maybeSingle() {
      const { data } = answer();
      return Promise.resolve({ data: data[0] ?? null, error: null });
    },
    then<R>(resolve: (a: ReturnType<typeof answer>) => R) {
      return Promise.resolve(resolve(answer()));
    },
  };
  return builder;
}

/** What kid_outline answers in this world (docs/adr/0153). */
function mockOutline() {
  const lessons = mockTables.lessons ?? [];
  return {
    subjects: mockTables[PROGRESS_RPC.kidSubjects],
    sections: mockTables[PROGRESS_RPC.kidSections],
    lessons: mockTables[PROGRESS_RPC.kidLessons],
    placements: [],
    unit_tests: [],
    labs: lessons.filter((l) => l.lab_slug !== null).map(({ id, lab_slug }) => ({ id, lab_slug })),
    covers: [],
    free_lessons: [],
    free_period: true,
  };
}

jest.mock('@/lib/db', () => ({
  ...jest.requireActual('@/lib/db'),
  db: () => ({
    from: (table: string) => ({
      select: (columns: string, options?: unknown) => mockBuilder(table, columns, options),
    }),
    rpc: (name: string) => {
      mockRequests.push({ table: name, columns: '*' });
      return Promise.resolve({ data: mockOutline(), error: null });
    },
  }),
}));

const KID = sampleLessonRows[0]!.kid_id;
const SECTION = sampleSectionRows[0]!;
const LAB = 'y8-1-3-square-cube-roots';

/** Every state a lesson can be in, with what the server's lesson_completable() says of it. */
const STATES = [
  { name: 'ready video and quiz', video: 'ready', quiz: true, lab: null, kind: 'lesson', ok: true },
  { name: 'quiz only', video: null, quiz: true, lab: null, kind: 'lesson', ok: true },
  {
    name: 'video uploading only',
    video: 'uploading',
    quiz: false,
    lab: null,
    kind: 'lesson',
    ok: false,
  },
  { name: 'nothing at all', video: null, quiz: false, lab: null, kind: 'lesson', ok: false },
  { name: 'lab only', video: null, quiz: false, lab: LAB, kind: 'lesson', ok: false },
  { name: 'a recap item', video: 'ready', quiz: false, lab: null, kind: 'recap', ok: false },
] as const;

const idOf = (i: number) => sampleId(700 + i);

/** What each state shows in the list, as the outline built it before G-26. */
const EXPECTED = [
  { kind: 'lesson', labSlug: null, comingSoon: false },
  { kind: 'lesson', labSlug: null, comingSoon: false },
  { kind: 'lesson', labSlug: null, comingSoon: true },
  { kind: 'lesson', labSlug: null, comingSoon: true },
  { kind: 'lesson', labSlug: LAB, comingSoon: true },
  { kind: 'recap', labSlug: null, comingSoon: false },
];

function answerWorld() {
  for (const key of Object.keys(mockTables)) delete mockTables[key];
  mockRequests.length = 0;
  const base = sampleLessonRows[0]!;
  mockTables[PROGRESS_RPC.kidSubjects] = sampleSubjectRows;
  mockTables[PROGRESS_RPC.kidSections] = [SECTION];
  mockTables[PROGRESS_RPC.kidLessons] = STATES.map((s, i) => ({
    ...base,
    section_id: SECTION.section_id,
    lesson_id: idOf(i),
    lesson_title: s.name,
    lesson_position: i + 1,
    // The two lessons with something to complete are done: nothing else may be the next one.
    status: s.ok ? 'completed' : 'not_started',
    kind: s.kind,
    completable: s.ok,
  }));
  mockTables.lessons = STATES.map((s, i) => ({
    id: idOf(i),
    title: s.name,
    summary: '',
    notes_md: '',
    section_id: SECTION.section_id,
    lab_slug: s.lab,
    kind: s.kind,
    mistakes: [],
    completable: s.ok,
  }));
  mockTables.lesson_videos = STATES.flatMap((s, i) =>
    s.video ? [{ lesson_id: idOf(i), status: s.video, duration_s: 300 }] : [],
  );
  mockTables.assessments = STATES.flatMap((s, i) =>
    s.quiz
      ? [
          {
            id: sampleId(800 + i),
            lesson_id: idOf(i),
            published: true,
            kind: 'quiz',
            title: 'Quiz',
            time_limit_s: null,
            max_attempts: null,
          },
        ]
      : [],
  );
}

beforeEach(answerWorld);

function listRow(outline: Outline, i: number) {
  const found = findLesson(outline, idOf(i));
  if (!found) throw new Error(`no row for ${STATES[i]!.name}`);
  return found.lesson;
}

describe("the kid's outline takes coming soon from the progress row", () => {
  it('asks the Data API for no computed completable of the lessons', async () => {
    await fetchOutline(KID, false);
    const asked = mockRequests.filter(
      (r) => r.table === 'lessons' && /\bcompletable\b/.test(r.columns),
    );
    expect(asked).toEqual([]);
  });

  it('builds what it built before for every state of a lesson', async () => {
    const outline = await fetchOutline(KID, false);
    expect(STATES.map((_, i) => listRow(outline, i))).toEqual(
      EXPECTED.map((e) => expect.objectContaining(e)),
    );
    const section = outline.subjects[0]!.sections[0]!;
    expect(section.lessonsPlanned).toBe(5);
    expect(outline.next).toBeNull();
  });
});

describe('a lesson row and its page agree', () => {
  const noop = () => undefined;
  function renderPage(detail: LessonDetail) {
    return render(
      <LessonView
        state={{ status: 'ready', data: detail }}
        stats={null}
        video={null}
        tab="notes"
        onTab={noop}
        onBack={noop}
        onRetry={noop}
        onStartQuiz={noop}
        freshQuiz={false}
        onOpenLesson={noop}
        lab={detail.labSlug ? <Text>lab</Text> : undefined}
      />,
    );
  }

  it.each(STATES.map((s, i) => [s.name, i] as const))('%s', async (_name, i) => {
    const outline = await fetchOutline(KID, false);
    const row = listRow(outline, i);
    const detail = await fetchLesson(KID, idOf(i));
    await renderPage(detail);
    const calm = screen.queryByText(strings.learn.comingSoon.body) !== null;
    // A coming-soon lesson with a lab of its own keeps its page: the lab is something to do.
    expect(calm).toBe(row.comingSoon && row.labSlug === null);
    if (row.labSlug) expect(screen.getByText(strings.learn.tabs.lab)).toBeTruthy();
  });
});
