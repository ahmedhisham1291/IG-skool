import assert from 'node:assert/strict';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { advance, call, IDS, KID1_SESSION, setup, WEAK_SESSION } from '../_shared/testing/fakes.ts';
import { base32Decode, hotp, totpStep } from '../_shared/totp.ts';
import { spec as verifySpec } from '../two-step-verify/logic.ts';
import { spec } from './logic.ts';

abuseTests({
  spec,
  body: { action: 'start' },
  goodToken: 'teacher:aal1',
  wrongRoleTokens: ['kid1:aal2', `kid1:session:${KID1_SESSION}`],
});

Deno.test('two-step-app: first set-up from a first-step session makes it strong', async () => {
  const env = setup();
  const start = await call(spec, env, 'teacher:aal1', { action: 'start' });
  const data = start.body.data as { secret: string; uri: string; qr_svg: string };
  assert.match(data.secret, /^[A-Z2-7]{32}$/, '160 bits in base32');
  assert.match(data.uri, /^otpauth:\/\/totp\/IG%20Skoool%3Ateacher%40example\.com\?secret=/);
  assert.match(data.qr_svg, /^<svg /);
  const row = env.steps.totp.get(IDS.teacher);
  assert.ok(row?.pending_secret_enc?.startsWith('v1.'));
  assert.ok(!row?.pending_secret_enc?.includes(data.secret), 'stored encrypted');

  const step = totpStep(env.world.clock);
  const code = await hotp(base32Decode(data.secret), step);
  assert.equal(
    (await call(spec, env, 'teacher:aal1', { action: 'confirm', code: '000000' })).body.error?.code,
    'code_invalid',
  );
  const ok = await call(spec, env, 'teacher:aal1', { action: 'confirm', code });
  assert.deepEqual(ok.body, { data: { ok: true } });
  assert.equal(env.steps.totp.get(IDS.teacher)?.last_step, step);
  assert.equal(await env.world.sessionStrength(IDS.teacher, WEAK_SESSION), 'strong');
  assert.equal(env.world.auditLog.at(-1)?.action, 'two_step.app_added');

  // The code used to set up cannot sign in another session.
  const replay = await call(
    verifySpec,
    env,
    'teacher:session:40000000-0000-4000-8000-000000000044',
    {
      method: 'totp',
      code,
    },
  );
  assert.equal(replay.body.error?.code, 'code_invalid');
});

Deno.test(
  'two-step-app: a first-step session cannot add the app to an account that has a step',
  async () => {
    const env = setup();
    const res = await call(spec, env, 'parent1:aal1', { action: 'start' });
    assert.equal(res.body.error?.code, 'weak_session');
    const confirm = await call(spec, env, 'parent1:aal1', { action: 'confirm', code: '123456' });
    assert.equal(confirm.body.error?.code, 'weak_session');
    assert.equal(env.steps.totp.get(IDS.parent1)?.pending_secret_enc, null);
  },
);

Deno.test(
  'two-step-app: a strong session replaces the app; the pending secret expires',
  async () => {
    const env = setup();
    const start = await call(spec, env, 'parent1:aal2', { action: 'start' });
    const secret = base32Decode((start.body.data as { secret: string }).secret);
    advance(env, 10 * 60_000 + 1);
    const late = await call(spec, env, 'parent1:aal2', {
      action: 'confirm',
      code: await hotp(secret, totpStep(env.world.clock)),
    });
    assert.equal(late.body.error?.code, 'code_expired');
    const again = await call(spec, env, 'parent1:aal2', { action: 'start' });
    const fresh = base32Decode((again.body.data as { secret: string }).secret);
    const ok = await call(spec, env, 'parent1:aal2', {
      action: 'confirm',
      code: await hotp(fresh, totpStep(env.world.clock)),
    });
    assert.equal(ok.status, 200);
    assert.equal(env.world.auditLog.at(-1)?.action, 'two_step.app_changed');
  },
);

Deno.test('two-step-app: not offered without SECOND_STEP_KEY', async () => {
  const env = setup({ totp: false });
  const res = await call(spec, env, 'teacher:aal1', { action: 'start' });
  assert.equal(res.body.error?.code, 'not_configured');
});

Deno.test(
  'two-step-app: removal needs a strong session and never takes the last step',
  async () => {
    const env = setup();
    assert.equal(
      (await call(spec, env, 'parent1:aal1', { action: 'remove' })).body.error?.code,
      'weak_session',
    );
    assert.equal((await call(spec, env, 'parent1:aal2', { action: 'remove' })).status, 200);
    assert.equal(env.steps.totp.has(IDS.parent1), false);
    assert.equal(env.world.auditLog.at(-1)?.action, 'two_step.app_removed');
    assert.equal(
      (await call(spec, env, 'parent1:aal2', { action: 'remove' })).body.error?.code,
      'last_step',
    );
  },
);

Deno.test('two-step-app: bad input', async () => {
  const env = setup();
  for (const body of [{}, { action: 'enrol' }, { action: 'confirm', code: 'abcdef' }]) {
    assert.equal((await call(spec, env, 'teacher:aal1', body)).body.error?.code, 'bad_request');
  }
});
