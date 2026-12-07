// Turnstile through Supabase Auth CAPTCHA. The e2e job runs every file twice: with CAPTCHA off
// (no token anywhere) and on (Cloudflare's always-pass test secret). With it on, sign-up,
// sign-in, password reset and email code requests without a pass are refused.
import assert from 'node:assert/strict';
import { ANON, CAPTCHA_ON, makeUser, PASSWORD, testEmail, URL } from './helpers.ts';

async function bare(path: string, body: Record<string, unknown>) {
  const res = await fetch(`${URL}/auth/v1${path}`, {
    method: 'POST',
    headers: {
      apikey: ANON,
      'content-type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  const json = (await res.json()) as { error_code?: string };
  return { status: res.status, code: json.error_code ?? null };
}

Deno.test(`captcha ${CAPTCHA_ON ? 'on' : 'off'}: requests without a Turnstile pass`, async () => {
  const parent = await makeUser('parent', 'captcha');
  const calls = [
    bare('/token?grant_type=password', { email: parent.email, password: PASSWORD }),
    bare('/signup', { email: testEmail('captcha'), password: PASSWORD }),
    bare('/recover', { email: parent.email }),
    bare('/resend', { type: 'signup', email: parent.email }),
  ];
  for (const answer of await Promise.all(calls)) {
    if (CAPTCHA_ON) assert.deepEqual(answer, { status: 400, code: 'captcha_failed' });
    else assert.equal(answer.status, 200);
  }
});
