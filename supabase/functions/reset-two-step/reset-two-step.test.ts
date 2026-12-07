import assert from 'node:assert/strict';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { call, IDS, setup, STRONG_SESSION } from '../_shared/testing/fakes.ts';
import { spec } from './logic.ts';

abuseTests({
  spec,
  body: { user_id: IDS.parent1 },
  goodToken: 'admin:aal2',
  weakToken: 'admin:aal1',
  wrongRoleTokens: ['editor:aal2', 'teacher:aal2', 'parent2:aal2', 'kid1:aal2'],
});

Deno.test(
  'reset-two-step: removes both methods and verified sessions, signs out, audits and emails',
  async () => {
    const env = setup();
    const res = await call(spec, env, 'admin:aal2', { user_id: IDS.parent1 });
    assert.deepEqual(res.body, { data: { ok: true } });
    assert.equal(env.steps.whatsapp.has(IDS.parent1), false);
    assert.equal(env.steps.totp.has(IDS.parent1), false);
    assert.equal((await call(spec, env, 'parent1:aal2', { user_id: IDS.parent2 })).status, 403);
    assert.equal(await env.world.sessionStrength(IDS.parent1, STRONG_SESSION), 'weak');
    assert.deepEqual(env.world.revoked, [{ userId: IDS.parent1, keep: null }]);
    assert.deepEqual(env.world.auditLog[0]?.data, {
      removed_methods: ['whatsapp', 'totp'],
      emailed: true,
    });
    assert.equal(env.email.sent[0]?.to, 'parent1@example.com');
    assert.match(env.email.sent[0]?.subject ?? '', /two-step sign-in was reset/);
  },
);

Deno.test('reset-two-step: works without email set up, and on a repeated call', async () => {
  const env = setup({ email: false });
  assert.equal((await call(spec, env, 'admin:aal2', { user_id: IDS.parent1 })).status, 200);
  assert.equal((await call(spec, env, 'admin:aal2', { user_id: IDS.parent1 })).status, 200);
  assert.deepEqual(env.world.auditLog[0]?.data, {
    removed_methods: ['whatsapp', 'totp'],
    emailed: false,
  });
  assert.deepEqual(env.world.auditLog[1]?.data, { removed_methods: [], emailed: false });
});

Deno.test('reset-two-step: a failed email does not undo the reset', async () => {
  const env = setup();
  env.email.send = () => Promise.reject(new Error('resend down'));
  assert.equal((await call(spec, env, 'admin:aal2', { user_id: IDS.parent1 })).status, 200);
  assert.equal(env.errors[0]?.event, 'reset-two-step.email_failed');
});

Deno.test('reset-two-step: refuses kids, the caller and unknown users', async () => {
  const env = setup();
  assert.equal(
    (await call(spec, env, 'admin:aal2', { user_id: IDS.kid1 })).body.error?.code,
    'forbidden',
  );
  assert.equal(
    (await call(spec, env, 'admin:aal2', { user_id: IDS.admin })).body.error?.code,
    'forbidden',
  );
  assert.equal((await call(spec, env, 'admin:aal2', { user_id: crypto.randomUUID() })).status, 404);
  assert.equal(env.world.revoked.length, 0);
});
