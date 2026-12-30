import { expect, test } from '@playwright/test';

import {
  admin,
  captchaOn,
  email,
  inviteLink,
  PASSWORD,
  signInWithApp,
  staffWithApp,
} from './live-helpers';

// The web panel against the real local Supabase stack (CI `e2e` job, W24). Runs twice: with
// Turnstile off and with Cloudflare's always-pass test keys (E2E_CAPTCHA=on).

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

  // The link only shows a page; its button spends the token (review E-2).
  await page.goto(link);
  await page.getByRole('button', { name: 'Choose a password' }).click();
  await expect(page).toHaveURL(/\/set-password$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Set your password' })).toBeVisible();
  await page.getByLabel('New password').filter({ visible: true }).fill(PASSWORD);
  await page.getByLabel('Repeat password').filter({ visible: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Save password' }).click();
  await expect(page).toHaveURL(/\/sign-in\/setup/);
});

test(`staff sign in with the authenticator app, Turnstile ${captchaOn ? 'on' : 'off'}`, async ({
  page,
}) => {
  const address = email('teacher');
  const secret = await staffWithApp(address, 'teacher');
  await page.goto('/sign-in');
  // The robot check loads when the form is sent, never before (docs/adr/0150).
  await expect(page.getByTestId('turnstile')).toHaveCount(0);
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
