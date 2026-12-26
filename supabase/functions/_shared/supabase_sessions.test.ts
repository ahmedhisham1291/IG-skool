import assert from 'node:assert/strict';
import type { SignInCall } from './ports.ts';
import { SupabaseSessionMinter } from './supabase_sessions.ts';
import type { FetchFn } from './time_limit.ts';

// Which key a sign-in by number reaches Auth with (docs/adr/0130): Auth skips its own CAPTCHA for
// the service role, so that key goes out only after our function has checked the pass.
async function asked(call: SignInCall, code = 'invalid_credentials') {
  const seen: { key: string | null; body: Record<string, unknown> }[] = [];
  const fetchFn: FetchFn = (_url, init) => {
    const key = new Headers(init?.headers).get('apikey');
    seen.push({ key, body: JSON.parse(String(init?.body)) });
    const headers = {
      'content-type': 'application/json',
      'x-supabase-api-version': '2024-01-01',
    };
    return Promise.resolve(
      new Response(JSON.stringify({ code, message: 'refused' }), { status: 400, headers }),
    );
  };
  const minter = new SupabaseSessionMinter(
    'https://project.example',
    'service words',
    'public words',
    null,
    1000,
    fetchFn,
  );
  const result = await minter.signIn('a@example.com', 'some words', call);
  return { result, ...seen[0]! };
}

Deno.test('signIn: the service role only after our own robot check', async () => {
  const checked = await asked({ clientIp: null, captcha: { checked: true } });
  assert.equal(checked.key, 'service words');
  assert.equal(checked.result, 'refused');
  const open = await asked({ clientIp: null, captcha: { checked: false, token: 'a pass' } });
  assert.equal(open.key, 'public words');
  assert.deepEqual(open.body.gotrue_meta_security, { captcha_token: 'a pass' });
});

Deno.test("signIn: Auth's own refusal of the robot check is told as that", async () => {
  const call: SignInCall = { clientIp: null, captcha: { checked: false, token: undefined } };
  assert.equal((await asked(call, 'captcha_failed')).result, 'captcha_failed');
});
