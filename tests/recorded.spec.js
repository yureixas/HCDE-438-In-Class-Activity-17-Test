// PART 2: Tests you record with codegen.
//
// 1. Make sure the app is running:      npm run dev
// 2. In a second terminal, run:         npx playwright codegen http://localhost:5173/
// 3. Click around in the browser that opens. Use the assertion buttons in the
//    toolbar (eye icon = visibility, "ab" icon = text) to add checks.
// 4. Copy ONLY the test(...) block from the Playwright Inspector window and
//    paste it below. Give each test a clear name instead of 'test'.
//
// The import line below is already here, so you do not need to copy it again.

import { test, expect } from '@playwright/test';

// RECORDING A: Check off "Finish the React lab" and check that the counter says "1 task left".
// Paste your recording here.
test('Checking off "Finish the React lab" and check counter says "1 task left"', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await page.getByRole('checkbox', { name: 'Finish the React lab' }).check();
  await expect(page.getByRole('paragraph')).toContainText('1 task left');
});

// RECORDING B: Delete both starting tasks and check that "Nothing to do. Nice work." appears.
// Paste your recording here.
test('Delete both tasks and check that "Nothing to do. Nice work." appears.', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await page.getByRole('button', { name: 'Delete Read the Playwright' }).click();
  await page.getByRole('button', { name: 'Delete Finish the React lab' }).click();
  await expect(page.getByText('Nothing to do. Nice work.')).toBeVisible();
});


// RECORDING C: Add a task, check it off, click the "Done" filter, and check that your task is visible.
// Paste your recording here.
test('Add a task "Finish In-class assignment", check it off, click the "Done" filter, and check that the task is visible', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await page.getByRole('textbox', { name: 'New task' }).click();
  await page.getByRole('textbox', { name: 'New task' }).fill('Finish In-class assignment');
  await page.getByRole('button', { name: 'Add' }).click();
  await page.getByRole('checkbox', { name: 'Finish In-class assignment' }).check();
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.getByText('Finish In-class assignment')).toBeVisible();
});
