import assert from 'node:assert/strict';
import { TwilioVerifySender } from '../_shared/code_sender.ts';
import { abuseTests } from '../_shared/testing/abuse.ts';
import {
  advance,
  call,
  IDS,
  KID1_SESSION,
  PARENT1_PHONE,
  setup,
  type TestEnv,
  WEAK_SESSION,
} from '../_shared/testing/fakes.ts';
import { spec as verifySpec } from '../two-step-verify/logic.ts';
import { spec as appSpec } from '../two-step-app/logic.ts';
import { spec as stateSpec } from '../two-step-state/logic.ts';
import { spec } from './logic.ts';

const NEW_PHONE = '+201005550123';
const REVIEW = { email: 'parent2@example.com', code: '424242' };

abuseTests({
  spec,
  body: { action: 'send' },
  goodToken: 'parent1:aal1',
  wrongRoleTokens: ['kid1:aal2', `kid1:session:${KID1_SESSION}`],
});

Deno.test('two-step-whatsapp: first set-up from a first-step session makes it strong', async () => {
  const env = setup();
  const start = await call(spec, env, 'teacher:aal1', {
    action: 'start',
    phone: '+20 100 555 0123',
  });
  assert.deepEqual(start.body, { data: { ok: true, masked: '+20 ••• ••• 0123' } });
  assert.deepEqual(env.whatsapp.sent, [NEW_PHONE]);
  const wrong = await call(spec, env, 'teacher:aal1', { action: 'confirm', code: '111111' });
  assert.equal(wrong.body.error?.code, 'code_invalid');
  assert.equal(env.steps.whatsapp.get(IDS.teacher)?.verified_at, null);
  const ok = await call(spec, env, 'teacher:aal1', { action: 'confirm', code: '246810' });
  assert.equal(ok.status, 200);
  assert.equal(env.steps.whatsapp.get(IDS.teacher)?.phone_e164, NEW_PHONE);
  assert.equal(await env.world.sessionStrength(IDS.teacher, WEAK_SESSION), 'strong');
  assert.equal(env.world.auditLog.at(-1)?.action, 'two_step.whatsapp_added');
  assert.deepEqual(env.world.auditLog.at(-1)?.data, { first: true });
  assert.ok(!JSON.stringify(env.world.auditLog).includes('0123'), 'no number in the audit log');
});

Deno.test(
  'two-step-whatsapp: a first-step session cannot add a number to an account that has a step',
  async () => {
    const env = setup();
    const start = await call(spec, env, 'parent1:aal1', { action: 'start', phone: NEW_PHONE });
    assert.equal(start.body.error?.code, 'weak_session');
    assert.deepEqual(env.whatsapp.sent, []);
    // Even with a number left pending from earlier, confirm refuses the first-step session.
    await env.steps.setWhatsappPending(IDS.parent1, NEW_PHONE, '2099-01-01T00:00:00Z');
    const confirm = await call(spec, env, 'parent1:aal1', { action: 'confirm', code: '246810' });
    assert.equal(confirm.body.error?.code, 'weak_session');
    assert.equal(env.steps.whatsapp.get(IDS.parent1)?.phone_e164, PARENT1_PHONE);
    // A user who set up the authenticator app first cannot add WhatsApp from a weak session.
    const app = await call(appSpec, env, 'parent2:aal1', { action: 'start' });
    assert.equal(app.status, 200);
    env.steps.totp.get(IDS.parent2)!.confirmed_at = '2026-12-06T12:00:00Z';
    env.steps.totp.get(IDS.parent2)!.secret_enc = env.steps.totp.get(
      IDS.parent2,
    )!.pending_secret_enc;
    const late = await call(spec, env, 'parent2:aal1', { action: 'start', phone: NEW_PHONE });
    assert.equal(late.body.error?.code, 'weak_session');
    assert.equal(env.world.auditLog.length, 0);
  },
);

