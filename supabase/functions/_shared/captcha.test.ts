import assert from 'node:assert/strict';
import { captchaFromEnv, TurnstileVerifier } from './captcha.ts';

function fakeFetch(status: number, body: unknown, seen: URLSearchParams[]): typeof fetch {
  return (_url, init) => {
    seen.push(new URLSearchParams(String(init?.body)));
    return Promise.resolve(new Response(JSON.stringify(body), { status }));
  };
}

Deno.test('captcha: Turnstile passes only on success true', async () => {
  const seen: URLSearchParams[] = [];
  const env = { secretKey: 'a test secret phrase' };
  assert.equal(
    await new TurnstileVerifier(env, fakeFetch(200, { success: true }, seen)).verify('pass one'),
    true,
  );
  assert.equal(
    await new TurnstileVerifier(env, fakeFetch(200, { success: false }, seen)).verify('pass two'),
    false,
  );
  assert.equal(seen[0]?.get('response'), 'pass one');
  assert.equal(seen[0]?.get('secret'), 'a test secret phrase');
});

Deno.test('captcha: a Cloudflare failure is an error, not a pass', async () => {
  const verifier = new TurnstileVerifier(
    { secretKey: 'a test secret phrase' },
    fakeFetch(500, {}, []),
  );
  await assert.rejects(() => verifier.verify('pass'));
});

Deno.test('captcha: off while the secret is missing', () => {
  assert.equal(captchaFromEnv(null), null);
  assert.ok(captchaFromEnv({ secretKey: 'a test secret phrase' }) instanceof TurnstileVerifier);
});
