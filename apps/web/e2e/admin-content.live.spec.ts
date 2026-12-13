import { expect, test } from '@playwright/test';

import { email, signInWithApp, staffWithApp } from './live-helpers';

// The admin's content flow against the real local stack (W21): sign in with the second step,
// add a lesson to the seeded section, a question to the bank, and a quiz with that question
// attached to the new lesson.
//
// With cacheComponents, Next.js keeps up to three earlier states of each route level mounted in a
// hidden <Activity> (display: none) for back and forward navigation, so a page can briefly hold a
// hidden copy of its form. Role locators skip hidden elements; label and text locators do not, so
// they are kept to the visible element (`filter({ visible: true })`).

test('an admin creates a lesson, a question and a quiz', async ({ page }) => {
  test.setTimeout(120_000);
  const stamp = Date.now().toString(36);
  const lesson = `Ratio and proportion ${stamp}`;
  const stem = `Share 20 in the ratio 1 to 4: the smaller part is? (${stamp})`;
  const quiz = `Ratio quiz ${stamp}`;

  const address = email('admin');
  const secret = await staffWithApp(address, 'admin');
  await signInWithApp(page, address, secret);
  await expect(page).toHaveURL(/\/admin\/content$/);

  // A lesson in the seeded section "Number" of "Mathematics".
  await page.getByRole('link', { name: 'Mathematics', exact: true }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Number' })).toBeVisible();
  const number = page.locator('section', {
    has: page.getByRole('heading', { level: 2, name: 'Number' }),
  });
  await number.getByRole('button', { name: 'Add lesson' }).first().click();
  const lessonDialog = page.getByRole('dialog', { name: 'Add lesson' });
  await lessonDialog.getByLabel('Title').fill(lesson);
  await lessonDialog.getByRole('button', { name: 'Add lesson' }).click();
  await expect(page).toHaveURL(/\/admin\/content\/lessons\/[0-9a-f-]{36}$/);
  await expect(page.getByRole('heading', { level: 1, name: lesson })).toBeVisible();

  // A numeric question in the bank.
  await page.goto('/admin/questions/new');
  await page.getByRole('radio', { name: /^Numeric/ }).check();
  await page.getByLabel('Question', { exact: true }).filter({ visible: true }).fill(stem);
  await page.getByLabel('Correct value').filter({ visible: true }).fill('4');
  await page.getByRole('button', { name: 'Save question' }).click();
  await expect(page).toHaveURL(/\/admin\/questions\/[0-9a-f-]{36}$/);

  // A published quiz with that question, attached to the new lesson.
  await page.goto('/admin/questions/assessments/new');
  await page.getByRole('radio', { name: /^Quiz/ }).check();
  await page.getByLabel('Title').filter({ visible: true }).fill(quiz);
  await page.getByRole('radio', { name: /^A lesson/ }).check();
  await page
    .getByLabel('Lesson', { exact: true })
    .filter({ visible: true })
    .selectOption({ label: lesson });
  await page.getByLabel('Search the bank').filter({ visible: true }).fill(stamp);
  await page.getByRole('button', { name: 'Find' }).click();
  await page.getByRole('button', { name: /^Add: Share 20/ }).click();
  await expect(page.getByText('1 question, 1 mark').filter({ visible: true })).toBeVisible();
  await page.getByLabel('Published: students can take it').filter({ visible: true }).check();
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/questions\/assessments\/[0-9a-f-]{36}$/);

  // The list shows the quiz, published, on the new lesson.
  await page.goto('/admin/questions/assessments');
  const row = page.getByRole('row', { name: new RegExp(quiz) });
  await expect(row).toContainText(`Lesson: ${lesson}`);
  await expect(row).toContainText('Published');
});
