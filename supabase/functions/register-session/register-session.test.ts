import assert from 'node:assert/strict';
import { spec as deviceCode } from '../device-code/logic.ts';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { deviceKey } from '../_shared/codes.ts';
import {
  advance,
  call,
  IDS,
  KID1_DEVICE,
  KID1_SESSION,
  setup,
  type TestEnv,
} from '../_shared/testing/fakes.ts';
import { spec } from './logic.ts';

const NEW_SESSION = '50000000-0000-4000-8000-000000000001';
const NEW_DEVICE = 'device-kid2-new-phone-0001';
const kid2 = `kid2:session:${NEW_SESSION}`;

abuseTests({
  spec,
  body: { device_id: NEW_DEVICE },
  goodToken: kid2,
  wrongRoleTokens: ['parent1:aal2', 'admin:aal2', 'teacher:aal2', 'editor:aal2'],
});

async function appCode(env: TestEnv, kidId: string = IDS.kid2): Promise<string> {
  const res = await call(deviceCode, env, 'parent1:aal2', { kid_id: kidId });
  return res.body.data?.code as string;
}

function wrong(code: string): string {
  return String((Number(code) + 1) % 1_000_000).padStart(6, '0');
}

Deno.test('register-session: the registered device and session are accepted at once', async () => {
  const env = setup();
  const res = await call(spec, env, `kid1:session:${KID1_SESSION}`, { device_id: KID1_DEVICE });
  assert.deepEqual(res.body, { data: { status: 'registered' } });
  assert.equal(env.world.revoked.length, 0);
});

Deno.test(
  'register-session: a new session on the registered device is accepted and replaces the old one',
  async () => {
    const env = setup();
    const res = await call(spec, env, `kid1:session:${NEW_SESSION}`, { device_id: KID1_DEVICE });
    assert.deepEqual(res.body, { data: { status: 'registered' } });
    assert.equal(env.world.kidSessions.get(IDS.kid1)?.session_id, NEW_SESSION);
    assert.deepEqual(env.world.revoked, [{ userId: IDS.kid1, keep: NEW_SESSION }]);
  },
);

Deno.test(
  'register-session: a new device needs a code and says whether WhatsApp can send one',
  async () => {
    const env = setup();
    const res = await call(spec, env, kid2, { device_id: NEW_DEVICE });
    assert.deepEqual(res.body, {
      data: { status: 'code_required', whatsapp_available: true, sent_to: null },
    });
    const other = await call(spec, env, `kid1:session:${NEW_SESSION}`, { device_id: NEW_DEVICE });
    assert.equal(
      other.body.data?.status,
      'code_required',
      'a registered kid on another device too',
    );
    assert.equal(env.world.kidSessions.has(IDS.kid2), false);

    const noTwilio = setup({ whatsapp: false });
    const off = await call(spec, noTwilio, kid2, { device_id: NEW_DEVICE, send_whatsapp: true });
    assert.deepEqual(off.body, {
      data: { status: 'code_required', whatsapp_available: false, sent_to: null },
    });

    const noPhone = setup();
    const kid3 = await call(spec, noPhone, `kid3:session:${NEW_SESSION}`, {
      device_id: NEW_DEVICE,
      send_whatsapp: true,
    });
    assert.deepEqual(kid3.body.data, {
      status: 'code_required',
      whatsapp_available: false,
      sent_to: null,
    });
    assert.equal(noPhone.whatsapp.sent.length, 0);
  },
);

Deno.test(
  "register-session: the parent's app code registers the device and signs the old one out",
  async () => {
    const env = setup();
    const code = await appCode(env);
    const res = await call(spec, env, kid2, { device_id: NEW_DEVICE, code });
    assert.deepEqual(res.body, { data: { status: 'registered' } });
    assert.deepEqual(env.world.kidSessions.get(IDS.kid2), {
      kid_id: IDS.kid2,
      device_id: await deviceKey(NEW_DEVICE),
      session_id: NEW_SESSION,
      started_at: env.world.clock.toISOString(),
    });
    assert.deepEqual(env.world.revoked, [{ userId: IDS.kid2, keep: NEW_SESSION }]);
    assert.ok(env.world.codes[0]?.used_at);
    assert.equal(env.world.auditLog.at(-1)?.action, 'kid_session.register');
  },
);

Deno.test(
  'register-session: a WhatsApp code goes to the masked parent number and works once',
  async () => {
    const env = setup();
    const sent = await call(spec, env, kid2, { device_id: NEW_DEVICE, send_whatsapp: true });
    assert.deepEqual(sent.body.data, {
      status: 'code_required',
      whatsapp_available: true,
      sent_to: '+20 ••• ••• 4821',
    });
    assert.deepEqual(env.whatsapp.sent, ['+201001234821']);
    assert.equal(env.world.codes[0]?.channel, 'whatsapp');
    assert.equal(env.world.codes[0]?.code_hash, null);
    assert.equal(
      (await call(spec, env, kid2, { device_id: NEW_DEVICE, code: '246810' })).body.data?.status,
      'registered',
    );
    const reused = await call(spec, env, `kid2:session:${crypto.randomUUID()}`, {
      device_id: 'another-device-0000001',
      code: '246810',
    });
    assert.equal(reused.body.error?.code, 'code_expired');
  },
);

Deno.test(
  'register-session: WhatsApp sends are limited to 3 in 15 minutes per parent number',
  async () => {
    const env = setup();
    for (let i = 0; i < 3; i++) {
      assert.equal(
        (await call(spec, env, kid2, { device_id: NEW_DEVICE, send_whatsapp: true })).status,
        200,
      );
    }
    const res = await call(spec, env, kid2, { device_id: NEW_DEVICE, send_whatsapp: true });
    assert.equal(res.body.error?.code, 'rate_limited');
    assert.equal(env.whatsapp.sent.length, 3);
  },
);

