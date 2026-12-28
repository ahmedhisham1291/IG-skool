import assert from 'node:assert/strict';
import { advance, IDS, setup, type TestEnv } from '../_shared/testing/fakes.ts';
import { callPublic } from '../_shared/testing/fake_sessions.ts';
import { PUBLIC_CALLS } from '../_shared/public_limits.ts';
import { TOTAL_EMAIL_SENDS } from '../_shared/email_codes.ts';
import { FLOOR_MS, spec } from './logic.ts';

const KNOWN = 'parent1@example.com';
const UNKNOWN = 'nobody.here@example.com';
type Purpose = 'sign_up' | 'reset';

const start = (env: TestEnv, email = KNOWN, purpose: Purpose = 'reset') =>
  callPublic(spec, env, { action: 'start', purpose, email });
const check = (env: TestEnv, code: string, email = KNOWN, purpose: Purpose = 'reset', from = '') =>
  callPublic(
    spec,
    env,
    { action: 'check', purpose, email, code },
    from ? { headers: { 'cf-connecting-ip': from } } : {},
  );
const errorOf = (answer: Awaited<ReturnType<typeof start>>) => answer.body.error?.code;
const sentCode = (env: TestEnv) => /code is (\d{6})\./.exec(env.email.sent.at(-1)?.text ?? '')![1]!;
/** A code that is not this one. */
const other = (code: string, by = 1) => String((Number(code) + by) % 1_000_000).padStart(6, '0');

function fresh(options: Parameters<typeof setup>[0] = {}): TestEnv {
  const env = setup(options);
  env.world.windowedRateLimits = true;
  return env;
}

/** Three wrong tries on the live code. */
async function lock(env: TestEnv, code: string) {
  const answers = [];
  for (let i = 1; i <= 3; i++) answers.push(await check(env, other(code, i)));
  return answers;
}

Deno.test('email-code: a reset sends 6 digits, and the right ones answer a session', async () => {
  const env = fresh();
  assert.deepEqual((await start(env)).body, { data: { ok: true } });
  assert.equal(env.email.sent[0]?.to, KNOWN);
  const code = sentCode(env);
  const stored = JSON.stringify([...env.steps.emailCodes]);
  assert.ok(!stored.includes(code) && !stored.includes(KNOWN), 'only hashes are kept');
  const opened = await check(env, code);
  assert.deepEqual(Object.keys(opened.body.data ?? {}), ['access_token', 'refresh_token']);
  assert.deepEqual(env.sessions.proven, [{ email: KNOWN, purpose: 'reset' }]);
  assert.equal(errorOf(await check(env, code)), 'code_expired', 'a code works once');
});

/** The right code while Auth refuses, times out or limits the exchange. */
async function failOnce(env: TestEnv, code: string, meanwhile = () => Promise.resolve()) {
  const make = env.sessions.fromEmail;
  env.sessions.fromEmail = async () => {
    await meanwhile();
    throw new Error('auth.verifyOtp: over_request_rate_limit');
  };
  const answer = await check(env, code);
  env.sessions.fromEmail = make;
  return answer;
}

Deno.test('email-code: a right code is not lost when Auth makes no session', async () => {
  const env = fresh();
  await start(env);
  const code = sentCode(env);
  env.sessions.failing = true;
  assert.equal(errorOf(await check(env, code)), 'internal');
  env.sessions.failing = false;
  assert.equal((await check(env, code)).status, 200, 'the same code, once Auth answers');
  assert.equal(errorOf(await check(env, code)), 'code_expired', 'and once only');
});

Deno.test('email-code: a code given back brings its wrong tries with it', async () => {
  const env = fresh();
  await start(env);
  const code = sentCode(env);
  await check(env, other(code, 1));
  await check(env, other(code, 2));
  assert.equal(errorOf(await failOnce(env, code)), 'internal');
  assert.equal(errorOf(await check(env, other(code, 3))), 'email_code_locked', 'the 3rd in all');
  assert.equal(errorOf(await check(env, code)), 'email_code_locked');
});

