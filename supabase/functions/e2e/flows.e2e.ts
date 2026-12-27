// The sign-in flows end to end on the local stack (W24): sign-up to a strong session, sign-in
// with each second step, a kid signing in by code, an admin reset of a lost second step, and a
// teacher invite whose link leads to the web panel's set-password page, and the exact counts the
// phone's outline reads rely on.
import assert from 'node:assert/strict';
import {
  admin,
  addTotp,
  addWhatsapp,
  ANON,
  anonClient,
  callFn,
  captchaToken,
  claimSession,
  clearSendLimits,
  emailCode,
  kidCode,
  kidCodeSignIn,
  latestMail,
  makeKid,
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
  URL as API_URL,
  verifyStep,
  WHATSAPP_CODE,
  wrongCode,
} from './helpers.ts';

/** A new parent up to the code from the email: the first session, before anything is asked of it. */
async function signUpParent(prefix: string) {
  const email = testEmail(prefix);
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
  await setOwnPassword(client);
  assert.equal(await strong(client), false, 'a first-step session is weak');
  return { email, client };
}

// The other state of the switch: at launch, with parents' second step off (docs/adr/0132). WhatsApp
// itself is on in this run, so it is the switch alone that keeps it away from parents.
Deno.test('sign-up, second step of parents off: strong after the email code alone', async () => {
  await parentSecondStep(false);
  try {
    const { email, client } = await signUpParent('passwordparent');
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
    assert.equal(await strong(client), true, 'nothing more is asked');
    const offered = await callFn(anonClient(), 'whatsapp-reset', { action: 'offered' });
    assert.equal(offered.body.data?.offered, false, 'the signed-out pages name no WhatsApp');

    // And the next sign-in: email and password, nothing else.
    const again = await makeUserSession(email);
    assert.equal((await claimSession(again, 'web')).status, 200);
    assert.equal(await strong(again), true);
    assert.equal(await strong(client), false, 'one live session in total');
  } finally {
    await parentSecondStep(true);
  }
});

Deno.test(
  'sign-up, second step of parents on: email code, WhatsApp number, then strong',
  async () => {
    await parentSecondStep(true);
    const { client } = await signUpParent('newparent');
    const state = await callFn(client, 'two-step-state', {});
    assert.deepEqual(state.body.data, {
      strong: false,
      methods: { whatsapp: null, totp: false },
      can_replace_number: false,
      second_step_required: true,
      can_claim: false,
      whatsapp_available: true,
      totp_available: true,
    });
    const { data: weakRows } = await client
      .from('app_settings')
      .select('key')
      .eq('is_public', false);
    assert.deepEqual(weakRows, []);

    // The email code alone is not enough here, and cannot end another session of the account.
    assert.equal((await claimSession(client, 'app')).body.error?.code, 'weak_session');
    await addWhatsapp(client, NUMBERS.signUp);
    assert.equal(await strong(client), true, 'the WhatsApp code makes the session strong');
    const after = await callFn(client, 'two-step-state', {});
    assert.deepEqual(after.body.data?.methods, {
      whatsapp: { masked: '+1 ••• ••• 0100' },
      totp: false,
    });
    // Supabase's own MFA is off: no Auth factor can be added behind our functions' back.
    const enrol = await client.auth.mfa.enroll({ factorType: 'totp' });
    assert.notEqual(enrol.error, null, 'Supabase MFA enrolment is refused');
    const { data: profile } = await client.from('profiles').select('role').single();
    assert.equal(profile?.role, 'parent');
  },
);

