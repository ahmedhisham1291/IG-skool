import assert from 'node:assert/strict';
import { abuseTests } from '../_shared/testing/abuse.ts';
import {
  advance,
  call,
  IDS,
  KID1_SESSION,
  PARENT1_PHONE,
  PARENT1_TOTP_SECRET,
  setup,
  type TestEnv,
  WEAK_SESSION,
} from '../_shared/testing/fakes.ts';
import { TwilioVerifySender } from '../_shared/code_sender.ts';
import { hotp, totpStep } from '../_shared/totp.ts';
import { spec as whatsappSpec } from '../two-step-whatsapp/logic.ts';
import { spec } from './logic.ts';

const OTHER_SESSION = '40000000-0000-4000-8000-000000000077';

function appCode(env: TestEnv, offset = 0): Promise<string> {
  return hotp(PARENT1_TOTP_SECRET, totpStep(env.world.clock) + offset);
}

abuseTests({
  spec,
  body: { method: 'whatsapp', code: '246810' },
  goodToken: 'parent1:aal1',
  wrongRoleTokens: ['kid1:aal2', `kid1:session:${KID1_SESSION}`],
});

Deno.test('two-step-verify: an authenticator code makes this session strong', async () => {
  const env = setup();
  assert.equal(await env.world.sessionStrength(IDS.parent1, WEAK_SESSION), 'weak');
  const res = await call(spec, env, 'parent1:aal1', { method: 'totp', code: await appCode(env) });
  assert.deepEqual(res.body, { data: { ok: true } });
  assert.equal(await env.world.sessionStrength(IDS.parent1, WEAK_SESSION), 'strong');
  assert.equal(await env.world.sessionStrength(IDS.parent1, OTHER_SESSION), 'weak');
});

Deno.test('two-step-verify: a used authenticator step is never accepted again', async () => {
  const env = setup();
  const code = await appCode(env);
  assert.equal((await call(spec, env, 'parent1:aal1', { method: 'totp', code })).status, 200);
  const replay = await call(spec, env, `parent1:session:${OTHER_SESSION}`, {
    method: 'totp',
    code,
  });
  assert.equal(replay.body.error?.code, 'code_invalid');
  assert.equal(await env.world.sessionStrength(IDS.parent1, OTHER_SESSION), 'weak');
  const earlier = await appCode(env, -1);
  const old = await call(spec, env, `parent1:session:${OTHER_SESSION}`, {
    method: 'totp',
    code: earlier,
  });
  assert.equal(old.body.error?.code, 'code_invalid', 'an earlier step after a later one');
  advance(env, 30_000);
  const next = await call(spec, env, `parent1:session:${OTHER_SESSION}`, {
    method: 'totp',
    code: await appCode(env),
  });
  assert.equal(next.status, 200);
});

Deno.test(
  'two-step-verify: the same code again on the session it opened is no wrong try',
  async () => {
    const env = setup();
    const code = await appCode(env);
    // The first answer was lost on the way, so the parent presses again, more than once.
    for (let i = 0; i < 6; i++) {
      const res = await call(spec, env, 'parent1:aal1', { method: 'totp', code });
      assert.deepEqual(res.body, { data: { ok: true } }, `press ${i + 1}`);
    }
    assert.equal(env.steps.wrong.size, 0, 'no wrong try counted');
    assert.ok(!env.world.endedSessions.has(WEAK_SESSION), 'the session is not signed out');
    // A wrong code is still a wrong code there, and the used one still opens no other session.
    const wrong = await call(spec, env, 'parent1:aal1', { method: 'totp', code: '000000' });
    assert.equal(wrong.body.error?.code, 'code_invalid');
    const other = await call(spec, env, `parent1:session:${OTHER_SESSION}`, {
      method: 'totp',
      code,
    });
    assert.equal(other.body.error?.code, 'code_invalid');
  },
);

Deno.test('two-step-verify: a WhatsApp code works once, on one session', async () => {
  const env = setup();
  assert.equal((await call(whatsappSpec, env, 'parent1:aal1', { action: 'send' })).status, 200);
  assert.deepEqual(env.whatsapp.sent, [PARENT1_PHONE]);
  const ok = await call(spec, env, 'parent1:aal1', { method: 'whatsapp', code: '246810' });
  assert.equal(ok.status, 200);
  const again = await call(spec, env, `parent1:session:${OTHER_SESSION}`, {
    method: 'whatsapp',
    code: '246810',
  });
  assert.equal(again.body.error?.code, 'code_expired');
  assert.equal(await env.world.sessionStrength(IDS.parent1, OTHER_SESSION), 'weak');
});

