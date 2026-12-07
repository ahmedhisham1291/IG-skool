// W20 attacks on the kid's device sign-in: parallel guessing, codes that belong to another kid,
// codes that are not random, a device id read from the database, and signed-out sessions.
import assert from 'node:assert/strict';
import { spec as deviceCode } from '../device-code/logic.ts';
import { CODE_MAX_TRIES, deviceKey, generateCode, hashCode } from '../_shared/codes.ts';
import { call, IDS, KID1_SESSION, setup, type TestEnv } from '../_shared/testing/fakes.ts';
import { spec } from './logic.ts';

const NEW_DEVICE = 'device-kid2-new-phone-0001';
const kid2 = `kid2:session:50000000-0000-4000-8000-000000000001`;

async function appCode(env: TestEnv, kidId: string, parent = 'parent1:aal2'): Promise<string> {
  const res = await call(deviceCode, env, parent, { kid_id: kidId });
  return res.body.data?.code as string;
}

function wrong(code: string, by = 1): string {
  return String((Number(code) + by) % 1_000_000).padStart(6, '0');
}

Deno.test('register-session: guesses sent at once cannot pass the lock', async () => {
  const env = setup();
  const code = await appCode(env, IDS.kid2);
  // Ten wrong guesses at once: only five are checked, then the right code is locked out too.
  const answers = await Promise.all(
    Array.from({ length: 10 }, (_, i) =>
      call(spec, env, kid2, { device_id: NEW_DEVICE, code: wrong(code, i + 1) }),
    ),
  );
  const codes = answers.map((a) => a.body.error?.code);
  assert.equal(codes.filter((c) => c === 'code_invalid').length, CODE_MAX_TRIES - 1, codes.join());
  assert.equal(codes.filter((c) => c === 'code_locked').length, 10 - (CODE_MAX_TRIES - 1));
  assert.equal(env.world.codes[0]?.attempts, CODE_MAX_TRIES);
  const right = await call(spec, env, kid2, { device_id: NEW_DEVICE, code });
  assert.equal(right.body.error?.code, 'code_locked');
  assert.equal(env.world.kidSessions.has(IDS.kid2), false);
});

Deno.test("register-session: a parent's code works for that one child only", async () => {
  const env = setup();
  const forKid1 = await appCode(env, IDS.kid1);
  const forKid2 = await appCode(env, IDS.kid2);
  const forKid3 = await appCode(env, IDS.kid3, 'parent2:aal2');
  // A sibling and a child of another family each have their own code; the others' fail.
  for (const [token, code] of [
    [kid2, forKid1],
    [kid2, forKid3],
    ['kid3:session:50000000-0000-4000-8000-000000000003', forKid2],
  ] as const) {
    const res = await call(spec, env, token, { device_id: NEW_DEVICE, code });
    assert.equal(res.body.error?.code, 'code_invalid');
  }
  assert.equal(env.world.kidSessions.has(IDS.kid2), false);
  assert.equal(env.world.kidSessions.has(IDS.kid3), false);
  const own = await call(spec, env, kid2, {
    device_id: NEW_DEVICE,
    code: forKid2,
  });
  assert.equal(own.body.data?.status, 'registered');
});

Deno.test('codes: uniformly random digits, and the stored hash is bound to the kid', async () => {
  const counts = new Array(10).fill(0);
  const seen = new Set<string>();
  for (let i = 0; i < 5000; i++) {
    const code = generateCode();
    assert.match(code, /^\d{6}$/);
    seen.add(code);
    for (const d of code) counts[Number(d)]++;
  }
  assert.ok(seen.size > 4950, 'almost no repeats in 5000 codes');
  // 30000 digits: each digit 3000 times, give or take far less than 10%.
  for (const n of counts) assert.ok(n > 2700 && n < 3300, `digit count ${n}`);
  const secret = 'a test secret phrase';
  assert.notEqual(
    await hashCode('123456', IDS.kid1, secret),
    await hashCode('123456', IDS.kid2, secret),
  );
});

Deno.test('register-session: the database never holds the raw device id', async () => {
  const env = setup();
  const code = await appCode(env, IDS.kid2);
  await call(spec, env, kid2, { device_id: NEW_DEVICE, code });
  const stored = env.world.kidSessions.get(IDS.kid2)?.device_id ?? '';
  assert.match(stored, /^[0-9a-f]{64}$/);
  assert.notEqual(stored, NEW_DEVICE);
  // Knowing the stored value does not make another phone the registered one.
  const thief = await call(spec, env, 'kid2:session:50000000-0000-4000-8000-000000000009', {
    device_id: stored,
  });
  assert.equal(thief.body.data?.status, 'code_required');
  assert.equal(stored, await deviceKey(NEW_DEVICE));
});

Deno.test('guard: a signed-out or revoked session is refused everywhere', async () => {
  const env = setup();
  const token = `kid1:session:${KID1_SESSION}`;
  env.world.endedSessions.add(KID1_SESSION);
  const res = await call(spec, env, token, {
    device_id: 'device-kid1-registered-0001',
  });
  assert.equal(res.status, 401);
  assert.equal(res.body.error?.code, 'unauthenticated');
  const malformed = await call(spec, env, 'kid1:session:not-a-uuid', {
    device_id: NEW_DEVICE,
  });
  assert.equal(malformed.body.error?.code, 'unauthenticated');
});
