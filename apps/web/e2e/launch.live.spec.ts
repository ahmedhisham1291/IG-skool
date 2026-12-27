import { randomUUID } from 'node:crypto';

import { expect, test, type Page } from '@playwright/test';
import { createClient } from '@supabase/supabase-js';

import {
  admin,
  anonKey,
  captchaOn,
  captchaToken,
  email,
  inviteLink,
  options,
  PASSWORD,
  signUpCode,
  submitUntil,
  url,
} from './live-helpers';

// The website as at the launch (docs/adr/0132): no WhatsApp and no second step for parents. A run
// of its own (E2E_LAUNCH), after the functions are served without WhatsApp.
test.skip(process.env.E2E_LAUNCH !== 'on', 'only in the launch run');
test.beforeAll(async () => {
  const key = 'feature.parent_second_step';
  const { error } = await admin.from('app_settings').upsert({ key, value: false, is_public: true });
  expect(error).toBeNull();
});

const field = (page: Page, label: string) =>
  page.getByLabel(label, { exact: true }).filter({ visible: true });
const noSecondStep = async (page: Page) => {
  await expect(page.getByText(/whatsapp|authenticator/i)).toHaveCount(0);
};

async function signIn(page: Page, address: string) {
  await page.goto('/sign-in');
  await noSecondStep(page);
  await field(page, 'Email').fill(address);
  await field(page, 'Password').fill(PASSWORD);
  await submitUntil(page, 'Sign in', () => expect(page).toHaveURL(/\/family$/, { timeout: 3000 }));
}

/** Signs in as the phone app does: Auth, then parent-session. */
async function signInOnPhone(address: string) {
  const phone = createClient(url, anonKey, options);
  const signedIn = await phone.auth.signInWithPassword({
    email: address,
    password: PASSWORD,
    options: { captchaToken },
  });
  expect(signedIn.error).toBeNull();
  const body = { device_id: randomUUID(), platform: 'app' };
  expect((await phone.functions.invoke('parent-session', { body })).error).toBeNull();
  return phone;
}

test(`a parent signs up with email and password, then signs in with them alone (Turnstile ${captchaOn ? 'on' : 'off'})`, async ({
  page,
}) => {
  const address = email('launch');
  await page.goto('/sign-up');
  await noSecondStep(page);
  await field(page, 'Email').fill(address);
  await field(page, 'Password').fill(PASSWORD);
  await field(page, 'Repeat password').fill(PASSWORD);
  const asked = Date.now();
  await submitUntil(page, 'Create account', () =>
    expect(page.getByLabel('6-digit code')).toBeVisible({ timeout: 3000 }),
  );
  await noSecondStep(page);
  await field(page, '6-digit code').fill(await signUpCode(address, asked));
  await expect(page).toHaveURL(/\/family$/);
  await expect(page.getByRole('heading', { name: 'Add your child in the app' })).toBeVisible();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/sign-in/);
  await signIn(page, address);
});

test('one session in total: the phone signs the website out, and the website the phone', async ({
  page,
}) => {
  const address = email('onlyone');
  await admin.auth.admin.createUser({ email: address, password: PASSWORD, email_confirm: true });
  await signIn(page, address);
  const phone = await signInOnPhone(address);
  await page.goto('/family');
  await expect(page).toHaveURL(/\/sign-in\?reason=replaced$/);
  await expect(page.getByText('this account was opened on another device')).toBeVisible();

  expect((await phone.rpc('strong_session')).data).toBe(true);
  await signIn(page, address);
  expect((await phone.rpc('strong_session')).data).toBe(false);
  expect((await phone.rpc('my_session_replaced')).data).toBe(true);
});

test('an invited parent opens the link, chooses a password and is in', async ({ page }) => {
  const address = email('invitedparent');
  // As invite-parent asks Auth for it.
  const data = { display_name: 'Mona', invited_as: 'parent' };
  expect((await admin.auth.admin.inviteUserByEmail(address, { data })).error).toBeNull();
  await page.goto(await inviteLink(address));
  await expect(page.getByRole('heading', { name: 'Your parent account' })).toBeVisible();
  await noSecondStep(page);
  await page.getByRole('button', { name: 'Choose a password' }).click();
  await expect(page).toHaveURL(/\/set-password$/);
  await field(page, 'New password').fill(PASSWORD);
  await field(page, 'Repeat password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Save password' }).click();
  await expect(page).toHaveURL(/\/family/);
  await expect(page.getByRole('heading', { name: 'Add your child in the app' })).toBeVisible();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/sign-in/);
  await signIn(page, address);
});

test('a password planted by a stranger does not open the account its owner confirms', async ({
  page,
}) => {
  const address = email('planted');
  const auth = () => createClient(url, anonKey, options).auth;
  const planted = 'Typed by a stranger 9!';
  const asked = Date.now();
  const signUp = await auth().signUp({
    email: address,
    password: planted,
    options: { captchaToken },
  });
  expect(signUp.error).toBeNull();
  // The owner has the code and comes without a password in the page: one is chosen before going on.
  await page.goto('/sign-up/confirm');
  await field(page, 'Email').fill(address);
  await submitUntil(page, 'Send code', () =>
    expect(page.getByLabel('6-digit code')).toBeVisible({ timeout: 3000 }),
  );
  await field(page, '6-digit code').fill(await signUpCode(address, asked));
  await expect(page).toHaveURL(/\/set-password$/);
  await field(page, 'New password').fill(PASSWORD);
  await field(page, 'Repeat password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Save password' }).click();
  await expect(page).toHaveURL(/\/family/);
  const tryPlanted = await auth().signInWithPassword({
    email: address,
    password: planted,
    options: { captchaToken },
  });
  expect(tryPlanted.error).not.toBeNull();
});
