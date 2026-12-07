import assert from 'node:assert/strict';
import { clientAddress, normalizeAddress } from './client_address.ts';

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
