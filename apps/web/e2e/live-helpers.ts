// Helpers for the flows against the real local Supabase stack (the `live` Playwright project,
// CI `e2e` job): staff accounts made with the service role, and authenticator app codes.
import { createHmac, randomInt } from 'node:crypto';

import { expect, type Page } from '@playwright/test';
import { createClient } from '@supabase/supabase-js';

export const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
export const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';
const serviceKey = process.env.E2E_SERVICE_ROLE_KEY ?? '';
export const captchaOn = process.env.E2E_CAPTCHA === 'on';
export const captchaToken = captchaOn ? process.env.E2E_CAPTCHA_TOKEN : undefined;
export const PASSWORD = 'Quiet harbour lantern 4817!';

export const options = { auth: { persistSession: false, autoRefreshToken: false } };
const mailpit = process.env.E2E_MAILPIT_URL ?? 'http://127.0.0.1:24324';
export const admin = createClient(url, serviceKey, options);

/** Teachers and classes are off by default (docs/adr/0124): a flow about them turns them on. */
export async function turnTeachersOn() {
  const { error } = await admin
    .from('app_settings')
    .upsert({ key: 'feature.teachers', value: true, is_public: true });
  expect(error).toBeNull();
}

function base32(secret: string): Buffer {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const bits = [...secret.replace(/[\s=]/g, '').toUpperCase()]
    .map((c) => alphabet.indexOf(c).toString(2).padStart(5, '0'))
    .join('');
  return Buffer.from(bits.match(/.{8}/g)?.map((b) => parseInt(b, 2)) ?? []);
}

export function totp(secret: string, at = Date.now()): string {
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(Math.floor(at / 30_000)));
  const mac = createHmac('sha1', base32(secret)).update(msg).digest();
  const offset = (mac[mac.length - 1] ?? 0) & 0x0f;
  return String(mac.readUInt32BE(offset) & 0x7fffffff)
    .slice(-6)
    .padStart(6, '0');
}

/**
 * The visible toast with this exact title. Radix also copies a new toast's text, prefixed with
 * "Notifications", into a hidden live region for about a second, so a page-wide `getByText`
 * can match twice; the toast viewport region holds only the visible card.
 */
export function toast(page: Page, title: string) {
  return page.getByRole('region', { name: /^Notifications/ }).getByText(title, { exact: true });
}

export function email(prefix: string): string {
  return `${prefix}${Date.now().toString(36)}${randomInt(1_000_000)}@example.com`;
}

/** A staff member with a password and an authenticator app; returns the app's secret. */
export async function staffWithApp(
  address: string,
  role: 'admin' | 'editor' | 'teacher',
): Promise<string> {
  const made = await admin.auth.admin.createUser({
    email: address,
    password: PASSWORD,
    email_confirm: true,
    app_metadata: { role },
  });
  if (made.error) throw new Error(made.error.code);
  const client = createClient(url, anonKey, options);
  const signedIn = await client.auth.signInWithPassword({
    email: address,
    password: PASSWORD,
    options: { captchaToken },
  });
  const token = signedIn.data.session?.access_token;
  if (!token) throw new Error('sign-in failed');
  // The authenticator app is set up through our own function (adr 0026).
  const app = (body: Record<string, string>) =>
    fetch(`${url}/functions/v1/two-step-app`, {
      method: 'POST',
      headers: {
        apikey: anonKey,
        authorization: `Bearer ${token}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify(body),
    }).then((res) => res.json() as Promise<{ data?: { secret?: string } }>);
  const secret = (await app({ action: 'start' })).data?.secret;
  if (!secret) throw new Error('two-step-app start failed');
  const done = await app({ action: 'confirm', code: totp(secret) });
  if (!done.data) throw new Error('two-step-app confirm failed');
  await client.auth.signOut({ scope: 'local' });
  return secret;
}

/** Signs in through the panel's pages: password, then the authenticator app's code. */
export async function signInWithApp(page: Page, address: string, secret: string): Promise<void> {
  await page.goto('/sign-in');
  await page.getByLabel('Email').filter({ visible: true }).fill(address);
  await page.getByLabel('Password', { exact: true }).filter({ visible: true }).fill(PASSWORD);
  // With Turnstile on, the form waits for the widget's pass (Cloudflare's test key gives one
  // within a second or two) and says so; try again until it goes through.
  await expect(async () => {
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page).toHaveURL(/\/sign-in\/verify/, { timeout: 3000 });
  }).toPass({ timeout: 30_000 });
  await page
    .getByLabel('6-digit code')
    .filter({ visible: true })
    .fill(totp(secret, Date.now() + 30_000));
}

/** The HTML, or else the text, of the newest email to `to` whose subject matches, read from Mailpit. */
async function newestMail(to: string, subject: RegExp, after = 0): Promise<string> {
  for (let i = 0; i < 40; i++) {
    const list = (await (
      await fetch(`${mailpit}/api/v1/search?query=${encodeURIComponent(`to:"${to}"`)}`)
    ).json()) as { messages?: { ID: string; Subject: string; Created: string }[] };
    const found = list.messages?.find(
      (m) => subject.test(m.Subject) && Date.parse(m.Created) >= after,
    );
    if (found) {
      const msg = (await (await fetch(`${mailpit}/api/v1/message/${found.ID}`)).json()) as {
        HTML?: string;
        Text?: string;
      };
      const body = msg.HTML || msg.Text;
      if (body) return body;
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('no such email');
}

/** The link of the newest invite email to `to`. */
export async function inviteLink(to: string): Promise<string> {
  const html = await newestMail(to, /invited/i);
  const href = /href="([^"]+)"/.exec(html)?.[1];
  if (!href) throw new Error('no link in the invite');
  return href.replaceAll('&amp;', '&');
}

/** The 6-digit code of the newest email to `to` whose subject matches, sent at `after` or later. */
async function emailedCode(to: string, subject: RegExp, after: number): Promise<string> {
  const text = await newestMail(to, subject, after - 1000);
  const code = /\b(\d{6})\b/.exec(text)?.[1];
  if (!code) throw new Error('no code in the email');
  return code;
}

export const resetCode = (to: string, after: number) => emailedCode(to, /password reset/i, after);
export const signUpCode = (to: string, after: number) =>
  emailedCode(to, /confirmation code/i, after);

/** Fill a sign-in family form and press its button until the Turnstile pass lets it through. */
export async function submitUntil(page: Page, button: string, done: () => Promise<void>) {
  await expect(async () => {
    await page.getByRole('button', { name: button }).click();
    await done();
  }).toPass({ timeout: 30_000 });
}
