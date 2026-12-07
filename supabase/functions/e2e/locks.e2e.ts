// The locks and limits on every code and password endpoint, proved against the real stack.
import assert from 'node:assert/strict';
import {
  addTotp,
  ageFactor,
  addWhatsapp,
  anonClient,
  callFn,
  captchaToken,
  kidSignIn,
  makeUser,
  NUMBERS,
  PASSWORD,
  rawAuth,
  strong,
  testEmail,
  totp,
  unique,
  wrongCode,
} from './helpers.ts';

const passwordSignIn = (email: string, password: string) =>
  rawAuth('/token?grant_type=password', { email, password });

Deno.test('password: 10 wrong tries lock the account for 15 minutes, silently', async () => {
  const parent = await makeUser('parent');
  const unknown = await passwordSignIn(testEmail('nobody'), 'a wrong password phrase');
  for (let i = 0; i < 10; i++) {
    const wrong = await passwordSignIn(parent.email, `a wrong password phrase ${i}`);
    assert.equal(wrong.status, 400);
  }
  const locked = await passwordSignIn(parent.email, PASSWORD);
  assert.deepEqual(locked, unknown, 'a locked account answers exactly like an unknown email');
  assert.equal((unknown.body as { error_code?: string }).error_code, 'invalid_credentials');
});

Deno.test('second step: 5 wrong codes lock the factor and sign the user out', async () => {
  const teacher = await makeUser('teacher');
  const { factorId, secret } = await addTotp(teacher.client);
  const again = anonClient();
  await again.auth.signInWithPassword({
    email: teacher.email,
    password: PASSWORD,
    options: { captchaToken },
  });
  const right = await totp(secret, Date.now() + 30_000);
  for (let i = 0; i < 5; i++) {
    const res = await again.auth.mfa.challengeAndVerify({ factorId, code: wrongCode(right) });
    assert.equal(res.error?.code, 'mfa_verification_failed');
  }
  const refused = await again.auth.mfa.challengeAndVerify({ factorId, code: right });
  assert.equal(refused.error?.code, 'mfa_verification_rejected');
  assert.equal(refused.error?.status, 403);
  const refresh = await teacher.client.auth.refreshSession();
  assert.notEqual(refresh.error, null, 'every session of the user was signed out');
});

Deno.test('WhatsApp: one code a minute per number', async () => {
  const parent = await makeUser('parent');
  const factorId = await addWhatsapp(parent.client, NUMBERS.locks);
  await ageFactor(factorId);
  const first = await parent.client.auth.mfa.challenge({ factorId, channel: 'whatsapp' });
  assert.equal(first.error, null);
  const second = await parent.client.auth.mfa.challenge({ factorId, channel: 'whatsapp' });
  assert.equal(second.error?.status, 429);
});

Deno.test('kid device codes: 3 sends in 15 minutes, and 5 wrong tries lock the code', async () => {
  const parent = await makeUser('parent');
  await addTotp(parent.client);
  const username = unique('kidlock');
  const created = await callFn(parent.client, 'create-kid', {
    first_name: 'Laila',
    username,
    password: PASSWORD,
    consent_text_version: '2026-12',
  });
  const kidId = String((created.body.data?.kid as { id: string }).id);
  const kid = await kidSignIn(username);
  const device = 'device-lock-e2e-000000001';

  const codes: string[] = [];
  for (let i = 0; i < 3; i++) {
    const res = await callFn(parent.client, 'device-code', { kid_id: kidId });
    assert.equal(res.status, 200, JSON.stringify(res.body));
    codes.push(String(res.body.data?.code));
  }
  const fourth = await callFn(parent.client, 'device-code', { kid_id: kidId });
  assert.equal(fourth.status, 429);
  assert.equal(fourth.body.error?.code, 'rate_limited');

  const newest = codes[2]!;
  for (let i = 0; i < 4; i++) {
    const res = await callFn(kid.client, 'register-session', {
      device_id: device,
      code: wrongCode(newest),
    });
    assert.equal(res.body.error?.code, 'code_invalid');
  }
  const fifth = await callFn(kid.client, 'register-session', {
    device_id: device,
    code: wrongCode(newest),
  });
  assert.equal(fifth.body.error?.code, 'code_locked');
  const right = await callFn(kid.client, 'register-session', { device_id: device, code: newest });
  assert.equal(right.body.error?.code, 'code_locked', 'the right code no longer works');
  assert.equal(await strong(kid.client), false);
});
