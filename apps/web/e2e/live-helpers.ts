// Helpers for the flows against the real local Supabase stack (the `live` Playwright project,
// CI `e2e` job): staff accounts made with the service role, and authenticator app codes.
import { createHmac } from 'node:crypto';

import { expect, type Page } from '@playwright/test';
import { createClient } from '@supabase/supabase-js';

export const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
export const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';
const serviceKey = process.env.E2E_SERVICE_ROLE_KEY ?? '';
export const captchaOn = process.env.E2E_CAPTCHA === 'on';
export const captchaToken = captchaOn ? process.env.E2E_CAPTCHA_TOKEN : undefined;
export const PASSWORD = 'quiet harbour lantern 4817';

export const options = { auth: { persistSession: false, autoRefreshToken: false } };
export const admin = createClient(url, serviceKey, options);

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

export function email(prefix: string): string {
  return `${prefix}${Date.now().toString(36)}${Math.floor(Math.random() * 1e6)}@example.com`;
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

/** Signs in through the panel's pages: password, then the authenticator app's code. */
export async function signInWithApp(page: Page, address: string, secret: string): Promise<void> {
  await page.goto('/sign-in');
  await page.getByLabel('Email').fill(address);
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  // With Turnstile on, the form waits for the widget's pass (Cloudflare's test key gives one
  // within a second or two) and says so; try again until it goes through.
  await expect(async () => {
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page).toHaveURL(/\/sign-in\/verify/, { timeout: 3000 });
  }).toPass({ timeout: 30_000 });
  await page.getByLabel('6-digit code').fill(totp(secret, Date.now() + 30_000));
}
