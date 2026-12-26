// The launch (docs/adr/0132): no Twilio variables, and parents have no second step. A parent signs
// up with a code by email, signs in with email and password alone, and has one live session in
// total, on the app or on the website. Staff keep the authenticator app. CI serves the functions
// again without WHATSAPP_MOCK_CODE for this file only (the "WhatsApp off" steps of the e2e job).
import assert from 'node:assert/strict';
import {
  addTotp,
  anonClient,
  callFn,
  captchaToken,
  claimSession,
  emailCode,
  makeUser,
  NUMBERS,
  parentSecondStep,
  PASSWORD,
  sendWhatsapp,
  sql,
  strong,
  testEmail,
  totp,
  verifyStep,
} from './helpers.ts';

const pass = captchaToken ? { turnstile_token: captchaToken } : {};

async function signIn(email: string) {
  const client = anonClient();
  const { error } = await client.auth.signInWithPassword({
    email,
    password: PASSWORD,
    options: { captchaToken },
  });
  assert.equal(error, null);
  return client;
}
const live = (id: string) => sql(`select count(*) from auth.sessions where user_id = '${id}'`);

Deno.test(
  'at launch: a parent signs up by email code and is in, with nothing more asked',
  async () => {
    await parentSecondStep(false);
    const email = testEmail('launchparent');
    const client = anonClient();
    const options = { captchaToken };
    assert.equal((await client.auth.signUp({ email, password: PASSWORD, options })).error, null);
    const early = await anonClient().auth.signInWithPassword({
      email,
      password: PASSWORD,
      options,
    });
    assert.notEqual(early.error, null, 'an unconfirmed email does not sign in');
    const token = await emailCode(email, /confirmation code/i);
    assert.equal((await client.auth.verifyOtp({ email, token, type: 'email' })).error, null);

    assert.equal(await strong(client), false, 'not before the session is the one session');
    const state = await callFn(client, 'two-step-state', {});
    assert.deepEqual(state.body.data, {
      strong: false,
      methods: { whatsapp: null, totp: false },
      can_replace_number: false,
      second_step_required: false,
      can_claim: true,
      whatsapp_available: false,
      totp_available: false,
    });
    assert.equal((await claimSession(client, 'app')).status, 200);
    assert.equal(await strong(client), true);

    // No way by WhatsApp and no authenticator app: refused, not only hidden.
    const refused = async (name: string, body: unknown) =>
      (await callFn(client, name, body)).body.error?.code;
    const phone = NUMBERS.signUp;
    assert.equal(await refused('two-step-app', { action: 'start' }), 'not_configured');
    assert.equal(
      await refused('two-step-whatsapp', { action: 'start', phone, ...pass }),
      'not_configured',
    );
    const byPhone = { phone, password: PASSWORD, ...pass };
    assert.equal(await refused('phone-sign-in', byPhone), 'not_configured');
    assert.equal(
      await refused('whatsapp-reset', { action: 'start', phone, ...pass }),
      'not_configured',
    );
  },
);

/** The sign-up code of the newest email, once it is another one than `before`. */
async function newerCode(email: string, before: string): Promise<string> {
  for (let i = 0; i < 40; i++) {
    const code = await emailCode(email, /confirmation code/i);
    if (code !== before) return code;
    await new Promise((done) => setTimeout(done, 250));
  }
  throw new Error('no second code arrived');
}

// Security review of pull request 389, B1: a password planted on an address before its owner
// signs up must never open the account the owner then confirms.
Deno.test('at launch: a password planted before the owner signs up opens nothing', async () => {
  await parentSecondStep(false);
  const email = testEmail('planted');
  const options = { captchaToken };
  const planted = 'Typed by a stranger 9!';
  const signsIn = async (password: string) =>
    (await anonClient().auth.signInWithPassword({ email, password, options })).error === null;

  const first = await anonClient().auth.signUp({ email, password: planted, options });
  assert.equal(first.error, null);
  const oldCode = await emailCode(email, /confirmation code/i);
  // As if the minute between two emails had passed.
  await sql(
    `update auth.users set confirmation_sent_at = now() - interval '2 minutes' where email = '${email}'`,
  );
  const owner = anonClient();
  assert.equal((await owner.auth.signUp({ email, password: PASSWORD, options })).error, null);
  const token = await newerCode(email, oldCode);
  assert.equal((await owner.auth.verifyOtp({ email, token, type: 'email' })).error, null);

  // What Auth does by itself: it kept the first password. This is why the apps set it again.
  const before = [await signsIn(planted), await signsIn(PASSWORD)];
  console.log(
    `before the apps' step: planted password ${before[0]}, owner's password ${before[1]}`,
  );
  assert.deepEqual(before, [true, false], 'if Auth changes this, the step below can go');
  const stranger = anonClient();
  await stranger.auth.signInWithPassword({ email, password: planted, options });

  // The apps' step right after the code (confirmSignUp on the phone, confirmEmailCode on the web).
  assert.equal((await owner.auth.updateUser({ password: PASSWORD })).error, null);
  assert.equal((await owner.auth.signOut({ scope: 'others' })).error, null);
  assert.equal((await claimSession(owner, 'app')).status, 200);
  assert.equal(await strong(owner), true);
  assert.notEqual((await stranger.auth.refreshSession()).error, null, 'the stranger is out');
  assert.equal((await claimSession(stranger, 'app')).body.error?.code, 'unauthenticated');
  const after = [await signsIn(planted), await signsIn(PASSWORD)];
  console.log(`after it: planted password ${after[0]}, owner's password ${after[1]}`);
  assert.deepEqual(after, [false, true]);
});

