import assert from 'node:assert/strict';
import { deviceKey } from '../_shared/codes.ts';
import { advance, call, IDS, setup, type TestEnv } from '../_shared/testing/fakes.ts';
import { callPublic } from '../_shared/testing/fake_sessions.ts';
import { spec as deviceCode } from '../device-code/logic.ts';
import { KID_SIGN_IN_LIMITS, spec } from './logic.ts';

const DEVICE = 'device-kid2-new-tablet-0001';
const OTHER_DEVICE = 'device-kid2-second-phone-01';

async function codeFor(env: TestEnv, kid_id: string = IDS.kid2, token = 'parent1:aal2') {
  const res = await call(deviceCode, env, token, { kid_id });
  assert.equal(res.status, 200, JSON.stringify(res.body));
  return res.body.data?.code as string;
}

function signIn(
  env: TestEnv,
  body: Record<string, unknown>,
  address = '203.0.113.7',
): ReturnType<typeof callPublic> {
  return callPublic(spec, env, body, { headers: { 'x-forwarded-for': address } });
}

function wrong(code: string): string {
  return String((Number(code) + 1) % 100_000_000).padStart(8, '0');
}

/** Nothing any log line or audit row holds may contain the code or a token. */
function assertNothingSecretLogged(env: TestEnv, secrets: string[]): void {
  const logged = JSON.stringify([env.errors, env.world.auditLog]);
  for (const secret of secrets) assert.ok(!logged.includes(secret), 'a secret was logged');
}

Deno.test('kid-sign-in: the code alone signs the kid in and registers the device', async () => {
  const env = setup();
  const code = await codeFor(env);
  const res = await signIn(env, { code, device_id: DEVICE });
  assert.equal(res.status, 200);
  const made = env.sessions.created[0]!;
  assert.equal(made.email, 'kid2@example.com');
  assert.equal(made.clientIp, '203.0.113.7', "Auth counts the kid's address, not the function's");
  assert.deepEqual(res.body.data, {
    access_token: made.session.accessToken,
    refresh_token: made.session.refreshToken,
  });
  assert.deepEqual(env.world.kidSessions.get(IDS.kid2), {
    kid_id: IDS.kid2,
    device_id: await deviceKey(DEVICE),
    session_id: made.session.sessionId,
    started_at: env.world.clock.toISOString(),
  });
  assert.deepEqual(env.world.revoked, [{ userId: IDS.kid2, keep: made.session.sessionId }]);
  assert.ok(env.world.codes[0]?.used_at);
  assert.deepEqual(env.world.events, [
    { kind: 'kid_signed_in', entity_id: env.world.codes[0]?.id },
  ]);
  const entry = env.world.auditLog.at(-1);
  assert.equal(entry?.action, 'kid_session.sign_in');
  assert.equal(entry?.actor_id, IDS.kid2);
  assertNothingSecretLogged(env, [code, made.session.accessToken, made.session.refreshToken]);
});

Deno.test('kid-sign-in: a second device with a new code signs the first one out', async () => {
  const env = setup();
  await signIn(env, { code: await codeFor(env), device_id: DEVICE });
  advance(env, 60_000);
  const res = await signIn(env, { code: await codeFor(env), device_id: OTHER_DEVICE });
  assert.equal(res.status, 200);
  const second = env.sessions.created[1]!.session.sessionId;
  assert.equal(env.world.kidSessions.get(IDS.kid2)?.device_id, await deviceKey(OTHER_DEVICE));
  assert.deepEqual(env.world.revoked.at(-1), { userId: IDS.kid2, keep: second });
});

Deno.test('kid-sign-in: wrong, expired, used and replaced codes all answer the same', async () => {
  const env = setup();
  const answers: unknown[] = [];
  const code = await codeFor(env);
  answers.push((await signIn(env, { code: wrong(code), device_id: DEVICE }, '198.51.100.1')).body);

  advance(env, 10 * 60_000);
  answers.push((await signIn(env, { code, device_id: DEVICE }, '198.51.100.2')).body);

  const used = await codeFor(env, IDS.kid1);
  assert.equal((await signIn(env, { code: used, device_id: DEVICE })).status, 200);
  answers.push((await signIn(env, { code: used, device_id: OTHER_DEVICE }, '198.51.100.3')).body);

  advance(env, 60_000);
  const replaced = await codeFor(env);
  await codeFor(env);
  answers.push((await signIn(env, { code: replaced, device_id: DEVICE }, '198.51.100.4')).body);

  for (const answer of answers) {
    assert.deepEqual(answer, { error: { code: 'code_invalid', message: 'code_invalid' } });
  }
  assert.equal(env.sessions.created.length, 1, 'only the good code made a session');
  assert.deepEqual(env.errors, []);
});

