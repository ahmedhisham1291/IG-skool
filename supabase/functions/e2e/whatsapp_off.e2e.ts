// A parent's whole sign-up with WhatsApp codes off (W170): the functions run without the Twilio
// variables and without the local mock sender, as at the soft launch. The authenticator app is
// the parent's only second step. CI serves the functions again without WHATSAPP_MOCK_CODE for
// this file only (the "WhatsApp off" steps of the e2e job).
import assert from 'node:assert/strict';
import {
  addTotp,
  anonClient,
  callFn,
  captchaToken,
  emailCode,
  NUMBERS,
  PASSWORD,
  sendWhatsapp,
  strong,
  testEmail,
  totp,
  verifyStep,
} from './helpers.ts';

Deno.test(
  'WhatsApp off: a parent signs up and passes the second step with the app alone',
  async () => {
    const email = testEmail('appparent');
    const client = anonClient();
    const signUp = await client.auth.signUp({
      email,
      password: PASSWORD,
      options: { captchaToken },
    });
    assert.equal(signUp.error, null);
    const verified = await client.auth.verifyOtp({
      email,
      token: await emailCode(email, /confirmation code/i),
      type: 'email',
    });
    assert.equal(verified.error, null);
    assert.equal(await strong(client), false, 'a first-step session is weak');

    const state = await callFn(client, 'two-step-state', {});
    assert.deepEqual(state.body.data, {
      strong: false,
      methods: { whatsapp: null, totp: false },
      can_replace_number: false,
      whatsapp_available: false,
      totp_available: true,
    });
    const whatsapp = await callFn(client, 'two-step-whatsapp', {
      action: 'start',
      phone: NUMBERS.signUp,
      turnstile_token: captchaToken,
    });
    assert.equal(whatsapp.body.error?.code, 'not_configured', 'WhatsApp is refused');

    const { secret } = await addTotp(client);
    assert.equal(await strong(client), true, 'the first app code makes the session strong');
    const { data: profile } = await client.from('profiles').select('role').single();
    assert.equal(profile?.role, 'parent');
    await client.auth.signOut({ scope: 'local' });

    const again = anonClient();
    const signIn = await again.auth.signInWithPassword({
      email,
      password: PASSWORD,
      options: { captchaToken },
    });
    assert.equal(signIn.error, null);
    assert.equal(await strong(again), false);
    const next = await callFn(again, 'two-step-state', {});
    assert.deepEqual(next.body.data?.methods, { whatsapp: null, totp: true });
    assert.equal(next.body.data?.whatsapp_available, false);
    const sent = await sendWhatsapp(again);
    assert.notEqual(sent.status, 200, 'no WhatsApp code can be sent at sign-in');
    // The step used at set-up is spent; the next one is accepted, as in flows.e2e.ts.
    const ok = await verifyStep(again, 'totp', await totp(secret, Date.now() + 30_000));
    assert.equal(ok.status, 200, JSON.stringify(ok.body));
    assert.equal(await strong(again), true);
  },
);
