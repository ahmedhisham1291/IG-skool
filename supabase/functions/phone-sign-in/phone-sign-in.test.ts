import assert from 'node:assert/strict';
import { IDS, PARENT1_PHONE, setup, type TestEnv } from '../_shared/testing/fakes.ts';
import { callPublic } from '../_shared/testing/fake_sessions.ts';
import { atLeast, PUBLIC_CALLS } from '../_shared/public_limits.ts';
import { spec, WRONG_PER_NUMBER } from './logic.ts';

const UNKNOWN = '+201005550999';
const PASSWORD = 'Tall green river boats!';

function world(options: Parameters<typeof setup>[0] = {}): TestEnv {
  const env = setup(options);
  env.sessions.accounts.set('parent1@example.com', PASSWORD);
  return env;
}

Deno.test(
  'phone-sign-in: the number and the password of the email open a first-step session',
  async () => {
    const env = world();
    const res = await callPublic(spec, env, { phone: '+20 100 123 4821', password: PASSWORD });
    assert.equal(res.status, 200);
    assert.equal(env.sessions.created[0]?.email, 'parent1@example.com');
    assert.equal(env.world.verified.size, 0, 'the second step still follows');
    // The two tokens and nothing else: the email the number stands for is not told.
    const { accessToken, refreshToken } = env.sessions.created[0]!.session;
    assert.deepEqual(res.body, {
      data: { access_token: accessToken, refresh_token: refreshToken },
    });
  },
);

Deno.test(
  'phone-sign-in: an unknown number and a wrong password get one answer, by one path',
  async () => {
    const env = world();
    const wrong = await callPublic(spec, env, { phone: PARENT1_PHONE, password: 'not the one' });
    const unknown = await callPublic(spec, env, { phone: UNKNOWN, password: 'not the one' });
    assert.deepEqual(wrong, unknown);
    assert.equal(wrong.body.error?.code, 'credentials_wrong');
    assert.equal(env.sessions.tries.length, 2, 'Auth is asked both times');
  },
);

Deno.test('phone-sign-in: only a verified number of an active parent works', async () => {
  const env = world();
  env.sessions.accounts.set('parent2@example.com', PASSWORD);
  env.sessions.accounts.set('teacher@example.com', PASSWORD);
  const row = { phone_e164: null, verified_at: null, pending_expires_at: '2099-01-01T00:00:00Z' };
  env.steps.whatsapp.set(IDS.parent2, { ...row, pending_phone_e164: UNKNOWN });
  const pending = await callPublic(spec, env, { phone: UNKNOWN, password: PASSWORD });
  assert.equal(pending.body.error?.code, 'credentials_wrong', 'a pending number');
  const verified = {
    pending_phone_e164: null,
    pending_expires_at: null,
    verified_at: '2026-12-06',
  };
  env.steps.whatsapp.set(IDS.teacher, { ...verified, phone_e164: UNKNOWN });
  const staff = await callPublic(spec, env, { phone: UNKNOWN, password: PASSWORD });
  assert.equal(staff.body.error?.code, 'credentials_wrong', 'staff use their email');
  env.world.profiles.get(IDS.parent1)!.deactivated_at = '2026-12-01T00:00:00Z';
  const closed = await callPublic(spec, env, { phone: PARENT1_PHONE, password: PASSWORD });
  assert.equal(closed.body.error?.code, 'credentials_wrong', 'a closed account');
});

Deno.test('phone-sign-in: wrong passwords are limited per number, known or not', async () => {
  for (const phone of [PARENT1_PHONE, UNKNOWN]) {
    const env = world();
    // The floor is not the subject here: calls run at once.
    const answers = await Promise.all(
      Array.from({ length: WRONG_PER_NUMBER.max + 2 }, () =>
        callPublic(spec, env, { phone, password: 'not the one' }),
      ),
    );
    const codes = answers.map((a) => a.body.error?.code);
    assert.equal(codes.filter((c) => c === 'credentials_wrong').length, WRONG_PER_NUMBER.max);
    assert.equal(codes.filter((c) => c === 'rate_limited').length, 2);
  }
});