Deno.test('sign-up and sign-in with the authenticator app', async () => {
  const teacher = await makeUser('teacher');
  const { secret, at } = await addTotp(teacher.client);
  assert.equal(await strong(teacher.client), true, 'the first set-up makes the session strong');
  await teacher.client.auth.signOut({ scope: 'local' });

  const again = await makeUserSession(teacher.email);
  assert.equal(await strong(again), false);
  // The step used at set-up is never accepted again: the next one is. The replay is the code of
  // that very step (`at`), so it stays the spent step even when the clock moves on meanwhile.
  const replay = await verifyStep(again, 'totp', await totp(secret, at));
  assert.equal(replay.body.error?.code, 'code_invalid');
  const verified = await verifyStep(again, 'totp', await totp(secret, Date.now() + 30_000));
  assert.equal(verified.status, 200, JSON.stringify(verified.body));
  assert.equal(await strong(again), true);

  // A first-step session cannot add a method to an account that has one.
  const third = await makeUserSession(teacher.email);
  const added = await callFn(third, 'two-step-whatsapp', {
    action: 'start',
    phone: NUMBERS.signIn,
    turnstile_token: captchaToken,
  });
  assert.equal(added.body.error?.code, 'weak_session');
  assert.equal(await strong(third), false);
});

Deno.test('sign-in: WhatsApp as second step', async () => {
  const parent = await makeUser('parent');
  await addWhatsapp(parent.client, NUMBERS.signIn);
  await parent.client.auth.signOut({ scope: 'local' });
  await clearSendLimits();

  const again = await makeUserSession(parent.email);
  const sent = await sendWhatsapp(again);
  assert.equal(sent.status, 200, JSON.stringify(sent.body));
  assert.equal(sent.body.data?.masked, '+1 ••• ••• 0101');
  const tooSoon = await sendWhatsapp(again);
  assert.equal(tooSoon.body.error?.code, 'rate_limited', 'one send a minute per number');
  const wrong = await verifyStep(again, 'whatsapp', wrongCode(WHATSAPP_CODE));
  assert.equal(wrong.body.error?.code, 'code_invalid');
  const verified = await verifyStep(again, 'whatsapp', WHATSAPP_CODE);
  assert.equal(verified.status, 200, JSON.stringify(verified.body));
  assert.equal(await strong(again), true);
});

Deno.test('kid: signs in with a code only; a new device signs the old one out', async () => {
  const { parent, kidId } = await makeKid('kidflow');

  // First device: the code alone gives a strong session.
  const firstCode = await kidCode(parent, kidId);
  assert.match(firstCode, /^\d{8}$/);
  const first = await kidCodeSignIn(firstCode, 'device-a-e2e-0000000001');
  assert.equal(first.answer.status, 200, JSON.stringify(first.answer.body));
  assert.equal(await strong(first.client), true);
  const { data: me } = await first.client.auth.getUser();
  assert.equal(me.user?.id, kidId);

  // The code worked once.
  const again = await kidCodeSignIn(firstCode, 'device-x-e2e-0000000009');
  assert.equal(again.answer.body.error?.code, 'code_invalid');

  // A second device with a new code: the first is signed out.
  const second = await kidCodeSignIn(await kidCode(parent, kidId), 'device-b-e2e-0000000002');
  assert.equal(second.answer.status, 200, JSON.stringify(second.answer.body));
  assert.equal(await strong(second.client), true);
  assert.equal(await strong(first.client), false, 'the older device lost its session');
  const refreshed = await first.client.auth.refreshSession();
  assert.notEqual(refreshed.error, null, 'the older device cannot refresh either');

  // The parent is told, and sees the device on the child's page.
  const events = await sql(
    `select count(*) from public.notification_events e join public.device_codes d on d.id = e.entity_id where e.kind = 'kid_signed_in' and d.kid_id = '${kidId}'`,
  );
  assert.equal(events, '2');
  const device = await parent.client.from('kid_sessions').select('started_at').eq('kid_id', kidId);
  assert.equal(device.data?.length, 1);

  // The parent signs the device out.
  const out = await callFn(parent.client, 'kid-sign-out', { kid_id: kidId });
  assert.equal(out.status, 200, JSON.stringify(out.body));
  assert.equal(await strong(second.client), false);
});

