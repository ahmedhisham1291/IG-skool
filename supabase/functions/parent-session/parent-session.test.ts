import assert from 'node:assert/strict';
import { FEATURE_NAMES } from '@ig-skool/shared';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { call, IDS, KID1_SESSION, setup, type TestEnv } from '../_shared/testing/fakes.ts';
import { spec as twoStepApp } from '../two-step-app/logic.ts';
import { spec as twoStepState } from '../two-step-state/logic.ts';
import { spec } from './logic.ts';

const PHONE = { device_id: 'the id of a phone', platform: 'app' };
const BROWSER = { device_id: 'the id of a browser', platform: 'web' };
const SWITCH = 'feature.parent_second_step';

/** As at launch: parents have no second step. */
function launch(): TestEnv {
  const env = setup();
  env.world.settings.set(SWITCH, false);
  return env;
}
const second = (n: number) => `parent1:session:60000000-0000-4000-8000-00000000000${n}`;
const state = async (env: TestEnv, token: string) =>
  (await call(twoStepState, env, token, {})).body.data;

abuseTests({
  spec,
  body: PHONE,
  goodToken: 'parent1:aal2',
  wrongRoleTokens: ['teacher:aal2', 'editor:aal2', 'admin:aal2', `kid1:session:${KID1_SESSION}`],
});

Deno.test('parent-session: the password alone opens the account at launch', async () => {
  const env = launch();
  assert.deepEqual(
    { ...(await state(env, second(1))) },
    {
      strong: false,
      methods: { whatsapp: { masked: '+20 ••• ••• 4821' }, totp: true },
      can_replace_number: false,
      second_step_required: false,
      can_claim: true,
      whatsapp_available: false,
      totp_available: false,
    },
  );
  assert.deepEqual((await call(spec, env, second(1), PHONE)).body, { data: { ok: true } });
  const after = await state(env, second(1));
  assert.deepEqual([after?.strong, after?.can_claim], [true, false]);
  assert.ok(!JSON.stringify(env.steps.claims).includes(PHONE.device_id), 'the id is kept hashed');
  assert.equal(env.errors.length, 0);
});

Deno.test('parent-session: one session in total, app and website, both ways', async () => {
  const env = launch();
  await call(spec, env, second(1), PHONE);
  await call(spec, env, second(2), BROWSER);
  assert.equal((await state(env, second(1)))?.strong, false, 'the app is out');
  assert.equal((await state(env, second(2)))?.strong, true);
  await call(spec, env, second(3), PHONE);
  assert.equal((await state(env, second(2)))?.strong, false, 'the website is out');
  assert.deepEqual(
    env.steps.claims.map((c) => c.platform),
    ['app', 'web', 'app'],
  );
});

Deno.test('parent-session: refused where nothing is proven', async () => {
  const unconfirmed = launch();
  unconfirmed.steps.unconfirmed.add(IDS.parent1);
  assert.equal(
    (await call(spec, unconfirmed, second(1), PHONE)).body.error?.code,
    'weak_session',
    'an unconfirmed email',
  );
  // With the second step of parents on, a password alone cannot sign the other device out.
  for (const value of [true, undefined]) {
    const on = setup();
    if (value) on.world.settings.set(SWITCH, value);
    assert.equal((await call(spec, on, second(1), PHONE)).body.error?.code, 'weak_session');
    assert.equal(on.steps.claims.length, 0);
  }
  assert.ok(FEATURE_NAMES.includes('parent_second_step'));
});

Deno.test('parent-session: strict, small input that names no person', async () => {
  const env = launch();
  for (const body of [
    { ...PHONE, parent_id: IDS.parent2 },
    { ...PHONE, session_id: 'another session' },
    { ...PHONE, platform: 'tv' },
    { ...PHONE, device_id: 'x'.repeat(201) },
    { platform: 'app' },
  ]) {
    assert.equal((await call(spec, env, second(1), body)).body.error?.code, 'bad_request');
  }
  assert.equal(env.steps.claims.length, 0);
});

Deno.test(
  'two-step-app: a parent without a second step is offered none; staff still is',
  async () => {
    const env = launch();
    await call(spec, env, second(1), PHONE);
    const parent = await call(twoStepApp, env, second(1), { action: 'start' });
    assert.equal(parent.body.error?.code, 'not_configured');
    const staff = await call(twoStepState, env, 'teacher:aal1', {});
    assert.equal(staff.body.data?.second_step_required, true);
    assert.equal(staff.body.data?.can_claim, false);
    assert.equal(staff.body.data?.totp_available, true);
    assert.equal((await call(twoStepApp, env, 'teacher:aal1', { action: 'start' })).status, 200);
  },
);
