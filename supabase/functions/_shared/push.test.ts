import assert from 'node:assert/strict';
import { parseEnv } from './env.ts';
import { ExpoPushSender, PUSH_SEND_BATCH } from './push.ts';

const ENV = { accessToken: 'test-expo-value' };
const MESSAGE = { to: 'ExponentPushToken[a]', title: 'New lesson', body: 'Ready', data: {} };

function fakeFetch(answers: Response[]) {
  const calls: { url: string; init: RequestInit }[] = [];
  const fn = ((url: string, init: RequestInit) => {
    calls.push({ url, init });
    const next = answers.shift();
    return next ? Promise.resolve(next) : Promise.reject(new Error('offline'));
  }) as unknown as typeof fetch;
  return { fn, calls };
}

const noSleep = () => Promise.resolve();

Deno.test('env: Expo push and the cron secret are off while missing', () => {
  const base = {
    SUPABASE_URL: 'http://127.0.0.1:54321',
    SUPABASE_ANON_KEY: 'a',
    SUPABASE_SERVICE_ROLE_KEY: 's',
  };
  const off = parseEnv(base);
  assert.equal(off.expoPush, null);
  assert.equal(off.cronSecret, null);
  const on = parseEnv({ ...base, EXPO_ACCESS_TOKEN: 'x', CRON_SECRET: 'y' });
  assert.deepEqual(on.expoPush, { accessToken: 'x' });
  assert.equal(on.cronSecret, 'y');
});

Deno.test('Expo push: sends with the access token and maps tickets in order', async () => {
  const { fn, calls } = fakeFetch([
    Response.json({
      data: [
        { status: 'ok', id: 'r1' },
        { status: 'error', message: 'gone', details: { error: 'DeviceNotRegistered' } },
      ],
    }),
  ]);
  const sender = new ExpoPushSender(ENV, fn, noSleep);
  const tickets = await sender.send([MESSAGE, { ...MESSAGE, to: 'ExponentPushToken[b]' }]);
  assert.deepEqual(tickets, [
    { status: 'ok', id: 'r1' },
    { status: 'error', error: 'DeviceNotRegistered' },
  ]);
  assert.equal(calls[0]!.url, 'https://exp.host/--/api/v2/push/send');
  const headers = calls[0]!.init.headers as Record<string, string>;
  assert.equal(headers.authorization, 'Bearer test-expo-value');
  const sent = JSON.parse(String(calls[0]!.init.body));
  assert.equal(sent.length, 2);
  assert.equal(sent[0].sound, 'default');
});

Deno.test('Expo push: retries 429 and 5xx, not 400 nor a send without an answer', async () => {
  const retried = fakeFetch([
    new Response('busy', { status: 429 }),
    new Response('down', { status: 503 }),
    Response.json({ data: [{ status: 'ok', id: 'r1' }] }),
  ]);
  const ok = await new ExpoPushSender(ENV, retried.fn, noSleep).send([MESSAGE]);
  assert.equal(ok[0]?.status, 'ok');
  assert.equal(retried.calls.length, 3);

  const bad = fakeFetch([new Response('bad', { status: 400 })]);
  await assert.rejects(new ExpoPushSender(ENV, bad.fn, noSleep).send([MESSAGE]), /status 400/);
  assert.equal(bad.calls.length, 1);

  // Expo may have taken a send whose answer was lost: a second try could push it twice.
  const offline = fakeFetch([]);
  await assert.rejects(new ExpoPushSender(ENV, offline.fn, noSleep).send([MESSAGE]), /network/);
  assert.equal(offline.calls.length, 1);

  // A receipt lookup only reads, so it is tried again.
  const reads = fakeFetch([]);
  await assert.rejects(new ExpoPushSender(ENV, reads.fn, noSleep).receipts(['r1']), /network/);
  assert.equal(reads.calls.length, 4);
});

Deno.test('Expo push: a retry starts only when it can end before the deadline', async () => {
  let now = 0;
  const clock = () => now;
  const sleep = (ms: number) => Promise.resolve(void (now += ms));
  const busy = () => [503, 503, 503, 503].map((status) => new Response('down', { status }));

  // Time limit 10 s: the first retry (0.5 s wait) fits before 11 s, the second (1 s) does not.
  const tight = fakeFetch(busy());
  const sender = new ExpoPushSender(ENV, tight.fn, sleep, 10_000, clock);
  await assert.rejects(sender.send([MESSAGE], 11_000), /status 503/);
  assert.equal(tight.calls.length, 2);

  now = 0;
  const past = fakeFetch(busy());
  const late = new ExpoPushSender(ENV, past.fn, sleep, 10_000, clock);
  await assert.rejects(late.receipts(['r1'], 5_000), /status 503/);
  assert.equal(past.calls.length, 1, 'no retry once the deadline is near');
});

Deno.test('Expo push: refuses more than one batch and reads receipts', async () => {
  const sender = new ExpoPushSender(ENV, fakeFetch([]).fn, noSleep);
  const many = Array.from({ length: PUSH_SEND_BATCH + 1 }, () => MESSAGE);
  await assert.rejects(sender.send(many), /Too many/);

  const { fn, calls } = fakeFetch([
    Response.json({
      data: {
        r1: { status: 'ok' },
        r2: { status: 'error', details: { error: 'DeviceNotRegistered' } },
      },
    }),
  ]);
  const receipts = await new ExpoPushSender(ENV, fn, noSleep).receipts(['r1', 'r2', 'r3']);
  assert.equal(calls[0]!.url, 'https://exp.host/--/api/v2/push/getReceipts');
  assert.deepEqual(receipts.get('r2'), { status: 'error', error: 'DeviceNotRegistered' });
  assert.equal(receipts.get('r1')?.status, 'ok');
  assert.equal(receipts.has('r3'), false);
});
