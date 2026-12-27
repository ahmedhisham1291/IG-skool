import assert from 'node:assert/strict';
import { addressNetwork, clientAddress, clientIp, normalizeAddress } from './client_address.ts';
import { parseEnv } from './env.ts';

const req = (headers: Record<string, string>) => new Request('http://localhost/fn', { headers });

Deno.test('client address: Cloudflare first, then the last forwarded entry only', () => {
  assert.equal(clientAddress(req({ 'cf-connecting-ip': '203.0.113.7' })), '203.0.113.7');
  assert.equal(
    clientAddress(req({ 'cf-connecting-ip': '203.0.113.7', 'x-forwarded-for': '192.0.2.1' })),
    '203.0.113.7',
  );
  assert.equal(
    clientAddress(req({ 'x-forwarded-for': '10.9.8.7, 1.2.3.4,198.51.100.20' })),
    '198.51.100.20',
    'entries a client wrote come first and are ignored',
  );
  assert.equal(clientAddress(req({ 'cf-connecting-ip': 'not an ip' })), 'unknown');
  assert.equal(clientAddress(req({})), 'unknown');
});

Deno.test('client address: IPv6 is counted by its /64 prefix', () => {
  assert.equal(normalizeAddress('2001:db8:1:2:aaaa::1'), '2001:db8:1:2::/64');
  assert.equal(normalizeAddress('2001:DB8:1:2:ffff:ffff:ffff:ffff'), '2001:db8:1:2::/64');
  assert.equal(normalizeAddress('2001:db8::1'), '2001:db8:0:0::/64');
  assert.equal(normalizeAddress('::ffff:192.0.2.5'), '192.0.2.5');
  for (const bad of ['1:2:3', '1::2::3', '256.1.1.1', '2001:db8:1:2:3:4:5:6:7', '']) {
    assert.equal(normalizeAddress(bad), null, bad);
  }
});

Deno.test('client address: the wider network is the IPv6 /48 or the IPv4 /24', () => {
  const a = clientAddress(req({ 'cf-connecting-ip': '2001:db8:aa:1::5' }));
  const b = clientAddress(req({ 'cf-connecting-ip': '2001:db8:aa:ffff::9' }));
  assert.notEqual(a, b, 'two /64s are two addresses');
  assert.equal(addressNetwork(a), '2001:db8:aa::/48');
  assert.equal(addressNetwork(b), addressNetwork(a), 'but one network');
  assert.equal(addressNetwork('203.0.113.7'), '203.0.113.0/24');
  assert.equal(addressNetwork('unknown'), 'unknown');
});

Deno.test('clientIp: the raw address for Auth, from the same headers', () => {
  assert.equal(clientIp(req({ 'cf-connecting-ip': '2001:db8:aa:1::5' })), '2001:db8:aa:1::5');
  assert.equal(clientIp(req({ 'x-forwarded-for': '10.9.8.7, 198.51.100.20' })), '198.51.100.20');
  assert.equal(clientIp(req({ 'cf-connecting-ip': 'not an ip' })), null);
  assert.equal(clientIp(req({})), null);
});

Deno.test(
  'env: AUTH_FORWARDING_KEY turns on address forwarding only when it is a secret key',
  () => {
    const base = {
      SUPABASE_URL: 'http://kong:8000',
      SUPABASE_ANON_KEY: 'anon words',
      SUPABASE_SERVICE_ROLE_KEY: 'service words',
    };
    assert.equal(parseEnv(base).authForwardingKey, null);
    const good = parseEnv({ ...base, AUTH_FORWARDING_KEY: 'sb_secret_ some test words' });
    assert.equal(good.authForwardingKey, 'sb_secret_ some test words');
    const legacy = parseEnv({ ...base, AUTH_FORWARDING_KEY: 'a legacy key phrase' });
    assert.equal(legacy.authForwardingKey, null);
    assert.ok(legacy.warnings.includes('env.secret_key_not_a_secret_key'));
  },
);

Deno.test('env: a hosted project without a forwarding key says so once, by name only', () => {
  const base = {
    SUPABASE_URL: 'https://project.supabase.co',
    SUPABASE_ANON_KEY: 'anon words',
    SUPABASE_SERVICE_ROLE_KEY: 'service words',
  };
  const said = (raw: Record<string, string>) =>
    parseEnv({ ...base, ...raw }).warnings.filter((w) => /forwarding|secret_key/.test(w));
  assert.deepEqual(said({}), ['env.no_auth_forwarding_key']);
  assert.deepEqual(said({ SUPABASE_SECRET_KEYS: 'not json' }), ['env.no_auth_forwarding_key']);
  assert.deepEqual(said({ SUPABASE_SECRET_KEYS: JSON.stringify({ other: 'some words' }) }), [
    'env.no_auth_forwarding_key',
  ]);
  assert.deepEqual(said({ AUTH_FORWARDING_KEY: 'a legacy key phrase' }), [
    'env.secret_key_not_a_secret_key',
  ]);
  assert.deepEqual(said({ AUTH_FORWARDING_KEY: 'sb_secret_ some test words' }), []);
  assert.deepEqual(said({ SUPABASE_URL: 'http://kong:8000' }), [], 'the local stack needs none');
});

Deno.test('env: without AUTH_FORWARDING_KEY the platform default secret key is used', () => {
  const base = {
    SUPABASE_URL: 'http://kong:8000',
    SUPABASE_ANON_KEY: 'anon words',
    SUPABASE_SERVICE_ROLE_KEY: 'service words',
  };
  const keys = JSON.stringify({ default: 'sb_secret_ platform test words' });
  assert.equal(
    parseEnv({ ...base, SUPABASE_SECRET_KEYS: keys }).authForwardingKey,
    'sb_secret_ platform test words',
  );
  const both = parseEnv({
    ...base,
    SUPABASE_SECRET_KEYS: keys,
    AUTH_FORWARDING_KEY: 'sb_secret_ own test words',
  });
  assert.equal(both.authForwardingKey, 'sb_secret_ own test words');
  for (const bad of ['not json', '[]', JSON.stringify({ other: 'sb_secret_ x' })]) {
    assert.equal(parseEnv({ ...base, SUPABASE_SECRET_KEYS: bad }).authForwardingKey, null);
  }
  // The old name, which Supabase does not let an owner set, is no longer read.
  const old = parseEnv({ ...base, SUPABASE_SECRET_KEY: 'sb_secret_ old name words' });
  assert.equal(old.authForwardingKey, null);
});