Deno.test('two-step-verify: a busy WhatsApp code service counts no wrong try', async () => {
  const env = setup();
  // Verify's rate limit of the service (60207), not of this verification: not the user's fault.
  const busy: typeof fetch = () =>
    Promise.resolve(new Response(JSON.stringify({ code: 60207, status: 429 }), { status: 429 }));
  env.deps.codeSender = new TwilioVerifySender(
    { accountSid: 'AC1', authToken: 'a test phrase', verifyServiceSid: 'VA1' },
    busy,
  );
  for (let i = 0; i < 5; i++) {
    const res = await call(spec, env, 'parent1:aal1', { method: 'whatsapp', code: '246810' });
    assert.equal(res.body.error?.code, 'internal');
  }
  assert.equal(env.steps.wrong.size, 0, 'no wrong try counted');
  assert.ok(!env.world.endedSessions.has(WEAK_SESSION), 'the session is not signed out');
});

Deno.test("two-step-verify: one user's code does nothing for another user", async () => {
  const env = setup();
  const res = await call(spec, env, 'parent2:aal1', { method: 'totp', code: await appCode(env) });
  assert.equal(res.body.error?.code, 'not_found');
  assert.equal(await env.world.sessionStrength(IDS.parent2, WEAK_SESSION), 'weak');
  assert.equal(await env.world.sessionStrength(IDS.parent1, WEAK_SESSION), 'weak');
  assert.equal(
    (await call(spec, env, 'teacher:aal1', { method: 'whatsapp', code: '246810' })).body.error
      ?.code,
    'not_found',
  );
});

Deno.test(
  'two-step-verify: the 5th wrong code locks the method and signs the session out',
  async () => {
    const env = setup();
    env.world.windowedRateLimits = true;
    const wrong = () => call(spec, env, 'parent1:aal1', { method: 'totp', code: '000000' });
    for (let i = 0; i < 4; i++) assert.equal((await wrong()).body.error?.code, 'code_invalid');
    const fifth = await wrong();
    assert.equal(fifth.body.error?.code, 'code_locked');
    assert.ok(env.world.endedSessions.has(WEAK_SESSION));
    assert.equal((await wrong()).body.error?.code, 'unauthenticated', 'the session is gone');

    const fresh = `parent1:session:${OTHER_SESSION}`;
    const sixth = await call(spec, env, fresh, { method: 'totp', code: await appCode(env) });
    assert.equal(sixth.body.error?.code, 'code_locked', 'even the right code while locked');
    assert.equal(await env.world.sessionStrength(IDS.parent1, OTHER_SESSION), 'weak');

    // The other method is not locked; the lock ends after 10 minutes.
    await call(whatsappSpec, env, fresh, { action: 'send' });
    assert.equal(
      (await call(spec, env, fresh, { method: 'whatsapp', code: '246810' })).status,
      200,
    );
    advance(env, 10 * 60_000 + 1);
    const later = `parent1:session:${'40000000-0000-4000-8000-000000000078'}`;
    assert.equal(
      (await call(spec, env, later, { method: 'totp', code: await appCode(env) })).status,
      200,
    );
  },
);

Deno.test('two-step-verify: a method that is not offered answers not_configured', async () => {
  const env = setup({ whatsapp: false, totp: false });
  for (const method of ['whatsapp', 'totp'] as const) {
    const res = await call(spec, env, 'parent1:aal1', { method, code: '246810' });
    assert.equal(res.body.error?.code, 'not_configured', method);
  }
  const off = setup();
  off.world.settings.set('feature.whatsapp_codes', false);
  const res = await call(spec, off, 'parent1:aal1', { method: 'whatsapp', code: '246810' });
  assert.equal(res.body.error?.code, 'not_configured');
});

Deno.test('two-step-verify: bad input', async () => {
  const env = setup();
  for (const body of [
    { method: 'sms', code: '246810' },
    { method: 'totp', code: '12345' },
    { method: 'totp' },
    { method: 'totp', code: '246810', session_id: OTHER_SESSION },
  ]) {
    assert.equal((await call(spec, env, 'parent1:aal1', body)).body.error?.code, 'bad_request');
  }
});

Deno.test(
  'two-step-verify: codes sent at once are checked 5 at most, the right one too late',
  async () => {
    const env = setup();
    const right = await appCode(env);
    const wrongs = Array.from({ length: 9 }, (_, i) =>
      String((Number(right) + i + 1) % 1_000_000).padStart(6, '0'),
    );
    const answers = await Promise.all(
      [...wrongs, right].map((code) => call(spec, env, 'parent1:aal1', { method: 'totp', code })),
    );
    const codes = answers.map((a) => a.body.error?.code ?? 'ok');
    assert.ok(codes.filter((c) => c === 'code_invalid').length <= 4, codes.join());
    assert.equal(codes.at(-1), 'code_locked', 'the right code was not checked');
    assert.notEqual(await env.world.sessionStrength(IDS.parent1, WEAK_SESSION), 'strong');
  },
);
