import assert from 'node:assert/strict';
import {
  FixedCodeSender,
  MockCodeSender,
  resetCodeSenderFromEnv,
  TwilioVerifySender,
} from './code_sender.ts';
import { generateKidCode, kidCodeHash, maskPhone, timingSafeEqual, toE164 } from './codes.ts';
import { ResendSender } from './email.ts';
import { parseEnv } from './env.ts';
import { type GuardRule, guardCall } from './guard.ts';
import { IDS, KID1_SESSION, setup } from './testing/fakes.ts';

const BASE_ENV = {
  SUPABASE_URL: 'http://127.0.0.1:54321',
  SUPABASE_ANON_KEY: 'anon',
  SUPABASE_SERVICE_ROLE_KEY: 'service',
};

Deno.test('env: required variables, and optional services off while incomplete', () => {
  const env = parseEnv({
    ...BASE_ENV,
    TWILIO_ACCOUNT_SID: 'AC1',
    TWILIO_AUTH_TOKEN: ' ',
    RESEND_API_KEY: 're_1',
  });
  assert.equal(env.twilio, null);
  assert.equal(env.resend, null);
  assert.equal(env.appName, 'IG-Skool');
  const full = parseEnv({
    ...BASE_ENV,
    TWILIO_ACCOUNT_SID: 'AC1',
    TWILIO_AUTH_TOKEN: 't',
    TWILIO_VERIFY_SERVICE_SID: 'VA1',
    RESEND_API_KEY: 're_1',
    EMAIL_FROM: 'IG-Skool <hello@example.com>',
  });
  assert.deepEqual(full.twilio, { accountSid: 'AC1', authToken: 't', verifyServiceSid: 'VA1' });
  assert.equal(full.resend?.from, 'IG-Skool <hello@example.com>');
});

Deno.test('env: the mail catcher is for the local stack only', () => {
  const EMAIL_MOCK_URL = 'http://catcher:8025';
  assert.equal(parseEnv({ ...BASE_ENV, EMAIL_MOCK_URL }).mailCatcher, EMAIL_MOCK_URL);
  const hosted = parseEnv({
    ...BASE_ENV,
    SUPABASE_URL: 'https://project.supabase.co',
    EMAIL_MOCK_URL,
  });
  assert.equal(hosted.mailCatcher, null);
  assert.ok(hosted.warnings.includes('env.email_mock_refused_on_hosted'));
});

Deno.test('env: resets need Turnstile, and say when they share the Verify service', async () => {
  const raw = {
    ...BASE_ENV,
    TWILIO_ACCOUNT_SID: 'AC1',
    TWILIO_AUTH_TOKEN: 't',
    TWILIO_VERIFY_SERVICE_SID: 'VA1',
  };
  const bare = parseEnv(raw);
  assert.ok(bare.warnings.includes('env.whatsapp_reset_off_without_turnstile'));
  assert.ok(bare.warnings.includes('env.whatsapp_reset_shares_verify_service'));
  assert.equal(resetCodeSenderFromEnv(bare.twilio, null, false, null), null);
  const same = parseEnv({ ...raw, TWILIO_VERIFY_RESET_SERVICE_SID: 'VA1' });
  assert.ok(same.warnings.includes('env.whatsapp_reset_shares_verify_service'));
  const full = parseEnv({
    ...raw,
    TWILIO_VERIFY_RESET_SERVICE_SID: 'VA2',
    TURNSTILE_SECRET_KEY: 'a turnstile secret',
  });
  assert.ok(!full.warnings.some((w) => w.startsWith('env.whatsapp_reset')));
  const urls: string[] = [];
  const real = globalThis.fetch;
  globalThis.fetch = ((url: string) => {
    urls.push(url);
    return Promise.resolve(Response.json({ status: 'pending' }, { status: 201 }));
  }) as typeof fetch;
  try {
    for (const sid of [full.twilioResetServiceSid, null]) {
      await resetCodeSenderFromEnv(full.twilio, sid, true, null)?.start('+201001234821');
    }
  } finally {
    globalThis.fetch = real;
  }
  assert.deepEqual(
    urls.map((u) => u.split('/').at(-2)),
    ['VA2', 'VA1'],
    'its own service, or the shared one while it is not set',
  );
});

