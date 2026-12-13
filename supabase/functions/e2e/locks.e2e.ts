// The locks and limits on every code and password endpoint, proved against the real stack.
import assert from 'node:assert/strict';
import {
  addTotp,
  addWhatsapp,
  anonClient,
  callFn,
  captchaToken,
  clearSendLimits,
  emailCode,
  kidCode,
  kidCodeSignIn,
  makeKid,
  makeUser,
  NUMBERS,
  PASSWORD,
  rawAuth,
  sendWhatsapp,
  sql,
  strong,
  testEmail,
  totp,
  verifyStep,
  WHATSAPP_CODE,
  wrongCode,
  wrongKidCode,
  kidEmail,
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

Deno.test('password: a completed reset by email lifts the lock at once', async () => {
  const parent = await makeUser('parent', 'resetlock');
  for (let i = 0; i < 10; i++) await passwordSignIn(parent.email, `a wrong password phrase ${i}`);
  assert.equal((await passwordSignIn(parent.email, PASSWORD)).status, 400, 'locked');

  const recover = await rawAuth('/recover', { email: parent.email });
  assert.equal(recover.status, 200);
  const owner = anonClient();
  const opened = await owner.auth.verifyOtp({
    email: parent.email,
    token: await emailCode(parent.email, /password reset code/i),
    type: 'recovery',
  });
  assert.equal(opened.error, null);
  const fresh = 'a fresh harbour lantern phrase';
  assert.equal((await owner.auth.updateUser({ password: fresh })).error, null);
  const back = await passwordSignIn(parent.email, fresh);
  assert.equal(back.status, 200, 'the mailbox owner signs in right after the reset');
});

Deno.test('second step: 5 wrong codes lock the method and sign the session out', async () => {
  const teacher = await makeUser('teacher');
  const { secret } = await addTotp(teacher.client);
  const again = anonClient();
  await again.auth.signInWithPassword({
    email: teacher.email,
    password: PASSWORD,
    options: { captchaToken },
  });
  const right = await totp(secret, Date.now() + 30_000);
  for (let i = 0; i < 4; i++) {
    const res = await verifyStep(again, 'totp', wrongCode(right));
    assert.equal(res.body.error?.code, 'code_invalid');
  }
  const fifth = await verifyStep(again, 'totp', wrongCode(right));
  assert.equal(fifth.body.error?.code, 'code_locked');
  assert.equal(fifth.status, 423);
  const refresh = await again.auth.refreshSession();
  assert.notEqual(refresh.error, null, 'the session was signed out');

  const third = anonClient();
  await third.auth.signInWithPassword({
    email: teacher.email,
    password: PASSWORD,
    options: { captchaToken },
  });
  const locked = await verifyStep(third, 'totp', right);
  assert.equal(locked.body.error?.code, 'code_locked', 'even the right code for 10 minutes');
  assert.equal(await strong(third), false);
  assert.equal(await strong(teacher.client), true, 'other sessions are not touched');
});

Deno.test('WhatsApp: one code a minute per number, and its own lock', async () => {
  const parent = await makeUser('parent');
  await addWhatsapp(parent.client, NUMBERS.locks);
  await clearSendLimits();
  const first = await sendWhatsapp(parent.client);
  assert.equal(first.status, 200, JSON.stringify(first.body));
  const second = await sendWhatsapp(parent.client);
  assert.equal(second.status, 429);
  assert.equal(second.body.error?.code, 'rate_limited');
  // Wrong codes on WhatsApp lock WhatsApp; a right one still works before the lock.
  const wrong = await verifyStep(parent.client, 'whatsapp', wrongCode(WHATSAPP_CODE));
  assert.equal(wrong.body.error?.code, 'code_invalid');
  const right = await verifyStep(parent.client, 'whatsapp', WHATSAPP_CODE);
  assert.equal(right.status, 200);
});

Deno.test('kid codes: 3 in 15 minutes per kid, 5 wrong tries per device id', async () => {
  const { parent, kidId } = await makeKid('kidlock');
  const codes: string[] = [];
  for (let i = 0; i < 3; i++) codes.push(await kidCode(parent, kidId));
  const fourth = await callFn(parent.client, 'device-code', { kid_id: kidId });
  assert.equal(fourth.status, 429);
  assert.equal(fourth.body.error?.code, 'rate_limited');

  const newest = codes[2]!;
  const device = 'device-lock-e2e-000000001';
  for (let i = 0; i < 5; i++) {
    const res = await kidCodeSignIn(wrongKidCode(newest), device);
    assert.equal(res.answer.body.error?.code, 'code_invalid');
  }
  const blocked = await kidCodeSignIn(newest, device);
  assert.equal(blocked.answer.body.error?.code, 'rate_limited', 'the device must wait');

  const other = await kidCodeSignIn(newest, 'device-lock-e2e-000000002');
  assert.equal(other.answer.status, 200, JSON.stringify(other.answer.body));
  assert.equal(await strong(other.client), true);

  // A kid has no password: password sign-in fails, even with the old shared one.
  const password = await passwordSignIn(await kidEmail(kidId), PASSWORD);
  assert.equal(password.status, 400);
  assert.equal(await sql(`select encrypted_password from auth.users where id = '${kidId}'`), '');
});
