import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Staff } from '@/lib/access';

// The question bank's saves carry the version (updated_at) their form was loaded with, and the
// reads hand that version to the editors (review of 14 Dec, E-3). A quiz's empty limits stay
// empty in the form, so turning it into an exam takes the admin's defaults (E-7).
vi.mock('server-only', () => ({}));
vi.mock('@/lib/env', () => ({
  env: { supabase: { url: 'https://abc.supabase.co', anonKey: 'anon value' }, gallery: false },
}));
const staff: Staff = {
  id: '10000000-0000-4000-8000-000000000001',
  email: 'someone@example.com',
  displayName: 'Someone',
  role: 'editor',
};
vi.mock('@/lib/access/staff', () => ({ getCurrentStaff: async () => staff }));

const QUESTION = '40000000-0000-4000-8000-000000000041';
const QUIZ = '40000000-0000-4000-8000-000000000051';
const LOADED = '2026-12-14T09:00:00.123456+00:00';
const CHANGED = '2026-12-14T09:30:00.654321+00:00';
const SAVED = '2026-12-14T10:00:00.000001+00:00';

// The stored versions, and what save_question and save_assessment do with an expected one:
// a different version raises IG002 and changes nothing; the right one saves and moves it.
const versions = new Map<string, string>();
const writes: string[] = [];
type Args = { p_id?: string; p_expected_updated_at?: string };
const rpc = vi.fn(async (_name: string, args: Args) => {
  const id = args.p_id ?? QUIZ;
  const stored = versions.get(id);
  if (args.p_id && stored === undefined) return { data: null, error: { code: 'P0002' } };
  if (args.p_expected_updated_at !== undefined && args.p_expected_updated_at !== stored) {
    return { data: null, error: { code: 'IG002' } };
  }
  versions.set(id, SAVED);
  writes.push(id);
  return { data: { id, updated_at: SAVED }, error: null };
});

const quizRow = {
  id: QUIZ,
  kind: 'quiz',
  title: 'Ratio quiz',
  lesson_id: null,
  section_id: null,
  time_limit_s: null,
  max_attempts: null,
  published: false,
  updated_at: LOADED,
  assessment_questions: [],
};
const questionRow = {
  id: QUESTION,
  type: 'numeric',
  stem_md: 'Half of 8?',
  options: null,
  marks: 1,
  calculator: false,
  tags: [],
  image_path: null,
  updated_at: LOADED,
  question_keys: { answer_key: { value: 4 }, solution_md: '' },
  assessment_questions: [],
};
const read = (row: object) => {
  const self = { eq: () => self, maybeSingle: async () => ({ data: row, error: null }) };
  return self;
};
vi.mock('@/lib/supabase/server', () => ({
  createSupabaseServerClient: async () => ({
    rpc,
    from: (table: string) => ({
      select: () => read(table === 'assessments' ? quizRow : questionRow),
    }),
  }),
}));

const { saveAssessment, saveQuestion } = await import('./actions');
const { getAssessment, getQuestion } = await import('./queries');

const quizInput = (expected: string | null) => ({
  id: QUIZ,
  kind: 'quiz',
  title: 'Ratio quiz',
  lesson_id: null,
  section_id: null,
  time_limit_s: null,
  max_attempts: null,
  published: false,
  items: [],
  expected_updated_at: expected,
});

function questionForm(version: string | null) {
  const form = new FormData();
  form.set('id', QUESTION);
  if (version) form.set('version', version);
  form.set(
    'question',
    JSON.stringify({
      type: 'numeric',
      stem_md: 'Half of 8?',
      options: null,
      marks: 1,
      calculator: false,
      tags: [],
      answer_key: { value: 4 },
      solution_md: '',
    }),
  );
  return form;
}

beforeEach(() => {
  versions.clear();
  writes.length = 0;
  rpc.mockClear();
  versions.set(QUIZ, LOADED);
  versions.set(QUESTION, LOADED);
});

