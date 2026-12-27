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
  askEmailCode,
  enterEmailCode,
  makeUser,
  NUMBERS,
  parentSecondStep,
  PASSWORD,
  sendWhatsapp,
  setOwnPassword,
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
    const options = { captchaToken };
    const token = await askEmailCode('sign_up', email);
    const early = await anonClient().auth.signInWithPassword({
      email,
      password: PASSWORD,
      options,
    });
    assert.notEqual(early.error, null, 'an unconfirmed email does not sign in');
    const client = await enterEmailCode('sign_up', email, token);
    await setOwnPassword(client);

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

// Security review of pull request 389, B1: a password planted on an address before its owner
// signs up must never open the account the owner then confirms.
Deno.test('at launch: a password planted before the owner signs up opens nothing', async () => {
  await parentSecondStep(false);
  const email = testEmail('planted');
  const options = { captchaToken };
  const planted = 'Typed by a stranger 9!';
  const signsIn = async (password: string) =>
    (await anonClient().auth.signInWithPassword({ email, password, options })).error === null;

  const data = { display_name: 'Words of a stranger', full_name: 'More words' };
  const first = await anonClient().auth.signUp({
    email,
    password: planted,
    options: { ...options, data },
  });
  assert.equal(first.error, null);
  const names = () =>
    sql(
      `select concat_ws(' ', coalesce(p.display_name, 'none'), u.raw_user_meta_data ->> 'full_name')
       from public.profiles p join auth.users u on u.id = p.id where u.email = '${email}'`,
    );
  assert.equal(await names(), 'Words of a stranger More words');
  const token = await askEmailCode('sign_up', email);
  const owner = await enterEmailCode('sign_up', email, token);

  // The server alone, before the apps have done anything: no password of a sign-up is left.
  const before = [await signsIn(planted), await signsIn(PASSWORD)];
  console.log(
    `before the apps' step: planted password ${before[0]}, owner's password ${before[1]}`,
  );
  assert.deepEqual(before, [false, false]);
  assert.equal(
    await sql(`select encrypted_password from auth.users where email = '${email}'`),
    '',
    'stored as for a kid: no password',
  );
  assert.equal(await names(), 'none', 'nor a name of a sign-up, in the profile or at Auth');

  await setOwnPassword(owner);
  assert.equal((await claimSession(owner, 'app')).status, 200);
  assert.equal(await strong(owner), true);
  assert.equal(
    await sql(
      `select count(*) from public.notification_events e
       join public.audit_log a on a.id = e.entity_id join auth.users u on u.id::text = a.entity_id
       where e.kind = 'password_changed' and u.email = '${email}'`,
    ),
    '0',
    'a new parent is not told that their password changed',
  );
  const after = [await signsIn(planted), await signsIn(PASSWORD)];
  console.log(`after it: planted password ${after[0]}, owner's password ${after[1]}`);
  assert.deepEqual(after, [false, true]);
});

Deno.test(
  'a sign-up confirmed by a direct call has no password; a reset gives it one',
  async () => {
    await parentSecondStep(false);
    const email = testEmail('direct');
    const options = { captchaToken };
    const signsIn = async (password: string) =>
      (await anonClient().auth.signInWithPassword({ email, password, options })).error === null;
    // The code typed right, and no step of an app after it.
    await enterEmailCode('sign_up', email, await askEmailCode('sign_up', email));
    assert.equal(await signsIn(PASSWORD), false, 'not even the password of the sign-up');
    assert.equal(await signsIn(''), false, 'nor an empty one');

    // "Forgot password" is the way in for a parent whose app did not finish.
    const reset = await enterEmailCode('reset', email, await askEmailCode('reset', email));
    const chosen = 'Amber kite over the delta 2093!';
    assert.equal((await reset.auth.updateUser({ password: chosen })).error, null);
    assert.equal(await signsIn(chosen), true);
    assert.equal(await signsIn(PASSWORD), false);
  },
);

Deno.test('a reset on an address never confirmed ends a planted password too', async () => {
  await parentSecondStep(false);
  const email = testEmail('plantedreset');
  const options = { captchaToken };
  const planted = 'Typed by a stranger 9!';
  await anonClient().auth.signUp({ email, password: planted, options });
  await enterEmailCode('reset', email, await askEmailCode('reset', email));
  const tried = await anonClient().auth.signInWithPassword({ email, password: planted, options });
  assert.notEqual(tried.error, null, 'also before a new one is chosen');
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
