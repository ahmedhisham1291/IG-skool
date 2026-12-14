import { expect, test } from '@playwright/test';

import { email, signInWithApp, staffWithApp } from './live-helpers';

// The admin's content flow against the real local stack (W21): sign in with the second step,
// add a lesson to the seeded section, a question to the bank, and a quiz with that question
// attached to the new lesson. Then the lesson page leads to the lesson's quiz, exam and files
// (W51), where a link is added for everyone and removed (W52), and the quiz leads back to its
// lesson.
//
// With cacheComponents, Next.js keeps up to three earlier states of each route level mounted in a
// hidden <Activity> (display: none) for back and forward navigation, so a page can briefly hold a
// hidden copy of its form. Role locators skip hidden elements; label and text locators do not, so
// they are kept to the visible element (`filter({ visible: true })`).

test('an admin creates a lesson, a question and a quiz, and reaches them from the lesson', async ({
  page,
}) => {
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
  const lessonPath = new URL(page.url()).pathname;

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

  // The lesson page: its quiz with the question, no exam yet, and its files.
  await page.goto(lessonPath);
  const parts = page.getByRole('navigation', { name: 'Parts of this lesson' });
  await parts.getByRole('link', { name: 'Quiz', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`${lessonPath}/quiz$`));
  await expect(page.getByRole('heading', { level: 2, name: quiz })).toBeVisible();
  await expect(page.getByRole('list', { name: `Questions of ${quiz}` })).toContainText('Share 20');

  await parts.getByRole('link', { name: 'Exam', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`${lessonPath}/exam$`));
  await expect(page.getByRole('heading', { name: 'This lesson has no exam yet' })).toBeVisible();
  await page.getByRole('link', { name: 'Create exam' }).click();
  await expect(page).toHaveURL(
    /\/admin\/questions\/assessments\/new\?lesson=[0-9a-f-]{36}&kind=exam$/,
  );
  await expect(page.getByRole('radio', { name: /^Exam/ })).toBeChecked();
  await expect(page.getByRole('radio', { name: /^A lesson/ })).toBeChecked();
  await expect(page.getByLabel('Lesson', { exact: true }).filter({ visible: true })).toHaveValue(
    lessonPath.split('/').pop() ?? '',
  );

  await page.goto(lessonPath);
  await parts.getByRole('link', { name: 'Files', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`${lessonPath}/files$`));
  await expect(page.getByRole('heading', { name: 'No files on this lesson yet' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open in Attachments' })).toBeVisible();

  // Add a link for everyone on the lesson (W52), see it listed, and remove it. A file is covered
  // by the unit and function tests: the local stack signs upload links for the functions' own
  // address (kong), which the browser cannot reach.
  const link = `https://example.com/ratio-${stamp}`;
  await page.getByRole('button', { name: 'Add file' }).click();
  const fileDialog = page.getByRole('dialog', { name: 'Add a file or a link' });
  // The choice is a segmented control: its radio is visually hidden, so its label is clicked.
  await fileDialog.locator('label', { hasText: /^Link$/ }).click();
  await expect(fileDialog.getByRole('radio', { name: 'Link' })).toBeChecked();
  await fileDialog.getByRole('textbox', { name: 'Link' }).fill(link);
  await fileDialog.getByRole('textbox', { name: 'Note' }).fill('Read before the quiz');
  await fileDialog.getByRole('button', { name: 'Add to lesson' }).click();
  await expect(fileDialog).toBeHidden();
  const files = page.getByRole('table', { name: 'Files and links of this lesson' });
  await expect(files).toContainText(link);
  await files.getByRole('button', { name: `Remove ${link}` }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Remove' }).click();
  await expect(page.getByRole('heading', { name: 'No files on this lesson yet' })).toBeVisible();

  // From the quiz back to its lesson.
  await page.goto(`${lessonPath}/quiz`);
  await page.getByRole('link', { name: 'Edit quiz' }).click();
  await expect(page).toHaveURL(/\/admin\/questions\/assessments\/[0-9a-f-]{36}$/);
  await page.getByRole('link', { name: 'Open the lesson' }).click();
  await expect(page).toHaveURL(new RegExp(`${lessonPath}/quiz$`));
});
