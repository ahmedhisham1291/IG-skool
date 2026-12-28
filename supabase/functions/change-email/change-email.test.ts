import assert from 'node:assert/strict';
import { abuseTests } from '../_shared/testing/abuse.ts';
import {
  advance,
  call,
  IDS,
  KID1_SESSION,
  setup,
  STRONG_SESSION,
  type TestEnv,
} from '../_shared/testing/fakes.ts';
import { spec } from './logic.ts';

const NEW = 'new.address@example.com';

abuseTests({
  spec,
  body: { action: 'start', email: NEW },
  goodToken: 'parent1:aal2',
  wrongRoleTokens: ['teacher:aal2', 'admin:aal2', `kid1:session:${KID1_SESSION}`],
  weakToken: 'parent1:aal1',
});

const start = (env: TestEnv, email = NEW) =>
  call(spec, env, 'parent1:aal2', { action: 'start', email });
const confirm = (env: TestEnv, code: string) =>
  call(spec, env, 'parent1:aal2', { action: 'confirm', code });
const sentCode = (env: TestEnv) => /code is (\d{6})/.exec(env.email.sent.at(-1)?.text ?? '')![1]!;

Deno.test(
  'change-email: the old address stays until the new one is proven, then is told',
  async () => {
    const env = setup();
    assert.equal((await start(env)).status, 200);
    assert.equal(env.email.sent[0]?.to, NEW);
    assert.equal(env.world.emails.get(IDS.parent1), 'parent1@example.com');
    const code = sentCode(env);
    assert.ok(!JSON.stringify([...env.steps.emailChanges]).includes(code), 'only its hash is kept');
    assert.equal((await confirm(env, code)).status, 200);
    assert.equal(env.world.emails.get(IDS.parent1), NEW);
    const notice = env.email.sent.at(-1);
    assert.equal(notice?.to, 'parent1@example.com');
    assert.ok(!/\d{6}|http/.test(notice?.text ?? ''), 'no code and no link');
    assert.ok(!notice?.text.includes(NEW), 'the old mailbox does not learn the new address');
    assert.deepEqual(env.world.revoked, [{ userId: IDS.parent1, keep: STRONG_SESSION }]);
    assert.deepEqual(env.steps.notes, [{ userId: IDS.parent1, kind: 'email_changed', data: {} }]);
    assert.equal((await confirm(env, code)).body.error?.code, 'code_expired', 'a code works once');
  },
);

Deno.test(
  'change-email: an address of another account is refused only after its code',
  async () => {
    const env = setup();
    const taken = await start(env, 'parent2@example.com');
    assert.deepEqual(taken, await start(setup()));
    assert.equal((await confirm(env, sentCode(env))).body.error?.code, 'email_taken');
    assert.equal(env.world.emails.get(IDS.parent1), 'parent1@example.com');
    assert.equal(env.steps.notes.length, 0);
  },
);

Deno.test('change-email: wrong codes lock, codes expire, sends are limited', async () => {
  const env = setup();
  await start(env);
  const code = sentCode(env);
  const wrong = code === '000000' ? '111111' : '000000';
  for (let i = 0; i < 2; i++) {
    assert.equal((await confirm(env, wrong)).body.error?.code, 'code_invalid');
  }
  assert.equal((await confirm(env, wrong)).body.error?.code, 'email_code_locked', 'the 3rd');
  assert.equal((await confirm(env, code)).body.error?.code, 'email_code_locked');
  assert.equal((await start(env)).body.error?.code, 'email_code_locked', 'no new code either');
  advance(env, 15 * 60_000);
  assert.equal((await confirm(env, code)).body.error?.code, 'code_expired', 'the code is gone');
  const late = setup();
  await start(late);
  advance(late, 10 * 60_000 + 1);
  assert.equal((await confirm(late, sentCode(late))).body.error?.code, 'code_expired');
  const busy = setup();
  await start(busy);
  assert.equal((await start(busy)).body.error?.code, 'rate_limited');
});

Deno.test('change-email: off without email or WhatsApp', async () => {
  assert.equal((await start(setup({ email: false }))).body.error?.code, 'not_configured');
  assert.equal((await start(setup({ whatsapp: false }))).body.error?.code, 'not_configured');
});

Deno.test('change-email: an email that did not leave is told, with a code of its own', async () => {
  const env = setup();
  env.email.send = () => Promise.reject(new Error('resend.send: refused'));
  const answer = await start(env);
  assert.equal(answer.status, 503);
  assert.equal(answer.body.error?.code, 'email_failed');
});

Deno.test('change-email: a right code whose answer was lost works on the next try', async () => {
  const env = setup();
  await start(env);
  const code = sentCode(env);
  const tryCode = env.steps.tryEmailCode;
  env.steps.tryEmailCode = async (...args) => {
    await tryCode.apply(env.steps, args);
    throw new Error('try_email_code: a recognisable failure phrase');
  };
  assert.equal((await confirm(env, code)).body.error?.code, 'internal');
  assert.equal(env.world.emails.get(IDS.parent1), 'parent1@example.com');
  env.steps.tryEmailCode = tryCode;
  assert.equal((await confirm(env, code)).status, 200);
  assert.equal(env.world.emails.get(IDS.parent1), NEW);
});