Deno.test('register-session: a wrong code is refused and counted', async () => {
  const env = setup();
  const code = await appCode(env);
  const res = await call(spec, env, kid2, { device_id: NEW_DEVICE, code: wrong(code) });
  assert.equal(res.status, 422);
  assert.equal(res.body.error?.code, 'code_invalid');
  assert.equal(env.world.codes[0]?.attempts, 1);
  assert.equal(env.world.kidSessions.has(IDS.kid2), false);
  assert.equal(
    (await call(spec, env, kid2, { device_id: NEW_DEVICE, code })).body.data?.status,
    'registered',
  );
});

Deno.test(
  'register-session: the code locks after 5 wrong tries, even for the right code',
  async () => {
    const env = setup();
    const code = await appCode(env);
    const answers: (string | undefined)[] = [];
    for (let i = 0; i < 5; i++) {
      answers.push(
        (await call(spec, env, kid2, { device_id: NEW_DEVICE, code: wrong(code) })).body.error
          ?.code,
      );
    }
    assert.deepEqual(answers, [
      'code_invalid',
      'code_invalid',
      'code_invalid',
      'code_invalid',
      'code_locked',
    ]);
    const right = await call(spec, env, kid2, { device_id: NEW_DEVICE, code });
    assert.equal(right.status, 423);
    assert.equal(right.body.error?.code, 'code_locked');
    assert.equal(env.world.kidSessions.has(IDS.kid2), false);
  },
);

Deno.test('register-session: an expired code is refused', async () => {
  const env = setup();
  const code = await appCode(env);
  advance(env, 10 * 60_000);
  const res = await call(spec, env, kid2, { device_id: NEW_DEVICE, code });
  assert.equal(res.body.error?.code, 'code_expired');
});

Deno.test('register-session: a used code cannot be used again', async () => {
  const env = setup();
  const code = await appCode(env);
  assert.equal((await call(spec, env, kid2, { device_id: NEW_DEVICE, code })).status, 200);
  const thief = await call(spec, env, `kid2:session:${crypto.randomUUID()}`, {
    device_id: 'thief-device-000000001',
    code,
  });
  assert.equal(thief.body.error?.code, 'code_expired');
  assert.equal(env.world.kidSessions.get(IDS.kid2)?.device_id, await deviceKey(NEW_DEVICE));
});

Deno.test('register-session: only the newest code works', async () => {
  const env = setup();
  const first = await appCode(env);
  advance(env, 1000);
  const second = await appCode(env);
  if (first !== second) {
    assert.equal(
      (await call(spec, env, kid2, { device_id: NEW_DEVICE, code: first })).body.error?.code,
      'code_invalid',
    );
  }
  assert.equal(
    (await call(spec, env, kid2, { device_id: NEW_DEVICE, code: second })).body.data?.status,
    'registered',
  );
});

Deno.test('register-session: a code made for another kid does not work', async () => {
  const env = setup();
  const kid1Code = await appCode(env, IDS.kid1);
  const res = await call(spec, env, kid2, { device_id: NEW_DEVICE, code: kid1Code });
  assert.equal(res.body.error?.code, 'code_expired', 'kid2 has no code of its own');
  assert.equal(env.world.kidSessions.has(IDS.kid2), false);
});

Deno.test(
  'register-session: refuses a code together with send_whatsapp, and malformed codes',
  async () => {
    const env = setup();
    for (const body of [
      { device_id: NEW_DEVICE, code: '123456', send_whatsapp: true },
      { device_id: NEW_DEVICE, code: '12345' },
      { device_id: 'short' },
    ]) {
      assert.equal((await call(spec, env, kid2, body)).body.error?.code, 'bad_request');
    }
  },
);

Deno.test(
  'register-session: with Turnstile on, a WhatsApp request needs a valid pass',
  async () => {
    const env = setup({ captcha: true });
    const none = await call(spec, env, kid2, { device_id: NEW_DEVICE, send_whatsapp: true });
    assert.equal(none.status, 400);
    assert.equal(none.body.error?.code, 'captcha_failed');
    const bad = await call(spec, env, kid2, {
      device_id: NEW_DEVICE,
      send_whatsapp: true,
      captcha_token: 'a used pass',
    });
    assert.equal(bad.body.error?.code, 'captcha_failed');
    assert.deepEqual(env.whatsapp.sent, []);
    const good = await call(spec, env, kid2, {
      device_id: NEW_DEVICE,
      send_whatsapp: true,
      captcha_token: 'test pass token',
    });
    assert.equal(good.body.data?.sent_to, '+20 ••• ••• 4821');
    assert.equal(env.whatsapp.sent.length, 1);
  },
);

Deno.test('register-session: with Turnstile off, no pass is needed', async () => {
  const env = setup();
  const res = await call(spec, env, kid2, { device_id: NEW_DEVICE, send_whatsapp: true });
  assert.equal(res.body.data?.status, 'code_required');
  assert.equal(env.captcha.seen.length, 0);
});

Deno.test('register-session: an oversized pass is refused before any check', async () => {
  const env = setup({ captcha: true });
  const res = await call(spec, env, kid2, {
    device_id: NEW_DEVICE,
    send_whatsapp: true,
    captcha_token: 'x'.repeat(3000),
  });
  assert.equal(res.body.error?.code, 'bad_request');
  assert.equal(env.captcha.seen.length, 0);
});
