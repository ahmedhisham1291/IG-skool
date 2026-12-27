// A-38: a call that fails half-way leaves no kid without a consent, whatever is lost, and the same
// request sent again gives the kid. For a parent (create-kid) and an admin (admin-create-kid).
import assert from 'node:assert/strict';
import { spec as adminCreateKid } from '../admin-create-kid/logic.ts';
import { spec as createKid } from '../create-kid/logic.ts';
import { call, IDS, setup, type TestEnv } from './testing/fakes.ts';

const body = {
  first_name: 'Sara',
  username: 'sara_k',
  school_year: 8,
  consent_text_version: 'v1',
};

const paths = [
  {
    name: 'create-kid',
    add: (env: TestEnv, changed = {}) =>
      call(createKid, env, 'parent2:aal2', { ...body, ...changed }),
    consent: { method: 'parent', recorded_by: null },
  },
  {
    name: 'admin-create-kid',
    add: (env: TestEnv, changed = {}) =>
      call(adminCreateKid, env, 'admin:aal2', {
        ...body,
        parent_id: IDS.parent2,
        parent_agreed: true,
        ...changed,
      }),
    consent: { method: 'admin', recorded_by: IDS.admin },
  },
];

const newKids = (env: TestEnv) =>
  [...env.world.profiles.values()].filter((p) => p.username === body.username);

/** The kids of the world that no consent row covers, the three of the fixture left out. */
function withoutConsent(env: TestEnv): string[] {
  const covered = new Set(env.world.consents.map((c) => c.kid_id));
  return newKids(env)
    .filter((k) => !covered.has(k.id))
    .map((k) => `${k.username} (school year ${k.school_year ?? 'not set'})`);
}

const kidId = (res: Awaited<ReturnType<typeof call>>) => (res.body.data?.kid as { id: string })?.id;

for (const { name, add, consent } of paths) {
  const oneKidWithConsent = (env: TestEnv) => {
    assert.equal(newKids(env).length, 1);
    assert.equal(newKids(env)[0]?.school_year, 8);
    assert.deepEqual(
      env.world.consents.map((c) => [c.parent_id, c.kid_id, c.method, c.recorded_by]),
      [[IDS.parent2, newKids(env)[0]?.id, consent.method, consent.recorded_by]],
    );
  };

  Deno.test(`${name}: Auth made the kid and its answer was lost`, async () => {
    const env = setup();
    const create = env.world.createUser.bind(env.world);
    env.world.createUser = async (user) => {
      await create(user);
      throw new Error('auth.createUser: time_limit');
    };
    await add(env);
    assert.deepEqual(withoutConsent(env), [], 'no kid without a consent outlasts the call');
    env.world.createUser = create;
    const again = await add(env);
    assert.equal(again.status, 200, JSON.stringify(again.body));
    assert.equal(kidId(again), newKids(env)[0]?.id);
    oneKidWithConsent(env);
  });

  Deno.test(`${name}: Auth makes the kid only after the call has given up`, async () => {
    const env = setup();
    env.world.settings.set('family.max_kids', 2); // the late kid takes the last place
    const create = env.world.createUser.bind(env.world);
    let late = () => Promise.resolve<unknown>(null);
    env.world.createUser = (user) => {
      late = () => create(user);
      return Promise.reject(new Error('auth.createUser: time_limit'));
    };
    assert.equal((await add(env)).status, 500);
    await late();
    assert.deepEqual(withoutConsent(env), []);
    env.world.createUser = create;
    assert.equal((await add(env)).status, 200, 'the repeat finds the kid');
    oneKidWithConsent(env);
  });

  Deno.test(`${name}: the consent cannot be stored and no user can be deleted`, async () => {
    const env = setup();
    const record = env.world.recordNewKid.bind(env.world);
    env.world.recordNewKid = () => Promise.reject(new Error('record_new_kid: time_limit'));
    env.world.failing.add('deleteUser');
    assert.equal((await add(env)).status, 500);
    assert.deepEqual(withoutConsent(env), [], 'no kid without a consent outlasts the call');
    env.world.recordNewKid = record;
    env.world.failing.clear();
    const again = await add(env);
    assert.equal(again.status, 200, JSON.stringify(again.body));
    oneKidWithConsent(env);
  });
}