Deno.test('email-code: a newer code, a lock or its age keeps a used code used', async () => {
  const newer = fresh();
  await start(newer);
  const old = sentCode(newer);
  advance(newer, 61_000);
  await failOnce(newer, old, async () => void (await start(newer)));
  assert.equal(errorOf(await check(newer, old)), 'code_invalid', 'replaced');
  assert.equal((await check(newer, sentCode(newer))).status, 200);

  const locked = fresh();
  await start(locked);
  const first = sentCode(locked);
  advance(locked, 61_000);
  await failOnce(locked, first, async () => {
    await start(locked);
    await lock(locked, sentCode(locked));
  });
  assert.equal(errorOf(await check(locked, first)), 'email_code_locked');
  advance(locked, 15 * 60_000);
  assert.equal(errorOf(await check(locked, first)), 'code_expired', 'nor after the lock');

  const aged = fresh();
  await start(aged);
  const late = sentCode(aged);
  await failOnce(aged, late, () => Promise.resolve(advance(aged, 10 * 60_000)));
  assert.equal(errorOf(await check(aged, late)), 'code_expired');
});

Deno.test('email-code: a failed restore is logged and the answer stays the same', async () => {
  const env = fresh();
  await start(env);
  env.steps.restoreEmailCode = () => Promise.reject(new Error('restore_email_code: 08006'));
  assert.equal(errorOf(await failOnce(env, sentCode(env))), 'internal');
  assert.ok(env.errors.some((e) => e.event === 'email-code.restore_failed'));
  assert.equal((await start(env)).status, 429);
});

/** A try the database counts and whose answer never arrives. */
async function answerLost(env: TestEnv, code: string, purpose: Purpose = 'reset') {
  const tryCode = env.steps.tryEmailCode;
  env.steps.tryEmailCode = async (...args) => {
    await tryCode.apply(env.steps, args);
    throw new Error('try_email_code: a recognisable failure phrase');
  };
  const answer = await check(env, code, purpose === 'reset' ? KNOWN : UNKNOWN, purpose);
  env.steps.tryEmailCode = tryCode;
  assert.equal(errorOf(answer), 'internal');
  assert.ok(!JSON.stringify(env.errors).includes('recognisable'), 'no message is logged');
}

Deno.test('email-code: a right code whose answer was lost works on the next try', async () => {
  const env = fresh();
  await start(env, UNKNOWN, 'sign_up');
  const code = sentCode(env);
  await answerLost(env, code, 'sign_up');
  assert.equal(env.sessions.created.length, 0);
  assert.equal((await check(env, code, UNKNOWN, 'sign_up')).status, 200);
  assert.equal(errorOf(await check(env, code, UNKNOWN, 'sign_up')), 'code_expired', 'and once');
});

Deno.test('email-code: a lost answer undoes no wrong try and no lock', async () => {
  const env = fresh();
  await start(env);
  const code = sentCode(env);
  await answerLost(env, other(code, 1));
  await answerLost(env, code);
  await answerLost(env, other(code, 2));
  assert.equal(errorOf(await check(env, other(code, 3))), 'email_code_locked', 'the 3rd in all');

  const locked = fresh();
  await start(locked);
  const live = sentCode(locked);
  for (let i = 1; i <= 3; i++) await answerLost(locked, other(live, i));
  assert.equal(errorOf(await check(locked, live)), 'email_code_locked');
  await answerLost(locked, live);
  advance(locked, 15 * 60_000);
  assert.equal(errorOf(await check(locked, live)), 'code_expired');
});

Deno.test('email-code: a repeat that fails does not bring a used code back', async () => {
  const env = fresh();
  await start(env);
  const code = sentCode(env);
  assert.equal((await check(env, code)).status, 200);
  await answerLost(env, code);
  assert.equal(errorOf(await check(env, code)), 'code_expired', 'it has opened its session');
});

/** Auth confirms the new account, and the answer with the session is lost. */
function confirmAndLose(env: TestEnv) {
  const open = env.sessions.fromEmail.bind(env.sessions);
  const asked: Purpose[] = [];
  let confirmed = false;
  env.sessions.fromEmail = (email, purpose, clientIp) => {
    asked.push(purpose);
    if (purpose === 'reset') return open(email, purpose, clientIp);
    if (confirmed) return Promise.resolve(null);
    confirmed = true;
    return Promise.reject(new Error('auth.verifyOtp: no session'));
  };
  return asked;
}

