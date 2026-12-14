import { expect, test } from '@playwright/test';

import { email, signInWithApp, staffWithApp } from './live-helpers';

// "New question" and "New quiz or exam" open an empty form every time (review of 14 Dec, E-4).
// With cacheComponents, Next.js keeps earlier states of a route in a hidden <Activity> and may
// show one again on a client navigation; the form of `/new` that was just saved must not come
// back with what was typed. The navigations below are client ones (links), never page.goto, so
// the client cache is in play. Label locators are kept to the visible element.

test('a new question and a new quiz start empty after one was just created', async ({ page }) => {
  test.setTimeout(120_000);
  const stamp = Date.now().toString(36);
  const stem = `Write 0.25 as a fraction: the denominator is? (${stamp})`;
  const title = `Fractions quiz ${stamp}`;

  const address = email('editor');
  const secret = await staffWithApp(address, 'editor');
  await signInWithApp(page, address, secret);
  // The code is sent on its own; wait for the panel before leaving the page.
  await expect(page).toHaveURL(/\/admin(\/|$)/);

  // A question, then back to the bank and "Add question" again.
  await page.goto('/admin/questions/new');
  await page.getByRole('radio', { name: /^Numeric/ }).check();
  await page.getByLabel('Question', { exact: true }).filter({ visible: true }).fill(stem);
  await page.getByLabel('Correct value').filter({ visible: true }).fill('4');
  await page.getByRole('button', { name: 'Save question' }).click();
  await expect(page).toHaveURL(/\/admin\/questions\/[0-9a-f-]{36}$/);

  await page.getByRole('link', { name: 'Question bank' }).first().click();
  await expect(page).toHaveURL(/\/admin\/questions$/);
  await page.getByRole('link', { name: 'Add question' }).first().click();
  await expect(page).toHaveURL(/\/admin\/questions\/new$/);
  await expect(page.getByRole('heading', { level: 1, name: 'New question' })).toBeVisible();
  await expect(page.getByLabel('Question', { exact: true }).filter({ visible: true })).toHaveValue(
    '',
  );
  await expect(page.getByLabel('Correct value').filter({ visible: true })).toHaveCount(0);

  // A quiz, then back to the list and "New quiz or exam" again.
  await page.getByRole('link', { name: 'Question bank' }).first().click();
  await expect(page).toHaveURL(/\/admin\/questions$/);
  await page.getByRole('link', { name: 'Quizzes and exams' }).first().click();
  await expect(page).toHaveURL(/\/admin\/questions\/assessments$/);
  await page.getByRole('link', { name: 'New quiz or exam' }).click();
  await expect(page).toHaveURL(/\/admin\/questions\/assessments\/new$/);
  await page.getByRole('radio', { name: /^Exam/ }).check();
  await page.getByLabel('Title').filter({ visible: true }).fill(title);
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/questions\/assessments\/[0-9a-f-]{36}$/);

  await page.getByRole('link', { name: 'Quizzes and exams' }).first().click();
  await expect(page).toHaveURL(/\/admin\/questions\/assessments$/);
  await page.getByRole('link', { name: 'New quiz or exam' }).click();
  await expect(page).toHaveURL(/\/admin\/questions\/assessments\/new$/);
  await expect(page.getByRole('heading', { level: 1, name: 'New quiz or exam' })).toBeVisible();
  await expect(page.getByLabel('Title').filter({ visible: true })).toHaveValue('');
  await expect(page.getByRole('radio', { name: /^Quiz/ })).toBeChecked();
});
