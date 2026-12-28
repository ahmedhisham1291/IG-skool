// The lock on email codes (docs/adr/0136) against the real Auth server, with the public key only:
// what our function refuses, no direct call to Auth may give.
import assert from 'node:assert/strict';
import {
  admin,
  anonClient,
  askEmailCode,
  callFn,
  captchaToken,
  emailCodeCall,
  enterEmailCode,
  latestMail,
  makeUser,
  PASSWORD,
  rawAuth,
  sql,
  strong,
  testEmail,
  wrongCode,
} from './helpers.ts';

/** Every kind of code Auth's own endpoint takes for an address. */
const AUTH_TYPES = ['signup', 'email', 'magiclink', 'recovery', 'invite', 'email_change'];

async function acceptedByAuth(email: string, token: string): Promise<string[]> {
  const accepted: string[] = [];
  for (const type of AUTH_TYPES) {
    const { data, error } = await anonClient().auth.verifyOtp({
      email,
      token,
      type: type as 'email',
      options: { captchaToken },
    });
    if (!error || data.session) accepted.push(type);
  }
  return accepted;
}

async function lock(purpose: 'sign_up' | 'reset', email: string, code: string) {
  const answers = [];
  for (let i = 0; i < 3; i++) {
    answers.push((await emailCodeCall('check', purpose, email, wrongCode(code))).body.error?.code);
  }
  return answers;
}

const confirmed = (email: string) =>
  sql(
    `select count(*) from auth.users where email = '${email}' and email_confirmed_at is not null`,
  );

Deno.test('direct calls: a right code that is locked confirms nothing at Auth either', async () => {
  const email = testEmail('directsignup');
  const code = await askEmailCode('sign_up', email);
  // The way around: the public key alone opens a sign-up of Auth's own for the address.
  const own = await rawAuth('/signup', { email, password: PASSWORD });
  assert.equal(own.status, 200);
  const before = await acceptedByAuth(email, code);
  assert.deepEqual(await lock('sign_up', email, code), [
    'code_invalid',
    'code_invalid',
    'email_code_locked',
  ]);
  const ours = (await emailCodeCall('check', 'sign_up', email, code)).body.error?.code;
  const after = await acceptedByAuth(email, code);
  console.log(`right code during the lock: our function ${ours}; Auth directly accepts [${after}]`);
  assert.equal(ours, 'email_code_locked');
  assert.deepEqual([before, after], [[], []]);
  assert.equal(await confirmed(email), '0', 'the address is not confirmed');
});

Deno.test('direct calls: a locked reset code sets no password through Auth either', async () => {
  const parent = await makeUser('parent', 'directreset');
  const code = await askEmailCode('reset', parent.email);
  const recover = await rawAuth('/recover', { email: parent.email });
  assert.equal(recover.status, 200);
  await lock('reset', parent.email, code);
  const accepted = await acceptedByAuth(parent.email, code);
  console.log(`locked reset code: Auth directly accepts [${accepted}]`);
  assert.deepEqual(accepted, []);
  const still = await rawAuth('/token?grant_type=password', {
    email: parent.email,
    password: PASSWORD,
  });
  assert.equal(still.status, 200, 'the password is unchanged and its sign-in is not locked');
});

Deno.test("Auth's own codes have 10 digits and no email carries one", async () => {
  const parent = await makeUser('parent', 'authcode');
  const made = await admin.auth.admin.generateLink({ type: 'recovery', email: parent.email });
  const digits = made.data.properties?.email_otp ?? '';
  console.log(`Auth's own code: ${digits.length} digits`);
  assert.match(digits, /^\d{10}$/);
  // As if the minute between two emails of Auth had passed.
  await sql(
    `update auth.users set recovery_sent_at = now() - interval '2 minutes' where id = '${parent.id}'`,
  );
  const stranger = testEmail('authmail');
  assert.equal((await rawAuth('/recover', { email: parent.email })).status, 200);
  assert.equal((await rawAuth('/signup', { email: stranger, password: PASSWORD })).status, 200);
  for (const to of [parent.email, stranger]) {
    const mail = await latestMail(to, /no code in this email/i);
    assert.doesNotMatch(mail, /\d{6}|https?:|token/i, 'nothing in it can be used');
  }
});

