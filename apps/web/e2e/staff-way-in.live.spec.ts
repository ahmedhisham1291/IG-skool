import { createClient } from '@supabase/supabase-js';
import { expect, test, type Page } from '@playwright/test';

import {
  admin,
  anonKey,
  captchaOn,
  email,
  inviteLink,
  options,
  PASSWORD,
  resetCode,
  signInWithApp,
  staffWithApp,
  submitUntil,
  toast,
  turnTeachersOn,
  url,
} from './live-helpers';

// Staff can always get into the panel (review of 14 Dec, E-2 and E-5): an admin invites a
// teacher from the People screen, a mail scanner that fetches the link does not use it up, and a
// teacher whose link was used up gets back in with "Forgot password?". Runs with Turnstile off
// and on (CI `e2e` job).

const NEW_PASSWORD = 'Amber kite over the delta 2093!';

async function choosePassword(page: Page) {
  await expect(page).toHaveURL(/\/set-password$/);
  await page.getByLabel('New password').filter({ visible: true }).fill(NEW_PASSWORD);
  await page.getByLabel('Repeat password').filter({ visible: true }).fill(NEW_PASSWORD);
  await page.getByRole('button', { name: 'Save password' }).click();
}

/** "Forgot password?" from the sign-in page, up to the code page. Returns when the mail left. */
async function askForReset(page: Page, address: string): Promise<number> {
  await page.goto('/sign-in');
  await page.getByRole('link', { name: 'Forgot password?' }).click();
  await expect(page).toHaveURL(/\/sign-in\/reset$/);
  await page.getByLabel('Email').filter({ visible: true }).fill(address);
  const asked = Date.now();
  await submitUntil(page, 'Send code', () =>
    expect(page.getByLabel('6-digit code')).toBeVisible({ timeout: 3000 }),
  );
  return asked;
}

test(`an admin invites a teacher; a link scanner leaves the link working (Turnstile ${captchaOn ? 'on' : 'off'})`, async ({
  page,
  browser,
}) => {
  await turnTeachersOn();
  const adminAddress = email('admin');
  const secret = await staffWithApp(adminAddress, 'admin');
  await signInWithApp(page, adminAddress, secret);
  await expect(page).toHaveURL(/\/admin\/content/);

  const to = email('invited');
  await page.goto('/admin/people');
  await page.getByRole('button', { name: 'Invite a teacher' }).first().click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Email').fill(to);
  await dialog.getByLabel('Name').fill('Karim');
  await dialog.getByRole('button', { name: 'Send invite' }).click();
  await expect(toast(page, `Invite sent to ${to}`)).toBeVisible();

  // An address that already has a confirmed account (here the admin's own) is refused, plainly.
  await page.getByRole('button', { name: 'Invite a teacher' }).first().click();
  await dialog.getByLabel('Email').fill(adminAddress);
  await dialog.getByLabel('Name').fill('Karim');
  await dialog.getByRole('button', { name: 'Send invite' }).click();
  await expect(dialog.getByText(/already has an account/)).toBeVisible();

  const link = await inviteLink(to);
  expect(link).toMatch(/\/auth\/confirm\?token_hash=[0-9a-f]+&type=invite$/);
  // A school mail gateway fetches every link before the person sees the message.
  const scanned = await fetch(link, { redirect: 'manual' });
  expect(scanned.status).toBe(200);
  expect(scanned.headers.get('set-cookie') ?? '').not.toMatch(/auth-token/);

  const teacher = await (await browser.newContext()).newPage();
  await teacher.goto(link);
  await expect(teacher.getByRole('heading', { level: 1 })).toBeVisible();
  await teacher.getByRole('button', { name: 'Choose a password' }).click();
  await choosePassword(teacher);
  await expect(teacher).toHaveURL(/\/sign-in\/setup/);
  await expect(teacher.getByRole('heading', { level: 1, name: 'Add a second step' })).toBeVisible();
});

test('a teacher whose invite link was used up gets back in with "Forgot password?"', async ({
  page,
}) => {
  const to = email('spent');
  const invited = await admin.auth.admin.inviteUserByEmail(to, { data: { display_name: 'Mona' } });
  expect(invited.error).toBeNull();
  await admin.from('profiles').update({ role: 'teacher' }).eq('id', invited.data.user!.id);
  const link = await inviteLink(to);

  // What the panel used to do on a GET (and a scanner triggered): the token is spent elsewhere.
  const scanner = createClient(url, anonKey, options);
  const spent = await scanner.auth.verifyOtp({
    type: 'invite',
    token_hash: new URL(link).searchParams.get('token_hash') ?? '',
  });
  expect(spent.error).toBeNull();

  await page.goto(link);
  await page.getByRole('button', { name: 'Choose a password' }).click();
  await expect(page).toHaveURL(/\/sign-in\?reason=link_invalid$/);

  const asked = await askForReset(page, to);
  await page
    .getByLabel('6-digit code')
    .filter({ visible: true })
    .fill(await resetCode(to, asked));
  await choosePassword(page);
  await expect(page).toHaveURL(/\/sign-in\/setup/);
  await expect(page.getByRole('heading', { level: 1, name: 'Add a second step' })).toBeVisible();
});

test('"Forgot password?" says the same for an unknown address, and a parent gets back in', async ({
  page,
}) => {
  await askForReset(page, email('nobody'));
  const unknownWords = await page.getByTestId('reset-sent').innerText();

  const parent = email('parent');
  const made = await admin.auth.admin.createUser({
    email: parent,
    password: PASSWORD,
    email_confirm: true,
  });
  expect(made.error).toBeNull();
  const asked = await askForReset(page, parent);
  expect(await page.getByTestId('reset-sent').innerText()).toBe(unknownWords);
  await page
    .getByLabel('6-digit code')
    .filter({ visible: true })
    .fill(await resetCode(parent, asked));
  await choosePassword(page);
  // The code alone opens nothing: the second step comes first (docs/adr/0122).
  await expect(page).toHaveURL(/\/sign-in\/setup/);
  await page.goto('/family');
  await expect(page).toHaveURL(/\/sign-in\/setup/);
});

test('"Forgot password?" gives a kid nothing', async ({ page }) => {
  const kid = email('kid');
  const made = await admin.auth.admin.createUser({
    email: kid,
    email_confirm: true,
    app_metadata: {
      role: 'kid',
      username: kid.split('@')[0]?.slice(0, 20),
      parent_id: (
        await admin.auth.admin.createUser({
          email: email('kidparent'),
          password: PASSWORD,
          email_confirm: true,
        })
      ).data.user?.id,
    },
  });
  expect(made.error).toBeNull();
  const asked = await askForReset(page, kid);
  await page
    .getByLabel('6-digit code')
    .filter({ visible: true })
    .fill(await resetCode(kid, asked));
  await expect(page).toHaveURL(/\/sign-in\?reason=refused$/);
  await page.goto('/set-password');
  await expect(page).toHaveURL(/\/sign-in$/);
});
