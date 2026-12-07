import assert from 'node:assert/strict';
import { createHealthHandler, HEALTH_LIMIT, type HealthDeps } from './logic.ts';

const NOW = new Date('2026-12-07T10:00:00Z');
const URL_ = 'http://localhost/functions/v1/health';

function setup(over: Partial<HealthDeps> = {}) {
  const calls: string[] = [];
  const errors: { event: string; data?: Record<string, unknown> }[] = [];
  const deps: HealthDeps = {
    rateLimit: (key) => {
      calls.push(key);
      return Promise.resolve(true);
    },
    now: () => NOW,
    log: { error: (event, data) => errors.push({ event, data }) },
    ...over,
  };
  return { handler: createHealthHandler(() => deps), calls, errors };
}

async function body(res: Response) {
  return JSON.parse(await res.text());
}

Deno.test('health answers ok with a status and a time only', async () => {
  const { handler, calls } = setup();
  const res = await handler(new Request(URL_));
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await body(res), {
    data: { status: 'ok', checks: { database: 'ok' }, time: '2026-12-07T10:00:00.000Z' },
  });
  assert.deepEqual(calls, [HEALTH_LIMIT.key]);
});

Deno.test('health answers HEAD without a body', async () => {
  const { handler } = setup();
  const res = await handler(new Request(URL_, { method: 'HEAD' }));
  assert.equal(res.status, 200);
  assert.equal(await res.text(), '');
});

Deno.test('health refuses other methods, query parameters and a body', async () => {
  const { handler, calls } = setup();
  const post = await handler(new Request(URL_, { method: 'POST', body: '{}' }));
  assert.equal(post.status, 400);
  assert.equal((await body(post)).error.code, 'bad_request');
  const query = await handler(new Request(`${URL_}?verbose=1`));
  assert.equal(query.status, 400);
  await query.body?.cancel();
  const big = await handler(
    new Request(URL_, { method: 'GET', headers: { 'content-length': String(64 * 1024) } }),
  );
  assert.equal(big.status, 400);
  await big.body?.cancel();
  assert.deepEqual(calls, []);
});

Deno.test('health is rate limited on one global key, holding no caller address', async () => {
  const keys: string[] = [];
  let left = 2;
  const { handler } = setup({
    rateLimit: (key) => {
      keys.push(key);
      return Promise.resolve(left-- > 0);
    },
  });
  const statuses: number[] = [];
  for (let i = 0; i < 3; i++) {
    const res = await handler(new Request(URL_, { headers: { 'x-forwarded-for': '203.0.113.9' } }));
    statuses.push(res.status);
    await res.body?.cancel();
  }
  assert.deepEqual(statuses, [200, 200, 429]);
  assert.ok(keys.every((key) => key === HEALTH_LIMIT.key));
});

Deno.test('health answers 503 without internals when the database is down', async () => {
  const { handler, errors } = setup({
    rateLimit: () => Promise.reject(new Error('connect ECONNREFUSED db.internal:5432 secret')),
  });
  const res = await handler(new Request(URL_));
  assert.equal(res.status, 503);
  const text = await res.text();
  assert.ok(!text.includes('ECONNREFUSED') && !text.includes('5432') && !text.includes('secret'));
  assert.equal(JSON.parse(text).error.code, 'network');
  assert.deepEqual(errors, [{ event: 'health.down', data: { where: 'database', name: 'Error' } }]);
});

Deno.test('health answers 503 when the environment is broken', async () => {
  const handler = createHealthHandler(() => {
    throw new Error('Missing or invalid environment variables: SUPABASE_URL');
  });
  const res = await handler(new Request(URL_));
  assert.equal(res.status, 503);
  assert.ok(!(await res.text()).includes('SUPABASE_URL'));
});