Deno.test('one live session in total: the app, then the website, then the app', async () => {
  await parentSecondStep(false);
  const parent = await makeUser('parent', 'onesession');
  assert.equal((await claimSession(parent.client, 'app')).status, 200);
  const web = await signIn(parent.email);
  assert.equal(await strong(parent.client), true, 'a sign-in that has not claimed ends nothing');
  assert.equal((await claimSession(web, 'web')).status, 200);

  // The app's session is over at once, long before its token runs out.
  assert.equal(await strong(parent.client), false);
  assert.equal(await live(parent.id), '1');
  const own = await parent.client.from('profiles').select('id');
  assert.deepEqual(own.data, [{ id: parent.id }], 'only the own profile row');
  assert.equal((await parent.client.rpc('my_session_replaced')).data, true);
  assert.equal(
    (await callFn(parent.client, 'two-step-state', {})).body.error?.code,
    'unauthenticated',
  );
  assert.equal((await claimSession(parent.client, 'app')).body.error?.code, 'unauthenticated');
  assert.equal(
    await sql(
      `select count(*) from public.notification_events e join public.audit_log a on a.id = e.entity_id
       where e.kind = 'new_device' and a.entity_id = '${parent.id}'`,
    ),
    '1',
    'the parent is told of the new device',
  );

  const app = await signIn(parent.email);
  assert.equal((await claimSession(app, 'app')).status, 200);
  assert.equal(await strong(web), false, 'the website is out');
  assert.equal(await strong(app), true);
  assert.notEqual((await web.auth.refreshSession()).error, null, 'and cannot renew');
});

Deno.test('two quick sign-ins at once: exactly one wins', async () => {
  await parentSecondStep(false);
  for (let round = 0; round < 4; round++) {
    const parent = await makeUser('parent', `race${round}`);
    const both = await Promise.all([signIn(parent.email), signIn(parent.email)]);
    await Promise.all([claimSession(both[0], 'app'), claimSession(both[1], 'web')]);
    const winners = (await Promise.all(both.map(strong))).filter(Boolean).length;
    assert.equal(winners, 1, `round ${round}`);
    assert.equal(await live(parent.id), '1');
  }
});

Deno.test('at launch: staff still need the authenticator app', async () => {
  await parentSecondStep(false);
  const staff = await makeUser('admin', 'launchadmin');
  assert.equal(await strong(staff.client), false);
  assert.equal((await claimSession(staff.client, 'web')).body.error?.code, 'forbidden');
  assert.equal((await staff.client.from('profiles').select('id')).data?.length, 1);
  await addTotp(staff.client);
  assert.equal(await strong(staff.client), true);
});

Deno.test(
  'the switch back on asks a parent for a second step, without losing the account',
  async () => {
    await parentSecondStep(false);
    const parent = await makeUser('parent', 'switchon');
    await claimSession(parent.client, 'app');
    try {
      await parentSecondStep(true);
      assert.equal(await strong(parent.client), false);
      const state = (await callFn(parent.client, 'two-step-state', {})).body.data;
      assert.deepEqual([state?.second_step_required, state?.can_claim], [true, false]);
      const { secret } = await addTotp(parent.client);
      assert.equal(await strong(parent.client), true, 'enrolled from the same session');

      // The next sign-in: no WhatsApp code can be sent, and the authenticator code lets them in.
      const again = await signIn(parent.email);
      assert.equal(await strong(again), false);
      const next = (await callFn(again, 'two-step-state', {})).body.data;
      assert.deepEqual(next?.methods, { whatsapp: null, totp: true });
      assert.equal(next?.whatsapp_available, false);
      assert.equal((await sendWhatsapp(again)).body.error?.code, 'not_configured');
      // The step used at set-up is spent; the next one is accepted, as in flows.e2e.ts.
      const passed = await verifyStep(again, 'totp', await totp(secret, Date.now() + 30_000));
      assert.equal(passed.status, 200, JSON.stringify(passed.body));
      assert.equal(await strong(again), true);
    } finally {
      await parentSecondStep(false);
    }
  },
);
