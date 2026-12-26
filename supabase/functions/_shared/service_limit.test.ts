import assert from 'node:assert/strict';
import { safeFailure } from './log_safe.ts';
import { serviceCallLimitMs } from './service_limit.ts';
import { serviceClient, SupabaseAuthAdmin, SupabaseStore } from './supabase_ports.ts';
import { TIME_LIMIT_MS } from './time_limit.ts';

const URL = 'http://localhost:54321';
const KEY = 'a test service phrase';
/** Tiny limits, so no test waits the real 10 seconds. */
const LIMITS = { call: 20, long: 400 };
const USER = '0d6f0d6f-0000-4000-8000-000000000001';

/** A database or Auth that answers after `ms` (never when null), and stops when aborted. */
function answering(ms: number | null, body: unknown = null) {
  const calls: { url: string; method: string; aborted: () => boolean }[] = [];
  const fetchFn = ((input: RequestInfo | URL, init?: RequestInit) => {
    const signal = init?.signal;
    calls.push({
      url: String(input),
      method: init?.method ?? 'GET',
      aborted: () => signal?.aborted === true,
    });
    return new Promise<Response>((resolve, reject) => {
      signal?.addEventListener('abort', () => reject(signal.reason));
      if (ms !== null)
        setTimeout(
          () =>
            resolve(
              new Response(JSON.stringify(body), {
                headers: { 'content-type': 'application/json' },
              }),
            ),
          ms,
        );
    });
  }) as typeof fetch;
  return { fetchFn, calls };
}

async function within<T>(ms: number, run: () => Promise<T>): Promise<T> {
  const started = Date.now();
  try {
    return await run();
  } finally {
    assert.ok(Date.now() - started < ms, `ended within ${ms} ms`);
  }
}

Deno.test('service client: the limit of a call is 10 s, under the 15 s of the phone', () => {
  assert.equal(TIME_LIMIT_MS.database, 10_000);
  assert.ok(TIME_LIMIT_MS.databaseLong > TIME_LIMIT_MS.database);
});

Deno.test('service client: a database that never answers fails at the limit, once', async () => {
  const db = answering(null);
  const store = new SupabaseStore(
    serviceClient(URL, KEY, { fetchFn: db.fetchFn, limitsMs: LIMITS }),
  );
  const error = await within(1_000, () =>
    store.getProfile('a profile id').then(
      () => assert.fail('expected a time-out'),
      (e: unknown) => e,
    ),
  );
  // A GET is not tried again by supabase-js: the phone's repeat starts clean.
  assert.equal(db.calls.length, 1, 'no retry inside the client');
  assert.ok(db.calls[0]!.aborted(), 'the request was aborted, so its connection is released');
  assert.deepEqual(safeFailure(error), {
    name: 'Error',
    where: 'profiles.select',
    type: 'time_limit',
  });
});

Deno.test('service client: a call that answers in time is untouched', async () => {
  const row = { id: 'p1', role: 'parent', display_name: 'A', username: null };
  const db = answering(1, row);
  const store = new SupabaseStore(
    serviceClient(URL, KEY, { fetchFn: db.fetchFn, limitsMs: LIMITS }),
  );
  assert.deepEqual(await store.getProfile('p1'), row);
  assert.equal(db.calls[0]!.aborted(), false);
});

Deno.test(
  "service client: Auth's delete of a user gets the long limit, others do not",
  async () => {
    // supabase-js reads the user first (answered at once), then deletes it: the delete answers
    // after 60 ms, past the call limit (20) and inside the long one (400).
    const quick = answering(1, { id: USER });
    const slow = answering(60, {});
    const methods: string[] = [];
    const fetchFn: typeof fetch = (input, init) => {
      methods.push(init?.method ?? 'GET');
      return (init?.method === 'DELETE' ? slow : quick).fetchFn(input, init);
    };
    const auth = new SupabaseAuthAdmin(serviceClient(URL, KEY, { fetchFn, limitsMs: LIMITS }));
    await auth.deleteUser(USER);
    assert.deepEqual(methods, ['GET', 'DELETE']);
    const store = new SupabaseStore(
      serviceClient(URL, KEY, { fetchFn: answering(60, {}).fetchFn, limitsMs: LIMITS }),
    );
    await assert.rejects(() => store.getProfile('p1'), /no answer within 20 ms/);
  },
);

Deno.test('service client: a job gets the long limit on every call', async () => {
  const slow = answering(60, null);
  const store = new SupabaseStore(
    serviceClient(URL, KEY, { tier: 'job', fetchFn: slow.fetchFn, limitsMs: LIMITS }),
  );
  assert.equal(await store.getProfile('p1'), null);
});

Deno.test('service client: storage calls keep working and have the limit too', async () => {
  const ok = serviceClient(URL, KEY, { fetchFn: answering(1, []).fetchFn, limitsMs: LIMITS });
  const listed = await ok.storage.from('lesson-images').list('a lesson');
  assert.equal(listed.error, null);
  const hung = serviceClient(URL, KEY, { fetchFn: answering(null).fetchFn, limitsMs: LIMITS });
  const res = await within(1_000, () => hung.storage.from('lesson-images').list('a lesson'));
  assert.match(res.error?.message ?? '', /no answer within 20 ms/);
});

Deno.test('service limit: which single calls get the long limit', () => {
  const user = `${URL}/auth/v1/admin/users/${USER}`;
  assert.equal(serviceCallLimitMs('request', 'DELETE', user, LIMITS), 400);
  assert.equal(serviceCallLimitMs('request', 'GET', user, LIMITS), 20);
  assert.equal(serviceCallLimitMs('request', 'DELETE', `${URL}/rest/v1/profiles`, LIMITS), 20);
  assert.equal(serviceCallLimitMs('request', 'POST', `${URL}/rest/v1/rpc/guard_call`, LIMITS), 20);
  assert.equal(
    serviceCallLimitMs('job', 'POST', `${URL}/rest/v1/rpc/sync_lesson_pack`, LIMITS),
    400,
  );
});
