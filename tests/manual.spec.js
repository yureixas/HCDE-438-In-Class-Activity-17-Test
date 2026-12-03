// PART 1: Tests you write by hand.
//
// Every test follows the same three steps:
//   1. Go to the page
//   2. Do something, like a user would (fill, click, press)
//   3. Check the result with expect(...)
//
// The first three tests are worked examples. Read them (and their explanation
// in the README) before you start. Then write the three tests at the bottom.

import { test, expect } from '@playwright/test';

// ---------------------------------------------------------------------------
// WORKED EXAMPLES (already done for you)
// ---------------------------------------------------------------------------

// EXAMPLE 1: Check what is on the page when it first loads.
test('shows the page heading and starting tasks', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Class To-Do List' })).toBeVisible();
  await expect(page.getByRole('listitem')).toHaveCount(2);
  await expect(page.getByText('2 tasks left')).toBeVisible();
});

// EXAMPLE 2: Do something like a user (type and click), then check the result.
test('adds a new task', async ({ page }) => {
  await page.goto('/');

  await page.getByLabel('New task').fill('Buy milk');
  await page.getByRole('button', { name: 'Add' }).click();

  await expect(page.getByRole('listitem').filter({ hasText: 'Buy milk' })).toBeVisible();
  await expect(page.getByLabel('New task')).toHaveValue('');
});

// EXAMPLE 3: Test the unhappy path. What happens when the user makes a mistake?
test('shows an error when the task is empty', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Add' }).click();

  await expect(page.getByRole('alert')).toHaveText('Task cannot be empty.');
  await expect(page.getByRole('listitem')).toHaveCount(2);
});

// ---------------------------------------------------------------------------
// YOUR TURN
// These tests are skipped for now. When you start one, change `test.fixme(`
// to `test(` so it runs.
// ---------------------------------------------------------------------------

// TASK 1 (similar to Example 2): Add a task with the keyboard instead of the mouse.
test('pressing Enter adds a task and updates the counter', async ({ page }) => {
  await page.goto('/');

  // TODO: Type "Walk the dog" into the "New task" box.
  await page.getByLabel('New task').fill('Walk the dog');
  // TODO: Press Enter in the same box (instead of clicking Add).
  //       Hint: locator.press('Enter')
  await page.getByLabel('New task').press('Enter');

  

  // TODO: Check that "Walk the dog" appears in the list.
   await expect(page.getByRole('listitem').filter({ hasText: 'Walk the dog' })).toBeVisible();
  


  // TODO: Check that the counter now says "3 tasks left".
  await expect(page.getByText('3 tasks left')).toBeVisible();
});

// TASK 2 (similar to Example 3): A task made of only spaces should also be rejected.
test('shows an error when the task is only spaces', async ({ page }) => {
  await page.goto('/');

  // TODO: Type "   " (three spaces) into the "New task" box and click "Add".
  await page.getByLabel('New task').fill('   ');
  await page.getByRole('button', { name: 'Add' }).click();

  // TODO: Check that the error message "Task cannot be empty." appears.
  await expect(page.getByRole('alert')).toHaveText('Task cannot be empty.');

  // TODO: Check that the list still has only 2 items.
  await expect(page.getByRole('listitem')).toHaveCount(2);
});

// TASK 3 (similar to Examples 1 and 2): Add two tasks in a row.
test('adds two tasks in a row', async ({ page }) => {
  await page.goto('/');

  // TODO: Add a task called "Email the TA".
  await page.getByLabel('New task').fill('Email the TA');
  await page.getByRole('button', { name: 'Add' }).click();

  // TODO: Add a second task called "Start the project".
  await page.getByLabel('New task').fill('Start the project');
  await page.getByRole('button', { name: 'Add' }).click();

  // TODO: Check that the list now has 4 items.
  await expect(page.getByRole('listitem')).toHaveCount(4);

  // TODO: Check that the counter says "4 tasks left".
  await expect(page.getByText('4 tasks left')).toBeVisible();
});
