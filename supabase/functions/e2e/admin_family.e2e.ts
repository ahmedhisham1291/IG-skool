// The families an admin adds, end to end on the local stack (W243, adr 0130): a parent invited by
// email, a kid under them before their first sign-in, an admin's code the kid signs in with, and
// what the parent then finds.
import assert from 'node:assert/strict';
import {
  addTotp,
  admin,
  anonClient,
  callFn,
  captchaToken,
  claimSession,
  consentVersion,
  kidCodeSignIn,
  latestMail,
  makeKid,
  makeUser,
  parentSecondStep,
  PASSWORD,
  sql,
  strong,
  testEmail,
  unique,
} from './helpers.ts';

/** The link of the invitation, as the website opens it: a session of the invited account. */
async function openInvitation(email: string) {
  const link = /href="([^"]+)"/.exec(await latestMail(email, /invited/i))?.[1];
  const url = new globalThis.URL(String(link).replaceAll('&amp;', '&'));
  assert.equal(url.searchParams.get('for'), 'parent', 'the page speaks to a parent');
  const client = anonClient();
  const opened = await client.auth.verifyOtp({
    type: 'invite',
    token_hash: String(url.searchParams.get('token_hash')),
  });
  assert.equal(opened.error, null);
  return client;
}

Deno.test('an admin adds a parent and a kid, and both accounts work', async () => {
  // The second step of parents is on here; the next test is the launch, with it off.
  await parentSecondStep(true);
  const boss = await makeUser('admin', 'familyadmin');
  await addTotp(boss.client);

  await sql("update public.app_settings set value = 'true' where key = 'feature.parent_invites'");
  const email = testEmail('invitedparent');
  const invited = await callFn(boss.client, 'invite-parent', { email, display_name: 'Mona' });
  assert.equal(invited.status, 200, JSON.stringify(invited.body));
  const parentId = String(invited.body.data?.user_id);
  assert.equal(await sql(`select role from public.profiles where id = '${parentId}'`), 'parent');

  // Before the parent has signed in: the kid is active at once.
  const username = unique('adminadds');
  const request = {
    parent_id: parentId,
    first_name: 'Omar',
    username,
    school_year: 8,
    consent_text_version: await consentVersion(boss),
    parent_agreed: true,
  };
  const added = await callFn(boss.client, 'admin-create-kid', request);
  assert.equal(added.status, 200, JSON.stringify(added.body));
  const kidId = String((added.body.data?.kid as { id: string }).id);
  assert.equal(
    await sql(
      `select method || ' ' || (recorded_by = '${boss.id}')::text || ' ' || (parent_id = '${parentId}')::text
       from public.consents where kid_id = '${kidId}'`,
    ),
    'admin true true',
  );

  // The kid and the consent are one transaction of Auth; the kid's tokens never name the admin.
  assert.equal(
    await sql(
      `select (p.created_at = c.accepted_at)::text || ' ' || (u.raw_app_meta_data ? 'new_kid')::text
       from auth.users u join public.profiles p on p.id = u.id
       join public.consents c on c.kid_id = p.id where u.id = '${kidId}'`,
    ),
    'true false',
  );
  // The same request again, as after a lost answer: the same kid.
  const repeated = await callFn(boss.client, 'admin-create-kid', request);
  assert.deepEqual([repeated.status, repeated.body], [200, added.body]);

  const code = await callFn(boss.client, 'device-code', { kid_id: kidId });
  assert.equal(code.status, 200, JSON.stringify(code.body));
  const kid = await kidCodeSignIn(String(code.body.data?.code), 'device-admin-e2e-00000001');
  assert.equal(kid.answer.status, 200, JSON.stringify(kid.answer.body));
  assert.equal(await strong(kid.client), true);

  // Somebody else signs up with the address before the owner opens the link: the password they
  // type must never sign in, neither now nor once the address is confirmed.
  const theirs = 'Typed by a stranger 9!';
  const stranger = anonClient();
  await stranger.auth.signUp({ email, password: theirs });
  const before = await stranger.auth.signInWithPassword({ email, password: theirs });
  assert.notEqual(before.error, null, 'a sign-up on an invited address opens nothing');
  assert.equal(
    await sql(
      `select (invited_at is not null)::text || ' ' || (email_confirmed_at is null)::text
       from auth.users where id = '${parentId}'`,
    ),
    'true true',
    'and leaves the invited account as it was',
  );

  // The invitation link starts the parent's first-step session; the second step is their own.
  const client = await openInvitation(email);
  const after = await anonClient().auth.signInWithPassword({ email, password: theirs });
  assert.notEqual(after.error, null, 'nor does it once the owner has opened the invitation');
  const early = await client.rpc('kid_consent', { p_kid: kidId });
  assert.equal(early.error?.code, '42501', 'nothing before the second step');
  assert.equal((await claimSession(client, 'web')).body.error?.code, 'weak_session');
  await addTotp(client);
  const consent = await client.rpc('kid_consent', { p_kid: kidId });
  assert.equal(consent.error, null);
  assert.equal(consent.data?.[0]?.recorded_by_admin, true);
  const forged = await client
    .from('consents')
    .insert({ parent_id: parentId, kid_id: kidId, text_version: 'x', method: 'admin' });
  assert.equal(forged.error?.code, '42501', 'a parent writes no consent row');

  const again = await callFn(boss.client, 'invite-parent', { email, display_name: 'Mona' });
  assert.equal(again.body.error?.code, 'conflict', 'an opened invitation is not sent again');
  assert.equal((await callFn(client, 'delete-kid', { kid_id: kidId })).status, 200);
  assert.equal(await sql(`select count(*) from public.profiles where id = '${kidId}'`), '0');
});

