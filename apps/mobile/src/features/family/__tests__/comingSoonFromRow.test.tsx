// The parent's chapter list takes "coming soon" from the child's progress rows (docs/adr/0117,
// G-26): no request for the computed field `lessons.completable` of every lesson, and the same
// rows shown as coming soon as before, for every state a lesson can be in.
import { PROGRESS_RPC } from '@ig-skool/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react-native';
import { strings } from '@/strings';
import { fetchKids } from '../api/kids';
import { SAMPLE_KID_ID, sampleKids, sampleLessons, sampleSections } from '../model/samples';
import { SectionScreen } from '../screens/SectionScreen';

type Row = Record<string, unknown>;
const mockTables: Record<string, Row[]> = {};
const mockRequests: { table: string; columns: string }[] = [];

/** A fake request: `.order()` and `.range()` as PostgREST pages, the exact count when asked. */
function mockBuilder(table: string, columns: string, options: unknown) {
  mockRequests.push({ table, columns });
  let range: [number, number] = [0, Number.MAX_SAFE_INTEGER];
  const builder = {
    order() {
      return builder;
    },
    range(from: number, to: number) {
      range = [from, to];
      return builder;
    },
    then<R>(resolve: (a: { data: Row[]; error: null; count: number | null }) => R) {
      const rows = mockTables[table] ?? [];
      const counted = (options as { count?: string } | undefined)?.count === 'exact';
      const data = rows.slice(range[0], range[1] + 1);
      return Promise.resolve(resolve({ data, error: null, count: counted ? rows.length : null }));
    },
  };
  return builder;
}

jest.mock('@/lib/db', () => ({
  ...jest.requireActual('@/lib/db'),
  db: () => ({
    from: (table: string) => ({
      select: (columns: string, options?: unknown) => mockBuilder(table, columns, options),
    }),
    rpc: (name: string, _args: unknown, options?: unknown) => mockBuilder(name, '*', options),
  }),
}));
jest.mock('../api/kids', () => ({ fetchKids: jest.fn() }));
jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
    canGoBack: () => true,
  }),
}));

const words = strings.family.lesson;
const SECTION = sampleSections[0]!;

/** Every state a lesson can be in, with what the server's lesson_completable() says of it. */
const STATES = [
  { name: 'Ready video and quiz', kind: 'lesson', ok: true, soon: false },
  { name: 'Quiz only', kind: 'lesson', ok: true, soon: false },
  { name: 'Video uploading only', kind: 'lesson', ok: false, soon: true },
  { name: 'Nothing at all', kind: 'lesson', ok: false, soon: true },
  { name: 'Lab only', kind: 'lesson', ok: false, soon: true },
  { name: 'Recap: Number', kind: 'recap', ok: false, soon: false },
] as const;

beforeEach(() => {
  mockRequests.length = 0;
  const base = sampleLessons[0]!;
  const ids = STATES.map((_, i) => `00000000-0000-4000-8000-${String(700 + i).padStart(12, '0')}`);
  mockTables[PROGRESS_RPC.kidSections] = [SECTION];
  mockTables[PROGRESS_RPC.kidLessons] = STATES.map((s, i) => ({
    ...base,
    section_id: SECTION.section_id,
    lesson_id: ids[i],
    lesson_title: s.name,
    lesson_position: i + 1,
    kind: s.kind,
    completable: s.ok,
  }));
  mockTables.lessons = STATES.map((s, i) => ({ id: ids[i], kind: s.kind, completable: s.ok }));
  mockTables[PROGRESS_RPC.kidPlacements] = [];
  mockTables[PROGRESS_RPC.kidUnitTests] = [];
  jest.mocked(fetchKids).mockResolvedValue(sampleKids);
});

it("shows the same lessons coming soon, from the child's rows alone", async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  await render(
    <QueryClientProvider client={client}>
      <SectionScreen kidId={SAMPLE_KID_ID} sectionId={SECTION.section_id} />
    </QueryClientProvider>,
  );
  expect(await screen.findByText(STATES[0].name)).toBeTruthy();
  const soon = STATES.filter(
    (s) => screen.queryByLabelText(`${s.name}, ${words.comingSoon}`) !== null,
  );
  expect(soon.map((s) => s.name)).toEqual(STATES.filter((s) => s.soon).map((s) => s.name));
  // A recap item is not in the parent's list (isCountedLesson).
  expect(screen.queryByText(STATES[5].name)).toBeNull();
  const asked = mockRequests.filter(
    (r) => r.table === 'lessons' && /\bcompletable\b/.test(r.columns),
  );
  expect(asked).toEqual([]);
  client.clear();
});
