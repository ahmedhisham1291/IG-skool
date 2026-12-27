import assert from 'node:assert/strict';
import { AppError } from '@ig-skool/shared';
import { captchaFromEnv, passHolds, TurnstileVerifier } from './captcha.ts';
import { isUnexpected, safeFailure } from './log_safe.ts';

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

Deno.test('captcha: a wrong secret of ours is our fault, and the log says why', async () => {
  const answer = { success: false, 'error-codes': ['invalid-input-secret'] };
  const verifier = new TurnstileVerifier(
    { secretKey: 'a wrong secret phrase' },
    fakeFetch(200, answer, []),
  );
  const error = await passHolds(verifier, 'pass').catch((e: unknown) => e);
  assert.ok(error instanceof AppError);
  assert.equal(error.code, 'captcha_unavailable');
  assert.ok(isUnexpected(error));
  assert.deepEqual(safeFailure(error), {
    name: 'ServiceRefusal',
    where: 'turnstile.siteverify',
    status: 200,
    type: 'invalid_input_secret',
  });
});

Deno.test("captcha: a visitor's old pass is refused as that", async () => {
  const answer = { success: false, 'error-codes': ['timeout-or-duplicate'] };
  const verifier = new TurnstileVerifier({ secretKey: 'a phrase' }, fakeFetch(200, answer, []));
  assert.equal(await passHolds(verifier, 'pass'), false);
});