Deno.test('kid-sign-in: two calls with one code leave exactly one registered session', async () => {
  const env = setup();
  const code = await codeFor(env);
  const [a, b] = await Promise.all([
    signIn(env, { code, device_id: DEVICE }),
    signIn(env, { code, device_id: OTHER_DEVICE }, '198.51.100.9'),
  ]);
  assert.deepEqual([a.status, b.status].sort(), [200, 422]);
  const loser = a.status === 200 ? b : a;
  assert.equal(loser.body.error?.code, 'code_invalid');
  assert.equal(env.sessions.created.length, 1, 'only the winner reached Auth');
  const winner = env.sessions.created[0]?.session.sessionId;
  assert.equal(env.world.kidSessions.get(IDS.kid2)?.session_id, winner);
  assert.equal(env.world.events.length, 1);
});

Deno.test(
  'kid-sign-in: a deactivated kid, a deactivated parent or a deleted family fails',
  async () => {
    for (const change of [
      (env: TestEnv) => (env.world.profiles.get(IDS.kid2)!.deactivated_at = '2026-12-01T00:00:00Z'),
      (env: TestEnv) =>
        (env.world.profiles.get(IDS.parent1)!.deactivated_at = '2026-12-01T00:00:00Z'),
      (env: TestEnv) => void env.world.deleteUser(IDS.parent1),
    ]) {
      const env = setup();
      const code = await codeFor(env);
      change(env);
      const res = await signIn(env, { code, device_id: DEVICE });
      assert.equal(res.body.error?.code, 'code_invalid');
      assert.equal(env.sessions.created.length, 0);
      assert.equal(env.world.kidSessions.has(IDS.kid2), false);
    }
  },
);

Deno.test('kid-sign-in: a family change between the lookup and the use fails safe', async () => {
  const env = setup();
  const code = await codeFor(env);
  const create = env.sessions.create.bind(env.sessions);
  env.sessions.create = async (email, clientIp) => {
    env.world.profiles.get(IDS.kid2)!.deactivated_at = '2026-12-01T00:00:00Z';
    return await create(email, clientIp);
  };
  const res = await signIn(env, { code, device_id: DEVICE });
  assert.equal(res.body.error?.code, 'code_invalid');
  assert.equal(env.sessions.ended.length, 1);
  assert.equal(env.world.kidSessions.has(IDS.kid2), false);
});

Deno.test('kid-sign-in: 5 wrong codes in 15 minutes per device id', async () => {
  const env = setup();
  const code = await codeFor(env);
  for (let i = 0; i < 5; i++) {
    const res = await signIn(env, { code: wrong(code), device_id: DEVICE }, `198.51.100.${i + 1}`);
    assert.equal(res.body.error?.code, 'code_invalid');
  }
  const blocked = await signIn(env, { code, device_id: DEVICE }, '198.51.100.99');
  assert.equal(blocked.status, 429);
  assert.equal(blocked.body.error?.code, 'rate_limited');
  assert.equal(env.sessions.created.length, 0, 'not even the right code while blocked');
  const other = await signIn(env, { code, device_id: OTHER_DEVICE }, '198.51.100.99');
  assert.equal(other.status, 200);
});

Deno.test('kid-sign-in: guesses sent at once cannot pass the device limit', async () => {
  const env = setup();
  const code = await codeFor(env);
  const answers = await Promise.all(
    Array.from({ length: 10 }, (_, i) =>
      signIn(env, { code: wrong(code), device_id: DEVICE }, `198.51.100.${i + 1}`),
    ),
  );
  const codes = answers.map((a) => a.body.error?.code);
  assert.equal(codes.filter((c) => c === 'code_invalid').length, 5, codes.join());
  assert.equal(codes.filter((c) => c === 'rate_limited').length, 5, codes.join());
});

Deno.test('kid-sign-in: a code that works gives its claimed slots back', async () => {
  const env = setup();
  const code = await codeFor(env);
  await signIn(env, { code: wrong(code), device_id: DEVICE });
  assert.equal((await signIn(env, { code, device_id: DEVICE })).status, 200);
  const device = await deviceKey(DEVICE);
  assert.equal(env.world.rateCounts.get(`kid-code-wrong:device:${device}:900`), 1);
  assert.equal(env.world.rateCounts.get('kid-code-wrong:addr:203.0.113.7:3600'), 1);
  assert.ok(![...env.world.rateCounts.keys()].some((k) => k.includes(DEVICE)), 'no raw device id');
});

