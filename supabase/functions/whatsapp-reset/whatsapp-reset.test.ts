import assert from 'node:assert/strict';
import { advance, IDS, PARENT1_PHONE, setup, type TestEnv } from '../_shared/testing/fakes.ts';
import { callPublic } from '../_shared/testing/fake_sessions.ts';
import { PUBLIC_CALLS } from '../_shared/public_limits.ts';
import { numberKey, SEND_LIMITS } from '../_shared/second_step.ts';
import { spec } from './logic.ts';

const UNKNOWN = '+201005550999';
/** What the reset service of the fakes accepts; the sign-in service has another. */
const CODE = '135790';
const SIGN_IN_CODE = '246810';
const NEW = 'Tall green river boats!';

const start = (env: TestEnv, phone = PARENT1_PHONE) =>
  callPublic(spec, env, { action: 'start', phone });
const verify = (env: TestEnv, code = CODE, phone = PARENT1_PHONE) =>
  callPublic(spec, env, { action: 'verify', phone, code });
const finish = (env: TestEnv, ticket: unknown, password = NEW) =>
  callPublic(spec, env, { action: 'finish', ticket, password });

async function proven(env: TestEnv): Promise<string> {
  await start(env);
  return (await verify(env)).body.data?.ticket as string;
}

Deno.test(
  'whatsapp-reset: the code alone gives a new password and signs every session out',
  async () => {
    const env = setup();
    const ticket = await proven(env);
    assert.match(ticket, /^[0-9a-f]{64}$/);
    assert.ok(!JSON.stringify([...env.steps.tickets]).includes(ticket), 'only its hash is kept');
    const done = await finish(env, ticket);
    assert.deepEqual(done.body, { data: { ok: true } });
    assert.equal(env.world.passwords.get(IDS.parent1), NEW);
    assert.deepEqual(env.world.revoked, [{ userId: IDS.parent1, keep: null }]);
    assert.deepEqual(env.world.auditLog.at(-1)?.data, { channel: 'whatsapp' });
    assert.ok(!/4821|boats/.test(JSON.stringify(env.world.auditLog)));
    const again = await finish(env, ticket);
    assert.equal(again.body.error?.code, 'code_expired', 'a ticket works once');
  },
);

Deno.test(
  'whatsapp-reset: a refused password is told only after the code, and the ticket stays',
  async () => {
    const env = setup();
    env.world.refusedPasswords.set('Blue kettle rides!', 'leaked');
    const ticket = await proven(env);
    assert.equal((await finish(env, ticket, 'Summer sunshine!')).body.error?.code, 'password_weak');
    assert.equal(
      (await finish(env, ticket, 'Parent1 by the sea!')).body.error?.code,
      'password_weak',
    );
    assert.equal(
      (await finish(env, ticket, 'Blue kettle rides!')).body.error?.code,
      'password_leaked',
    );
    assert.equal(env.world.revoked.length, 0);
    assert.equal((await finish(env, ticket)).status, 200);
  },
);

Deno.test('whatsapp-reset: an unknown number answers like a known one', async () => {
  const env = setup();
  assert.deepEqual(await start(env, UNKNOWN), await start(env));
  assert.deepEqual(env.resetCodes.sent, [PARENT1_PHONE], 'nothing is sent to an unknown number');
  assert.deepEqual(await verify(env, '000000', UNKNOWN), await verify(env, '000000'));
  // The code nobody was sent, at a number nobody has.
  assert.equal((await verify(env, CODE, UNKNOWN)).body.error?.code, 'code_invalid');
});

Deno.test('whatsapp-reset: a send that fails is not told', async () => {
  const env = setup();
  env.resetCodes.start = () => Promise.reject(new Error('rate_limited: twilio'));
  assert.equal((await start(env)).status, 200);
  assert.equal(env.errors[0]?.event, 'whatsapp-reset.send_failed');
  assert.ok(!JSON.stringify(env.errors).includes('4821'));
});

Deno.test('whatsapp-reset: 5 wrong codes lock the number, known or not', async () => {
  for (const phone of [PARENT1_PHONE, UNKNOWN]) {
    const env = setup();
    await start(env, phone);
    const tries = await Promise.all(Array.from({ length: 6 }, () => verify(env, '000000', phone)));
    assert.equal(tries.filter((t) => t.body.error?.code === 'code_invalid').length, 5);
    assert.equal((await verify(env, CODE, phone)).body.error?.code, 'code_locked');
  }
});

Deno.test(
  'whatsapp-reset: 3 sends in 15 minutes per number, counted for an unknown one too',
  async () => {
    for (const phone of [PARENT1_PHONE, UNKNOWN]) {
      const env = setup();
      env.world.windowedRateLimits = true;
      const codes: (string | undefined)[] = [];
      for (let i = 0; i < 4; i++) {
        codes.push((await start(env, phone)).body.error?.code);
        advance(env, 61_000);
      }
      assert.deepEqual(codes, [undefined, undefined, undefined, 'rate_limited']);
    }
  },
);