Deno.test(
  'two-step-whatsapp: a busy code service while confirming counts no wrong try',
  async () => {
    const env = setup();
    await call(spec, env, 'teacher:aal1', { action: 'start', phone: NEW_PHONE });
    const working = env.deps.codeSender;
    // Verify's rate limit of the service (60207), not of this verification: not the user's fault.
    env.deps.codeSender = new TwilioVerifySender(
      { accountSid: 'AC1', authToken: 'a test phrase', verifyServiceSid: 'VA1' },
      () => Promise.resolve(new Response(JSON.stringify({ code: 60207 }), { status: 429 })),
    );
    const busy = await call(spec, env, 'teacher:aal1', { action: 'confirm', code: '246810' });
    assert.equal(busy.body.error?.code, 'internal');
    assert.equal(env.steps.wrong.size, 0, 'no wrong try counted');
    assert.ok(!env.world.endedSessions.has(WEAK_SESSION), 'the session is not signed out');
    assert.equal(env.steps.whatsapp.get(IDS.teacher)?.verified_at, null);
    // The number is still pending, so the same code works once the service answers again.
    env.deps.codeSender = working;
    const ok = await call(spec, env, 'teacher:aal1', { action: 'confirm', code: '246810' });
    assert.equal(ok.status, 200);
  },
);

Deno.test('two-step-whatsapp: a strong session changes the number', async () => {
  const env = setup();
  await call(spec, env, 'parent1:aal2', { action: 'start', phone: NEW_PHONE });
  assert.equal(env.steps.whatsapp.get(IDS.parent1)?.phone_e164, PARENT1_PHONE, 'old until proven');
  const ok = await call(spec, env, 'parent1:aal2', { action: 'confirm', code: '246810' });
  assert.deepEqual(ok.body, { data: { ok: true, masked: '+20 ••• ••• 0123' } });
  assert.equal(env.steps.whatsapp.get(IDS.parent1)?.phone_e164, NEW_PHONE);
  assert.equal(env.world.auditLog.at(-1)?.action, 'two_step.whatsapp_changed');
});

Deno.test('two-step-whatsapp: confirm checks the pending number only, while it lasts', async () => {
  const env = setup();
  const none = await call(spec, env, 'teacher:aal1', { action: 'confirm', code: '246810' });
  assert.equal(none.body.error?.code, 'code_expired');
  const withPhone = await call(spec, env, 'teacher:aal1', {
    action: 'confirm',
    code: '246810',
    phone: NEW_PHONE,
  });
  assert.equal(withPhone.body.error?.code, 'bad_request', 'no number in a confirm');
  await call(spec, env, 'teacher:aal1', { action: 'start', phone: NEW_PHONE });
  advance(env, 10 * 60_000 + 1);
  const late = await call(spec, env, 'teacher:aal1', { action: 'confirm', code: '246810' });
  assert.equal(late.body.error?.code, 'code_expired');
});

Deno.test(
  'two-step-whatsapp: send goes to the stored number, never one from the request',
  async () => {
    const env = setup();
    const res = await call(spec, env, 'parent1:aal1', { action: 'send' });
    assert.deepEqual(res.body, { data: { ok: true, masked: '+20 ••• ••• 4821' } });
    assert.deepEqual(env.whatsapp.sent, [PARENT1_PHONE]);
    const other = await call(spec, env, 'parent1:aal1', { action: 'send', phone: NEW_PHONE });
    assert.equal(other.body.error?.code, 'bad_request');
    const noNumber = await call(spec, env, 'teacher:aal1', { action: 'send' });
    assert.equal(noNumber.body.error?.code, 'not_found');
  },
);

Deno.test(
  'two-step-whatsapp: 60 seconds between sends, 3 in 15 minutes, 10 a day per number',
  async () => {
    const env = setup();
    env.world.windowedRateLimits = true;
    const send = () => call(spec, env, 'parent1:aal1', { action: 'send' });
    assert.equal((await send()).status, 200);
    assert.equal((await send()).body.error?.code, 'rate_limited', 'within 60 seconds');
    advance(env, 61_000);
    assert.equal((await send()).status, 200);
    advance(env, 61_000);
    assert.equal((await send()).status, 200);
    advance(env, 61_000);
    assert.equal((await send()).body.error?.code, 'rate_limited', 'the 4th in 15 minutes');
    let sent = env.whatsapp.sent.length;
    for (let i = 0; i < 12; i++) {
      advance(env, 16 * 60_000);
      if ((await send()).status === 200) sent = env.whatsapp.sent.length;
    }
    assert.equal(sent, 10, 'at most 10 a day');
  },
);

