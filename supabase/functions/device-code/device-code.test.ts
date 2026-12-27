import assert from 'node:assert/strict';
import { kidCodeHash } from '../_shared/codes.ts';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { advance, call, IDS, setup, T0, type TestEnv } from '../_shared/testing/fakes.ts';
import { callPublic } from '../_shared/testing/fake_sessions.ts';
import { spec as kidSignIn } from '../kid-sign-in/logic.ts';
import { spec } from './logic.ts';

abuseTests({
  spec,
  body: { kid_id: IDS.kid1 },
  goodToken: 'parent1:aal2',
  weakToken: 'parent1:aal1',
  wrongRoleTokens: ['teacher:aal2', 'editor:aal2', 'kid1:aal2'],
});

const DEVICE = 'device-for-the-code-tests-01';

async function newCode(env: TestEnv, kid_id: string = IDS.kid2): Promise<string> {
  const res = await call(spec, env, 'parent1:aal2', { kid_id });
  assert.equal(res.status, 200, JSON.stringify(res.body));
  return res.body.data?.code as string;
}

Deno.test('device-code: answers an 8-digit code and stores only its keyed hash', async () => {
  const env = setup();
  const code = await newCode(env);
  assert.match(code, /^\d{8}$/);
  const row = env.world.codes[0]!;
  assert.equal(row.expires_at, new Date(T0.getTime() + 10 * 60_000).toISOString());
  assert.equal(row.created_by, IDS.parent1);
  assert.equal(row.kid_id, IDS.kid2);
  assert.equal(row.code_hash, await kidCodeHash(code, 'test-secret'));
  assert.ok(!JSON.stringify(env.world.codes).includes(code));
  assert.ok(!JSON.stringify(env.world.auditLog).includes(code));
  assert.equal(env.world.auditLog[0]?.action, 'device_code.create');
  assert.equal(env.errors.length, 0);
});

Deno.test(
  'device-code: says how long the code lives, for a phone whose clock is wrong',
  async () => {
    const env = setup();
    const res = await call(spec, env, 'parent1:aal2', { kid_id: IDS.kid2 });
    assert.equal(res.body.data?.expires_in_s, 600);
    assert.equal(res.body.data?.expires_at, new Date(T0.getTime() + 10 * 60_000).toISOString());
  },
);

Deno.test('device-code: a new code replaces the older one, which then fails', async () => {
  const env = setup();
  const first = await newCode(env);
  advance(env, 1000);
  const second = await newCode(env);
  assert.equal(env.world.codes.length, 1, 'the older unused code is gone');
  if (first !== second) {
    const old = await callPublic(kidSignIn, env, { code: first, device_id: DEVICE });
    assert.equal(old.body.error?.code, 'code_invalid');
  }
  const ok = await callPublic(kidSignIn, env, { code: second, device_id: DEVICE });
  assert.equal(ok.status, 200);
});

Deno.test('device-code: a hash taken by another unused code is drawn again', async () => {
  const env = setup();
  const issue = env.world.issueCode.bind(env.world);
  let calls = 0;
  env.world.issueCode = (kid, parent, hash) =>
    ++calls === 1 ? Promise.resolve(null) : issue(kid, parent, hash);
  await newCode(env);
  assert.equal(calls, 2);
  env.world.issueCode = () => Promise.resolve(null);
  const res = await call(spec, env, 'parent1:aal2', { kid_id: IDS.kid1 });
  assert.equal(res.body.error?.code, 'internal', 'gives up after a few draws');
});

Deno.test(
  "device-code: another family's kid, an adult and unknown ids answer not_found",
  async () => {
    const env = setup();
    for (const kid_id of [IDS.kid3, IDS.parent1, crypto.randomUUID()]) {
      assert.equal(
        (await call(spec, env, 'parent1:aal2', { kid_id })).body.error?.code,
        'not_found',
      );
    }
    assert.equal(env.world.codes.length, 0);
  },
);

Deno.test('device-code: at most 3 codes in 15 minutes and 10 a day per kid', async () => {
  const env = setup();
  for (let i = 0; i < 3; i++) await newCode(env);
  assert.equal(
    (await call(spec, env, 'parent1:aal2', { kid_id: IDS.kid2 })).body.error?.code,
    'rate_limited',
  );
  await newCode(env, IDS.kid1);
  assert.equal(env.world.rateCounts.get(`code-send:kid:${IDS.kid2}:900`), 4);
  assert.equal(env.world.rateCounts.get(`code-send:kid:${IDS.kid2}:86400`), 3);
});

Deno.test('device-code: refuses a body with a channel or other fields', async () => {
  const env = setup();
  const res = await call(spec, env, 'parent1:aal2', { kid_id: IDS.kid2, send_whatsapp: true });
  assert.equal(res.body.error?.code, 'bad_request');
});