Deno.test('kid-sign-in: 20 wrong codes an hour per client address', async () => {
  const env = setup();
  const code = await codeFor(env);
  const max = KID_SIGN_IN_LIMITS.wrongPerAddress.max;
  for (let i = 0; i < max; i++) {
    const device = `device-rotating-number-${String(i).padStart(4, '0')}`;
    assert.equal((await signIn(env, { code: wrong(code), device_id: device })).status, 422);
  }
  const blocked = await signIn(env, { code, device_id: 'device-rotating-number-last' });
  assert.equal(blocked.body.error?.code, 'rate_limited');
  const elsewhere = await signIn(env, { code, device_id: DEVICE }, '192.0.2.44');
  assert.equal(elsewhere.status, 200, 'another address is counted apart');
});

Deno.test('kid-sign-in: a forged forwarded entry does not change the address counted', async () => {
  const env = setup();
  const code = await codeFor(env);
  for (let i = 0; i < KID_SIGN_IN_LIMITS.wrongPerAddress.max; i++) {
    await callPublic(
      spec,
      env,
      { code: wrong(code), device_id: `device-forged-number-${String(i).padStart(4, '0')}` },
      { headers: { 'x-forwarded-for': `10.0.0.${i}, 203.0.113.7` } },
    );
  }
  assert.equal((await signIn(env, { code, device_id: DEVICE })).body.error?.code, 'rate_limited');
});

Deno.test('kid-sign-in: 60 calls an hour per client address', async () => {
  const env = setup();
  for (let i = 0; i < KID_SIGN_IN_LIMITS.calls.max; i++) {
    env.world.rateCounts.delete(`kid-code-wrong:addr:203.0.113.7:3600`);
    const device = `device-many-calls-number-${String(i).padStart(4, '0')}`;
    assert.equal((await signIn(env, { code: '00000000', device_id: device })).status, 422);
  }
  env.world.rateCounts.delete(`kid-code-wrong:addr:203.0.113.7:3600`);
  const res = await signIn(env, { code: '00000000', device_id: DEVICE });
  assert.equal(res.body.error?.code, 'rate_limited');
});

Deno.test('kid-sign-in: many wrong codes overall log one warning and lock nobody', async () => {
  const env = setup();
  const code = await codeFor(env);
  const line = KID_SIGN_IN_LIMITS.wrongGlobalWarning.max;
  for (let i = 0; i < line + 3; i++) {
    // A botnet: every address in a network of its own (the per-network limit is apart).
    const address = `198.${18 + Math.floor(i / 250)}.${i % 250}.1`;
    const device = `device-global-count-${String(i).padStart(5, '0')}`;
    await signIn(env, { code: wrong(code), device_id: device }, address);
  }
  assert.deepEqual(
    env.errors.map((e) => e.event),
    ['kid-sign-in.wrong_codes_high'],
  );
  assert.equal((await signIn(env, { code, device_id: DEVICE }, '192.0.2.1')).status, 200);
  assertNothingSecretLogged(env, [code]);
});

Deno.test(
  'kid-sign-in: with Turnstile on, a missing or refused pass is checked first',
  async () => {
    const env = setup({ captcha: true });
    const code = await codeFor(env);
    const counted = env.world.rateCounts.size;
    const none = await signIn(env, { code, device_id: DEVICE });
    assert.equal(none.body.error?.code, 'captcha_failed');
    const bad = await signIn(env, { code, device_id: DEVICE, turnstile_token: 'a used pass' });
    assert.equal(bad.body.error?.code, 'captcha_failed');
    assert.equal(env.world.rateCounts.size, counted, 'no limit counted the refused calls');
    assert.equal(env.sessions.created.length, 0);
    const good = await signIn(env, { code, device_id: DEVICE, turnstile_token: 'test pass token' });
    assert.equal(good.status, 200);
  },
);

Deno.test('kid-sign-in: with Turnstile off, no pass is needed or read', async () => {
  const env = setup();
  const code = await codeFor(env);
  const res = await signIn(env, { code, device_id: DEVICE, turnstile_token: 'anything' });
  assert.equal(res.status, 200);
  assert.equal(env.captcha.seen.length, 0);
});

