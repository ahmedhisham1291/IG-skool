import assert from 'node:assert/strict';
import { TwilioVerifySender } from './code_sender.ts';
import { ServiceRefusal } from './log_safe.ts';

const ENV = { accountSid: 'AC1', authToken: 'a test phrase', verifyServiceSid: 'VA1' };

/** A Verify that answers every check with this status and Twilio error code. */
function refusing(status: number, code: number): TwilioVerifySender {
  const fetchFn: typeof fetch = () =>
    Promise.resolve(new Response(JSON.stringify({ code, status }), { status }));
  return new TwilioVerifySender(ENV, fetchFn);
}

Deno.test("Twilio check: only Verify's max check attempts (60202) means expired", async () => {
  assert.equal(await refusing(429, 60202).check('+201001234821', '000000'), 'expired');
});

Deno.test('Twilio check: any other 429 is a refusal of the service, not a wrong code', async () => {
  for (const code of [60207, 20429]) {
    await assert.rejects(
      () => refusing(429, code).check('+201001234821', '000000'),
      (error: unknown) => {
        assert.ok(error instanceof ServiceRefusal);
        assert.equal(error.status, 429);
        assert.equal(error.type, String(code));
        return true;
      },
    );
  }
});