Deno.test('env: names a missing or bad variable without its value', () => {
  assert.throws(() => parseEnv({ ...BASE_ENV, SUPABASE_URL: 'not a url' }), /SUPABASE_URL/);
  assert.throws(
    () => parseEnv({ ...BASE_ENV, SUPABASE_SERVICE_ROLE_KEY: '' }),
    /SUPABASE_SERVICE_ROLE_KEY/,
  );
  try {
    parseEnv({ ...BASE_ENV, SUPABASE_URL: 'secret-value' });
  } catch (error) {
    assert.ok(!(error as Error).message.includes('secret-value'));
  }
});

Deno.test('codes: eight digits from the secure source, every value reachable', () => {
  for (let i = 0; i < 50; i++) assert.match(generateKidCode(), /^\d{8}$/);
  const fixed = (values: number[]) => (buf: Uint32Array) => {
    buf[0] = values.shift() ?? 0;
  };
  assert.equal(generateKidCode(fixed([0])), '00000000');
  assert.equal(generateKidCode(fixed([99_999_999])), '99999999');
  assert.equal(generateKidCode(fixed([100_000_007])), '00000007');
  // 4_200_000_000 and above would make the low codes likelier: they are drawn again.
  assert.equal(generateKidCode(fixed([4_200_000_000, 0xffffffff, 12_345_678])), '12345678');
  assert.equal(generateKidCode(fixed([4_199_999_999])), '99999999');
});

Deno.test('codes: one keyed hash per code, found by the code alone', async () => {
  const a = await kidCodeHash('12345678', 's1');
  assert.match(a, /^[0-9a-f]{64}$/);
  assert.equal(a, await kidCodeHash('12345678', 's1'));
  assert.notEqual(a, await kidCodeHash('12345679', 's1'));
  assert.notEqual(a, await kidCodeHash('12345678', 's2'), 'a rotated secret ends live codes');
  assert.ok(timingSafeEqual(a, await kidCodeHash('12345678', 's1')));
  assert.ok(!timingSafeEqual(a, a.slice(1)));
});

Deno.test('codes: phone numbers are masked and normalised', () => {
  assert.equal(maskPhone('201001234821'), '+20 ••• ••• 4821');
  assert.equal(maskPhone('+1 555 555 0100'), '+1 ••• ••• 0100');
  assert.equal(maskPhone('12'), '••••');
  assert.equal(toE164('20 100 123 4821'), '+201001234821');
});

Deno.test('Twilio Verify: sends on WhatsApp and reads the check', async () => {
  const calls: { url: string; body: string; auth: string | null }[] = [];
  const answers = [
    new Response('{}', { status: 201 }),
    new Response(JSON.stringify({ status: 'approved' })),
    new Response(JSON.stringify({ status: 'pending' })),
    new Response('{}', { status: 404 }),
    new Response(JSON.stringify({ code: 60202 }), { status: 429 }),
    new Response('{}', { status: 500 }),
    new Response(JSON.stringify({ code: 60203 }), { status: 429 }),
    new Response(JSON.stringify({ code: 60200 }), { status: 400 }),
  ];
  const fakeFetch: typeof fetch = (input, init) => {
    calls.push({
      url: String(input),
      body: String(init?.body),
      auth: new Headers(init?.headers).get('authorization'),
    });
    return Promise.resolve(answers.shift()!);
  };
  const sender = new TwilioVerifySender(
    { accountSid: 'AC1', authToken: 'tok', verifyServiceSid: 'VA1' },
    fakeFetch,
  );
  await sender.start('+201001234821');
  assert.equal(calls[0]?.url, 'https://verify.twilio.com/v2/Services/VA1/Verifications');
  assert.equal(calls[0]?.body, 'To=%2B201001234821&Channel=whatsapp');
  assert.equal(calls[0]?.auth, `Basic ${btoa('AC1:tok')}`);
  assert.equal(await sender.check('+201001234821', '123456'), 'approved');
  assert.equal(calls[1]?.url, 'https://verify.twilio.com/v2/Services/VA1/VerificationCheck');
  assert.equal(await sender.check('+201001234821', '000000'), 'wrong');
  assert.equal(await sender.check('+201001234821', '000000'), 'expired');
  assert.equal(await sender.check('+201001234821', '000000'), 'expired');
  await assert.rejects(() => sender.check('+201001234821', '000000'), /status 500/);
  await assert.rejects(() => sender.start('+201001234821'), /^Error: rate_limited:/);
  await assert.rejects(() => sender.start('+201001234821'), /code 60200/);
  assert.ok(calls.every((c) => !c.body.includes('sms')));
});