Deno.test('an admin adds a kid to their own account, and the kid signs in', async () => {
  const boss = await makeUser('admin', 'ownkidadmin');
  await addTotp(boss.client);
  const username = unique('adminown');
  const request = {
    first_name: 'Sara',
    username,
    school_year: 8,
    consent_text_version: await consentVersion(boss),
  };
  const added = await callFn(boss.client, 'create-kid', request);
  assert.equal(added.status, 200, JSON.stringify(added.body));
  const kidId = String((added.body.data?.kid as { id: string }).id);
  assert.equal(
    await sql(
      `select p.role || ' ' || (p.parent_id = '${boss.id}')::text || ' ' || p.school_year || ' ' ||
         c.method || ' ' || (c.parent_id = '${boss.id}')::text || ' ' || (c.recorded_by is null)::text
       from public.profiles p join public.consents c on c.kid_id = p.id where p.id = '${kidId}'`,
    ),
    'kid true 8 parent true true',
  );

  const code = await callFn(boss.client, 'device-code', { kid_id: kidId });
  assert.equal(code.status, 200, JSON.stringify(code.body));
  const kid = await kidCodeSignIn(String(code.body.data?.code), 'device-admin-e2e-00000002');
  assert.equal(kid.answer.status, 200, JSON.stringify(kid.answer.body));
  assert.equal(await strong(kid.client), true);

  // A kid that is a parent's stays the parent's, for the service role too.
  const { kidId: theirs } = await makeKid('staysput');
  const moved = await admin.from('profiles').update({ parent_id: boss.id }).eq('id', theirs);
  assert.equal(moved.error?.code, '23514');

  assert.equal((await callFn(boss.client, 'delete-kid', { kid_id: kidId })).status, 200);
  assert.equal(await sql(`select count(*) from public.profiles where id = '${kidId}'`), '0');
});

Deno.test('at launch an invited parent opens the link, chooses a password and is in', async () => {
  await parentSecondStep(false);
  try {
    const boss = await makeUser('admin', 'launchinviter');
    await addTotp(boss.client);
    await sql("update public.app_settings set value = 'true' where key = 'feature.parent_invites'");
    const email = testEmail('invitedatlaunch');
    const invited = await callFn(boss.client, 'invite-parent', { email, display_name: 'Mona' });
    assert.equal(invited.status, 200, JSON.stringify(invited.body));
    const parentId = String(invited.body.data?.user_id);

    // A stranger's sign-up on the invited address gets no working password, before or after.
    const options = { captchaToken };
    const theirs = 'Typed by a stranger 9!';
    const stranger = () =>
      anonClient().auth.signInWithPassword({ email, password: theirs, options });
    await anonClient().auth.signUp({ email, password: theirs, options });
    assert.notEqual((await stranger()).error, null);

    // Opening the link is the confirmation of the email; the password is the parent's own.
    const client = await openInvitation(email);
    assert.equal(
      await sql(
        `select (email_confirmed_at is not null)::text from auth.users where id = '${parentId}'`,
      ),
      'true',
    );
    assert.equal((await client.auth.updateUser({ password: PASSWORD })).error, null);
    const state = (await callFn(client, 'two-step-state', {})).body.data;
    assert.deepEqual(
      [state?.second_step_required, state?.can_claim, state?.totp_available],
      [false, true, false],
      'nothing more is asked or offered',
    );
    assert.equal((await claimSession(client, 'web')).status, 200);
    assert.equal(await strong(client), true);
    assert.notEqual((await stranger()).error, null, 'nor once the invitation is opened');

    // The next sign-in, on the phone: the password alone, and the website is signed out.
    const phone = anonClient();
    const signedIn = await phone.auth.signInWithPassword({ email, password: PASSWORD, options });
    assert.equal(signedIn.error, null);
    assert.equal((await claimSession(phone, 'app')).status, 200);
    assert.equal(await strong(phone), true);
    assert.equal(await strong(client), false);
  } finally {
    await parentSecondStep(true);
  }
});
