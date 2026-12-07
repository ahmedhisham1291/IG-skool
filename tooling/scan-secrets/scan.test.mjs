// node --test tooling/scan-secrets/scan.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findSecrets } from './scan.mjs';

const b64url = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const jwt = (payload) => `${b64url({ alg: 'HS256' })}.${b64url(payload)}.signature`;

test('finds a service-role JWT and lets the publishable one through', () => {
  for (const pad of ['', 'x', 'xy']) {
    const token = jwt({ [`iss${pad}`]: 'supabase', role: 'service_role' });
    assert.deepEqual(findSecrets(`const k="${token}"`, {}), ['service-role JWT']);
  }
  assert.deepEqual(findSecrets(`const k="${jwt({ iss: 'supabase', role: 'anon' })}"`, {}), []);
});

test('finds the value of a server-only variable', () => {
  const env = { MUX_TOKEN_SECRET: 'canary value for the scan' };
  assert.deepEqual(findSecrets('a canary value for the scan b', env), [
    'value of MUX_TOKEN_SECRET',
  ]);
  assert.deepEqual(findSecrets('nothing here', env), []);
});

test('finds a private key block', () => {
  assert.deepEqual(findSecrets('"-----BEGIN PRIVATE KEY-----\\nabc"', {}), ['private key']);
});
