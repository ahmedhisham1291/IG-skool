// The families an admin adds, end to end on the local stack (W243, adr 0130): a parent invited by
// email, a kid under them before their first sign-in, an admin's code the kid signs in with, and
// what the parent then finds.
import assert from 'node:assert/strict';
import {
  addTotp,
  anonClient,
  callFn,
  consentVersion,
  kidCodeSignIn,
  latestMail,
  makeUser,
  sql,
  strong,
  testEmail,
  unique,
} from './helpers.ts';

Deno.test('an admin adds a parent and a kid, and both accounts work', async () => {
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
  const added = await callFn(boss.client, 'admin-create-kid', {
    parent_id: parentId,
    first_name: 'Omar',
    username,
    school_year: 8,
    consent_text_version: await consentVersion(boss),
    parent_agreed: true,
  });
  assert.equal(added.status, 200, JSON.stringify(added.body));
  const kidId = String((added.body.data?.kid as { id: string }).id);
  assert.equal(
    await sql(
      `select method || ' ' || (recorded_by = '${boss.id}')::text || ' ' || (parent_id = '${parentId}')::text
       from public.consents where kid_id = '${kidId}'`,
    ),
    'admin true true',
  );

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
  const link = /href="([^"]+)"/.exec(await latestMail(email, /invited/i))?.[1];
  const url = new globalThis.URL(String(link).replaceAll('&amp;', '&'));
  const client = anonClient();
  const opened = await client.auth.verifyOtp({
    type: 'invite',
    token_hash: String(url.searchParams.get('token_hash')),
  });
  assert.equal(opened.error, null);
  const after = await anonClient().auth.signInWithPassword({ email, password: theirs });
  assert.notEqual(after.error, null, 'nor does it once the owner has opened the invitation');
  const early = await client.rpc('kid_consent', { p_kid: kidId });
  assert.equal(early.error?.code, '42501', 'nothing before the second step');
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
