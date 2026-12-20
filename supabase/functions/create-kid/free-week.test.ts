// create-kid and payments (adr 0085): the free week, the family limit setting and the move-up
// refusal, which never happens while the free period is on.
import assert from 'node:assert/strict';
import { call, IDS, setup, TEST_TRIAL_MEMORY_KEY_B64 } from '../_shared/testing/fakes.ts';
import { FakeBilling } from '../_shared/testing/fake_billing.ts';
import { importTrialMemoryKey, memoryHashes } from '../_shared/trial_memory.ts';
import { MAX_KIDS, spec } from './logic.ts';

const body = {
  first_name: 'Sara',
  username: 'sara_k',
  school_year: 8,
  consent_text_version: 'v1',
};

function add(env: ReturnType<typeof setup>, token: string, username: string) {
  return call(spec, env, token, { ...body, username });
}

Deno.test('create-kid: a new kid gets a free week, recorded for the family', async () => {
  const env = setup();
  const res = await add(env, 'parent2:aal2', 'sara_a');
  assert.equal(res.status, 200);
  const id = (res.body.data?.kid as { id: string }).id;
  assert.equal(env.billing.trialsUsed.get(IDS.parent2), 1);
  const trial = env.billing.entitlements.find((e) => e.kidId === id);
  assert.equal(trial?.kind, 'trial');
  assert.equal(
    new Date(trial?.endsAt ?? 0).getTime() - env.world.clock.getTime(),
    7 * 24 * 60 * 60 * 1000,
  );
  assert.equal(env.world.auditLog.at(-1)?.data?.free_week, true);
});

Deno.test(
  'create-kid: three free weeks per family for life, deleting a kid gives none back',
  async () => {
    const env = setup();
    const ids: string[] = [];
    for (const name of ['sara_a', 'sara_b', 'sara_c']) {
      const res = await add(env, 'parent2:aal2', name);
      ids.push((res.body.data?.kid as { id: string }).id);
    }
    assert.equal(env.billing.trialsUsed.get(IDS.parent2), 3);
    await env.world.deleteUser(ids[0] ?? '');
    const again = await add(env, 'parent2:aal2', 'sara_d');
    assert.equal(again.status, 200);
    assert.equal(env.billing.trialsUsed.get(IDS.parent2), 3);
    const fourth = (again.body.data?.kid as { id: string }).id;
    assert.equal(
      env.billing.entitlements.some((e) => e.kidId === fourth),
      false,
    );
    assert.equal(env.world.auditLog.at(-1)?.data?.free_week, false);
  },
);

Deno.test(
  'create-kid: on Pro with no free week left, moving up comes first (free period off)',
  async () => {
    const env = setup();
    env.billing.trialsUsed.set(IDS.parent1, 3);
    env.billing.subscriptions.set(IDS.parent1, {
      level: 2,
      provider: 'mock',
      periodEnd: '2027-01-01T00:00:00Z',
    });
    env.world.settings.set('free_period', false);
    const refused = await add(env, 'parent1:aal2', 'sara_a');
    assert.equal(refused.status, 409);
    assert.equal(refused.body.error?.code, 'upgrade_required');
    assert.equal(env.world.created.length, 0);
    env.billing.subscriptions.set(IDS.parent1, {
      level: 3,
      provider: 'mock',
      periodEnd: '2027-01-01T00:00:00Z',
    });
    assert.equal((await add(env, 'parent1:aal2', 'sara_b')).status, 200);
  },
);

Deno.test('create-kid: the move-up refusal cannot happen while the free period is on', async () => {
  const env = setup();
  env.billing.trialsUsed.set(IDS.parent1, 3);
  env.billing.subscriptions.set(IDS.parent1, {
    level: 1,
    provider: 'mock',
    periodEnd: '2027-01-01T00:00:00Z',
  });
  assert.equal((await add(env, 'parent1:aal2', 'sara_a')).status, 200);
});

Deno.test('create-kid: on Pro with a free week left, the kid gets it', async () => {
  const env = setup();
  env.world.settings.set('free_period', false);
  env.billing.trialsUsed.set(IDS.parent1, 2);
  env.billing.subscriptions.set(IDS.parent1, {
    level: 2,
    provider: 'mock',
    periodEnd: '2027-01-01T00:00:00Z',
  });
  assert.equal((await add(env, 'parent1:aal2', 'sara_a')).status, 200);
  assert.equal(env.billing.trialsUsed.get(IDS.parent1), 3);
});

Deno.test('create-kid: the family limit follows family.max_kids', async () => {
  const env = setup();
  env.world.settings.set('family.max_kids', 3);
  assert.equal((await add(env, 'parent1:aal2', 'sara_a')).status, 200);
  const full = await add(env, 'parent1:aal2', 'sara_b');
  assert.equal(full.body.error?.code, 'conflict');
  assert.match(full.body.error?.message ?? '', /at most 3/);
});

