import assert from 'node:assert/strict';
import {
  type EmailMessage,
  emailSenderFromEnv,
  MailCatcherSender,
  MockEmailSender,
  ResendSender,
} from './email.ts';

const ENV = { apiKey: 'a test resend phrase', from: 'IG Skoool <hello@example.com>' };
const MESSAGE: EmailMessage = { to: 'parent@example.com', subject: 's', text: 't' };

/** Sends `message` through Resend and answers the request's headers. */
async function headersOf(message: EmailMessage): Promise<Headers> {
  let headers = new Headers();
  const fetchFn: typeof fetch = (_input, init) => {
    headers = new Headers(init?.headers);
    return Promise.resolve(new Response('{"id":"an email"}'));
  };
  await new ResendSender(ENV, fetchFn).send(message);
  return headers;
}

Deno.test('Resend: an idempotency key goes in the Idempotency-Key header', async () => {
  const headers = await headersOf({ ...MESSAGE, idempotencyKey: 'weekly-report/abc' });
  assert.equal(headers.get('idempotency-key'), 'weekly-report/abc');
});

Deno.test('Resend: a message without a key sends no Idempotency-Key header', async () => {
  const headers = await headersOf(MESSAGE);
  assert.equal(headers.has('idempotency-key'), false);
});

Deno.test('mock email sender: records the idempotency key', async () => {
  const mock = new MockEmailSender();
  await mock.send({ ...MESSAGE, idempotencyKey: 'weekly-report/abc' });
  assert.equal(mock.sent[0]?.idempotencyKey, 'weekly-report/abc');
});

const answering = (status: number, name: string) => () =>
  Promise.resolve(new Response(JSON.stringify({ name, statusCode: status }), { status }));

Deno.test('Resend: a key already used for this email (409) means it was sent', async () => {
  // A retry whose numbers changed since the first try: Resend refuses the new payload because
  // the email under this key went out. Sent once is what the key is for.
  const sender = new ResendSender(ENV, answering(409, 'invalid_idempotent_request'));
  await sender.send({ ...MESSAGE, idempotencyKey: 'weekly-report/abc' });
  // Without a key the same answer is a refusal, and a send still in progress is retried later.
  await assert.rejects(() => sender.send(MESSAGE), /status 409/);
  const busy = new ResendSender(ENV, answering(409, 'concurrent_idempotent_requests'));
  await assert.rejects(
    () => busy.send({ ...MESSAGE, idempotencyKey: 'weekly-report/abc' }),
    /code concurrent_idempotent_requests/,
  );
});

Deno.test('the mail catcher: only without Resend, and only where it is named', async () => {
  assert.equal(emailSenderFromEnv(null), null);
  assert.ok(emailSenderFromEnv(ENV, 'http://catcher:8025') instanceof ResendSender);
  let body: Record<string, unknown> = {};
  const sender = new MailCatcherSender('http://catcher:8025', (url, init) => {
    assert.equal(String(url), 'http://catcher:8025/api/v1/send');
    body = JSON.parse(String(init?.body));
    return Promise.resolve(new Response('{}'));
  });
  await sender.send({ to: 'a@example.com', subject: 'Hello', text: 'Words' });
  assert.deepEqual(body.To, [{ Email: 'a@example.com' }]);
});
