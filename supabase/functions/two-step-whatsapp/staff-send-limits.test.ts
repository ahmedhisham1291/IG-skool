// C-1 (adr 0051): the web panel calls the functions from its own server, so every staff member
// arrives from one client address. Staff sends are limited per number and per user only; parents
// keep the per-address and per-network limits too.
import assert from 'node:assert/strict';
import { call, IDS, setup, type TestEnv, WEAK_SESSION } from '../_shared/testing/fakes.ts';
import { addressLimitsApply } from '../_shared/second_step.ts';
import { spec } from './logic.ts';

const STAFF = ['teacher', 'editor', 'admin'] as const;
// The panel's requests carry no client header in these tests, so all callers share 'unknown'.
const SHARED = 'unknown';

/** Invented numbers, one block of 100 per staff member. */
const phone = (block: number, i: number) => `+20100555${block}1${String(i).padStart(2, '0')}`;

function windowed(env: TestEnv): TestEnv {
  env.world.windowedRateLimits = true;
  return env;
}

/** Fills the shared address and network budgets of WhatsApp sends, both windows. */
function useUpSharedBudgets(env: TestEnv): void {
  const at = env.world.clock.getTime() / 1000;
  const fill = (key: string, windowS: number, count: number) =>
    env.world.rateCounts.set(`${key}:${windowS}@${Math.floor(at / windowS)}`, count);
  fill(`wa-send:address:${SHARED}`, 900, 10);
  fill(`wa-send:address:${SHARED}`, 86400, 40);
  fill(`wa-send:net:${SHARED}`, 900, 30);
  fill(`wa-send:net:${SHARED}`, 86400, 120);
}

const sharedKeys = (env: TestEnv) =>
  [...env.world.rateCounts.keys()].filter(
    (k) => k.startsWith('wa-send:address:') || k.startsWith('wa-send:net:'),
  );

Deno.test('staff send limits: the rule follows the role of the session', () => {
  for (const role of STAFF) assert.equal(addressLimitsApply(role), false, role);
  assert.equal(addressLimitsApply('parent'), true);
  assert.equal(addressLimitsApply('kid'), true);
});

Deno.test(
  'staff send limits: three staff behind the panel send 15 codes; each stops at their own 5',
  async () => {
    const env = windowed(setup());
    for (const [block, who] of STAFF.entries()) {
      for (let i = 0; i < 5; i++) {
        const res = await call(spec, env, `${who}:aal1`, {
          action: 'start',
          phone: phone(block, i),
        });
        assert.equal(res.status, 200, `${who} send ${i + 1}`);
      }
      const sixth = await call(spec, env, `${who}:aal1`, {
        action: 'start',
        phone: phone(block, 9),
      });
      assert.equal(sixth.body.error?.code, 'rate_limited', `${who}: per-user limit`);
    }
    assert.equal(env.whatsapp.sent.length, 15, 'more than the 10 one address may send');
    assert.deepEqual(sharedKeys(env), [], 'staff sends do not use the shared budgets');
  },
);

Deno.test(
  'staff send limits: with the address and network used up, staff still get codes',
  async () => {
    const env = windowed(setup());
    useUpSharedBudgets(env);
    for (const [block, who] of STAFF.entries()) {
      const res = await call(spec, env, `${who}:aal1`, { action: 'start', phone: phone(block, 0) });
      assert.equal(res.status, 200, who);
    }
    assert.equal(env.whatsapp.sent.length, 3);
    // The per-number limit still holds across staff accounts (1 a minute per number).
    const again = await call(spec, env, 'admin:aal1', { action: 'start', phone: phone(0, 0) });
    assert.equal(again.body.error?.code, 'rate_limited', 'per-number limit');
    // And the per-user limit with a used-up budget already counted.
    const user = windowed(setup());
    useUpSharedBudgets(user);
    const bucket = Math.floor(user.world.clock.getTime() / 1000 / 900);
    user.world.rateCounts.set(`wa-send:user:${IDS.editor}:900@${bucket}`, 5);
    const res = await call(spec, user, 'editor:aal1', { action: 'start', phone: phone(1, 0) });
    assert.equal(res.body.error?.code, 'rate_limited', 'per-user limit');
    assert.deepEqual(user.whatsapp.sent, []);
  },
);

Deno.test('staff send limits: parents behind one address are still stopped', async () => {
  const counted = windowed(setup());
  const ok = await call(spec, counted, 'parent1:aal1', { action: 'send' });
  assert.equal(ok.status, 200);
  assert.equal(sharedKeys(counted).length, 4, 'a parent send counts per address and network');

  const address = windowed(setup());
  const at = address.world.clock.getTime() / 1000;
  address.world.rateCounts.set(`wa-send:address:${SHARED}:900@${Math.floor(at / 900)}`, 10);
  const first = await call(spec, address, 'parent1:aal1', { action: 'send' });
  assert.equal(first.body.error?.code, 'rate_limited', 'per-address limit');
  const second = await call(spec, address, 'parent2:aal1', { action: 'start', phone: phone(5, 0) });
  assert.equal(second.body.error?.code, 'rate_limited', 'per-address limit, another parent');
  assert.deepEqual(address.whatsapp.sent, []);

  const network = windowed(setup());
  const netAt = network.world.clock.getTime() / 1000;
  network.world.rateCounts.set(`wa-send:net:${SHARED}:86400@${Math.floor(netAt / 86400)}`, 120);
  const net = await call(spec, network, 'parent2:aal1', { action: 'start', phone: phone(5, 1) });
  assert.equal(net.body.error?.code, 'rate_limited', 'per-network limit');
  assert.deepEqual(network.whatsapp.sent, []);
});

Deno.test('staff send limits: a first-step staff session is otherwise unchanged', async () => {
  const env = windowed(setup({ captcha: true }));
  useUpSharedBudgets(env);
  const none = await call(spec, env, 'teacher:aal1', { action: 'start', phone: phone(0, 0) });
  assert.equal(none.body.error?.code, 'captcha_failed', 'Turnstile still required');
  const pass = { turnstile_token: 'test pass token' };
  const noNumber = await call(spec, env, 'teacher:aal1', { action: 'send', ...pass });
  assert.equal(noNumber.body.error?.code, 'not_found', 'no verified number to send to');
  const removed = await call(spec, env, 'teacher:aal1', { action: 'remove' });
  assert.equal(removed.body.error?.code, 'weak_session');
  const start = await call(spec, env, 'teacher:aal1', {
    action: 'start',
    phone: phone(0, 0),
    ...pass,
  });
  assert.equal(start.status, 200);
  const ok = await call(spec, env, 'teacher:aal1', { action: 'confirm', code: '246810' });
  assert.equal(ok.status, 200);
  assert.equal(await env.world.sessionStrength(IDS.teacher, WEAK_SESSION), 'strong');
  // A second first-step session cannot change the number now that one is set up.
  const late = await call(spec, env, 'teacher:session:40000000-0000-4000-8000-000000000056', {
    action: 'start',
    phone: phone(0, 1),
    ...pass,
  });
  assert.equal(late.body.error?.code, 'weak_session');
  assert.equal(env.whatsapp.sent.length, 1);
});