Deno.test('email-code: a sign-up confirmed by a lost try goes on as a reset would', async () => {
  const env = fresh();
  await start(env, UNKNOWN, 'sign_up');
  const code = sentCode(env);
  const asked = confirmAndLose(env);
  assert.equal(errorOf(await check(env, code, UNKNOWN, 'sign_up')), 'internal');
  const audited = env.world.auditLog.length;
  const again = await check(env, code, UNKNOWN, 'sign_up', '198.51.100.7');
  assert.equal(again.status, 200, JSON.stringify(again.body));
  assert.deepEqual(asked, ['sign_up', 'sign_up', 'reset']);

  // The reset path itself, for the same mailbox: the same call to Auth and the same answer.
  const plain = fresh();
  await start(plain, KNOWN, 'reset');
  const reset = await check(plain, sentCode(plain), KNOWN, 'reset', '198.51.100.7');
  assert.deepEqual(again, reset);
  const shape = (e: TestEnv) => e.sessions.created.map((c) => [c.session, c.clientIp]);
  assert.deepEqual(shape(env), shape(plain));
  assert.equal(env.world.auditLog.length, audited);
  assert.equal(errorOf(await check(env, code, UNKNOWN, 'sign_up')), 'code_expired', 'once');
});

Deno.test('email-code: without the live code a confirmed address opens nothing', async () => {
  const env = fresh();
  await start(env, UNKNOWN, 'sign_up');
  const code = sentCode(env);
  const asked = confirmAndLose(env);
  await check(env, code, UNKNOWN, 'sign_up');
  assert.equal(errorOf(await check(env, other(code), UNKNOWN, 'sign_up')), 'code_invalid');
  advance(env, 10 * 60_000);
  assert.equal(errorOf(await check(env, code, UNKNOWN, 'sign_up')), 'code_expired');
  assert.deepEqual(asked, ['sign_up'], 'Auth is not asked again');
  assert.equal(env.sessions.created.length, 0);

  // A failure of the second call gives the code back too.
  const down = fresh();
  await start(down, UNKNOWN, 'sign_up');
  const live = sentCode(down);
  confirmAndLose(down);
  await check(down, live, UNKNOWN, 'sign_up');
  down.sessions.failing = true;
  assert.equal(errorOf(await check(down, live, UNKNOWN, 'sign_up')), 'internal');
  down.sessions.failing = false;
  assert.equal((await check(down, live, UNKNOWN, 'sign_up')).status, 200);
});

Deno.test('email-code: a sign-up makes no account before the right code', async () => {
  const env = fresh();
  await start(env, UNKNOWN, 'sign_up');
  assert.equal(env.world.created.length + env.sessions.proven.length, 0);
  const code = sentCode(env);
  assert.equal(errorOf(await check(env, code, UNKNOWN, 'reset')), 'code_invalid', 'sign-up only');
  assert.equal((await check(env, code, UNKNOWN, 'sign_up')).status, 200);
  assert.deepEqual(env.sessions.proven, [{ email: UNKNOWN, purpose: 'sign_up' }]);
});

Deno.test('email-code: the 3rd wrong code locks; the right one is refused then', async () => {
  const env = fresh();
  await start(env);
  const code = sentCode(env);
  const [first, second, third] = await lock(env, code);
  assert.deepEqual([errorOf(first!), errorOf(second!)], ['code_invalid', 'code_invalid']);
  assert.equal(third!.status, 423);
  assert.deepEqual(third!.body.error, {
    code: 'email_code_locked',
    message: 'email_code_locked',
    retry_after_s: 900,
  });
  assert.equal(errorOf(await check(env, code)), 'email_code_locked');
  assert.equal(env.sessions.proven.length, 0);
  const entry = env.world.auditLog.at(-1);
  assert.deepEqual(
    [entry?.action, entry?.entity_id, entry?.actor_id],
    ['email_code.locked', IDS.parent1, null],
  );
  assert.ok(!JSON.stringify([env.world.auditLog, env.errors]).includes(code));
});

Deno.test('email-code: during the lock a request sends nothing and says how long', async () => {
  const env = fresh();
  await start(env);
  await lock(env, sentCode(env));
  const sent = env.email.sent.length;
  advance(env, 5 * 60_000);
  assert.deepEqual((await start(env)).body.error, {
    code: 'email_code_locked',
    message: 'email_code_locked',
    retry_after_s: 600,
  });
  assert.equal(errorOf(await start(env, KNOWN, 'sign_up')), 'email_code_locked', 'nor for sign-up');
  assert.equal(env.email.sent.length, sent);
});