Deno.test(
  "device-code: an admin's code for a parent's kid works, is audited and tells the parent",
  async () => {
    const env = setup();
    const res = await call(spec, env, 'admin:aal2', { kid_id: IDS.kid2 });
    assert.equal(res.status, 200);
    const code = res.body.data?.code as string;
    const entry = env.world.auditLog.at(-1);
    assert.equal(entry?.action, 'device_code.create_for_parent');
    assert.equal(entry?.actor_id, IDS.admin);
    assert.equal(entry?.entity_id, IDS.kid2);
    assert.ok(!JSON.stringify(env.world.auditLog).includes(code));
    assert.deepEqual(env.world.events, [{ kind: 'kid_code_made', entity_id: IDS.kid2 }]);
    const signedIn = await callPublic(kidSignIn, env, { code, device_id: DEVICE });
    assert.equal(signedIn.status, 200, JSON.stringify(signedIn.body));
    assert.equal(env.world.events.at(-1)?.kind, 'kid_signed_in');
  },
);

Deno.test("device-code: an admin's code replaces the parent's unused one", async () => {
  const env = setup();
  const parents = await newCode(env);
  await call(spec, env, 'admin:aal2', { kid_id: IDS.kid2 });
  assert.equal(env.world.codes.length, 1);
  const old = await callPublic(kidSignIn, env, { code: parents, device_id: DEVICE });
  assert.equal(old.body.error?.code, 'code_invalid');
});

Deno.test('device-code: support has its own budget per kid, shared by every admin', async () => {
  const env = setup();
  const support = () => call(spec, env, 'admin:aal2', { kid_id: IDS.kid2 });
  for (let i = 0; i < 3; i++) assert.equal((await support()).status, 200);
  assert.equal((await support()).body.error?.code, 'rate_limited');
  // The parent's own three are untouched, and taking turns gives neither side a fourth.
  for (let i = 0; i < 3; i++) await newCode(env);
  const parent = await call(spec, env, 'parent1:aal2', { kid_id: IDS.kid2 });
  assert.equal(parent.body.error?.code, 'rate_limited');
  assert.equal((await support()).body.error?.code, 'rate_limited');
  assert.equal(env.email.sent.length, 3, 'no email about a code that was not made');
});

Deno.test('device-code: the parent gets an email about each code an admin makes', async () => {
  const env = setup();
  const res = await call(spec, env, 'admin:aal2', { kid_id: IDS.kid2 });
  assert.equal(env.email.sent[0]?.to, 'parent1@example.com');
  const mail = JSON.stringify(env.email.sent);
  assert.ok(!mail.includes(String(res.body.data?.code)), 'never the code itself');
  assert.ok(!mail.includes('kid_two'), 'nor the username');
  await newCode(env);
  assert.equal(env.email.sent.length, 1, 'and none about their own');
});

Deno.test('device-code: an admin makes no code that the parent cannot be told of', async () => {
  const support = (env: TestEnv) => call(spec, env, 'admin:aal2', { kid_id: IDS.kid2 });
  // Notifications off: the email alone tells the parent.
  const off = setup();
  off.world.settings.set('feature.notifications', false);
  assert.equal((await support(off)).status, 200);
  assert.equal(off.email.sent.length, 1);
  // Neither way: no code, nothing audited, and the parent's unused code still works.
  const silent = setup();
  const parents = await newCode(silent);
  silent.world.settings.set('feature.notifications', false);
  silent.email.send = () => Promise.reject(new Error('down'));
  const refused = await support(silent);
  assert.equal(refused.body.error?.code, 'not_configured');
  assert.equal(silent.world.auditLog.length, 1);
  const kept = await callPublic(kidSignIn, silent, { code: parents, device_id: DEVICE });
  assert.equal(kept.status, 200);
  // Only the notification: enough while it is on.
  const inbox = setup();
  inbox.email.send = () => Promise.reject(new Error('down'));
  assert.equal((await support(inbox)).status, 200);
});

Deno.test("device-code: an admin's code for another admin's kid is told by email", async () => {
  const env = setup();
  const other = '10000000-0000-4000-8000-0000000000ad';
  env.world.profiles.set(other, { ...env.world.profiles.get(IDS.admin)!, id: other });
  env.world.emails.set(other, 'other.admin@example.com');
  env.world.profiles.get(IDS.kid2)!.parent_id = other;
  assert.equal((await call(spec, env, 'admin:aal2', { kid_id: IDS.kid2 })).status, 200);
  assert.equal(env.email.sent[0]?.to, 'other.admin@example.com');
  // An admin has no inbox: without the email there is no code.
  env.email.send = () => Promise.reject(new Error('down'));
  const refused = await call(spec, env, 'admin:aal2', { kid_id: IDS.kid2 });
  assert.equal(refused.body.error?.code, 'not_configured');
});

Deno.test('device-code: an admin gets no code for an adult or an unknown id', async () => {
  for (const kid_id of [IDS.parent1, IDS.admin, '10000000-0000-4000-8000-0000000000ff']) {
    const env = setup();
    const res = await call(spec, env, 'admin:aal2', { kid_id });
    assert.equal(res.body.error?.code, 'not_found');
    assert.equal(env.world.events.length, 0);
  }
});
