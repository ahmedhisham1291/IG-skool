import assert from 'node:assert/strict';
import { MAX_KIDS_PER_FAMILY } from '@ig-skool/shared';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { call, IDS, setup } from '../_shared/testing/fakes.ts';
import { spec } from './logic.ts';

const body = {
  first_name: 'Sara',
  username: 'Sara_K',
  school_year: 8,
  consent_text_version: 'v1',
};

abuseTests({
  spec,
  body,
  goodToken: 'parent1:aal2',
  weakToken: 'parent1:aal1',
  wrongRoleTokens: ['teacher:aal2', 'editor:aal2', `kid1:aal2`],
});

Deno.test('create-kid: makes the kid, links it to the parent and stores the consent', async () => {
  const env = setup();
  const res = await call(spec, env, 'parent1:aal2', body);
  assert.equal(res.status, 200);
  const kid = res.body.data?.kid as { id: string; username: string; first_name: string };
  assert.deepEqual(
    { username: kid.username, first_name: kid.first_name },
    { username: 'sara_k', first_name: 'Sara' },
  );
  assert.match(
    env.world.emails.get(kid.id) ?? '',
    /^kid-[0-9a-f]{32}@kids\.igskool\.invalid$/,
    'random, not the username',
  );
  assert.deepEqual(env.world.appMetadata.get(kid.id), {
    role: 'kid',
    username: 'sara_k',
    parent_id: IDS.parent1,
    display_name: 'Sara',
  });
  const profile = env.world.profiles.get(kid.id);
  assert.equal(profile?.role, 'kid');
  assert.equal(profile?.parent_id, IDS.parent1);
  assert.equal(profile?.school_year, 8);
  assert.deepEqual(
    env.world.consents.map((c) => [c.parent_id, c.kid_id, c.text_version]),
    [[IDS.parent1, kid.id, 'v1']],
  );
  const entry = env.world.auditLog[0];
  assert.equal(entry?.action, 'kid.create');
});

Deno.test('create-kid: needs the consent', async () => {
  const env = setup();
  const res = await call(spec, env, 'parent1:aal2', { ...body, consent_text_version: '  ' });
  assert.equal(res.body.error?.code, 'consent_required');
  const missing = await call(spec, env, 'parent1:aal2', {
    ...body,
    consent_text_version: undefined,
  });
  assert.equal(missing.body.error?.code, 'bad_request');
  assert.equal(env.world.profiles.size, 8);
});

Deno.test('create-kid: needs a school year from 7 to 12', async () => {
  const env = setup();
  for (const school_year of [undefined, 6, 13, 9.5, '9']) {
    const res = await call(spec, env, 'parent1:aal2', { ...body, school_year });
    assert.equal(res.body.error?.code, 'bad_request');
  }
  assert.equal(env.world.profiles.size, 8);
});

Deno.test('create-kid: refuses a taken username', async () => {
  const env = setup();
  assert.equal(
    (await call(spec, env, 'parent1:aal2', { ...body, username: 'kid_three' })).body.error?.code,
    'username_taken',
  );
  assert.equal((await call(spec, env, 'parent1:aal2', body)).status, 200);
  // Another kid, or another family, with the username of the new one.
  for (const [token, other] of [
    ['parent1:aal2', { first_name: 'Salma' }],
    ['parent1:aal2', { school_year: 9 }],
    ['parent2:aal2', {}],
    ['admin:aal2', {}],
  ] as const) {
    const again = await call(spec, env, token, { ...body, ...other });
    assert.equal(again.status, 409);
    assert.equal(again.body.error?.code, 'username_taken');
  }
  assert.equal(env.world.consents.length, 1);
});

Deno.test('create-kid: the same request again within the hour answers with the kid', async () => {
  const env = setup();
  const first = await call(spec, env, 'parent1:aal2', body);
  env.world.clock = new Date(env.world.clock.getTime() + 59 * 60_000);
  const again = await call(spec, env, 'parent1:aal2', body);
  assert.deepEqual([again.status, again.body], [200, first.body]);
  assert.equal(env.world.created.length, 1);
  assert.equal(env.world.consents.length, 1);
  env.world.clock = new Date(env.world.clock.getTime() + 2 * 60_000);
  const later = await call(spec, env, 'parent1:aal2', body);
  assert.equal(later.body.error?.code, 'username_taken');
});

