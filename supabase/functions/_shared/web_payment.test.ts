import assert from 'node:assert/strict';
import { parseEnv } from './env.ts';
import { webPaymentsFromEnv } from './live.ts';
import { MOCK_PROVIDER_SECRET } from './testing/fakes.ts';
import { MockWebPaymentProvider } from './web_payment_mock.ts';

const hosted = {
  SUPABASE_URL: 'https://example.supabase.co',
  SUPABASE_ANON_KEY: 'anon words',
  SUPABASE_SERVICE_ROLE_KEY: 'service words',
};
const local = { ...hosted, SUPABASE_URL: 'http://kong:8000' };
const mock = {
  WEB_PAYMENT_PROVIDER: 'mock',
  WEB_PAYMENT_MOCK_SECRET: MOCK_PROVIDER_SECRET,
  WEB_PAYMENT_RETURN_ORIGIN: 'http://localhost:3000/',
};

Deno.test('web payments: off unless set up, and the mock never on a hosted project', () => {
  assert.equal(parseEnv(hosted).webPayment, null);
  assert.equal(webPaymentsFromEnv(parseEnv(hosted).webPayment), null);
  const onHosted = parseEnv({ ...hosted, ...mock });
  assert.equal(onHosted.webPayment, null);
  assert.ok(onHosted.warnings.includes('env.web_payment_mock_refused'));
  const paymob = parseEnv({ ...hosted, WEB_PAYMENT_PROVIDER: 'paymob' });
  assert.equal(paymob.webPayment, null);
  assert.ok(paymob.warnings.includes('env.web_payment_provider_unavailable'));
  const noSecret = parseEnv({ ...local, ...mock, WEB_PAYMENT_MOCK_SECRET: '' });
  assert.equal(noSecret.webPayment, null);
  const noOrigin = parseEnv({ ...local, ...mock, WEB_PAYMENT_RETURN_ORIGIN: 'not a url' });
  assert.equal(noOrigin.webPayment, null);
});

Deno.test('web payments: the mock on the local stack, returning to the panel origin', () => {
  const env = parseEnv({ ...local, ...mock });
  assert.deepEqual(env.webPayment, {
    provider: 'mock',
    mockSecret: MOCK_PROVIDER_SECRET,
    returnOrigin: 'http://localhost:3000',
    environment: 'sandbox',
  });
  const route = webPaymentsFromEnv(env.webPayment);
  assert.equal(route?.provider.id, 'mock');
  assert.equal(route?.environment, 'sandbox');
});

Deno.test('web payments: the mock signs the raw body and checks it in constant time', async () => {
  const provider = new MockWebPaymentProvider(MOCK_PROVIDER_SECRET, () => new Date());
  const other = new MockWebPaymentProvider('another phrase', () => new Date());
  const event = { event_id: 'e1', transaction_ref: 't1', created_at: '2027-01-01T00:00:00Z' };
  const signed = await provider.webhook(event);
  const headers = (signature: string) => new Headers({ 'x-mock-signature': signature });
  const ok = await provider.verifyWebhook(signed.raw, headers(signed.signature));
  assert.deepEqual(ok, {
    eventId: 'e1',
    transactionRef: 't1',
    signedAt: new Date('2027-01-01T00:00:00Z'),
  });
  assert.equal(await other.verifyWebhook(signed.raw, headers(signed.signature)), null);
  assert.equal(await provider.verifyWebhook(`${signed.raw} `, headers(signed.signature)), null);
  const extra = await provider.webhook({ ...event, amount_cents: 1 } as typeof event);
  assert.equal(await provider.verifyWebhook(extra.raw, headers(extra.signature)), null);
});
