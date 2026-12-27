// F-4 (review of 21 December 2026): the real LearningStore's lists that no rule keeps under the
// Data API's 1,000 rows per request are read whole: a kid's tries at one quiz (unlimited), and
// the exams that share an attempt's questions (whose keys a cut list would show too early).
import assert from 'node:assert/strict';
import { SupabaseLearningStore } from './supabase_learning.ts';
import { fakeClient, pageOf } from './testing/data_api.ts';

const QUIZ = '70000000-0000-4000-8000-000000000001';
const KID = '70000000-0000-4000-8000-000000000002';
const id = (prefix: string, i: number) => `${prefix}-0000-4000-8000-${String(i).padStart(12, '0')}`;

function store(rows: readonly unknown[], countSkew = 0) {
  const orders: (string | null)[] = [];
  const db = fakeClient((req) => {
    orders.push(new URL(req.url).searchParams.get('order'));
    return pageOf(rows, req, countSkew);
  });
  return { learning: new SupabaseLearningStore(db), orders };
}

const tries = Array.from({ length: 1001 }, (_, i) => ({
  id: id('71000000', i + 1),
  assessment_id: QUIZ,
  kid_id: KID,
  status: 'submitted',
  started_at: new Date(Date.UTC(2026, 11, 1) + i * 60_000).toISOString(),
  deadline_at: null,
  submitted_at: null,
  score: '3',
  max_score: '4',
  question_ids: [id('72000000', i % 7)],
}));

Deno.test(
  'SupabaseLearningStore.listAttempts reads all 1,001 tries in a stable order',
  async () => {
    const { learning, orders } = store(tries);
    const all = await learning.listAttempts(QUIZ, KID);
    assert.equal(all.length, 1001);
    assert.equal(all.at(-1)?.id, tries.at(-1)?.id, 'the newest try is not cut');
    assert.equal(all[0]?.score, 3);
    assert.deepEqual(new Set(orders), new Set(['started_at.asc,id.asc']));
  },
);

Deno.test('SupabaseLearningStore.listAttempts refuses a list whose count disagrees', async () => {
  const { learning } = store(tries, 1);
  await assert.rejects(learning.listAttempts(QUIZ, KID), /incomplete read/);
});

Deno.test(
  'SupabaseLearningStore.insertAttempt tells an open attempt from no attempt left',
  async () => {
    let code = '23505';
    const db = fakeClient(
      () =>
        new Response(JSON.stringify({ code, message: 'refused', details: null, hint: null }), {
          status: code === '23505' ? 409 : 400,
          headers: { 'content-type': 'application/json' },
        }),
    );
    const learning = new SupabaseLearningStore(db);
    const row = {
      assessment_id: QUIZ,
      kid_id: KID,
      started_at: new Date(0).toISOString(),
      deadline_at: null,
      max_score: 1,
      question_ids: [],
    };
    assert.equal(await learning.insertAttempt(row), null);
    code = 'IG005';
    await assert.rejects(learning.insertAttempt(row), { code: 'conflict' });
  },
);

Deno.test(
  'SupabaseLearningStore.isCompletable asks the computed field, not its parts',
  async () => {
    const asked: string[] = [];
    const answers = [{ completable: true }, { completable: false }, null];
    const db = fakeClient((req) => {
      const url = new URL(req.url);
      asked.push(`${url.pathname.split('/').at(-1)} ${url.searchParams.get('select')}`);
      const row = answers[asked.length - 1];
      return new Response(JSON.stringify(row ? [row] : []), {
        headers: { 'content-type': 'application/json' },
      });
    });
    const learning = new SupabaseLearningStore(db);
    const got = [];
    for (let i = 0; i < answers.length; i++) got.push(await learning.isCompletable(QUIZ));
    assert.deepEqual(got, [true, false, false], 'an unknown lesson has nothing to complete');
    assert.deepEqual(new Set(asked), new Set(['lessons completable']));
  },
);

Deno.test('SupabaseLearningStore.listSharingExams reads every sharing exam', async () => {
  const rows = Array.from({ length: 1200 }, (_, i) => ({
    question_id: id('73000000', i % 100),
    assessments: {
      id: id('74000000', i),
      kind: 'exam',
      lesson_id: null,
      section_id: id('75000000', 1),
      title: `Chapter test ${i}`,
      time_limit_s: 2700,
      max_attempts: 2,
      published: true,
    },
  }));
  const { learning, orders } = store(rows);
  const questions = Array.from({ length: 100 }, (_, i) => id('73000000', i));
  const sharing = await learning.listSharingExams(questions, QUIZ);
  assert.equal(sharing.length, 1200);
  assert.equal(new Set(sharing.map((s) => s.exam.id)).size, 1200);
  assert.deepEqual(new Set(orders), new Set(['question_id.asc,assessment_id.asc']));
});