Deno.test('whatsapp-reset: a ticket lasts 10 minutes and belongs to a parent', async () => {
  const env = setup();
  const late = await proven(env);
  advance(env, 10 * 60_000 + 1);
  assert.equal((await finish(env, late)).body.error?.code, 'code_expired');
  assert.equal((await finish(env, 'f'.repeat(64))).body.error?.code, 'code_expired');
  const role = setup();
  const ticket = await proven(role);
  role.world.profiles.get(IDS.parent1)!.role = 'admin';
  assert.equal((await finish(role, ticket)).body.error?.code, 'code_expired');
  assert.equal(role.world.passwords.size, 0);
});

Deno.test('whatsapp-reset: says whether WhatsApp is offered', async () => {
  const ask = (env: TestEnv) => callPublic(spec, env, { action: 'offered' });
  assert.deepEqual((await ask(setup())).body, { data: { ok: true, offered: true } });
  assert.deepEqual((await ask(setup({ whatsapp: false }))).body.data?.offered, false);
});

Deno.test(
  'whatsapp-reset: off without WhatsApp, Turnstile before a send, strict input',
  async () => {
    const off = setup({ whatsapp: false });
    assert.equal((await start(off)).body.error?.code, 'not_configured');
    assert.equal((await finish(off, 'f'.repeat(64))).body.error?.code, 'not_configured');
    const bot = setup({ captcha: true });
    assert.equal((await start(bot)).body.error?.code, 'captcha_failed');
    const env = setup();
    const extra = { action: 'finish', ticket: 'f'.repeat(64), password: NEW, user_id: IDS.parent2 };
    assert.equal((await callPublic(spec, env, extra)).body.error?.code, 'bad_request');
    assert.equal(
      (await finish(env, 'f'.repeat(64), 'x'.repeat(1025))).body.error?.code,
      'bad_request',
    );
  },
);

Deno.test('whatsapp-reset: a day of resets leaves the sign-in codes of the number', async () => {
  const env = setup();
  env.world.windowedRateLimits = true;
  const codes: (string | undefined)[] = [];
  for (let i = 0; i < 8; i++) {
    codes.push((await start(env)).body.error?.code);
    advance(env, 16 * 60_000);
  }
  assert.equal(codes.filter((c) => c === undefined).length, 5, '5 a day');
  assert.equal(env.resetCodes.sent.length, 5);
  // Every send of the second step is still there.
  const key = `wa-send:number:${await numberKey(PARENT1_PHONE, env.deps.codeSecret)}`;
  const day = SEND_LIMITS.number.at(-1)!;
  for (let i = 0; i < day.max; i++) {
    assert.equal(await env.world.rateLimit(key, day.max, day.windowS), true, `send ${i + 1}`);
  }
});

Deno.test('whatsapp-reset: wrong codes here leave the parent signing in with theirs', async () => {
  const env = setup();
  await env.whatsapp.start(PARENT1_PHONE);
  await start(env);
  for (let i = 0; i < 6; i++) await verify(env, SIGN_IN_CODE);
  assert.equal(env.world.revoked.length, 0);
  assert.equal(await env.whatsapp.check(PARENT1_PHONE, SIGN_IN_CODE), 'approved');
});

Deno.test('whatsapp-reset: a check that fails reads as a wrong code', async () => {
  const env = setup();
  await start(env);
  env.resetCodes.check = () => Promise.reject(new Error('twilio.check: 503'));
  assert.deepEqual(await verify(env), await verify(env, CODE, UNKNOWN));
  assert.equal((await verify(env)).body.error?.code, 'code_invalid');
  assert.equal(env.errors[0]?.event, 'whatsapp-reset.check_failed');
  assert.ok(!/4821|135790/.test(JSON.stringify(env.errors)));
});

Deno.test('whatsapp-reset: nothing is sent where no robot check can be made', async () => {
  const env = setup();
  env.deps.resetCodeSender = null;
  for (const phone of [PARENT1_PHONE, UNKNOWN]) {
    assert.equal((await start(env, phone)).body.error?.code, 'not_configured');
    assert.equal((await verify(env, CODE, phone)).body.error?.code, 'not_configured');
  }
  assert.equal(env.whatsapp.sent.length + env.resetCodes.sent.length, 0);
});

Deno.test('whatsapp-reset: nonsense robot passes and wrong codes use up no send', async () => {
  const env = setup({ captcha: true });
  const ask = (turnstile_token: string) =>
    callPublic(spec, env, { action: 'start', phone: PARENT1_PHONE, turnstile_token });
  for (let i = 0; i < PUBLIC_CALLS.address.max + 5; i++) {
    assert.equal((await ask('made up')).body.error?.code, 'captcha_failed');
  }
  await Promise.all(
    Array.from({ length: PUBLIC_CALLS.address.max + 5 }, () => finish(env, 'f'.repeat(64))),
  );
  assert.equal((await ask('test pass token')).status, 200);
  assert.deepEqual(env.resetCodes.sent, [PARENT1_PHONE]);
});
