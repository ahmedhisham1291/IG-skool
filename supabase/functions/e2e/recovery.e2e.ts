// A parent signs in by email or WhatsApp number and recovers the account by either
// (docs/adr/0130), against real Auth: the password grant, the admin password change, the session a
// code by email starts, and the notices of the database.
import assert from 'node:assert/strict';
import {
  addWhatsapp,
  anonClient,
  callFn,
  captchaToken,
  clearSendLimits,
  emailCode,
  makeUser,
  NUMBERS,
  PASSWORD,
  sendWhatsapp,
  sql,
  strong,
  verifyStep,
  WHATSAPP_CODE,
  wrongCode,
} from './helpers.ts';

const NEW_PASSWORD = 'Amber kite over the delta 2093!';
const pass = captchaToken ? { turnstile_token: captchaToken } : {};

/** A signed-in client for the tokens phone-sign-in answered. */
async function byNumber(phone: string, password: string) {
  const answer = await callFn(anonClient(), 'phone-sign-in', { phone, password, ...pass });
  const client = anonClient();
  const data = answer.body.data as { access_token: string; refresh_token: string } | undefined;
  if (data) assert.equal((await client.auth.setSession(data)).error, null);
  return { answer, client };
}

const reset = (body: Record<string, unknown>) => callFn(anonClient(), 'whatsapp-reset', body);

Deno.test('a parent without the email comes back by WhatsApp alone', async () => {
  const parent = await makeUser('parent', 'lostmail');
  await clearSendLimits();
  await addWhatsapp(parent.client, NUMBERS.recovery);

  // The number and the password of the account; an unknown number reads like a wrong password.
  const signedIn = await byNumber(NUMBERS.recovery, PASSWORD);
  assert.equal(signedIn.answer.status, 200, JSON.stringify(signedIn.answer.body));
  assert.equal(await strong(signedIn.client), false, 'the second step still follows');
  const wrong = await byNumber(NUMBERS.recovery, 'not the password at all');
  const unknown = await byNumber(NUMBERS.unknown, 'not the password at all');
  assert.deepEqual(wrong.answer, unknown.answer);
  assert.equal(wrong.answer.body.error?.code, 'credentials_wrong');

  await clearSendLimits();
  const started = await reset({ action: 'start', phone: NUMBERS.recovery, ...pass });
  assert.deepEqual(started, await reset({ action: 'start', phone: NUMBERS.unknown, ...pass }));
  assert.equal(started.status, 200, JSON.stringify(started.body));
  const code = (phone: string, value: string) => reset({ action: 'verify', phone, code: value });
  assert.deepEqual(
    await code(NUMBERS.recovery, wrongCode(WHATSAPP_CODE)),
    await code(NUMBERS.unknown, WHATSAPP_CODE),
  );
  const proven = await code(NUMBERS.recovery, WHATSAPP_CODE);
  const ticket = proven.body.data?.ticket;
  // The function refuses a weak password before Auth sees it.
  const easy = await reset({ action: 'finish', ticket, password: 'Summer sunshine!' });
  assert.equal(easy.body.error?.code, 'password_weak');
  const done = await reset({ action: 'finish', ticket, password: NEW_PASSWORD });
  assert.equal(done.status, 200, JSON.stringify(done.body));

  assert.equal(await sql(`select count(*) from auth.sessions where user_id = '${parent.id}'`), '0');
  assert.equal(
    await sql(
      `select count(*) from public.notification_events e join public.audit_log a on a.id = e.entity_id
       where e.kind = 'password_changed' and a.entity_id = '${parent.id}'`,
    ),
    '1',
    'the parent is told',
  );
  assert.equal((await byNumber(NUMBERS.recovery, PASSWORD)).answer.status, 422, 'the old password');
  const back = await byNumber(NUMBERS.recovery, NEW_PASSWORD);
  await clearSendLimits();
  assert.equal((await sendWhatsapp(back.client)).status, 200);
  assert.equal((await verifyStep(back.client, 'whatsapp', WHATSAPP_CODE)).status, 200);
  assert.equal(await strong(back.client), true);
});

Deno.test('a parent without the phone comes back by email and proves a new number', async () => {
  const parent = await makeUser('parent', 'lostphone');
  await clearSendLimits();
  await addWhatsapp(parent.client, NUMBERS.reset);

  // A password alone does not open the way.
  const password = await byNumber(NUMBERS.reset, PASSWORD);
  const refused = await callFn(password.client, 'two-step-whatsapp', {
    action: 'start',
    phone: NUMBERS.recoveryNew,
    ...pass,
  });
  assert.equal(refused.body.error?.code, 'weak_session');

  const client = anonClient();
  await client.auth.resetPasswordForEmail(parent.email, { captchaToken });
  const verified = await client.auth.verifyOtp({
    email: parent.email,
    token: await emailCode(parent.email, /password reset/i),
    type: 'recovery',
  });
  assert.equal(verified.error, null);
  assert.equal((await client.auth.updateUser({ password: NEW_PASSWORD })).error, null);
  const state = await callFn(client, 'two-step-state', {});
  assert.equal(state.body.data?.can_replace_number, true);
  await clearSendLimits();
  await addWhatsapp(client, NUMBERS.recoveryNew);
  assert.equal(await strong(client), true);
  assert.equal((await byNumber(NUMBERS.reset, NEW_PASSWORD)).answer.status, 422, 'the lost number');
  assert.equal((await byNumber(NUMBERS.recoveryNew, NEW_PASSWORD)).answer.status, 200);
});
