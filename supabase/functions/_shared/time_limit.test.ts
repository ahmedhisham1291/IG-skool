import assert from 'node:assert/strict';
import { TurnstileVerifier } from './captcha.ts';
import { ResendSender } from './email.ts';
import { MuxRestClient } from './mux.ts';
import { ExpoPushSender } from './push.ts';
import { withTimeLimit } from './time_limit.ts';

/** A service that never answers; like fetch, it stops when the call's signal aborts. */
const hanging = ((_input: unknown, init?: RequestInit) =>
  new Promise((_resolve, reject) => {
    init?.signal?.addEventListener('abort', () => reject(init.signal?.reason));
  })) as typeof fetch;

const TINY_MS = 5;
const MESSAGE = { to: 'ExponentPushToken[a]', title: 'New lesson', body: 'Ready', data: {} };

async function within<T>(run: () => Promise<T>): Promise<T> {
  const started = Date.now();
  try {
    return await run();
  } finally {
    assert.ok(Date.now() - started < 2_000, 'the call ended at its time limit');
  }
}

Deno.test('time limit: a call without an answer fails as a network error does', async () => {
  const limited = withTimeLimit(hanging, TINY_MS);
  await within(() =>
    assert.rejects(limited('https://service.example.com/'), (error: unknown) => {
      assert.ok(error instanceof TypeError);
      assert.match(error.message, /^fetch: no answer within 5 ms$/);
      return true;
    }),
  );
});

Deno.test("time limit: the caller's own abort is not mistaken for the limit", async () => {
  const limited = withTimeLimit(hanging, 60_000);
  const own = new AbortController();
  const call = limited('https://service.example.com/', { signal: own.signal });
  own.abort(new Error('the caller stopped'));
  await assert.rejects(call, /the caller stopped/);
});

Deno.test('time limit: Expo push without an answer ends as its network failure', async () => {
  const push = new ExpoPushSender(
    { accessToken: 'test-expo-value' },
    hanging,
    () => Promise.resolve(),
    TINY_MS,
  );
  await within(() =>
    assert.rejects(push.send([MESSAGE]), /^Error: Expo push send failed: network error$/),
  );
});

Deno.test('time limit: Turnstile, Resend and Mux without an answer fail, not hang', async () => {
  const captcha = new TurnstileVerifier({ secretKey: 'test turnstile value' }, hanging, TINY_MS);
  await within(() => assert.rejects(captcha.verify('a pass'), TypeError));
  const email = new ResendSender(
    { apiKey: 'test resend value', from: 'IG Skoool <hello@example.com>' },
    hanging,
    TINY_MS,
  );
  await within(() =>
    assert.rejects(email.send({ to: 'parent@example.com', subject: 's', text: 't' }), TypeError),
  );
  const mux = new MuxRestClient(
    { tokenId: 'test id', tokenSecret: 'test value' },
    hanging,
    TINY_MS,
  );
  await within(() => assert.rejects(mux.deleteAsset('asset1'), TypeError));
});
