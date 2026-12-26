// create-kid and the family (adr 0085, 0127): the limit setting, no free week, and paid places.
import assert from 'node:assert/strict';
import { MAX_KIDS_PER_FAMILY } from '@ig-skool/shared';
import { call, IDS, setup } from '../_shared/testing/fakes.ts';
import { spec } from './logic.ts';

const body = {
  first_name: 'Sara',
  username: 'sara_k',
  school_year: 8,
  consent_text_version: 'v1',
};

function add(env: ReturnType<typeof setup>, token: string, username: string) {
  return call(spec, env, token, { ...body, username });
}

Deno.test('create-kid: a new kid gets no free week, with the free period on or off', async () => {
  for (const free of [true, false]) {
    const env = setup();
    env.world.settings.set('free_period', free);
    const res = await add(env, 'parent2:aal2', 'sara_a');
    assert.equal(res.status, 200);
    assert.equal(env.billing.entitlements.length, 0);
    assert.equal('free_week' in (env.world.auditLog.at(-1)?.data ?? {}), false);
  }
});

Deno.test('create-kid: the family limit follows family.max_kids', async () => {
  const env = setup();
  env.world.settings.set('family.max_kids', 3);
  assert.equal((await add(env, 'parent1:aal2', 'sara_a')).status, 200);
  const full = await add(env, 'parent1:aal2', 'sara_b');
  assert.equal(full.body.error?.code, 'conflict');
  assert.match(full.body.error?.message ?? '', /at most 3/);
});

Deno.test('create-kid: the family.max_kids setting is MAX_KIDS_PER_FAMILY', async () => {
  const sql = await Deno.readTextFile(
    new URL('../../migrations/20261226210000_family_of_ten_no_free_week.sql', import.meta.url),
  );
  assert.match(
    sql,
    new RegExp(`value = '${MAX_KIDS_PER_FAMILY}'::jsonb where key = 'family.max_kids'`),
  );
  assert.match(sql, new RegExp(`^\\s+${MAX_KIDS_PER_FAMILY}\\)$`, 'm'));
});

Deno.test(
  'create-kid: a new kid of a paying family waits until the parent gives it a seat',
  async () => {
    const env = setup();
    env.world.settings.set('free_period', false);
    env.billing.subscriptions.set(IDS.parent2, {
      level: 2,
      provider: 'mock',
      periodEnd: '2027-01-01T00:00:00Z',
    });
    const res = await add(env, 'parent2:aal2', 'sara_a');
    assert.equal(res.status, 200);
    const id = (res.body.data?.kid as { id: string }).id;
    const facts = await env.billing.familyFacts(IDS.parent2);
    assert.equal(facts?.kids.find((k) => k.id === id)?.access, 'none');
    assert.equal(facts?.kids.find((k) => k.id === id)?.seat, false);
  },
);

Deno.test('create-kid: a plan with every place taken never blocks adding a kid', async () => {
  const env = setup();
  env.world.settings.set('free_period', false);
  env.billing.subscriptions.set(IDS.parent1, {
    level: 2,
    provider: 'mock',
    periodEnd: '2027-01-01T00:00:00Z',
  });
  const res = await add(env, 'parent1:aal2', 'sara_a');
  assert.equal(res.status, 200);
  const id = (res.body.data?.kid as { id: string }).id;
  assert.equal(
    env.billing.entitlements.some((e) => e.kidId === id),
    false,
  );
});

Deno.test('create-kid: when the paid places cannot be settled, no kid is left behind', async () => {
  const env = setup();
  env.billing.recomputeFamily = () => Promise.reject(new Error('connection lost'));
  assert.equal((await add(env, 'parent2:aal2', 'sara_a')).status, 500);
  assert.equal(
    [...env.world.profiles.values()].some((p) => p.username === 'sara_a'),
    false,
  );
});
