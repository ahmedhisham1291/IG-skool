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
  emailCodeCall,
  makeUser,
  NUMBERS,
  PASSWORD,
  rawAuth,
  sql,
  testEmail,
  WHATSAPP_CODE,
  unique,
  wrongKidCode,
  kidEmail,
} from './helpers.ts';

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
  const email = await kidEmail(kidId);
  // W29: the address is random, so a username names no Auth account.
  assert.match(email, /^kid-[0-9a-f]{32}@kids\.igskool\.invalid$/);
  assert.ok(!email.includes(username));
  const guessed = `${username}@kids.igskool.invalid`;
  const known = await rawAuth('/token?grant_type=password', {
    email,
    password: 'not the password at all',
  });
  const unknown = await rawAuth('/token?grant_type=password', {
    email: `kid-${'0'.repeat(32)}@kids.igskool.invalid`,
    password: 'not the password at all',
  });
  assert.deepEqual(known, unknown, 'password sign-in: like an unknown account');
  // An email code or a recovery code for the username's address reaches no account, so there
  // is no code to guess on /verify; both answer like any unknown address.
  const otpGuessed = await rawAuth('/otp', { email: guessed, create_user: false });
  const otpNobody = await rawAuth('/otp', {
    email: `${unique('nokid')}@kids.igskool.invalid`,
    create_user: false,
  });
  assert.deepEqual(otpGuessed, otpNobody, '/otp does not tell a username exists');
  await rawAuth('/recover', { email: guessed });
  assert.equal(
    await sql(`select count(*) from auth.users where email = '${guessed}'`),
    '0',
    'and creates no account',
  );
  assert.equal(await sql(`select count(*) from auth.sessions where user_id = '${kidId}'`), '0');
  // Nobody takes a kid-style address by signing up.
  const squat = await rawAuth('/signup', { email: guessed, password: PASSWORD });
  assert.ok(squat.status >= 400, `sign-up with a kid address: ${squat.status}`);
  assert.equal(await sql(`select count(*) from auth.users where email = '${guessed}'`), '0');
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

Deno.test('email codes: a registered and an unknown address answer and lock the same', async () => {
  const parent = await makeUser('parent', 'enumcode');
  const walk = async (email: string, purpose: 'sign_up' | 'reset') => {
    await sql(`delete from public.rate_limits where key like 'email-code-send:%'`);
    await sql('delete from public.email_codes');
    const started = Date.now();
    const answers = [await emailCodeCall('start', purpose, email)];
    const took = Date.now() - started;
    for (let i = 0; i < 3; i++)
      answers.push(await emailCodeCall('check', purpose, email, '000000'));
    return { answers, took };
  };
  for (const purpose of ['sign_up', 'reset'] as const) {
    const known = await walk(parent.email, purpose);
    const unknown = await walk(testEmail('nobody'), purpose);
    assert.deepEqual(known.answers, unknown.answers);
    assert.equal(known.answers.at(-1)?.body.error?.code, 'email_code_locked');
    assert.ok(Math.min(known.took, unknown.took) >= 1500, 'both take the same least time');
  }
});

/** The answer with every value replaced by its type: ids, times and the address always differ. */
function shapeOf(answer: unknown): unknown {
  if (Array.isArray(answer)) return answer.map(shapeOf);
  if (answer === null || typeof answer !== 'object') return typeof answer;
  return Object.fromEntries(
    Object.entries(answer)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => [key, shapeOf(value)]),
  );
}

// Everything the apps read or show is the same. In the raw answer of Auth's public endpoint
// Supabase leaves two fields empty for an address that is registered and confirmed, and no setting
// changes that: an open gap (docs/adr/0123, docs/THREAT_MODEL.md). They are named here, so that
// this test fails when Supabase closes it or adds a third.
const KNOWN_DIFFERENCES = ['identities', 'user_metadata'];

Deno.test('sign-up: a second sign-up with the same email looks like the first', async () => {
  const email = testEmail('twice');
  const signUp = () => rawAuth('/signup', { email, password: PASSWORD });
  const first = await signUp();
  // The address is registered and confirmed now, as a real parent's is.
  await sql(`update auth.users set email_confirmed_at = now() where email = '${email}'`);
  const second = await signUp();
  assert.equal(first.status, 200, JSON.stringify(first.body));
  assert.equal(second.status, first.status);
  const [one, two] = [first.body, second.body].map(
    (body) => shapeOf(body) as Record<string, unknown>,
  );
  const keys = [...new Set([...Object.keys(one!), ...Object.keys(two!)])].sort();
  const different = keys.filter((k) => JSON.stringify(one![k]) !== JSON.stringify(two![k]));
  assert.deepEqual(different, KNOWN_DIFFERENCES);
});

Deno.test(
  'WhatsApp number: a number of another account is refused only after its code',
  async () => {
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
    // Only the code from the phone itself brings the answer (docs/adr/0123).
    const confirm = (code: string) =>
      callFn(second.client, 'two-step-whatsapp', { action: 'confirm', code });
    assert.equal((await confirm('000000')).status, 422);
    const taken = await confirm(WHATSAPP_CODE);
    assert.equal(taken.status, 409, JSON.stringify(taken.body));
  },
);