Deno.test('kid-sign-in: refuses unknown fields, bad codes, oversized input and GET', async () => {
  const env = setup({ captcha: true });
  for (const body of [
    { code: '12345678', device_id: DEVICE, kid_id: IDS.kid2 },
    { code: '123456', device_id: DEVICE },
    { code: '1234 5678', device_id: DEVICE },
    { code: '12345678', device_id: 'short' },
    { code: '12345678', device_id: DEVICE, turnstile_token: 'x'.repeat(3000) },
    { code: '12345678', device_id: DEVICE, padding: 'x'.repeat(20_000) },
  ]) {
    assert.equal((await signIn(env, body)).body.error?.code, 'bad_request');
  }
  const get = await callPublic(spec, env, null, { method: 'GET' });
  assert.equal(get.body.error?.code, 'bad_request');
  assert.equal(env.captcha.seen.length, 0);
  assert.equal(env.world.rateCounts.size, 0);
});

Deno.test('kid-sign-in: an Auth failure answers internal and logs no code or token', async () => {
  const env = setup();
  const code = await codeFor(env);
  env.sessions.failing = true;
  const res = await signIn(env, { code, device_id: DEVICE });
  assert.deepEqual(res.body, { error: { code: 'internal', message: 'internal' } });
  assert.equal(env.errors[0]?.event, 'kid-sign-in.failed');
  assert.equal(env.world.codes[0]?.used_at, null, 'the code still works');
  assertNothingSecretLogged(env, [code]);
});

Deno.test(
  'kid-sign-in: rotating through the /64s of one IPv6 /48 meets the network limit',
  async () => {
    const env = setup();
    const code = await codeFor(env);
    const { wrongPerAddress, wrongPerNetwork } = KID_SIGN_IN_LIMITS;
    const answers: (string | undefined)[] = [];
    // Each /64 stays under its own limit; the /48 they share does not.
    for (let i = 0; i < wrongPerNetwork.max + 5; i++) {
      const address = `2001:db8:77:${(i % 0xffff).toString(16)}::1`;
      const device = `device-v6-rotation-${String(i).padStart(5, '0')}`;
      answers.push(
        (await signIn(env, { code: wrong(code), device_id: device }, address)).body.error?.code,
      );
    }
    assert.ok(wrongPerAddress.max > 1);
    assert.equal(answers.filter((a) => a === 'code_invalid').length, wrongPerNetwork.max);
    assert.equal(answers.at(-1), 'rate_limited');
    const right = await signIn(env, { code, device_id: DEVICE }, '2001:db8:77:9999::1');
    assert.equal(right.body.error?.code, 'rate_limited', 'the network waits');
    assert.equal((await signIn(env, { code, device_id: DEVICE }, '2001:db8:78::1')).status, 200);
  },
);

for (const step of ['revoke_sessions', 'audit'] as const) {
  Deno.test(
    `kid-sign-in: a failing ${step} after the session is registered still signs in`,
    async () => {
      const env = setup();
      const code = await codeFor(env);
      const fail = () => Promise.reject(new Error('a recognisable failure phrase'));
      if (step === 'revoke_sessions') env.world.revokeSessions = fail;
      else env.world.audit = fail;
      const res = await signIn(env, { code, device_id: DEVICE });
      assert.equal(res.status, 200, JSON.stringify(res.body));
      const made = env.sessions.created[0]!.session;
      assert.deepEqual(res.body.data, {
        access_token: made.accessToken,
        refresh_token: made.refreshToken,
      });
      assert.equal(env.world.kidSessions.get(IDS.kid2)?.session_id, made.sessionId);
      assert.deepEqual(env.errors, [
        { event: 'kid-sign-in.after_step_failed', data: { step, name: 'Error', where: 'unknown' } },
      ]);
      assert.ok(!JSON.stringify(env.errors).includes('recognisable'), 'no message is logged');
      assertNothingSecretLogged(env, [code, made.accessToken, made.refreshToken]);
    },
  );
}

