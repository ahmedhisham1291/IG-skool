// The real token check on a fake Auth (review A-37): only a refused token means "sign in again".
// A call Auth does not answer properly rejects, so the function answers `internal` and is tried again.
import assert from 'node:assert/strict';
import { spec as submitAttempt } from '../submit-attempt/logic.ts';
import { safeFailure } from './log_safe.ts';
import { serviceClient } from './supabase_ports.ts';
import { call, IDS, setup, STRONG_SESSION } from './testing/fakes.ts';
import { tokenVerifier } from './token_verifier.ts';

const KID = 'signing-key-of-the-tests';
const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, [
  'sign',
  'verify',
]);
const JWKS = {
  keys: [{ ...(await crypto.subtle.exportKey('jwk', pair.publicKey)), kid: KID, alg: 'ES256' }],
};

function base64Url(data: string | Uint8Array): string {
  const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : data;
  return btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');
}

const inSeconds = (s: number) => Math.floor(Date.now() / 1000) + s;
const claims = (exp = inSeconds(3600)) => ({ sub: IDS.kid1, session_id: STRONG_SESSION, exp });

/** A token the verifier checks itself, with Auth's published signing keys. */
async function signedToken(payload: Record<string, unknown> = claims()): Promise<string> {
  const head = base64Url(JSON.stringify({ alg: 'ES256', typ: 'JWT', kid: KID }));
  const text = `${head}.${base64Url(JSON.stringify(payload))}`;
  const signature = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    pair.privateKey,
    new TextEncoder().encode(text),
  );
  return `${text}.${base64Url(new Uint8Array(signature))}`;
}

/** A token of the shared-secret kind: the verifier asks Auth (`GET /user`). */
function sharedSecretToken(payload: Record<string, unknown> = claims()): string {
  const head = base64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  return `${head}.${base64Url(JSON.stringify(payload))}.${base64Url('not a real signature')}`;
}

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

let hosts = 0;
/**
 * The real verifier on a fake Auth, with a tiny time limit. Each has its own host: auth-js keeps
 * the signing keys per project for 10 minutes, and a verifier that has them asks nobody.
 */
function verifier(answer: (url: string, init?: RequestInit) => Response | Promise<Response>) {
  const fetchFn: typeof fetch = async (input, init) => await answer(String(input), init);
  return tokenVerifier(
    serviceClient(`http://auth${++hosts}.example.test`, 'a test service phrase', {
      fetchFn,
      limitsMs: { call: 20, long: 40 },
    }),
  );
}

const healthy = (url: string) =>
  url.endsWith('/jwks.json') ? json(200, JWKS) : json(200, { id: IDS.kid1 });

const outages: Record<string, (url: string, init?: RequestInit) => Response | Promise<Response>> = {
  'answers 503': () => json(503, { message: 'a recognisable outage' }),
  'answers 503 without JSON': () => new Response('<html>', { status: 503 }),
  'answers 429': () => json(429, { error_code: 'over_request_rate_limit', msg: 'slow down' }),
  'refuses our own key': () => json(401, { message: 'a recognisable gateway answer' }),
  'answers an unknown code': () => json(403, { error_code: 'something_new', msg: 'x' }),
  'cannot be reached': () => Promise.reject(new TypeError('a recognisable network failure')),
  'never answers': (_url, init) =>
    new Promise((_resolve, reject) =>
      init!.signal!.addEventListener('abort', () => reject(init!.signal!.reason)),
    ),
};

Deno.test(
  'token check: a good token gives its claims, by the keys and by asking Auth',
  async () => {
    for (const token of [await signedToken(), sharedSecretToken()]) {
      assert.deepEqual(await verifier(healthy)(token), {
        sub: IDS.kid1,
        sessionId: STRONG_SESSION,
        isAnonymous: false,
      });
    }
  },
);

for (const [name, answer] of Object.entries(outages)) {
  Deno.test(`token check: rejects, and does not refuse the token, when Auth ${name}`, async () => {
    for (const token of [await signedToken(), sharedSecretToken()]) {
      await assert.rejects(verifier(answer)(token), (error: unknown) => {
        const logged = safeFailure(error);
        assert.equal(logged.where, 'auth.getClaims');
        if (name === 'never answers') assert.equal(logged.type, 'time_limit');
        assert.ok(!JSON.stringify(logged).includes('recognisable'), 'no message is logged');
        return true;
      });
    }
  });
}

Deno.test('token check: a malformed, badly signed or expired token is refused', async () => {
  const good = await signedToken();
  const [head, body, signature] = good.split('.') as [string, string, string];
  const other = base64Url(JSON.stringify({ ...claims(), sub: IDS.parent1 }));
  const refused = {
    'not a token': 'a-publishable-value',
    'not base64url': `${head}.${body}.@@`,
    'not JSON inside': `${head}.${base64Url('plain words')}.${signature}`,
    'no object inside': `${base64Url('null')}.${body}.${signature}`,
    'not text inside': `${base64Url(new Uint8Array([255, 254, 253]))}.${body}.${signature}`,
    'another payload under the signature': `${head}.${other}.${signature}`,
    'expired, by the keys': await signedToken(claims(inSeconds(-5))),
    'expired, shared secret': sharedSecretToken(claims(inSeconds(-5))),
    'no user in it': await signedToken({ role: 'anon', exp: inSeconds(3600) }),
  };
  for (const [name, token] of Object.entries(refused))
    assert.equal(await verifier(healthy)(token), null, name);
});

Deno.test(
  'token check: a token Auth refuses, or whose user or session is gone, is refused',
  async () => {
    for (const code of ['bad_jwt', 'user_not_found', 'session_not_found', 'session_expired']) {
      const auth = () => json(403, { code: 403, error_code: code, msg: 'refused' });
      assert.equal(await verifier(auth)(sharedSecretToken()), null, code);
    }
  },
);

Deno.test(
  'token check: while Auth is down a function answers internal, not unauthenticated',
  async () => {
    const env = setup();
    env.deps.verifyToken = verifier(outages['answers 503']!);
    const token = await signedToken();
    const res = await call(submitAttempt, env, token, {});
    assert.equal(res.body.error?.code, 'internal');
    assert.equal(res.status, 500);
    assert.equal(env.errors[0]?.event, 'submit-attempt.failed');
    assert.equal(env.errors[0]?.data?.where, 'auth.getClaims');
    assert.equal(env.errors[0]?.data?.status, 503);
    assert.ok(!JSON.stringify(env.errors).includes(token), 'the token is not logged');
  },
);