Deno.test('two-step-whatsapp: sends are limited per client address and per user', async () => {
  const env = setup();
  env.world.windowedRateLimits = true;
  const bucket = Math.floor(env.world.clock.getTime() / 1000 / 900);
  env.world.rateCounts.set(`wa-send:address:unknown:900@${bucket}`, 10);
  const res = await call(spec, env, 'parent1:aal1', { action: 'send' });
  assert.equal(res.body.error?.code, 'rate_limited');
  assert.deepEqual(env.whatsapp.sent, []);
  const other = setup();
  other.world.windowedRateLimits = true;
  other.world.rateCounts.set(`wa-send:user:${IDS.parent1}:900@${bucket}`, 5);
  assert.equal(
    (await call(spec, other, 'parent1:aal1', { action: 'send' })).body.error?.code,
    'rate_limited',
  );
  assert.ok(![...other.world.rateCounts.keys()].some((k) => k.includes('1001234821')));
});

Deno.test('two-step-whatsapp: Turnstile is required while it is set up', async () => {
  const env = setup({ captcha: true });
  const none = await call(spec, env, 'parent1:aal1', { action: 'send' });
  assert.equal(none.body.error?.code, 'captcha_failed');
  const bad = await call(spec, env, 'parent1:aal1', { action: 'send', turnstile_token: 'nope' });
  assert.equal(bad.body.error?.code, 'captcha_failed');
  const ok = await call(spec, env, 'parent1:aal1', {
    action: 'send',
    turnstile_token: 'test pass token',
  });
  assert.equal(ok.status, 200);
});

Deno.test('two-step-whatsapp: a number outside the allow-list, and WhatsApp off', async () => {
  const env = setup({ countryCodes: ['971'] });
  const res = await call(spec, env, 'teacher:aal1', { action: 'start', phone: NEW_PHONE });
  assert.equal(res.body.error?.code, 'phone_unsupported');
  assert.deepEqual(env.whatsapp.sent, []);
  const bad = await call(spec, env, 'teacher:aal1', { action: 'start', phone: '0100 555 0123' });
  assert.equal(bad.body.error?.code, 'bad_request', 'not E.164');
  const off = setup({ whatsapp: false });
  const offRes = await call(spec, off, 'teacher:aal1', { action: 'start', phone: NEW_PHONE });
  assert.equal(offRes.body.error?.code, 'not_configured');
  const switched = setup();
  switched.world.settings.set('feature.whatsapp_codes', false);
  assert.equal(
    (await call(spec, switched, 'parent1:aal1', { action: 'send' })).body.error?.code,
    'not_configured',
  );
});

Deno.test('two-step-whatsapp: wrong codes at set-up lock it and sign the session out', async () => {
  const env = setup();
  await call(spec, env, 'teacher:aal1', { action: 'start', phone: NEW_PHONE });
  for (let i = 0; i < 4; i++) {
    const res = await call(spec, env, 'teacher:aal1', { action: 'confirm', code: '111111' });
    assert.equal(res.body.error?.code, 'code_invalid');
  }
  const fifth = await call(spec, env, 'teacher:aal1', { action: 'confirm', code: '111111' });
  assert.equal(fifth.body.error?.code, 'code_locked');
  assert.ok(env.world.endedSessions.has(WEAK_SESSION));
  const again = await call(spec, env, 'teacher:session:40000000-0000-4000-8000-000000000055', {
    action: 'start',
    phone: NEW_PHONE,
  });
  assert.equal(again.body.error?.code, 'code_locked', 'no new sends while locked');
});

Deno.test(
  'two-step-whatsapp: removal needs a strong session and never takes the last step',
  async () => {
    const env = setup();
    const weak = await call(spec, env, 'parent1:aal1', { action: 'remove' });
    assert.equal(weak.body.error?.code, 'weak_session');
    const ok = await call(spec, env, 'parent1:aal2', { action: 'remove' });
    assert.equal(ok.status, 200);
    assert.equal(env.steps.whatsapp.has(IDS.parent1), false);
    assert.equal(env.world.auditLog.at(-1)?.action, 'two_step.whatsapp_removed');
    const last = await call(appSpec, env, 'parent1:aal2', { action: 'remove' });
    assert.equal(last.body.error?.code, 'last_step');
    const nothing = await call(spec, env, 'teacher:aal2', { action: 'remove' });
    assert.equal(nothing.body.error?.code, 'last_step');
  },
);