Deno.test('email-code: after 15 minutes the old code stays dead and a new one works', async () => {
  const env = fresh();
  await start(env);
  const old = sentCode(env);
  await lock(env, old);
  advance(env, 15 * 60_000 - 1000);
  assert.equal(errorOf(await check(env, old)), 'email_code_locked');
  advance(env, 1000);
  assert.equal(errorOf(await check(env, old)), 'code_expired');
  assert.equal((await start(env)).status, 200);
  const code = sentCode(env);
  // The count is zero again: two more slips are allowed.
  await check(env, other(code));
  assert.equal(errorOf(await check(env, other(code))), 'code_invalid');
  assert.equal((await check(env, code)).status, 200);
});

Deno.test('email-code: a right code after two wrong ones clears the count', async () => {
  const env = fresh();
  for (let round = 0; round < 2; round++) {
    await start(env);
    const code = sentCode(env);
    await check(env, other(code));
    await check(env, other(code, 2));
    assert.equal((await check(env, code)).status, 200, `round ${round}`);
    advance(env, 61_000);
  }
});

Deno.test('email-code: neither a fresh code nor an expired one clears the count', async () => {
  for (const wait of [61_000, 11 * 60_000]) {
    const env = fresh();
    for (const expected of ['code_invalid', 'code_invalid', 'email_code_locked']) {
      assert.equal((await start(env)).status, 200);
      assert.equal(errorOf(await check(env, other(sentCode(env)))), expected);
      advance(env, wait);
    }
  }
});

Deno.test('email-code: 24 hours without a wrong try clear the count, 23 do not', async () => {
  for (const [hours, expected] of [
    [23, 'email_code_locked'],
    [24, 'code_invalid'],
  ] as const) {
    const env = fresh();
    await start(env);
    await check(env, other(sentCode(env)));
    await check(env, other(sentCode(env)));
    advance(env, hours * 60 * 60_000);
    await start(env);
    assert.equal(errorOf(await check(env, other(sentCode(env)))), expected);
  }
});

Deno.test('email-code: the count is per account, not per device or address', async () => {
  const env = fresh();
  await start(env);
  const code = sentCode(env);
  await check(env, other(code), KNOWN, 'reset', '198.51.100.1');
  await check(env, other(code), KNOWN, 'reset', '198.51.100.2');
  const third = await check(env, other(code), KNOWN, 'reset', '203.0.113.9');
  assert.equal(errorOf(third), 'email_code_locked');
  assert.equal((await start(env, 'parent2@example.com')).status, 200, 'other accounts go on');
});

Deno.test(
  'email-code: an address without an account answers and locks like a known one',
  async () => {
    for (const purpose of ['reset', 'sign_up'] as const) {
      const walk = async (email: string) => {
        const env = fresh();
        const answers = [await start(env, email, purpose), await start(env, email, purpose)];
        for (let i = 0; i < 4; i++) answers.push(await check(env, '000000', email, purpose));
        answers.push(await start(env, email, purpose));
        return answers;
      };
      assert.deepEqual(await walk(UNKNOWN), await walk(KNOWN), purpose);
    }
  },
);

Deno.test('email-code: who gets which email', async () => {
  const env = fresh();
  await start(env, UNKNOWN, 'reset');
  assert.equal(env.email.sent.length, 0, 'a reset of an unknown address sends nothing');
  await start(env, KNOWN, 'sign_up');
  assert.match(env.email.sent[0]?.subject ?? '', /already have/);
  assert.ok(!/\d{6}/.test(env.email.sent[0]?.text ?? ''), 'and there is no code to guess');
  const waiting = 'waiting@example.com';
  env.world.addUnconfirmed(waiting, 'parent');
  await start(env, waiting, 'sign_up');
  assert.equal((await check(env, sentCode(env), waiting, 'sign_up')).status, 200);
});

Deno.test('email-code: codes expire, sends are limited', async () => {
  const env = fresh();
  await start(env);
  assert.equal(errorOf(await start(env)), 'rate_limited', 'one a minute');
  const code = sentCode(env);
  advance(env, 10 * 60_000 + 1);
  assert.equal(errorOf(await check(env, code)), 'code_expired');
  assert.equal(errorOf(await check(fresh(), '123456')), 'code_expired', 'never asked for');
});

