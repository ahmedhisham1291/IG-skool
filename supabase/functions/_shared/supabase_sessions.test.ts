import assert from 'node:assert/strict';
import type { SignInCall } from './ports.ts';
import { SupabaseSessionMinter } from './supabase_sessions.ts';
import type { FetchFn } from './time_limit.ts';

// Which key a sign-in by number reaches Auth with (docs/adr/0131): Auth skips its own CAPTCHA for
// the service role, so that key goes out only after our function has checked the pass.
async function asked(call: SignInCall, code = 'invalid_credentials', message = 'refused') {
  const seen: { key: string | null; body: Record<string, unknown> }[] = [];
  const fetchFn: FetchFn = (_url, init) => {
    const key = new Headers(init?.headers).get('apikey');
    seen.push({ key, body: JSON.parse(String(init?.body)) });
    const headers = {
      'content-type': 'application/json',
      'x-supabase-api-version': '2024-01-01',
    };
    return Promise.resolve(
      new Response(JSON.stringify({ code, message }), { status: 400, headers }),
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
  const wrongSecret = 'captcha protection: request disallowed (invalid-input-secret)';
  const ours = await asked(call, 'captcha_failed', wrongSecret);
  assert.equal(ours.result, 'captcha_unavailable');
});

// The session after a right code by email (docs/adr/0136): made on the server from a link that is
// never sent, of a type that fits what the code was for.
async function linked(purpose: 'sign_up' | 'reset', refusal = 'otp_expired') {
  const bodies: Record<string, unknown>[] = [];
  const fetchFn: FetchFn = (_url, init) => {
    bodies.push(JSON.parse(String(init?.body)));
    const headers = {
      'content-type': 'application/json',
      'x-supabase-api-version': '2024-01-01',
    };
    const body = JSON.stringify({ code: refusal, message: 'refused' });
    return Promise.resolve(new Response(body, { status: 422, headers }));
  };
  const minter = new SupabaseSessionMinter(
    'https://project.example',
    'service words',
    'public words',
    null,
    1000,
    fetchFn,
  );
  const result = await minter.fromEmail('a@example.com', purpose, null).catch((e: Error) => e);
  return { result, body: bodies[0]! };
}

Deno.test('fromEmail: a sign-up brings a password nobody knows, a reset none', async () => {
  const one = await linked('sign_up');
  const two = await linked('sign_up');
  const reset = await linked('reset');
  assert.equal(one.body.type, 'signup');
  assert.notEqual(one.body.password, two.body.password);
  assert.equal(reset.body.type, 'recovery');
  assert.equal(reset.body.password, undefined);
  assert.ok(reset.result instanceof Error);
});

Deno.test('fromEmail: an address confirmed in the meantime is no sign-up', async () => {
  assert.equal((await linked('sign_up', 'email_exists')).result, null);
});
