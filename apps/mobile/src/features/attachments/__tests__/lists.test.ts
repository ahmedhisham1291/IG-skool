// The attachment lists are counted and read whole: a list the Data API cut at its row cap fails
// (the screen's error and retry) instead of leaving files out without a word (docs/adr/0079).
import { fetchAttachments } from '../api/attachments';
import { CLASS, KID, LESSON, sampleAttachments } from '../model/samples';

type Answer = { data: unknown; error: null; count?: number | null };
type Chain = Promise<Answer> & { eq: () => Chain; or: () => Chain; order: () => Chain };

const mockAnswers: Record<string, Answer> = {};
const mockCounted: string[] = [];

function mockChain(answer: Answer | undefined): Chain {
  const chain: Chain = Object.assign(Promise.resolve(answer ?? { data: null, error: null }), {
    eq: () => chain,
    or: () => chain,
    order: () => chain,
  });
  return chain;
}

jest.mock('@/lib/supabase', () => ({
  supabase: {
    from: (table: string) => ({
      select: (_columns: string, options?: { count?: string }) => {
        if (options?.count === 'exact') mockCounted.push(table);
        return mockChain(mockAnswers[table]);
      },
    }),
  },
}));

const filters = [{ lessonId: LESSON }, { classId: CLASS }, { kidId: KID }];

function answer(count: number) {
  mockAnswers.attachments = { data: sampleAttachments, error: null, count };
  mockAnswers.class_members = { data: [{ class_id: CLASS }], error: null };
}

describe('fetchAttachments', () => {
  beforeEach(() => {
    mockCounted.length = 0;
  });

  it.each(filters)('counts the list and returns every file (%o)', async (filter) => {
    answer(sampleAttachments.length);
    await expect(fetchAttachments(filter)).resolves.toHaveLength(sampleAttachments.length);
    expect(mockCounted).toEqual(['attachments']);
  });

  it.each(filters)('fails when the server counted more than arrived (%o)', async (filter) => {
    answer(1001);
    await expect(fetchAttachments(filter)).rejects.toMatchObject({ code: 'internal' });
  });
});
