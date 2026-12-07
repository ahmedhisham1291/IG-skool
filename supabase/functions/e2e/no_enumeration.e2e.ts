// Answers never reveal whether an email, a username or a number is registered (CLAUDE.md,
// "Accounts and sign-in"). Each pair asks the same thing about a registered and an unknown
// account and compares the whole answer.
import assert from 'node:assert/strict';
import {
  addTotp,
  addWhatsapp,
  anonClient,
  callFn,
  captchaToken,
  clearSendLimits,
  kidCode,
  kidCodeSignIn,
  makeKid,
  makeUser,
  NUMBERS,
  PASSWORD,
  rawAuth,
  sql,
  testEmail,
  unique,
  wrongKidCode,
} from './helpers.ts';
import { kidAuthEmail } from '@ig-skool/shared';

Deno.test(
  'sign-in: a registered email with a wrong password answers like an unknown email',
  async () => {
    const parent = await makeUser('parent', 'enumsignin');
    const known = await rawAuth('/token?grant_type=password', {
      email: parent.email,
      password: 'not the password at all',
    });
    const unknown = await rawAuth('/token?grant_type=password', {
      email: testEmail('nobody'),
      password: 'not the password at all',
    });
    assert.deepEqual(known, unknown);
  },
);

Deno.test('kid codes: a used, replaced or unknown code answers the same', async () => {
  const { parent, kidId } = await makeKid('enumkid');
  const used = await kidCode(parent, kidId);
  assert.equal((await kidCodeSignIn(used, 'device-enum-e2e-00000001')).answer.status, 200);
  const replaced = await kidCode(parent, kidId);
  await kidCode(parent, kidId);
  const answers = [
    await kidCodeSignIn(used, 'device-enum-e2e-00000002'),
    await kidCodeSignIn(replaced, 'device-enum-e2e-00000003'),
    await kidCodeSignIn(wrongKidCode(replaced), 'device-enum-e2e-00000004'),
  ].map((r) => r.answer);
  for (const answer of answers) {
    assert.deepEqual(answer, {
      status: 422,
      body: { error: { code: 'code_invalid', message: 'code_invalid' } },
    });
  }
});

Deno.test('kid accounts: the public Auth API gives an attacker no kid session', async () => {
  const { kidId, username } = await makeKid('enumapi');
  const email = kidAuthEmail(username);
  const known = await rawAuth('/token?grant_type=password', {
    email,
    password: 'not the password at all',
  });
  const unknown = await rawAuth('/token?grant_type=password', {
    email: kidAuthEmail(unique('nokid')),
    password: 'not the password at all',
  });
  assert.deepEqual(known, unknown, 'password sign-in: like an unknown account');
  // A magic link, an email code or a recovery code would go to the internal address, which no
  // one can receive (.invalid never resolves); none of them makes a session.
  await rawAuth('/otp', { email, create_user: false });
  await rawAuth('/recover', { email });
  assert.equal(await sql(`select count(*) from auth.sessions where user_id = '${kidId}'`), '0');
  // A kid's address or password cannot be changed to open another way in.
  const { parent, kidId: otherKid } = await makeKid('enumown');
  const signedIn = await kidCodeSignIn(await kidCode(parent, otherKid), 'device-enum-e2e-00000005');
  const change = await signedIn.client.auth.updateUser({ email: testEmail('kidtakeover') });
  assert.notEqual(change.error, null, 'the address stays');
  await signedIn.client.auth.updateUser({ password: 'a long kid chosen phrase' });
  assert.equal(await sql(`select encrypted_password from auth.users where id = '${otherKid}'`), '');
});

Deno.test('password reset: the same answer for a registered and an unknown email', async () => {
  const parent = await makeUser('parent', 'enumreset');
  const known = await rawAuth('/recover', { email: parent.email });
  const unknown = await rawAuth('/recover', { email: testEmail('nobody') });
  assert.deepEqual(known, unknown);
  assert.equal(known.status, 200);
});

Deno.test('email code request: the same answer for a registered and an unknown email', async () => {
  const parent = await makeUser('parent', 'enumresend');
  const known = await rawAuth('/resend', { type: 'signup', email: parent.email });
  const unknown = await rawAuth('/resend', { type: 'signup', email: testEmail('nobody') });
  assert.deepEqual(known, unknown);
  assert.equal(known.status, 200);
});

Deno.test('sign-up: a registered email gets the same answer as a new one', async () => {
  const parent = await makeUser('parent', 'enumsignup');
  const fresh = anonClient();
  const known = await fresh.auth.signUp({
    email: parent.email,
    password: PASSWORD,
    options: { captchaToken },
  });
  const unknown = await anonClient().auth.signUp({
    email: testEmail('newcomer'),
    password: PASSWORD,
    options: { captchaToken },
  });
  // What the apps read: no error, no session, "check your email" in both cases.
  assert.equal(known.error, null);
  assert.equal(unknown.error, null);
  assert.equal(known.data.session, null);
  assert.equal(unknown.data.session, null);
  assert.equal(known.data.user?.email, parent.email);
});

Deno.test('WhatsApp number: a number used by another account can still be added', async () => {
  const first = await makeUser('parent', 'enumphone');
  await addTotp(first.client);
  await addWhatsapp(first.client, NUMBERS.enumeration);
  const second = await makeUser('parent', 'enumphone');
  await addTotp(second.client);
  // Setting up the same number answers like any new number: nothing tells it is taken.
  await clearSendLimits();
  const started = await callFn(second.client, 'two-step-whatsapp', {
    action: 'start',
    phone: NUMBERS.enumeration,
    turnstile_token: captchaToken,
  });
  assert.equal(started.status, 200, JSON.stringify(started.body));
});