// The phone reads its outline counted and in pages (docs/adr/0079): each list must answer an
// exact count equal to its rows, also from a function, and a ranged read keeps the full count.
Deno.test(
  'kid: the outline lists answer an exact count, also when a function is ranged',
  async () => {
    const { parent, kidId } = await makeKid('kidcount');
    const { answer, client } = await kidCodeSignIn(
      await kidCode(parent, kidId),
      'device-c-e2e-0000000003',
    );
    assert.equal(answer.status, 200, JSON.stringify(answer.body));
    assert.equal(await strong(client), true);
    const kid = { p_kid: kidId };
    const counted = { count: 'exact' } as const;
    const lists = {
      kid_subject_progress: client.rpc('kid_subject_progress', kid, counted),
      kid_section_progress: client.rpc('kid_section_progress', kid, counted),
      kid_lesson_progress: client.rpc('kid_lesson_progress', kid, counted),
      kid_lesson_placements: client.rpc('kid_lesson_placements', kid, counted),
      kid_unit_test_progress: client.rpc('kid_unit_test_progress', kid, counted),
      lessons: client.from('lessons').select('id, kind, lab_slug', counted),
      lesson_recap_covers: client
        .from('lesson_recap_covers')
        .select('recap_id, lesson_id', counted),
    };
    for (const [name, read] of Object.entries(lists)) {
      const { data, error, count } = await read;
      assert.equal(error, null, `${name}: ${error?.code}`);
      assert.equal(count, data?.length, `${name}: the count is the rows that arrived`);
      console.log(`exact count ${name}: count ${count}, rows ${data?.length}`);
    }

    // A ranged read of a function, as the phone pages it (offset and limit), and with Range 0-0.
    const whole = await client.rpc('kid_lesson_progress', kid, counted);
    assert.ok((whole.count ?? 0) >= 2, 'the seed shows the kid at least two lessons');
    const paged = await client
      .rpc('kid_lesson_progress', kid, counted)
      .order('lesson_id')
      .range(0, 0);
    assert.equal(paged.error, null);
    assert.equal(paged.data?.length, 1);
    assert.equal(paged.count, whole.count, 'a page keeps the full count');
    // A Range header is honoured on a GET call of the function. On a POST, which supabase-js
    // sends for rpc(), PostgREST answers every row: the phone pages by offset and limit instead.
    const { data: session } = await client.auth.getSession();
    const headers = {
      apikey: ANON,
      authorization: `Bearer ${session.session?.access_token}`,
      'content-type': 'application/json',
      prefer: 'count=exact',
      range: '0-0',
    };
    const fn = `${API_URL}/rest/v1/rpc/kid_lesson_progress`;
    const get = await fetch(`${fn}?p_kid=${kidId}`, { headers });
    const got: unknown[] = await get.json();
    assert.equal(got.length, 1);
    assert.equal(get.headers.get('content-range'), `0-0/${whole.count}`);
    const post = await fetch(fn, { method: 'POST', headers, body: JSON.stringify(kid) });
    const posted: unknown[] = await post.json();
    console.log(
      `ranged kid_lesson_progress: range(0, 0) ${paged.data?.length}/${paged.count}; ` +
        `GET Range 0-0 ${get.status} ${got.length} ${get.headers.get('content-range')}; ` +
        `POST Range 0-0 ${post.status} ${posted.length} ${post.headers.get('content-range')}`,
    );
  },
);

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
  const rows = await sql(
    `select (select count(*) from public.totp_steps where user_id = '${parent.id}') + (select count(*) from public.verified_sessions where user_id = '${parent.id}')`,
  );
  assert.equal(rows, '0');
  assert.equal(await strong(parent.client), false, 'signed out everywhere');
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
  // Teachers are off by default (docs/adr/0124).
  const on = await admin
    .from('app_settings')
    .upsert({ key: 'feature.teachers', value: true, is_public: true });
  assert.equal(on.error, null);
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
