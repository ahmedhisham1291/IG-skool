import { createHmac } from 'node:crypto';

import { expect, test } from '@playwright/test';
import { createClient } from '@supabase/supabase-js';

// The web panel against the real local Supabase stack (CI `e2e` job, W24). Runs twice: with
// Turnstile off and with Cloudflare's always-pass test keys (E2E_CAPTCHA=on).

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';
const serviceKey = process.env.E2E_SERVICE_ROLE_KEY ?? '';
const mailpit = process.env.E2E_MAILPIT_URL ?? 'http://127.0.0.1:54324';
const captchaOn = process.env.E2E_CAPTCHA === 'on';
const captchaToken = captchaOn ? process.env.E2E_CAPTCHA_TOKEN : undefined;
const PASSWORD = 'quiet harbour lantern 4817';

const options = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(url, serviceKey, options);

function base32(secret: string): Buffer {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const bits = [...secret.replace(/[\s=]/g, '').toUpperCase()]
    .map((c) => alphabet.indexOf(c).toString(2).padStart(5, '0'))
    .join('');
  return Buffer.from(bits.match(/.{8}/g)?.map((b) => parseInt(b, 2)) ?? []);
}

function totp(secret: string, at = Date.now()): string {
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(Math.floor(at / 30_000)));
  const mac = createHmac('sha1', base32(secret)).update(msg).digest();
  const offset = (mac[mac.length - 1] ?? 0) & 0x0f;
  return String(mac.readUInt32BE(offset) & 0x7fffffff)
    .slice(-6)
    .padStart(6, '0');
}

function email(prefix: string): string {
  return `${prefix}${Date.now().toString(36)}${Math.floor(Math.random() * 1e6)}@example.com`;
}

async function inviteLink(to: string): Promise<string> {
  for (let i = 0; i < 40; i++) {
    const list = await (
      await fetch(`${mailpit}/api/v1/search?query=${encodeURIComponent(`to:"${to}"`)}`)
    ).json();
    const id = list.messages?.[0]?.ID;
    if (id) {
      const msg = await (await fetch(`${mailpit}/api/v1/message/${id}`)).json();
      const href = /href="([^"]+)"/.exec(msg.HTML ?? '')?.[1];
      if (href) return href.replaceAll('&amp;', '&');
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('no invite email');
}

/** A teacher with a password and an authenticator app; returns the app's secret. */
async function teacherWithApp(address: string): Promise<string> {
  const made = await admin.auth.admin.createUser({
    email: address,
    password: PASSWORD,
    email_confirm: true,
    app_metadata: { role: 'teacher' },
  });
  if (made.error) throw new Error(made.error.code);
  const client = createClient(url, anonKey, options);
  await client.auth.signInWithPassword({
    email: address,
    password: PASSWORD,
    options: { captchaToken },
  });
  const enrolled = await client.auth.mfa.enroll({ factorType: 'totp' });
  if (enrolled.error) throw new Error(enrolled.error.code);
  const done = await client.auth.mfa.challengeAndVerify({
    factorId: enrolled.data.id,
    code: totp(enrolled.data.totp.secret),
  });
  if (done.error) throw new Error(done.error.code);
  await client.auth.signOut({ scope: 'local' });
  return enrolled.data.totp.secret;
}

test('an invited teacher reaches the set-password page from the email link', async ({ page }) => {
  const to = email('invite');
  const invited = await admin.auth.admin.inviteUserByEmail(to, {
    data: { display_name: 'Mona' },
  });
  expect(invited.error).toBeNull();
  // invite-teacher sets the role; with the plain invite here the service role sets it.
  await admin.from('profiles').update({ role: 'teacher' }).eq('id', invited.data.user!.id);
  const link = await inviteLink(to);
  expect(link).toMatch(/\/auth\/confirm\?token_hash=[0-9a-f]+&type=invite$/);

  await page.goto(link);
  await expect(page).toHaveURL(/\/set-password$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Set your password' })).toBeVisible();
  await page.getByLabel('New password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Save password' }).click();
  await expect(page).toHaveURL(/\/sign-in\/setup/);
});

test(`staff sign in with the authenticator app, Turnstile ${captchaOn ? 'on' : 'off'}`, async ({
  page,
}) => {
  const address = email('teacher');
  const secret = await teacherWithApp(address);
  await page.goto('/sign-in');
  await expect(page.getByTestId('turnstile')).toHaveCount(captchaOn ? 1 : 0);
  await page.getByLabel('Email').fill(address);
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  // With Turnstile on, the form waits for the widget's pass (Cloudflare's test key gives one
  // within a second or two) and says so; try again until it goes through.
  await expect(async () => {
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page).toHaveURL(/\/sign-in\/verify/, { timeout: 3000 });
  }).toPass({ timeout: 30_000 });
  await page.getByLabel('6-digit code').fill(totp(secret, Date.now() + 30_000));
  await expect(page).toHaveURL(/\/teacher\/classes/);

  await page.goto('/account/security');
  await expect(page.getByRole('heading', { level: 1, name: 'Security' })).toBeVisible();
});

test('the phone app Turnstile page hands a pass to the WebView', async ({ page }) => {
  test.skip(!captchaOn, 'Turnstile is off in this run');
  await page.addInitScript(() => {
    const seen: string[] = [];
    (window as unknown as { __seen: string[] }).__seen = seen;
    (window as unknown as { ReactNativeWebView: object }).ReactNativeWebView = {
      postMessage: (m: string) => seen.push(m),
    };
  });
  await page.goto('/captcha');
  await expect
    .poll(async () => page.evaluate(() => (window as unknown as { __seen: string[] }).__seen), {
      timeout: 15_000,
    })
    .toContainEqual(expect.stringContaining('"type":"token"'));
});