describe('saveAssessment', () => {
  it('saves over the version the builder was loaded with and answers the new one', async () => {
    expect(await saveAssessment(quizInput(LOADED))).toEqual({
      ok: true,
      data: { id: QUIZ, updatedAt: SAVED },
    });
    expect(rpc).toHaveBeenCalledWith(
      'save_assessment',
      expect.objectContaining({ p_id: QUIZ, p_expected_updated_at: LOADED }),
    );
  });

  it('answers conflict when the quiz changed since, and nothing is written', async () => {
    versions.set(QUIZ, CHANGED);
    expect(await saveAssessment(quizInput(LOADED))).toEqual({ ok: false, code: 'conflict' });
    expect(writes).toEqual([]);
  });

  it('refuses an update without a version', async () => {
    expect(await saveAssessment(quizInput(null))).toEqual({ ok: false, code: 'bad_request' });
    expect(rpc).not.toHaveBeenCalled();
  });

  // The unique indexes: one quiz and one exam per lesson, one published unit test per section.
  it('names the taken unit or lesson when the database refuses a second one', async () => {
    const exam = (place: { lesson_id: string | null; section_id: string | null }) => ({
      ...quizInput(null),
      id: null,
      kind: 'exam',
      ...place,
      published: true,
      items: [{ question_id: QUESTION, marks: 1 }],
    });
    rpc.mockResolvedValueOnce({ data: null, error: { code: '23505' } } as never);
    expect(await saveAssessment(exam({ lesson_id: null, section_id: QUIZ }))).toEqual({
      ok: false,
      code: 'conflict',
      field: 'unitTaken',
    });
    rpc.mockResolvedValueOnce({ data: null, error: { code: '23505' } } as never);
    expect(await saveAssessment(exam({ lesson_id: QUIZ, section_id: null }))).toEqual({
      ok: false,
      code: 'conflict',
      field: 'lessonTaken',
    });
  });

  // A slot's alternatives carry equal marks, and a question is in quizzes or in exams, never
  // both: save_assessment refuses either with 23514, which the builder names (docs/adr/0115).
  it('names the question rules when the database refuses the questions together', async () => {
    rpc.mockResolvedValueOnce({ data: null, error: { code: '23514' } } as never);
    expect(await saveAssessment(quizInput(LOADED))).toEqual({
      ok: false,
      code: 'bad_request',
      field: 'itemRules',
    });
  });
});

describe('saveQuestion', () => {
  it('saves over the version the form was loaded with and answers the new one', async () => {
    expect(await saveQuestion(questionForm(LOADED))).toEqual({
      ok: true,
      data: { id: QUESTION, updatedAt: SAVED },
    });
    expect(rpc).toHaveBeenCalledWith(
      'save_question',
      expect.objectContaining({ p_id: QUESTION, p_expected_updated_at: LOADED }),
    );
  });

  it('answers conflict when the question or its key changed since, and nothing is written', async () => {
    versions.set(QUESTION, CHANGED);
    expect(await saveQuestion(questionForm(LOADED))).toEqual({ ok: false, code: 'conflict' });
    expect(writes).toEqual([]);
  });

  it('refuses an update without a version', async () => {
    expect(await saveQuestion(questionForm(null))).toEqual({ ok: false, code: 'bad_request' });
    expect(writes).toEqual([]);
  });
});

describe('the editors get the version they were loaded with', () => {
  it('getQuestion', async () => {
    expect(await getQuestion(QUESTION)).toMatchObject({ id: QUESTION, updatedAt: LOADED });
  });

  it('getAssessment', async () => {
    expect(await getAssessment(QUIZ)).toMatchObject({ id: QUIZ, updatedAt: LOADED });
  });

  it('getAssessment keeps the slot of each question (docs/adr/0115)', async () => {
    const question = { id: QUESTION, type: 'numeric', stem_md: 'Half of 8?' };
    quizRow.assessment_questions = [
      { position: 0, marks: 2, slot: 4, questions: question },
      { position: 1, marks: 1, slot: null, questions: { ...question, id: QUIZ } },
    ] as never;
    const detail = await getAssessment(QUIZ);
    quizRow.assessment_questions = [];
    expect(detail?.values.items.map((i) => i.slot)).toEqual([4, null]);
  });
});

describe('a quiz turned into an exam (E-7)', () => {
  it('keeps the empty limits of a quiz empty, so the admin defaults apply', async () => {
    const detail = await getAssessment(QUIZ);
    expect(detail?.values.timeLimitMin).toBe('');
    expect(detail?.values.maxAttempts).toBe('');
  });

  it('shows an exam its stored limits', async () => {
    Object.assign(quizRow, { kind: 'exam', time_limit_s: 900, max_attempts: 3 });
    const detail = await getAssessment(QUIZ);
    Object.assign(quizRow, { kind: 'quiz', time_limit_s: null, max_attempts: null });
    expect(detail?.values).toMatchObject({ timeLimitMin: '15', maxAttempts: '3' });
  });
});
