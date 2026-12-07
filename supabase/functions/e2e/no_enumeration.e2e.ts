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
  makeUser,
  NUMBERS,
  PASSWORD,
  rawAuth,
  testEmail,
  unique,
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

Deno.test(
  'kid sign-in: a taken username with a wrong password answers like an unknown one',
  async () => {
    const parent = await makeUser('parent', 'enumkid');
    await addTotp(parent.client);
    const username = unique('kidenum');
    await callFn(parent.client, 'create-kid', {
      first_name: 'Sara',
      username,
      password: PASSWORD,
      consent_text_version: '2026-12',
    });
    const known = await rawAuth('/token?grant_type=password', {
      email: kidAuthEmail(username),
      password: 'not the password at all',
    });
    const unknown = await rawAuth('/token?grant_type=password', {
      email: kidAuthEmail(unique('nokid')),
      password: 'not the password at all',
    });
    assert.deepEqual(known, unknown);
  },
);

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
  // Enrolling the same number answers like any new number: nothing tells it is taken.
  const enrolled = await second.client.auth.mfa.enroll({
    factorType: 'phone',
    phone: NUMBERS.enumeration,
  });
  assert.equal(enrolled.error, null);
});