Deno.test('create-kid: a remembered deleted family starts from its free weeks used', async () => {
  const env = setup({ trialMemory: true });
  const key = await importTrialMemoryKey(TEST_TRIAL_MEMORY_KEY_B64);
  const [hash] = await memoryHashes(key, {
    email: ' Parent2@Example.com ',
    identities: [],
    phone: null,
  });
  env.billing.memory.set(hash ?? '', { used: 3, expiresAt: '2027-12-01T00:00:00Z' });
  const res = await add(env, 'parent2:aal2', 'sara_a');
  assert.equal(res.status, 200);
  assert.equal(env.billing.trialsUsed.get(IDS.parent2), 3);
  assert.equal(env.billing.entitlements.length, 0);
});

Deno.test('create-kid: without TRIAL_MEMORY_KEY nothing is looked up', async () => {
  const env = setup();
  env.billing.memory.set('a'.repeat(64), { used: 3, expiresAt: '2027-12-01T00:00:00Z' });
  env.world.getSignInFacts = () => Promise.reject(new Error('must not be called'));
  assert.equal((await add(env, 'parent2:aal2', 'sara_a')).status, 200);
  assert.equal(env.billing.trialsUsed.get(IDS.parent2), 1);
});

Deno.test('create-kid: the family.max_kids setting starts at MAX_KIDS_PER_FAMILY', async () => {
  const sql = await Deno.readTextFile(
    new URL('../../migrations/20261215090200_free_week_family_limit.sql', import.meta.url),
  );
  assert.match(sql, new RegExp(`'family.max_kids', '${MAX_KIDS}'::jsonb`));
  assert.match(sql, new RegExp(`^\\s+${MAX_KIDS}\\)$`, 'm'));
});

Deno.test('create-kid: a new kid of a paying family gets its paid place at once', async () => {
  const env = setup();
  env.world.settings.set('free_period', false);
  env.billing.trialsUsed.set(IDS.parent2, 3);
  env.billing.subscriptions.set(IDS.parent2, {
    level: 2,
    provider: 'mock',
    periodEnd: '2027-01-01T00:00:00Z',
  });
  const res = await add(env, 'parent2:aal2', 'sara_a');
  assert.equal(res.status, 200);
  const id = (res.body.data?.kid as { id: string }).id;
  assert.equal(env.billing.entitlements.find((e) => e.kidId === id)?.kind, 'pro');
  const facts = await env.billing.familyFacts(IDS.parent2);
  assert.equal(facts?.kids.find((k) => k.id === id)?.access, 'pro');
});

// A-33: a grant that committed and then lost its answer (a timeout, a dropped connection). The
// kid is undone, and its free week goes back to the family before the kid is deleted.
function grantThenLoseAnswer(env: ReturnType<typeof setup>): void {
  const grant = env.billing.grantFreeWeek.bind(env.billing);
  env.billing.grantFreeWeek = async (parentId, kidId, memory) => {
    await grant(parentId, kidId, memory);
    throw new Error('grant_free_week: connection lost');
  };
}

Deno.test('create-kid: a grant whose answer was lost leaves the family its free week', async () => {
  const env = setup();
  env.billing.trialsUsed.set(IDS.parent2, 2);
  grantThenLoseAnswer(env);
  const res = await add(env, 'parent2:aal2', 'sara_a');
  assert.equal(res.status, 500);
  assert.equal(
    [...env.world.profiles.values()].some((p) => p.username === 'sara_a'),
    false,
  );
  assert.equal(env.billing.trialsUsed.get(IDS.parent2), 2);
  assert.equal(
    env.billing.entitlements.some((e) => e.kind === 'trial'),
    false,
  );
  env.billing.grantFreeWeek = FakeBilling.prototype.grantFreeWeek.bind(env.billing);
  const again = await add(env, 'parent2:aal2', 'sara_b');
  assert.equal(again.status, 200);
  assert.equal(env.world.auditLog.at(-1)?.data?.free_week, true);
  assert.equal(env.billing.trialsUsed.get(IDS.parent2), 3);
});

Deno.test('create-kid: a failure before the grant gives nothing back', async () => {
  const env = setup();
  env.billing.trialsUsed.set(IDS.parent2, 1);
  env.world.insertConsent = () => Promise.reject(new Error('db down'));
  assert.equal((await add(env, 'parent2:aal2', 'sara_a')).status, 500);
  assert.equal(env.billing.trialsUsed.get(IDS.parent2), 1);
  assert.equal(
    env.errors.some((e) => e.event === 'create-kid.free_week_revoke_failed'),
    false,
  );
});

Deno.test(
  'create-kid: when the give-back fails, the kid is still removed and it is logged',
  async () => {
    const env = setup();
    grantThenLoseAnswer(env);
    env.billing.revokeFreeWeek = () =>
      Promise.reject(new Error('revoke_free_week: secret detail sara_a'));
    const res = await add(env, 'parent2:aal2', 'sara_a');
    assert.equal(res.status, 500);
    assert.equal(
      [...env.world.profiles.values()].some((p) => p.username === 'sara_a'),
      false,
    );
    const logged = env.errors.find((e) => e.event === 'create-kid.free_week_revoke_failed');
    assert.deepEqual(logged?.data, { name: 'Error', where: 'revoke_free_week' });
  },
);