Deno.test(
  'phone-sign-in: off while WhatsApp is not offered, and Turnstile is required',
  async () => {
    const off = world({ whatsapp: false });
    const answer = await callPublic(spec, off, { phone: PARENT1_PHONE, password: PASSWORD });
    assert.equal(answer.body.error?.code, 'not_configured');
    const switched = world();
    switched.world.settings.set('feature.whatsapp_codes', false);
    assert.equal(
      (await callPublic(spec, switched, { phone: PARENT1_PHONE, password: PASSWORD })).body.error
        ?.code,
      'not_configured',
    );
    const bot = world({ captcha: true });
    const refused = await callPublic(spec, bot, { phone: PARENT1_PHONE, password: PASSWORD });
    assert.equal(refused.body.error?.code, 'captcha_failed');
    assert.equal(bot.sessions.tries.length, 0);
  },
);

Deno.test('phone-sign-in: refuses unknown fields and oversized input', async () => {
  const env = world();
  const body = { phone: PARENT1_PHONE, password: PASSWORD };
  for (const bad of [
    { ...body, email: 'parent1@example.com' },
    { ...body, password: 'x'.repeat(1025) },
    { ...body, phone: '0100 123 4821' },
  ]) {
    assert.equal((await callPublic(spec, env, bad)).body.error?.code, 'bad_request');
  }
  const huge = await callPublic(spec, env, null, { rawBody: `"${'x'.repeat(20_000)}"` });
  assert.equal(huge.body.error?.code, 'bad_request');
});

Deno.test(
  'phone-sign-in: an outage of Auth is not a wrong password, and nothing personal is logged',
  async () => {
    const env = world();
    env.sessions.failing = true;
    const res = await callPublic(spec, env, { phone: PARENT1_PHONE, password: PASSWORD });
    assert.equal(res.body.error?.code, 'internal');
    assert.ok(!/4821|example|boats/.test(JSON.stringify(env.errors)));
  },
);

Deno.test('atLeast: a quick failure waits for the floor too', async () => {
  const order: string[] = [];
  let release = () => undefined as void;
  const sleep = () => new Promise<void>((done) => (release = done));
  const result = atLeast(1000, () => Promise.reject(new Error('quick')), sleep).catch(() =>
    order.push('answered'),
  );
  await new Promise((done) => setTimeout(done, 5));
  order.push('floor');
  release();
  await result;
  assert.deepEqual(order, ['floor', 'answered']);
});

Deno.test(
  'phone-sign-in: a missing Turnstile secret of ours leaves the check to Auth',
  async () => {
    const env = world();
    env.sessions.authCaptcha = 'a fresh pass';
    const body = { phone: PARENT1_PHONE, password: PASSWORD };
    const none = await callPublic(spec, env, body);
    assert.equal(none.body.error?.code, 'captcha_failed', 'no pass, no password check');
    const passed = await callPublic(spec, env, { ...body, turnstile_token: 'a fresh pass' });
    assert.equal(passed.status, 200);
    const checked = env.sessions.tries.map((t) => t.captcha.checked);
    assert.deepEqual(checked, [false, false], 'never passed off as checked');
  },
);

Deno.test(
  'phone-sign-in: nonsense robot passes do not use up the limit the website shares',
  async () => {
    const env = world({ captcha: true });
    const body = { phone: PARENT1_PHONE, password: PASSWORD };
    for (let i = 0; i < PUBLIC_CALLS.address.max + 5; i++) {
      const bot = await callPublic(spec, env, { ...body, turnstile_token: 'made up' });
      assert.equal(bot.body.error?.code, 'captcha_failed');
    }
    assert.equal(env.sessions.tries.length, 0);
    const person = await callPublic(spec, env, { ...body, turnstile_token: 'test pass token' });
    assert.equal(person.status, 200);
  },
);

Deno.test('phone-sign-in: the number alone never reaches the lock of the account', async () => {
  const sql = await Deno.readTextFile(
    new URL('../../migrations/20261208100000_sign_in_locks.sql', import.meta.url),
  );
  const hook = /'password',[^;]*?false\),\s*(\d+),\s*(\d+)\s*\)/.exec(sql);
  assert.ok(hook, 'the lock of the password hook was not found');
  assert.ok(WRONG_PER_NUMBER.max < Number(hook[1]), 'fewer tries than lock the account');
  assert.equal(WRONG_PER_NUMBER.windowS, Number(hook[2]), 'counted over the same window');
  const env = world();
  await Promise.all(
    Array.from({ length: 20 }, () =>
      callPublic(spec, env, { phone: PARENT1_PHONE, password: 'not the one' }),
    ),
  );
  assert.equal(env.sessions.tries.length, WRONG_PER_NUMBER.max, 'Auth sees no more than these');
});
