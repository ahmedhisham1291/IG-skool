import assert from 'node:assert/strict';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { call, KID1_SESSION, setup } from '../_shared/testing/fakes.ts';
import { spec } from './logic.ts';

abuseTests({
  spec,
  body: {},
  goodToken: 'parent1:aal1',
  wrongRoleTokens: ['kid1:aal2', `kid1:session:${KID1_SESSION}`],
});

Deno.test('two-step-state: methods, strength and what is offered', async () => {
  const env = setup();
  const weak = await call(spec, env, 'parent1:aal1', {});
  assert.deepEqual(weak.body.data, {
    strong: false,
    methods: { whatsapp: { masked: '+20 ••• ••• 4821' }, totp: true },
    can_replace_number: false,
    second_step_required: true,
    can_claim: false,
    whatsapp_available: true,
    totp_available: true,
  });
  assert.equal((await call(spec, env, 'parent1:aal2', {})).body.data?.strong, true);
  const fresh = await call(spec, env, 'teacher:aal1', {});
  assert.deepEqual(fresh.body.data?.methods, { whatsapp: null, totp: false });
  assert.ok(!JSON.stringify(weak.body).includes('1001234821'), 'never the full number');
});

Deno.test('two-step-state: the switch of parents changes the answer for parents only', async () => {
  const env = setup();
  env.world.settings.set('feature.parent_second_step', false);
  const parent = (await call(spec, env, 'parent1:aal1', {})).body.data;
  assert.equal(parent?.second_step_required, false);
  assert.equal(parent?.whatsapp_available, false);
  assert.equal(parent?.totp_available, false);
  for (const who of ['teacher', 'editor', 'admin']) {
    const staff = (await call(spec, env, `${who}:aal1`, {})).body.data;
    assert.deepEqual([staff?.second_step_required, staff?.can_claim], [true, false], who);
    assert.equal(staff?.totp_available, true, who);
  }
});

Deno.test('two-step-state: nothing offered without Twilio, the switch or the key', async () => {
  const env = setup({ whatsapp: false, totp: false });
  const res = await call(spec, env, 'teacher:aal1', {});
  assert.equal(res.body.data?.whatsapp_available, false);
  assert.equal(res.body.data?.totp_available, false);
  const off = setup();
  off.world.settings.set('feature.whatsapp_codes', false);
  assert.equal((await call(spec, off, 'teacher:aal1', {})).body.data?.whatsapp_available, false);
});

Deno.test('two-step-state: the review account sees WhatsApp, no one else does', async () => {
  const env = setup({ whatsapp: false, review: { email: 'parent2@example.com', code: '424242' } });
  assert.equal((await call(spec, env, 'parent2:aal1', {})).body.data?.whatsapp_available, true);
  assert.equal((await call(spec, env, 'parent1:aal1', {})).body.data?.whatsapp_available, false);
});

Deno.test('two-step-state: refuses any input field', async () => {
  const env = setup();
  const res = await call(spec, env, 'parent1:aal1', { user_id: 'someone else' });
  assert.equal(res.body.error?.code, 'bad_request');
});