Deno.test('the lock: no mail and no code for 15 minutes, then only a new code works', async () => {
  const parent = await makeUser('parent', 'lockedcode');
  const old = await askEmailCode('reset', parent.email);
  await lock('reset', parent.email, old);
  await sql(`delete from public.rate_limits where key like 'email-code-send:%'`);
  const refused = await emailCodeCall('start', 'reset', parent.email);
  assert.equal(refused.body.error?.code, 'email_code_locked');
  const left = refused.body.error?.retry_after_s ?? 0;
  assert.ok(left > 840 && left <= 900, `seconds left: ${left}`);
  assert.equal(
    await sql(`select count(*) from public.rate_limits where key like 'email-code-send:%'`),
    '0',
    'nothing was sent or counted as sent',
  );
  assert.equal(
    await sql(
      `select count(*) from public.audit_log where action = 'email_code.locked' and entity_id = '${parent.id}'`,
    ),
    '1',
  );

  // As if the 15 minutes had passed.
  await sql(`update public.email_codes set locked_until = now() where locked_until is not null`);
  const again = await emailCodeCall('check', 'reset', parent.email, old);
  assert.equal(again.body.error?.code, 'code_expired', 'the old code stays dead');
  const fresh = await askEmailCode('reset', parent.email);
  const client = await enterEmailCode('reset', parent.email, fresh);
  const chosen = 'Amber kite over the delta 2093!';
  assert.equal((await client.auth.updateUser({ password: chosen })).error, null);
});

/** The state Auth is in when it confirmed a sign-up and its answer was lost: no password. */
async function confirmedMeanwhile(email: string, role: 'parent' | 'editor'): Promise<string> {
  const { data, error } = await admin.auth.admin.createUser({
    email,
    email_confirm: true,
    app_metadata: { role },
  });
  assert.equal(error, null);
  await sql(`update auth.users set encrypted_password = '' where id = '${data.user!.id}'`);
  return data.user!.id;
}

Deno.test('a sign-up code and a reset code give a confirmed account the same', async () => {
  const chosen = 'Amber kite over the delta 2093!';
  const seen = [];
  for (const purpose of ['sign_up', 'reset'] as const) {
    const parentEmail = testEmail(`same${purpose.slice(0, 4)}`);
    const signUpCode = await askEmailCode('sign_up', parentEmail);
    const id = await confirmedMeanwhile(parentEmail, 'parent');
    const code = purpose === 'sign_up' ? signUpCode : await askEmailCode('reset', parentEmail);
    const client = await enterEmailCode(purpose, parentEmail, code);
    const amr = await sql(
      `select string_agg(c.authentication_method, ',' order by 1) from auth.mfa_amr_claims c
       join auth.sessions s on s.id = c.session_id where s.user_id = '${id}'`,
    );
    const parentStrong = await strong(client);
    const set = (await client.auth.updateUser({ password: chosen })).error;
    const signIn = await rawAuth('/token?grant_type=password', {
      email: parentEmail,
      password: chosen,
    });
    const notices = await sql(
      `select count(*) from public.notification_events e join public.audit_log a on a.id = e.entity_id
       where a.entity_id = '${id}'`,
    );

    // Staff still need the second step, and a disabled account reaches nothing.
    const staffEmail = testEmail(`staff${purpose.slice(0, 4)}`);
    const staffSignUp = await askEmailCode('sign_up', staffEmail);
    const staffId = await confirmedMeanwhile(staffEmail, 'editor');
    const staffCode = purpose === 'sign_up' ? staffSignUp : await askEmailCode('reset', staffEmail);
    const staff = await enterEmailCode(purpose, staffEmail, staffCode);
    const staffStrong = await strong(staff);
    await sql(`update public.profiles set deactivated_at = now() where id = '${id}'`);
    const disabled = await callFn(client, 'parent-session', {
      device_id: 'device-same-as-a-reset-01',
      platform: 'web',
    });
    const role = await sql(`select role from public.profiles where id = '${staffId}'`);
    seen.push({
      amr,
      parentStrong,
      set,
      signIn: signIn.status,
      notices,
      staffStrong,
      role,
      disabled: disabled.body.error?.code,
    });
  }
  console.log(`sign-up code and reset code: ${JSON.stringify(seen)}`);
  assert.deepEqual(seen[0], seen[1]);
  assert.deepEqual(
    [seen[0]!.set, seen[0]!.signIn, seen[0]!.staffStrong, seen[0]!.role],
    [null, 200, false, 'editor'],
  );
  assert.notEqual(seen[0]!.disabled, undefined);
});
