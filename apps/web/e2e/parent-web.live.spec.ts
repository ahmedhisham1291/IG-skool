import { randomInt, randomUUID } from 'node:crypto';

import { expect, test, type Page } from '@playwright/test';

import {
  admin,
  captchaOn,
  email,
  PASSWORD,
  signInWithApp,
  signUpCode,
  staffWithApp,
  submitUntil,
} from './live-helpers';

// Parents on the web against the real local stack (docs/adr/0122, CI `e2e` job): the public front
// page, a new account up to the second step (WhatsApp by the mock sender), the children's
// progress, and that a parent opens nothing of the panel. Runs with Turnstile off and on.

const WHATSAPP_CODE = process.env.E2E_WHATSAPP_CODE ?? '';

const field = (page: Page, label: string) =>
  page.getByLabel(label, { exact: true }).filter({ visible: true });

const newNumber = () => `+2010${String(randomInt(100_000_000)).padStart(8, '0')}`;

/** A new account. While WhatsApp is on, as here, the number is part of it (docs/adr/0130). */
async function signUp(page: Page, address: string, phone = newNumber()): Promise<number> {
  await page.goto('/');
  await page.getByRole('link', { name: 'Create a parent account' }).click();
  await expect(page).toHaveURL(/\/sign-up$/);
  await field(page, 'Email').fill(address);
  await field(page, 'WhatsApp number').fill(phone);
  await field(page, 'Password').fill(PASSWORD);
  await field(page, 'Repeat password').fill(PASSWORD);
  const asked = Date.now();
  await submitUntil(page, 'Create account', () =>
    expect(page.getByLabel('6-digit code')).toBeVisible({ timeout: 3000 }),
  );
  return asked;
}

/** A new parent, signed in with the second step just set up. */
async function newParent(page: Page): Promise<string> {
  const address = email('webparent');
  const phone = newNumber();
  const asked = await signUp(page, address, phone);
  await page
    .getByLabel('6-digit code')
    .filter({ visible: true })
    .fill(await signUpCode(address, asked));
  // The WhatsApp number comes first while it is offered, as in the phone app.
  await expect(page).toHaveURL(/\/sign-in\/setup/);
  // The number typed at sign-up is there already.
  await expect(field(page, 'WhatsApp number')).toHaveValue(phone);
  await submitUntil(page, 'Send code', () =>
    expect(page.getByLabel('6-digit code')).toBeVisible({ timeout: 3000 }),
  );
  await page.getByLabel('6-digit code').filter({ visible: true }).fill(WHATSAPP_CODE);
  await expect(page).toHaveURL(/\/family/);
  const { data } = await admin.auth.admin.listUsers({ perPage: 1000 });
  const id = data.users.find((user) => user.email === address)?.id;
  if (!id) throw new Error('the new parent was not found');
  return id;
}

/** A child made as create-kid makes one, without its consent step. */
async function childOf(parentId: string, name: string): Promise<string> {
  const username = email('kid').split('@')[0]?.slice(0, 20) ?? '';
  const made = await admin.auth.admin.createUser({
    email: `kid-${randomUUID().replaceAll('-', '')}@kids.igskool.invalid`,
    email_confirm: true,
    app_metadata: { role: 'kid', parent_id: parentId, username, display_name: name },
  });
  if (made.error) throw new Error(made.error.code);
  return made.data.user.id;
}

test(`a parent signs up and sees only their own children (Turnstile ${captchaOn ? 'on' : 'off'})`, async ({
  page,
}) => {
  const parentId = await newParent(page);
  await expect(page.getByRole('heading', { name: 'Add your child in the app' })).toBeVisible();

  const { data: profile } = await admin.from('profiles').select('role').eq('id', parentId).single();
  expect(profile?.role).toBe('parent');

  const mine = await childOf(parentId, 'Omar');
  const otherParent = await admin.auth.admin.createUser({
    email: email('other'),
    password: PASSWORD,
    email_confirm: true,
  });
  const theirs = await childOf(otherParent.data.user!.id, 'Laila');

  await page.goto('/family');
  await expect(page.getByRole('heading', { level: 2, name: 'Omar' })).toBeVisible();
  await expect(page.getByText('Laila')).toHaveCount(0);

  await page.goto(`/family/${mine}`);
  await expect(page.getByRole('heading', { level: 1, name: 'Omar' })).toBeVisible();
  await page.getByRole('link', { name: 'Quizzes and exams' }).click();
  await expect(page.getByText('No quizzes or exams yet')).toBeVisible();

  // Nothing is for sale: the free period is on and no provider is set up.
  await page.getByRole('link', { name: 'Plan', exact: true }).click();
  await expect(page).toHaveURL(/\/family\/plan$/);
  await expect(page.getByRole('heading', { name: 'IG-Skool is free for now' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Subscribe/ })).toHaveCount(0);

  // Another family's child reads exactly like one that does not exist.
  for (const id of [theirs, randomUUID(), 'x']) {
    await page.goto(`/family/${id}`);
    await expect(page.getByRole('heading', { name: 'Child not found' })).toBeVisible();
    await expect(page.getByText('Laila')).toHaveCount(0);
  }

  // Nothing of the panel opens, typed in or deep.
  for (const path of [
    '/admin/content',
    '/admin/people',
    `/admin/people/${mine}`,
    '/admin/settings',
    '/teacher/classes',
    '/account/security',
  ]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/family$/);
  }

  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/sign-in/);
  await page.goto('/family');
  await expect(page).toHaveURL(/\/sign-in\?next=%2Ffamily$/);
});

test('sign-up says the same for an address that already has an account', async ({ page }) => {
  const taken = email('taken');
  await admin.auth.admin.createUser({ email: taken, password: PASSWORD, email_confirm: true });
  await signUp(page, taken);
  const words = (await page.getByTestId('email-sent').innerText()).replace(taken, '');
  const fresh = email('fresh');
  await signUp(page, fresh);
  expect((await page.getByTestId('email-sent').innerText()).replace(fresh, '')).toBe(words);
});

test('an admin signs in on the same page, lands in the panel and has no parent area', async ({
  page,
}) => {
  const address = email('admin');
  const secret = await staffWithApp(address, 'admin');
  await signInWithApp(page, address, secret);
  await expect(page).toHaveURL(/\/admin\/content/);
  for (const path of ['/family', '/']) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/admin\/content/);
  }
});

test('the four public pages may be indexed, and nothing else', async ({ page, request }) => {
  for (const path of ['/', '/privacy', '/terms', '/support']) {
    const response = await page.goto(path);
    expect(response?.headers()['x-robots-tag']).toBeUndefined();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index, follow');
  }
  for (const path of ['/sign-in', '/sign-up', '/family', '/admin/content']) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.headers()['x-robots-tag']).toContain('noindex');
  }
});
