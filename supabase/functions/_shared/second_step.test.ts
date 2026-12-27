import assert from 'node:assert/strict';
import { parseEnv } from './env.ts';
import { qrMatrix, qrSvg } from './qr.ts';
import { countryAllowed } from './second_step.ts';
import { importStepKey, openSecret, sealSecret } from './step_crypto.ts';
import { base32Decode, base32Encode, hotp, matchTotp, otpauthUri, totpStep } from './totp.ts';
import { TEST_STEP_KEY, TEST_STEP_KEY_B64 } from './testing/fakes.ts';

const RFC_SECRET = new TextEncoder().encode('12345678901234567890');

Deno.test('totp: the SHA-1 vectors of RFC 6238, appendix B', async () => {
  const vectors: [number, string][] = [
    [59, '94287082'],
    [1111111109, '07081804'],
    [1111111111, '14050471'],
    [1234567890, '89005924'],
    [2000000000, '69279037'],
    [20000000000, '65353130'],
  ];
  for (const [seconds, code] of vectors) {
    assert.equal(await hotp(RFC_SECRET, totpStep(new Date(seconds * 1000)), 8), code, `${seconds}`);
    assert.equal(await hotp(RFC_SECRET, totpStep(new Date(seconds * 1000))), code.slice(2));
  }
});

Deno.test('totp: one step of tolerance each way, no more', async () => {
  const at = new Date(1111111111 * 1000);
  const step = totpStep(at);
  for (const offset of [-1, 0, 1]) {
    const code = await hotp(RFC_SECRET, step + offset);
    assert.equal(await matchTotp(RFC_SECRET, code, at), step + offset);
  }
  for (const offset of [-2, 2]) {
    assert.equal(await matchTotp(RFC_SECRET, await hotp(RFC_SECRET, step + offset), at), null);
  }
  assert.equal(await matchTotp(RFC_SECRET, '000000', at), null);
});

Deno.test('totp: base32 round trip and the otpauth link', () => {
  assert.equal(base32Encode(new TextEncoder().encode('foobar')), 'MZXW6YTBOI');
  const bytes = crypto.getRandomValues(new Uint8Array(20));
  assert.equal(base32Encode(bytes).length, 32);
  assert.deepEqual(base32Decode(base32Encode(bytes)), bytes);
  const uri = otpauthUri('IG-Skool', 'parent@example.com', 'MZXW6YTBOI');
  assert.match(uri, /^otpauth:\/\/totp\/IG-Skool%3Aparent%40example\.com\?secret=MZXW6YTBOI&/);
  assert.match(uri, /algorithm=SHA1&digits=6&period=30$/);
});

Deno.test('step crypto: sealed per user with a fresh nonce, refused for another user', async () => {
  const one = await sealSecret(TEST_STEP_KEY, 'user one', RFC_SECRET);
  const two = await sealSecret(TEST_STEP_KEY, 'user one', RFC_SECRET);
  assert.notEqual(one, two);
  assert.ok(!one.includes(base32Encode(RFC_SECRET)));
  assert.deepEqual(await openSecret(TEST_STEP_KEY, 'user one', one), RFC_SECRET);
  await assert.rejects(() => openSecret(TEST_STEP_KEY, 'user two', one));
  const other = await importStepKey(btoa('a second fixed key for the tests'));
  await assert.rejects(() => openSecret(other, 'user one', one));
  await assert.rejects(() => importStepKey(btoa('too short')), /32 bytes/);
});

Deno.test('qr: version sizes, finder patterns and SVG', () => {
  assert.equal(qrMatrix('hello').length, 21);
  const long = qrMatrix(otpauthUri('IG-Skool', 'a.long.name@example.com', 'A'.repeat(32)));
  assert.ok(long.length >= 41 && (long.length - 17) % 4 === 0);
  for (const [x, y] of [
    [0, 0],
    [long.length - 7, 0],
    [0, long.length - 7],
  ] as const) {
    assert.equal(long[y]?.[x], true);
    assert.equal(long[y + 1]?.[x + 1], false);
    assert.equal(long[y + 3]?.[x + 3], true);
  }
  const svg = qrSvg('hello');
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 29 29"/);
  assert.ok(!svg.includes('<script'));
});

Deno.test('countries: the allow-list matches calling codes; unset allows all', () => {
  assert.equal(countryAllowed('+201001234821', null), true);
  assert.equal(countryAllowed('+201001234821', ['20', '971']), true);
  assert.equal(countryAllowed('+447700900123', ['20', '971']), false);
});

Deno.test('env: second step settings, the review switch and the local mock', () => {
  const base = {
    SUPABASE_URL: 'http://kong:8000',
    SUPABASE_ANON_KEY: 'anon words',
    SUPABASE_SERVICE_ROLE_KEY: 'service words',
  };
  const none = parseEnv(base);
  assert.deepEqual(none.secondStep, {
    key: null,
    countryCodes: null,
    review: null,
    mockCode: null,
  });
  assert.ok(none.warnings.includes('env.no_second_step_available'));

  const full = parseEnv({
    ...base,
    SECOND_STEP_KEY: TEST_STEP_KEY_B64,
    WHATSAPP_COUNTRY_CODES: '20, +971',
    REVIEW_ACCOUNT_EMAIL: 'Review@Example.com',
    REVIEW_ACCOUNT_CODE: '123456',
    WHATSAPP_MOCK_CODE: '135790',
  });
  assert.deepEqual(full.secondStep, {
    key: TEST_STEP_KEY_B64,
    countryCodes: ['20', '971'],
    review: { email: 'review@example.com', code: '123456' },
    mockCode: '135790',
  });
  assert.deepEqual(full.warnings, []);

  const hosted = parseEnv({
    ...base,
    SUPABASE_URL: 'https://project.supabase.co',
    WHATSAPP_MOCK_CODE: '135790',
    REVIEW_ACCOUNT_EMAIL: 'review@example.com',
    REVIEW_ACCOUNT_CODE: '12345',
    SECOND_STEP_KEY: btoa('short'),
  });
  assert.equal(hosted.secondStep.mockCode, null, 'never on a hosted project');
  assert.equal(hosted.secondStep.review, null, 'the code must be 6 digits');
  assert.equal(hosted.secondStep.key, null);
  assert.deepEqual(hosted.warnings.sort(), [
    'env.no_auth_forwarding_key',
    'env.no_second_step_available',
    'env.review_account_code_invalid',
    'env.second_step_key_invalid',
    'env.whatsapp_mock_refused',
  ]);
  const onlyEmail = parseEnv({ ...base, REVIEW_ACCOUNT_EMAIL: 'review@example.com' });
  assert.equal(onlyEmail.secondStep.review, null, 'off unless both are set');
});