Deno.test('email-code: a send that hangs makes no address answer later than another', async () => {
  for (const purpose of ['reset', 'sign_up'] as const) {
    const took: number[] = [];
    for (const email of [KNOWN, UNKNOWN]) {
      const env = fresh();
      let arrive = () => {};
      env.email.send = () => new Promise((done) => (arrive = done));
      const began = performance.now();
      assert.deepEqual((await start(env, email, purpose)).body, { data: { ok: true } });
      took.push(performance.now() - began);
      arrive();
    }
    assert.ok(Math.min(...took) >= FLOOR_MS - 5, `${purpose}: ${took}`);
    assert.ok(Math.max(...took) < FLOOR_MS + 500, `${purpose}: ${took}`);
  }
});

Deno.test('email-code: the runtime is asked to wait for the email', async () => {
  const waited: Promise<unknown>[] = [];
  const runtime = globalThis as { EdgeRuntime?: unknown };
  runtime.EdgeRuntime = { waitUntil: (task: Promise<unknown>) => waited.push(task) };
  try {
    await start(fresh());
    await start(fresh(), UNKNOWN);
  } finally {
    delete runtime.EdgeRuntime;
  }
  assert.equal(waited.length, 1, 'one email, for the known address');
  await Promise.all(waited);
});

Deno.test(
  'email-code: a ceiling for all addresses together, told alike and noted once',
  async () => {
    const { max, windowS } = TOTAL_EMAIL_SENDS;
    assert.deepEqual([max, windowS], [500, 3600]);
    const env = fresh();
    for (let i = 0; i < max - 1; i++)
      await env.world.rateLimit('email-code-send:all', max, windowS);
    assert.equal((await start(env)).status, 200, 'the last one of the hour');
    const known = await start(env, 'parent2@example.com');
    assert.equal(errorOf(known), 'rate_limited');
    assert.deepEqual(await start(env, UNKNOWN), known);
    assert.equal(env.email.sent.length, 1, 'nothing more is sent');
    assert.equal(env.steps.emailCodes.size, 1, 'and no code is made');
    assert.equal(env.world.auditLog.filter((a) => a.action === 'email_code.total_limit').length, 1);
    assert.deepEqual(env.errors, [{ event: 'email-code.total_limit_reached', data: { max } }]);
    advance(env, windowS * 1000);
    assert.equal((await start(env, UNKNOWN)).status, 200, 'the next hour starts again');
  },
);

Deno.test('email-code: a failed send is logged, not told', async () => {
  const env = fresh();
  env.email.send = () => Promise.reject(new Error('resend is down'));
  assert.equal((await start(env)).status, 200);
  assert.equal(env.errors[0]?.event, 'email-code.send_failed');
  assert.ok(!JSON.stringify(env.errors).includes(KNOWN));
});

Deno.test('email-code: a robot check on both calls, before anything is counted', async () => {
  const env = fresh({ captcha: true });
  const token = { turnstile_token: 'test pass token' };
  const send = { action: 'start', purpose: 'reset', email: KNOWN };
  assert.equal(errorOf(await callPublic(spec, env, send)), 'captcha_failed');
  assert.equal((await callPublic(spec, env, { ...send, ...token })).status, 200);
  const code = sentCode(env);
  const type = { action: 'check', purpose: 'reset', email: KNOWN, code };
  for (let i = 0; i < PUBLIC_CALLS.address.max + 5; i++) {
    const guess = { ...type, code: other(code), turnstile_token: 'made up' };
    assert.equal(errorOf(await callPublic(spec, env, guess)), 'captcha_failed');
  }
  assert.equal((await callPublic(spec, env, { ...type, ...token })).status, 200, 'not locked');
});

Deno.test('email-code: strict input, and off without email', async () => {
  const env = fresh();
  const good = { action: 'check', purpose: 'reset', email: KNOWN, code: '123456' };
  for (const bad of [
    { ...good, user_id: IDS.parent2 },
    { ...good, code: '12345' },
    { ...good, code: '1234567890' },
    { ...good, purpose: 'magiclink' },
    { ...good, email: `${'x'.repeat(300)}@example.com` },
    { action: 'unlock', email: KNOWN },
  ]) {
    assert.equal(errorOf(await callPublic(spec, env, bad)), 'bad_request');
  }
  assert.equal(errorOf(await start(fresh({ email: false }))), 'not_configured');
});