Deno.test('create-kid: makes the auth user without a password, and refuses one', async () => {
  const env = setup();
  const withPassword = await call(spec, env, 'parent1:aal2', {
    ...body,
    password: 'maple river two',
  });
  assert.equal(withPassword.body.error?.code, 'bad_request');
  const created = env.world.created;
  assert.equal(created.length, 0);
  assert.equal((await call(spec, env, 'parent1:aal2', body)).status, 200);
  assert.deepEqual(Object.keys(env.world.created[0] ?? {}).sort(), ['appMetadata', 'email']);
  assert.doesNotMatch(env.world.created[0]?.email ?? '', /sara_k/);
});

Deno.test('create-kid: refuses bad usernames and names', async () => {
  const env = setup();
  assert.equal(
    (await call(spec, env, 'parent1:aal2', { ...body, username: 'a!' })).body.error?.code,
    'bad_request',
  );
  assert.equal(
    (await call(spec, env, 'parent1:aal2', { ...body, first_name: '<script>' })).body.error?.code,
    'bad_request',
  );
});

Deno.test('create-kid: caps the kids of a family', async () => {
  const env = setup();
  for (let i = 0; i < MAX_KIDS_PER_FAMILY - 2; i++) {
    assert.equal(
      (await call(spec, env, 'parent1:aal2', { ...body, username: `sara_${i}` })).status,
      200,
    );
  }
  const res = await call(spec, env, 'parent1:aal2', { ...body, username: 'sara_last' });
  assert.equal(res.body.error?.code, 'conflict');
});

Deno.test('create-kid: makes no kid when the consent cannot be stored', async () => {
  const env = setup();
  env.world.recordNewKid = () => Promise.reject(new Error('db down'));
  const res = await call(spec, env, 'parent1:aal2', body);
  assert.equal(res.status, 500);
  assert.deepEqual(res.body.error, { code: 'internal', message: 'internal' });
  assert.equal(
    [...env.world.profiles.values()].some((p) => p.username === 'sara_k'),
    false,
  );
  assert.equal(env.errors[0]?.event, 'create-kid.failed');
});

Deno.test('create-kid: accepts only the current consent version', async () => {
  const env = setup();
  for (const version of ['2026-12-v1', 'v0', 'v1 ', 'V1', 'forged version']) {
    const res = await call(spec, env, 'parent1:aal2', { ...body, consent_text_version: version });
    if (version === 'v1 ') {
      // zod trims: the same version
      assert.equal(res.status, 200);
      continue;
    }
    assert.equal(res.status, 409, version);
    assert.equal(res.body.error?.code, 'consent_outdated', version);
  }
  assert.equal(env.world.consents.length, 1);
  assert.equal(env.world.created.length, 1);
});

Deno.test('create-kid: a replaced consent text refuses the old version', async () => {
  const env = setup();
  env.world.settings.set('consent.guardian', { version: 'v2', text: 'New words to agree to.' });
  const stale = await call(spec, env, 'parent1:aal2', body);
  assert.equal(stale.body.error?.code, 'consent_outdated');
  assert.equal(env.world.created.length, 0);
  const fresh = await call(spec, env, 'parent1:aal2', { ...body, consent_text_version: 'v2' });
  assert.equal(fresh.status, 200);
  assert.deepEqual(
    env.world.consents.map((c) => c.text_version),
    ['v2'],
  );
});

Deno.test('create-kid: no consent text set means no kid', async () => {
  const env = setup();
  env.world.settings.delete('consent.guardian');
  const res = await call(spec, env, 'parent1:aal2', body);
  assert.equal(res.body.error?.code, 'not_configured');
  assert.equal(env.world.created.length, 0);
});

Deno.test('create-kid: two calls at once at the limit make one kid', async () => {
  const env = setup();
  for (let i = 0; i < MAX_KIDS_PER_FAMILY - 3; i++) {
    assert.equal(
      (await call(spec, env, 'parent1:aal2', { ...body, username: `sara_${i}` })).status,
      200,
    );
  }
  const [a, b] = await Promise.all([
    call(spec, env, 'parent1:aal2', { ...body, username: 'sara_a' }),
    call(spec, env, 'parent1:aal2', { ...body, username: 'sara_b' }),
  ]);
  assert.deepEqual([a.status, b.status].sort(), [200, 409]);
  assert.equal([a, b].find((r) => r.status === 409)?.body.error?.code, 'conflict');
  const kids = [...env.world.profiles.values()].filter((p) => p.parent_id === IDS.parent1);
  assert.equal(kids.length, MAX_KIDS_PER_FAMILY);
  assert.equal(env.world.consents.length, MAX_KIDS_PER_FAMILY - 2);
});