Deno.test('fixed code sender (local stack): sends nothing and accepts its code', async () => {
  const sender = new FixedCodeSender('135790');
  await sender.start('+15555550100');
  assert.equal(await sender.check('+15555550100', '135790'), 'approved');
  assert.equal(await sender.check('+15555550100', '000000'), 'wrong');
});

Deno.test('mock code sender: accepts its code once per send', async () => {
  const sender = new MockCodeSender('111111');
  assert.equal(await sender.check('+1', '111111'), 'expired');
  await sender.start('+1');
  assert.equal(await sender.check('+1', '222222'), 'wrong');
  assert.equal(await sender.check('+1', '111111'), 'approved');
  assert.equal(await sender.check('+1', '111111'), 'expired');
});

Deno.test('Resend: posts the message and fails on an error status', async () => {
  let sent: Record<string, unknown> = {};
  const ok: typeof fetch = (_input, init) => {
    sent = JSON.parse(String(init?.body));
    return Promise.resolve(new Response('{}'));
  };
  await new ResendSender({ apiKey: 'k', from: 'a@example.com' }, ok).send({
    to: 'b@example.com',
    subject: 's',
    text: 't',
  });
  assert.deepEqual(sent, { from: 'a@example.com', to: ['b@example.com'], subject: 's', text: 't' });
  const bad: typeof fetch = () => Promise.resolve(new Response('{}', { status: 422 }));
  await assert.rejects(() =>
    new ResendSender({ apiKey: 'k', from: 'a' }, bad).send({ to: 'b', subject: 's', text: 't' }),
  );
});

const anyRole = {
  roles: ['admin', 'editor', 'teacher', 'parent', 'kid'] as const,
  allowWeak: true,
};
function who(
  world: ReturnType<typeof setup>['world'],
  token: string | null,
  rule: GuardRule = anyRole,
) {
  return guardCall(token, world.verifyToken, world, rule, 'fn:test', []);
}

Deno.test('guard: session strength follows strong_session()', async () => {
  const { world } = setup();
  assert.equal((await who(world, 'parent1:aal2')).strong, true);
  assert.equal((await who(world, 'parent1:aal1')).strong, false);
  assert.equal((await who(world, `kid1:session:${KID1_SESSION}`)).strong, true);
  assert.equal((await who(world, 'kid1:aal2')).strong, false);
  await assert.rejects(() => who(world, 'parent1:aal2', { roles: ['admin'] }), {
    code: 'forbidden',
  });
  await assert.rejects(() => who(world, 'parent1:aal1', { roles: ['parent'] }), {
    code: 'weak_session',
  });
});

Deno.test(
  'guard: one database call checks everything, and refused calls are not counted',
  async () => {
    const { world } = setup();
    let calls = 0;
    const counted = new Proxy(world, {
      get(target, name, receiver) {
        const value = Reflect.get(target, name, receiver);
        if (typeof value !== 'function' || name === 'verifyToken') return value;
        return (...args: unknown[]) => {
          calls++;
          return value.apply(target, args);
        };
      },
    });
    const limits = [
      { max: 1, windowS: 60 },
      { max: 5, windowS: 3600 },
    ];
    const run = (token: string, rule: GuardRule) =>
      guardCall(token, world.verifyToken, counted, rule, 'fn:test', limits);
    await run('parent1:aal2', { roles: ['parent'] });
    assert.equal(calls, 1, 'profile, session, role and both windows in one call');
    await assert.rejects(() => run('parent1:aal2', { roles: ['admin'] }), { code: 'forbidden' });
    await assert.rejects(() => run('parent1:aal2', { roles: ['parent'] }), {
      code: 'rate_limited',
    });
    assert.equal(
      world.rateCounts.get(`fn:test:${IDS.parent1}:60`),
      2,
      'the forbidden call was not counted',
    );
  },
);

Deno.test('guard: no token, an unknown token and a deactivated user are refused', async () => {
  const { world } = setup();
  await assert.rejects(() => who(world, null), { code: 'unauthenticated' });
  await assert.rejects(() => who(world, 'nobody:aal2'), { code: 'unauthenticated' });
  world.profiles.get(IDS.parent1)!.deactivated_at = '2026-01-01T00:00:00Z';
  await assert.rejects(() => who(world, 'parent1:aal2'), { code: 'unauthenticated' });
});