Deno.test(
  'two-step-whatsapp: a number of another account is refused only after its code',
  async () => {
    const env = setup();
    const start = await call(spec, env, 'teacher:aal1', { action: 'start', phone: PARENT1_PHONE });
    const free = await call(spec, setup(), 'teacher:aal1', { action: 'start', phone: NEW_PHONE });
    assert.equal(start.status, free.status);
    assert.deepEqual(Object.keys(start.body.data ?? {}), Object.keys(free.body.data ?? {}));
    // Without the code from the phone the answers are those of any number.
    const wrong = await call(spec, env, 'teacher:aal1', { action: 'confirm', code: '111111' });
    assert.equal(wrong.body.error?.code, 'code_invalid');
    const taken = await call(spec, env, 'teacher:aal1', { action: 'confirm', code: '246810' });
    assert.equal(taken.status, 409);
    assert.equal(taken.body.error?.code, 'phone_taken');
    assert.equal(env.steps.whatsapp.get(IDS.teacher)?.verified_at, null);
    assert.equal(
      env.steps.whatsapp.get(IDS.parent1)?.phone_e164,
      PARENT1_PHONE,
      'the owner keeps it',
    );
    assert.equal(await env.world.sessionStrength(IDS.teacher, WEAK_SESSION), 'weak');
    assert.equal(env.world.auditLog.length, 0);
  },
);

Deno.test('two-step-whatsapp: an account may verify its own number again', async () => {
  const env = setup();
  await call(spec, env, 'parent1:aal2', { action: 'start', phone: PARENT1_PHONE });
  const ok = await call(spec, env, 'parent1:aal2', { action: 'confirm', code: '246810' });
  assert.equal(ok.status, 200);
});

Deno.test('two-step-whatsapp: the review switch is off by default', async () => {
  const env = setup();
  await call(spec, env, 'parent2:aal1', { action: 'start', phone: NEW_PHONE });
  assert.deepEqual(env.whatsapp.sent, [NEW_PHONE]);
  const res = await call(spec, env, 'parent2:aal1', { action: 'confirm', code: REVIEW.code });
  assert.equal(res.body.error?.code, 'code_invalid');
});

Deno.test(
  'two-step-whatsapp: the review account sends nothing and takes the fixed code',
  async () => {
    const env = setup({ whatsapp: false, review: REVIEW });
    const start = await call(spec, env, 'parent2:aal1', { action: 'start', phone: NEW_PHONE });
    assert.equal(start.status, 200, 'offered without Twilio');
    assert.deepEqual(env.whatsapp.sent, []);
    const ok = await call(spec, env, 'parent2:aal1', { action: 'confirm', code: REVIEW.code });
    assert.equal(ok.status, 200);
    // The fixed code proves nothing: the typed number stays free for its owner.
    assert.match(env.steps.whatsapp.get(IDS.parent2)?.phone_e164 ?? '', /^\+999\d{11}$/);
    await call(spec, env, 'parent2:aal1', { action: 'send' });
    assert.deepEqual(env.whatsapp.sent, []);
    const signIn = await call(
      verifySpec,
      env,
      'parent2:session:40000000-0000-4000-8000-000000000066',
      {
        method: 'whatsapp',
        code: REVIEW.code,
      },
    );
    assert.equal(signIn.status, 200);
    const uses = env.world.auditLog.filter((a) => a.action === 'two_step.review_code');
    assert.equal(uses.length, 2);
    assert.deepEqual(uses[0]?.data, { valid: true });
    const wrong = await call(verifySpec, env, 'parent2:aal1', {
      method: 'whatsapp',
      code: '000000',
    });
    assert.equal(wrong.body.error?.code, 'code_invalid');
  },
);

