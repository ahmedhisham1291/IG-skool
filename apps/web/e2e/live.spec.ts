import { expect, test } from '@playwright/test';

import { admin, captchaOn, email, PASSWORD, signInWithApp, staffWithApp } from './live-helpers';

// The web panel against the real local Supabase stack (CI `e2e` job, W24). Runs twice: with
// Turnstile off and with Cloudflare's always-pass test keys (E2E_CAPTCHA=on).

const mailpit = process.env.E2E_MAILPIT_URL ?? 'http://127.0.0.1:54324';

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
  await page.getByLabel('New password').filter({ visible: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Save password' }).click();
  await expect(page).toHaveURL(/\/sign-in\/setup/);
});

test(`staff sign in with the authenticator app, Turnstile ${captchaOn ? 'on' : 'off'}`, async ({
  page,
}) => {
  const address = email('teacher');
  const secret = await staffWithApp(address, 'teacher');
  await page.goto('/sign-in');
  await expect(page.getByTestId('turnstile')).toHaveCount(captchaOn ? 1 : 0);
  await signInWithApp(page, address, secret);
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
