import assert from 'node:assert/strict';
import { TurnstileVerifier } from './captcha.ts';
import { TwilioVerifySender } from './code_sender.ts';
import { ResendSender } from './email.ts';
import { safeFailure, safeFailureText } from './log_safe.ts';
import { MuxRestClient } from './mux.ts';
import { ExpoPushSender } from './push.ts';

const UPLOAD = { passthrough: 'p', corsOrigin: '*', timeoutS: 3600 };
const PRIVATE = 'parent.name@example.com';

/** A fetch that answers every call with this status and JSON body. */
const answer = (status: number, body: unknown) => () =>
  Promise.resolve(new Response(JSON.stringify(body), { status }));

async function failureOf(call: () => Promise<unknown>) {
  try {
    await call();
  } catch (error) {
    return { failure: safeFailure(error), text: safeFailureText(error) };
  }
  throw new Error('expected a refusal');
}

const mux = (status: number, body: unknown) =>
  new MuxRestClient({ tokenId: 'id1', tokenSecret: 'sec1' }, answer(status, body));

Deno.test(
  'log safe: a refused Mux upload names the call, the status and the error type',
  async () => {
    const body = {
      error: { type: 'invalid_parameters', messages: [`Asset limit reached ${PRIVATE}`] },
    };
    const { failure, text } = await failureOf(() => mux(400, body).createUpload(UPLOAD));
    assert.deepEqual(failure, {
      name: 'MuxApiError',
      where: 'mux.create_upload',
      status: 400,
      type: 'invalid_parameters',
    });
    assert.equal(text, 'MuxApiError at mux.create_upload (status 400 invalid_parameters)');
  },
);

Deno.test('log safe: a hostile or missing Mux error type is left out, never the body', async () => {
  const hostile = [
    'x'.repeat(41),
    'invalid parameters',
    PRIVATE,
    'Invalid_Parameters',
    'https://storage.example.com/u1?token=abc',
    42,
    { nested: 'type' },
  ];
  for (const type of hostile) {
    const { failure } = await failureOf(() =>
      mux(422, { error: { type, messages: [PRIVATE] } }).createUpload(UPLOAD),
    );
    assert.deepEqual(failure, { name: 'MuxApiError', where: 'mux.create_upload', status: 422 });
  }
  for (const body of ['not json', null, { error: 'flat' }, { error: null }, []]) {
    const { failure } = await failureOf(() => mux(500, body).cancelUpload('u1'));
    assert.deepEqual(failure, { name: 'MuxApiError', where: 'mux.cancel_upload', status: 500 });
  }
});

Deno.test(
  'log safe: Resend, Turnstile, Twilio and Expo refusals say which call and status',
  async () => {
    const resend = new ResendSender(
      { apiKey: 'test resend value', from: 'IG Skoool <hello@example.com>' },
      answer(422, { name: 'validation_error', message: PRIVATE, statusCode: 422 }),
    );
    const email = { to: PRIVATE, subject: 's', text: 't' };
    assert.deepEqual((await failureOf(() => resend.send(email))).failure, {
      name: 'ServiceRefusal',
      where: 'resend.send',
      status: 422,
      type: 'validation_error',
    });

    const turnstile = new TurnstileVerifier({ secretKey: 'test turnstile value' }, answer(503, {}));
    assert.deepEqual((await failureOf(() => turnstile.verify('a token'))).failure, {
      name: 'ServiceRefusal',
      where: 'turnstile.siteverify',
      status: 503,
    });

    const twilio = new TwilioVerifySender(
      { accountSid: 'AC1', authToken: 'test twilio value', verifyServiceSid: 'VA1' },
      answer(400, { code: 60200, message: PRIVATE }),
    );
    assert.deepEqual((await failureOf(() => twilio.start('+201001234821'))).failure, {
      name: 'ServiceRefusal',
      where: 'twilio.start',
      status: 400,
      type: '60200',
    });

    const push = new ExpoPushSender({ accessToken: 'test expo value' }, answer(400, {}), () =>
      Promise.resolve(),
    );
    const message = { to: 'ExponentPushToken[x]', title: 't', body: 'b', data: {} };
    assert.deepEqual((await failureOf(() => push.send([message]))).failure, {
      name: 'ServiceRefusal',
      where: 'expo_push.send',
      status: 400,
    });
  },
);

Deno.test('log safe: any other error keeps only its class and step', () => {
  assert.deepEqual(safeFailure(new Error(`db.insert: ${PRIVATE}`)), {
    name: 'Error',
    where: 'db.insert',
  });
  assert.deepEqual(safeFailure(new Error(PRIVATE)), { name: 'Error', where: 'unknown' });
  assert.deepEqual(safeFailure('a string'), { name: 'unknown', where: 'unknown' });
  assert.equal(safeFailureText(new Error(PRIVATE)), 'Error at unknown');
});
