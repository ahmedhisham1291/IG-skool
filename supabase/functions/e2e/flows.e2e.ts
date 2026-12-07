// The sign-in flows end to end on the local stack (W24): sign-up to a strong session, sign-in
// with each second step, a kid on a new device, an admin reset of a lost second step, and a
// teacher invite whose link leads to the web panel's set-password page.
import assert from 'node:assert/strict';
import {
  aal,
  ageFactor,
  addTotp,
  addWhatsapp,
  admin,
  anonClient,
  callFn,
  captchaToken,
  emailCode,
  kidSignIn,
  latestMail,
  latestSms,
  makeUser,
  NUMBERS,
  PASSWORD,
  sql,
  strong,
  testEmail,
  totp,
  unique,
} from './helpers.ts';

Deno.test('sign-up: email code, WhatsApp number, then a strong session', async () => {
  const email = testEmail('newparent');
  const client = anonClient();
  const signUp = await client.auth.signUp({ email, password: PASSWORD, options: { captchaToken } });
  assert.equal(signUp.error, null);
  assert.equal(signUp.data.session, null, 'no session before the email is confirmed');

  const verified = await client.auth.verifyOtp({
    email,
    token: await emailCode(email, /confirmation code/i),
    type: 'email',
  });
  assert.equal(verified.error, null);
  assert.equal(await aal(client), 'aal1');
  assert.equal(await strong(client), false, 'a first-step session is weak');
  const { data: weakRows } = await client.from('app_settings').select('key').eq('is_public', false);
  assert.deepEqual(weakRows, []);

  await addWhatsapp(client, NUMBERS.signUp);
  assert.equal(await aal(client), 'aal2');
  assert.equal(await strong(client), true, 'the WhatsApp code makes the session strong');
  const { data: profile } = await client.from('profiles').select('role').single();
  assert.equal(profile?.role, 'parent');
});

Deno.test('sign-in: the authenticator app as second step', async () => {
  const teacher = await makeUser('teacher');
  const { secret } = await addTotp(teacher.client);
  await teacher.client.auth.signOut({ scope: 'local' });

  const again = await makeUserSession(teacher.email);
  assert.equal(await aal(again), 'aal1');
  assert.equal(await strong(again), false);
  const factors = await again.auth.mfa.listFactors();
  const factor = factors.data?.totp[0];
  assert.ok(factor);
  // The code of the window just used at enrolment may be refused as reused: use the next one.
  const verified = await again.auth.mfa.challengeAndVerify({
    factorId: factor.id,
    code: await totp(secret, Date.now() + 30_000),
  });
  assert.equal(verified.error, null);
  assert.equal(await strong(again), true);
});

Deno.test('sign-in: WhatsApp as second step', async () => {
  const parent = await makeUser('parent');
  const factorId = await addWhatsapp(parent.client, NUMBERS.signIn);
  await parent.client.auth.signOut({ scope: 'local' });
  await ageFactor(factorId);

  const again = await makeUserSession(parent.email);
  const challenge = await again.auth.mfa.challenge({ factorId, channel: 'whatsapp' });
  assert.equal(challenge.error, null);
  const verified = await again.auth.mfa.verify({
    factorId,
    challengeId: challenge.data!.id,
    code: await latestSms(NUMBERS.signIn),
  });
  assert.equal(verified.error, null);
  assert.equal(await strong(again), true);
});

