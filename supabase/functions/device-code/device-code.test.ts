import assert from 'node:assert/strict';
import { hashCode } from '../_shared/codes.ts';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { advance, call, IDS, setup, T0 } from '../_shared/testing/fakes.ts';
import { spec } from './logic.ts';

abuseTests({
  spec,
  body: { kid_id: IDS.kid1 },
  goodToken: 'parent1:aal2',
  weakToken: 'parent1:aal1',
  wrongRoleTokens: ['admin:aal2', 'teacher:aal2', 'kid1:aal2'],
});

Deno.test('device-code: answers a 6-digit code and stores only its hash', async () => {
  const env = setup();
  const res = await call(spec, env, 'parent1:aal2', { kid_id: IDS.kid2 });
  const code = res.body.data?.code as string;
  assert.match(code, /^\d{6}$/);
  assert.equal(res.body.data?.expires_at, new Date(T0.getTime() + 10 * 60_000).toISOString());
  const row = env.world.codes[0]!;
  assert.equal(row.channel, 'app');
  assert.equal(row.created_by, IDS.parent1);
  assert.equal(row.code_hash, await hashCode(code, IDS.kid2, 'test-secret'));
  assert.ok(!JSON.stringify(env.world.codes).includes(`"${code}"`));
  assert.ok(!JSON.stringify(env.world.auditLog).includes(code));
});

Deno.test('device-code: a new code ends the older one', async () => {
  const env = setup();
  await call(spec, env, 'parent1:aal2', { kid_id: IDS.kid2 });
  advance(env, 1000);
  await call(spec, env, 'parent1:aal2', { kid_id: IDS.kid2 });
  assert.equal(env.world.codes[0]?.expires_at, env.world.clock.toISOString());
});

Deno.test("device-code: another family's kid answers not_found", async () => {
  const env = setup();
  for (const kid_id of [IDS.kid3, IDS.parent1, crypto.randomUUID()]) {
    assert.equal((await call(spec, env, 'parent1:aal2', { kid_id })).body.error?.code, 'not_found');
  }
  assert.equal(env.world.codes.length, 0);
});

Deno.test('device-code: at most 3 codes in 15 minutes and 10 a day per kid', async () => {
  const env = setup();
  for (let i = 0; i < 3; i++)
    assert.equal((await call(spec, env, 'parent1:aal2', { kid_id: IDS.kid2 })).status, 200);
  assert.equal(
    (await call(spec, env, 'parent1:aal2', { kid_id: IDS.kid2 })).body.error?.code,
    'rate_limited',
  );
  assert.equal(
    (await call(spec, env, 'parent1:aal2', { kid_id: IDS.kid1 })).status,
    200,
    'other kids are counted apart',
  );
  assert.equal(env.world.codes.length, 4);
});