Deno.test(
  'two-step-whatsapp: the review switch never applies to another account or to staff',
  async () => {
    const env = setup({ review: REVIEW });
    await call(spec, env, 'parent1:aal1', { action: 'send' });
    const other = await call(verifySpec, env, 'parent1:aal1', {
      method: 'whatsapp',
      code: REVIEW.code,
    });
    assert.equal(other.body.error?.code, 'code_invalid');
    const staff = setup({ review: { email: 'teacher@example.com', code: REVIEW.code } });
    await call(spec, staff, 'teacher:aal1', { action: 'start', phone: NEW_PHONE });
    assert.deepEqual(staff.whatsapp.sent, [NEW_PHONE], 'a staff account gets a real send');
    const res = await call(spec, staff, 'teacher:aal1', { action: 'confirm', code: REVIEW.code });
    assert.equal(res.body.error?.code, 'code_invalid');
    assert.ok(!staff.world.auditLog.some((a) => a.action === 'two_step.review_code'));
  },
);

Deno.test(
  'two-step-whatsapp: a number started while the code is checked is not confirmed (F-17)',
  async () => {
    const env = setup();
    const other = '+201005550999';
    await call(spec, env, 'parent1:aal2', { action: 'start', phone: NEW_PHONE });
    // A second start lands while Twilio checks the code of the first number.
    const check = env.whatsapp.check.bind(env.whatsapp);
    env.whatsapp.check = async (to, code) => {
      const result = await check(to, code);
      await env.steps.setWhatsappPending(IDS.parent1, other, '2099-01-01T00:00:00Z');
      return result;
    };
    const confirm = await call(spec, env, 'parent1:aal2', { action: 'confirm', code: '246810' });
    assert.equal(confirm.body.error?.code, 'code_expired');
    assert.equal(env.steps.whatsapp.get(IDS.parent1)?.phone_e164, PARENT1_PHONE);
    assert.notEqual(env.world.auditLog.at(-1)?.action, 'two_step.whatsapp_changed');
  },
);

const EMAIL_SESSION = '40000000-0000-4000-8000-000000000077';

Deno.test(
  'two-step-whatsapp: a parent who lost the phone proves a new number after an email code',
  async () => {
    const env = setup();
    env.steps.totp.delete(IDS.parent1);
    env.steps.emailSessions.add(EMAIL_SESSION);
    const token = `parent1:session:${EMAIL_SESSION}`;
    const state = await call(stateSpec, env, token, {});
    assert.equal(state.body.data?.can_replace_number, true);
    await call(spec, env, token, { action: 'start', phone: NEW_PHONE });
    assert.equal(env.steps.whatsapp.get(IDS.parent1)?.phone_e164, PARENT1_PHONE, 'until proven');
    const ok = await call(spec, env, token, { action: 'confirm', code: '246810' });
    assert.equal(ok.status, 200);
    assert.equal(env.steps.whatsapp.get(IDS.parent1)?.phone_e164, NEW_PHONE);
    assert.equal(await env.world.sessionStrength(IDS.parent1, EMAIL_SESSION), 'strong');
    assert.deepEqual(env.world.revoked, [{ userId: IDS.parent1, keep: EMAIL_SESSION }]);
    assert.equal(env.steps.notes[0]?.kind, 'number_changed');
  },
);

Deno.test(
  'two-step-whatsapp: only the email code opens that way, and only for a parent',
  async () => {
    const body = { action: 'start', phone: NEW_PHONE };
    const refused = async (env: TestEnv, token: string) => {
      assert.equal((await call(spec, env, token, body)).body.error?.code, 'weak_session');
      assert.equal((await call(stateSpec, env, token, {})).body.data?.can_replace_number, false);
    };
    // A password alone.
    const password = setup();
    password.steps.totp.delete(IDS.parent1);
    await refused(password, 'parent1:aal1');
    // An account with an authenticator app uses that.
    const app = setup();
    app.steps.emailSessions.add(EMAIL_SESSION);
    await refused(app, `parent1:session:${EMAIL_SESSION}`);
    // Staff ask an admin.
    const staff = setup();
    staff.steps.emailSessions.add(EMAIL_SESSION);
    staff.steps.whatsapp.set(IDS.teacher, {
      ...staff.steps.whatsapp.get(IDS.parent1)!,
      phone_e164: '+201005550777',
    });
    await refused(staff, `teacher:session:${EMAIL_SESSION}`);
  },
);