Deno.test(
  'kid-sign-in: a failing registration ends the session and gives the code back',
  async () => {
    const env = setup();
    const code = await codeFor(env);
    const complete = env.world.completeKidSignIn.bind(env.world);
    env.world.completeKidSignIn = () => Promise.reject(new Error('a recognisable failure phrase'));
    const res = await signIn(env, { code, device_id: DEVICE });
    assert.deepEqual(res.body, { error: { code: 'internal', message: 'internal' } });
    const made = env.sessions.created[0]!.session;
    assert.deepEqual(env.sessions.ended, [made.accessToken], 'the session made is ended');
    assert.equal(env.world.codes[0]?.used_at, null, 'the code still works');
    assert.equal(env.world.kidSessions.has(IDS.kid2), false);
    assert.ok(!JSON.stringify(env.errors).includes('recognisable'), 'no message is logged');
    assertNothingSecretLogged(env, [code, made.accessToken, made.refreshToken]);

    env.world.completeKidSignIn = complete;
    const again = await signIn(env, { code, device_id: DEVICE });
    assert.equal(again.status, 200, JSON.stringify(again.body));
    const second = env.sessions.created[1]!.session;
    assert.equal(env.world.kidSessions.get(IDS.kid2)?.session_id, second.sessionId);
  },
);

Deno.test(
  'kid-sign-in: a failing registration whose end fails too logs a code, not the token',
  async () => {
    const env = setup();
    const code = await codeFor(env);
    env.world.completeKidSignIn = () => Promise.reject(new Error('a recognisable failure phrase'));
    env.sessions.end = () => Promise.reject(new Error('another recognisable phrase'));
    const res = await signIn(env, { code, device_id: DEVICE });
    assert.deepEqual(res.body, { error: { code: 'internal', message: 'internal' } });
    assert.equal(env.world.codes[0]?.used_at, null, 'the code still works');
    assert.deepEqual(env.errors[0], {
      event: 'kid-sign-in.end_session_failed',
      data: { name: 'Error', where: 'unknown' },
    });
    assert.equal(env.errors[1]?.event, 'kid-sign-in.failed');
    const made = env.sessions.created[0]!.session;
    assert.ok(!JSON.stringify(env.errors).includes('recognisable'), 'no message is logged');
    assertNothingSecretLogged(env, [code, made.accessToken, made.refreshToken]);
  },
);

Deno.test(
  'kid-sign-in: a registration that committed but lost its answer keeps the code used',
  async () => {
    const env = setup();
    const code = await codeFor(env);
    const complete = env.world.completeKidSignIn.bind(env.world);
    env.world.completeKidSignIn = async (record) => {
      await complete(record);
      throw new Error('a recognisable failure phrase');
    };
    const res = await signIn(env, { code, device_id: DEVICE });
    assert.equal(res.body.error?.code, 'internal');
    assert.ok(env.world.codes[0]?.used_at, 'the parent was told; the code is not handed back');
    assert.equal(env.sessions.ended.length, 1);
  },
);

Deno.test('kid-sign-in: a code used by a call whose answer was lost still works', async () => {
  const env = setup();
  const code = await codeFor(env);
  const use = env.world.useKidCode.bind(env.world);
  env.world.useKidCode = async (codeId, kidId) => {
    await use(codeId, kidId);
    throw new Error('a recognisable failure phrase');
  };
  const lost = await signIn(env, { code, device_id: DEVICE });
  assert.equal(lost.body.error?.code, 'internal');
  assert.equal(env.sessions.created.length, 0);
  assert.ok(!JSON.stringify(env.errors).includes('recognisable'), 'no message is logged');
  assertNothingSecretLogged(env, [code]);

  env.world.useKidCode = use;
  const again = await signIn(env, { code, device_id: DEVICE });
  assert.equal(again.status, 200, JSON.stringify(again.body));
});

Deno.test('kid-sign-in: a code another call used first is not given back', async () => {
  const env = setup();
  const code = await codeFor(env);
  const use = env.world.useKidCode.bind(env.world);
  env.world.useKidCode = async (codeId, kidId) => {
    await use(codeId, kidId);
    return false;
  };
  const res = await signIn(env, { code, device_id: DEVICE });
  assert.equal(res.body.error?.code, 'code_invalid');
  assert.ok(env.world.codes[0]?.used_at, 'the code stays used');
});

/** One step of our own fails until `repair` is called. */
const FAILURES: Record<string, (env: TestEnv) => () => void> = {
  'the address lookup': (env) => {
    const get = env.deps.auth.getEmail;
    env.deps.auth.getEmail = () => Promise.reject(new Error('auth.getUser: x'));
    return () => void (env.deps.auth.getEmail = get);
  },
  'the use of the code': (env) => {
    const use = env.world.useKidCode;
    env.world.useKidCode = async (...args) => {
      await use.apply(env.world, args);
      throw new Error('use_kid_code: x');
    };
    return () => void (env.world.useKidCode = use);
  },
  Auth: (env) => {
    env.sessions.failing = true;
    return () => void (env.sessions.failing = false);
  },
  'the registration': (env) => {
    const complete = env.world.completeKidSignIn;
    env.world.completeKidSignIn = () => Promise.reject(new Error('complete_kid_sign_in: x'));
    return () => void (env.world.completeKidSignIn = complete);
  },
};