Deno.test('kid: a new device needs the parent code, and the old device is signed out', async () => {
  const parent = await makeUser('parent');
  await addTotp(parent.client);
  const username = unique('kid');
  const created = await callFn(parent.client, 'create-kid', {
    first_name: 'Omar',
    username,
    password: PASSWORD,
    consent_text_version: '2026-12',
  });
  assert.equal(created.status, 200, JSON.stringify(created.body));
  const kidId = String((created.body.data?.kid as { id: string }).id);

  // First device.
  const first = await kidSignIn(username);
  assert.equal(first.error, null);
  assert.equal(await strong(first.client), false, 'a new kid session is weak');
  const deviceA = 'device-a-e2e-0000000001';
  const ask = await callFn(first.client, 'register-session', { device_id: deviceA });
  assert.equal(ask.body.data?.status, 'code_required', JSON.stringify(ask.body));
  const code = await callFn(parent.client, 'device-code', { kid_id: kidId });
  assert.equal(code.status, 200, JSON.stringify(code.body));
  const done = await callFn(first.client, 'register-session', {
    device_id: deviceA,
    code: code.body.data?.code,
  });
  assert.equal(done.body.data?.status, 'registered');
  assert.equal(await strong(first.client), true);

  // A second device: weak until the parent's code, then the first is signed out.
  const second = await kidSignIn(username);
  const deviceB = 'device-b-e2e-0000000002';
  assert.equal(
    (await callFn(second.client, 'register-session', { device_id: deviceB })).body.data?.status,
    'code_required',
  );
  const code2 = await callFn(parent.client, 'device-code', { kid_id: kidId });
  const moved = await callFn(second.client, 'register-session', {
    device_id: deviceB,
    code: code2.body.data?.code,
  });
  assert.equal(moved.body.data?.status, 'registered');
  assert.equal(await strong(second.client), true);
  assert.equal(await strong(first.client), false, 'the older device lost its session');
  const refreshed = await first.client.auth.refreshSession();
  assert.notEqual(refreshed.error, null, 'the older device cannot refresh either');
});

Deno.test('admin reset: a lost second step is removed, audited and enrolled again', async () => {
  const adminUser = await makeUser('admin');
  await addTotp(adminUser.client);
  const parent = await makeUser('parent');
  await addTotp(parent.client);

  const weakAdmin = await makeUserSession(adminUser.email);
  const refused = await callFn(weakAdmin, 'reset-two-step', { user_id: parent.id });
  assert.equal(refused.body.error?.code, 'weak_session', 'an admin needs a strong session');

  const reset = await callFn(adminUser.client, 'reset-two-step', { user_id: parent.id });
  assert.equal(reset.status, 200, JSON.stringify(reset.body));
  const factors = await admin.auth.admin.mfa.listFactors({ userId: parent.id });
  assert.equal(factors.data?.factors.length, 0);
  const audit = await sql(
    `select count(*) from public.audit_log where action = 'user.reset_two_step' and entity_id = '${parent.id}'`,
  );
  assert.equal(audit, '1');

  const back = await makeUserSession(parent.email);
  assert.equal(await strong(back), false, 'without a second step the session stays weak');
  await addTotp(back);
  assert.equal(await strong(back), true);
});

Deno.test('invite: the email links to the panel set-password page with a token hash', async () => {
  const adminUser = await makeUser('admin');
  await addTotp(adminUser.client);
  const email = testEmail('invited');
  const invited = await callFn(adminUser.client, 'invite-teacher', {
    email,
    display_name: 'Mona',
  });
  assert.equal(invited.status, 200, JSON.stringify(invited.body));
  const body = await latestMail(email, /invited/i);
  const link = /href="([^"]+)"/.exec(body)?.[1]?.replaceAll('&amp;', '&');
  assert.ok(link, 'the invite has a link');
  const url = new globalThis.URL(link);
  assert.equal(url.pathname, '/auth/confirm');
  assert.equal(url.searchParams.get('type'), 'invite');
  assert.match(url.searchParams.get('token_hash') ?? '', /^[0-9a-f]{20,}$/i);

  // The token hash starts a first-step session, as the panel's /auth/confirm does.
  const client = anonClient();
  const confirmed = await client.auth.verifyOtp({
    type: 'invite',
    token_hash: url.searchParams.get('token_hash')!,
  });
  assert.equal(confirmed.error, null);
  assert.equal(confirmed.data.user?.email, email);
});

/** A fresh first-step session for an existing user. */
async function makeUserSession(email: string) {
  const client = anonClient();
  const res = await client.auth.signInWithPassword({
    email,
    password: PASSWORD,
    options: { captchaToken },
  });
  assert.equal(res.error, null);
  return client;
}
