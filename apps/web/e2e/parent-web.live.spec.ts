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
  toast,
} from './live-helpers';

// Parents on the web against the real local stack (docs/adr/0122, CI `e2e` job): the public front
// page, a new account up to the second step (WhatsApp by the mock sender), the children's
// progress, and that a parent opens nothing of the panel. Runs with Turnstile off and on.

const WHATSAPP_CODE = process.env.E2E_WHATSAPP_CODE ?? '';

const field = (page: Page, label: string) =>
  page.getByLabel(label, { exact: true }).filter({ visible: true });

const newNumber = () => `+2010${String(randomInt(100_000_000)).padStart(8, '0')}`;

/** A new account. While WhatsApp is on, as here, the number is part of it (docs/adr/0131). */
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

/** The parent of another family. */
async function otherParent(): Promise<{ id: string }> {
  const made = await admin.auth.admin.createUser({
    email: email('other'),
    password: PASSWORD,
    email_confirm: true,
  });
  if (made.error) throw new Error(made.error.code);
  return made.data.user;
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
  await expect(page.getByRole('heading', { name: 'Add your first child' })).toBeVisible();

  const { data: profile } = await admin.from('profiles').select('role').eq('id', parentId).single();
  expect(profile?.role).toBe('parent');

  const mine = await childOf(parentId, 'Omar');
  const theirs = await childOf((await otherParent()).id, 'Laila');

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

test('a parent adds a child, is refused a taken username, and turns the weekly email off and on', async ({
  page,
}) => {
  const parentId = await newParent(page);
  const taken = await childOf((await otherParent()).id, 'Laila');
  const { data: laila } = await admin.from('profiles').select('username').eq('id', taken).single();
  const { data: setting } = await admin
    .from('app_settings')
    .select('value')
    .eq('key', 'consent.guardian')
    .single();
  const consent = setting?.value as { version: string; text: string };
  const kids = async () =>
    (
      await admin
        .from('profiles')
        .select('id, display_name, username, school_year')
        .eq('parent_id', parentId)
    ).data ?? [];

  await page.getByRole('button', { name: 'Add a child' }).click();
  const dialog = page.getByRole('dialog', { name: 'Add a child' });
  await expect(dialog.getByRole('region', { name: 'Guardian consent' })).toHaveText(consent.text);
  await expect(dialog.getByText(`Version ${consent.version}`)).toBeVisible();
  await dialog.getByLabel('First name').fill('Salma');
  await dialog.getByLabel('Username').fill(laila?.username ?? '');
  await dialog.getByLabel('School year').selectOption('8');

  // Without the tick nothing is sent; with another family's username the server refuses.
  await dialog.getByRole('button', { name: 'Add child' }).click();
  await expect(dialog.getByText('Tick this to go on.', { exact: false })).toBeVisible();
  await dialog.getByRole('checkbox').check();
  await dialog.getByRole('button', { name: 'Add child' }).click();
  await expect(dialog.getByText('This username is taken. Try another one.')).toBeVisible();
  expect(await kids()).toEqual([]);

  const username = email('salma').split('@')[0]?.slice(0, 25) ?? '';
  await dialog.getByLabel('Username').fill(username);
  await dialog.getByRole('button', { name: 'Add child' }).click();
  await expect(toast(page, 'Salma is added')).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Salma' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'How your child signs in' })).toBeVisible();
  const [made] = await kids();
  expect(made).toMatchObject({ display_name: 'Salma', username, school_year: 8 });
  const { data: accepted } = await admin
    .from('consents')
    .select('parent_id, text_version')
    .eq('kid_id', made?.id ?? '');
  expect(accepted).toEqual([{ parent_id: parentId, text_version: consent.version }]);

  const saved = async () =>
    (
      await admin
        .from('notification_prefs')
        .select('push, weekly_email')
        .eq('user_id', parentId)
        .maybeSingle()
    ).data;
  await page.getByRole('link', { name: 'Settings', exact: true }).click();
  await expect(page).toHaveURL(/\/family\/settings$/);
  const weekly = page.getByRole('switch', { name: /Weekly progress email/ });
  await expect(weekly).toBeChecked();
  await weekly.click();
  await expect(toast(page, 'Weekly email is off')).toBeVisible();
  expect(await saved()).toEqual({ push: true, weekly_email: false });
  await page.reload();
  await expect(weekly).not.toBeChecked();
  await weekly.click();
  await expect(toast(page, 'Weekly email is on')).toBeVisible();
  expect(await saved()).toEqual({ push: true, weekly_email: true });

  // The email names this page: signed out, its address leads back here after sign-in.
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/sign-in/);
  await page.goto('/family/settings');
  await expect(page).toHaveURL(/\/sign-in\?next=%2Ffamily%2Fsettings$/);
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