for (const [what, fail] of Object.entries(FAILURES)) {
  Deno.test(`kid-sign-in: tries that fail at ${what} lock nobody out`, async () => {
    const env = setup();
    const code = await codeFor(env);
    const repair = fail(env);
    for (let i = 0; i < KID_SIGN_IN_LIMITS.wrongPerAddress.max + 1; i++) {
      const res = await signIn(env, { code, device_id: DEVICE });
      assert.equal(res.body.error?.code, 'internal', `try ${i + 1}`);
    }
    repair();
    assert.equal((await signIn(env, { code, device_id: DEVICE })).status, 200);
  });
}

Deno.test('kid-sign-in: a failure gives back its own slots, never those of guesses', async () => {
  const env = setup();
  const code = await codeFor(env);
  const guess = async () =>
    (await signIn(env, { code: wrong(code), device_id: DEVICE })).body.error?.code;
  for (let i = 0; i < 4; i++) assert.equal(await guess(), 'code_invalid');
  env.sessions.failing = true;
  for (let i = 0; i < 6; i++) {
    const res = await signIn(env, { code, device_id: DEVICE });
    assert.equal(res.body.error?.code, 'internal');
  }
  assert.equal(await guess(), 'code_invalid', 'the 5th guess');
  assert.equal(await guess(), 'rate_limited', 'as without the failures');
  assert.equal((await signIn(env, { code, device_id: DEVICE })).body.error?.code, 'rate_limited');
});

Deno.test('kid-sign-in: a slow failure frees no guess of the next window', async () => {
  const env = setup();
  env.world.windowedRateLimits = true;
  const code = await codeFor(env);
  const guesses = async (n: number) => {
    for (let i = 0; i < n; i++) await signIn(env, { code: wrong(code), device_id: DEVICE });
  };
  const deviceWindowMs = KID_SIGN_IN_LIMITS.wrongPerDevice.windowS * 1000;
  env.sessions.create = async () => {
    advance(env, deviceWindowMs);
    await guesses(KID_SIGN_IN_LIMITS.wrongPerDevice.max);
    throw new Error('auth.verifyOtp: x');
  };
  assert.equal((await signIn(env, { code, device_id: DEVICE })).body.error?.code, 'internal');
  const res = await signIn(env, { code: wrong(code), device_id: DEVICE });
  assert.equal(res.body.error?.code, 'rate_limited');
});

Deno.test('kid-sign-in: replays and changed families keep their slots', async () => {
  const device = await deviceKey(DEVICE);
  const taken = (env: TestEnv) => env.world.rateCounts.get(`kid-code-wrong:device:${device}:900`);
  const replay = setup();
  const use = replay.world.useKidCode.bind(replay.world);
  replay.world.useKidCode = async (codeId, kidId) => {
    await use(codeId, kidId);
    return false;
  };
  const code = await codeFor(replay);
  await signIn(replay, { code, device_id: DEVICE });
  assert.equal(taken(replay), 1);

  const changed = setup();
  const theirs = await codeFor(changed);
  changed.world.completeKidSignIn = () => Promise.resolve(false);
  changed.sessions.end = () => Promise.reject(new Error('auth.signOut: x'));
  const res = await signIn(changed, { code: theirs, device_id: DEVICE });
  assert.equal(res.body.error?.code, 'code_invalid', 'also when the session cannot be ended');
  assert.equal(taken(changed), 1);
});

Deno.test('kid-sign-in: a release that fails is logged and the answer stays', async () => {
  const env = setup();
  const code = await codeFor(env);
  env.sessions.failing = true;
  env.world.releaseRateLimit = () => Promise.reject(new Error('release_rate_limit: x'));
  const res = await signIn(env, { code, device_id: DEVICE });
  assert.equal(res.body.error?.code, 'internal');
  assert.deepEqual(env.errors[0], {
    event: 'kid-sign-in.after_step_failed',
    data: { step: 'release_limits', name: 'Error', where: 'release_rate_limit' },
  });
  assertNothingSecretLogged(env, [code]);
});
