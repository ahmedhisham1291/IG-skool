// The class list: the teacher's members and the kids' summary are counted and read whole, so a
// list the Data API cut at its row cap fails (the screen's error and retry) instead of showing
// classes with kids missing (docs/adr/0079).
import { fetchClassList } from '../api/teaching';
import { NOW, sampleId, sampleKidRows } from '../model/samples';

type Answer = { data: unknown; error: null; count?: number | null };
type Chain = Promise<Answer> & { eq: () => Chain; in: () => Chain };

const CLASS = sampleId(77);
const kids = sampleKidRows.slice(0, 3);
const members = kids.map((k) => ({ class_id: CLASS, kid_id: k.kid_id }));
const mockAnswers: Record<string, Answer> = {};
const mockCalls: { name: string; options: unknown }[] = [];

function mockChain(answer: Answer | undefined): Chain {
  const chain: Chain = Object.assign(Promise.resolve(answer ?? { data: null, error: null }), {
    eq: () => chain,
    in: () => chain,
  });
  return chain;
}

jest.mock('@/lib/supabase', () => ({
  supabase: {
    from: (table: string) => ({
      select: (_columns: string, options?: unknown) => {
        mockCalls.push({ name: table, options });
        return mockChain(mockAnswers[table]);
      },
    }),
    rpc: (name: string, _args: unknown, options?: unknown) => {
      mockCalls.push({ name, options });
      return mockChain(mockAnswers[name]);
    },
  },
}));

function answer(memberCount: number, kidCount: number) {
  mockAnswers.classes = { data: [{ id: CLASS, name: 'Year 10 Blue' }], error: null };
  mockAnswers.class_members = { data: members, error: null, count: memberCount };
  mockAnswers.kids_progress_summary = { data: kids, error: null, count: kidCount };
}

describe('fetchClassList', () => {
  beforeEach(() => {
    mockCalls.length = 0;
  });

  it('counts the members and the kids and lists every kid', async () => {
    answer(3, 3);
    const list = await fetchClassList('teacher', NOW);
    const counted = mockCalls.filter((c) => (c.options as { count?: string })?.count === 'exact');
    expect(counted.map((c) => c.name).sort()).toEqual(['class_members', 'kids_progress_summary']);
    expect(list.classes[0]?.kids).toBe(3);
  });

  it('fails when the server counted more members than arrived', async () => {
    answer(1200, 3);
    await expect(fetchClassList('teacher', NOW)).rejects.toMatchObject({ code: 'internal' });
  });

  it('fails when the server counted more kids than arrived', async () => {
    answer(3, 1200);
    await expect(fetchClassList('teacher', NOW)).rejects.toMatchObject({ code: 'internal' });
  });
});
