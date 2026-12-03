# In-Class Exercise: Testing a React App with Playwright

In this exercise you will test a small React to-do app (built with Vite) in two ways:

| Part | What you do |
|---|---|
| Setup | Install the app and add Playwright to it yourself |
| Part 1 | Read 3 example tests, then write 3 similar tests by hand |
| Part 2 | Record 3 tests with codegen |
| Part 3 | Run your tests automatically every time you push to GitHub (walkthrough) |

---

## Setup: install the app and add Playwright yourself

This project contains only the app. You will add Playwright to it, the same way you would in any new project.

You need **Node.js 20.19 or newer** (check with `node -v`).

### Step 1: Install the app and try it

```bash
npm install
npm run dev
```

The web app will be available at http://localhost:5173/. Leave this terminal running.

#### What the app does

- It starts with two tasks: "Read the Playwright docs" and "Finish the React lab".
- Type in the **New task** box and click **Add** (or press Enter) to add a task.
- If you click **Add** with an empty box, the message "Task cannot be empty." appears.
- Tick a checkbox to mark a task as done. The counter at the bottom ("2 tasks left") updates.
- **Delete** removes a task. When no tasks are left, the page says "Nothing to do. Nice work."
- The **All / Active / Done** buttons filter the list.

The app resets every time you reload the page. That is on purpose, so every test starts from the same state.

### Step 2: Add Playwright to the project

Open a **second terminal** in the project folder and run:

```bash
npm init playwright@latest
```

It asks you a few questions. Answer them like this:

| Question | Answer |
|---|---|
| Do you want to use TypeScript or JavaScript? | **JavaScript** |
| Where to put your end-to-end tests? | **tests** (just press Enter) |
| Add a GitHub Actions workflow? | **y** (you will use it in Part 3) |
| Install Playwright browsers? | **Y** (just press Enter) |
| Install Playwright operating system dependencies? (Linux only) | **y** |

Playwright then installs itself and downloads three browsers (Chromium, Firefox and WebKit). This can take a few minutes.

> On slow Wi-Fi, you can download only Chromium instead: `npm init playwright@latest -- --browser=chromium`. You get the same questions, minus the browser question.

When it finishes, look at what it created:

```
playwright.config.js              Playwright's settings
tests/example.spec.js             An example test
.github/workflows/playwright.yml  The GitHub Actions workflow (Part 3)
```

It also added `@playwright/test` to `package.json`.

### Step 3: Run the example test

```bash
npx playwright test
```

The example tests open the Playwright website and check a couple of things on it. If they pass, Playwright is installed correctly. Open the report to see what a test report looks like:

```bash
npx playwright show-report
```

Each test ran once per browser. That is why you see more results than there are tests.

### Step 4: Point Playwright at your app

Open `playwright.config.js` and make two changes.

**Change 1.** Find the commented-out `baseURL` line:

```js
    // baseURL: 'http://localhost:3000',
```

Remove the `//` and change the port to Vite's port, 5173:

```js
    baseURL: 'http://localhost:5173',
```

Now a test can write `page.goto('/')` instead of the full address.

**Change 2.** At the bottom of the file, find the commented-out `webServer` block:

```js
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
```

Replace it with:

```js
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
    gracefulShutdown: { signal: 'SIGTERM', timeout: 5000 },
  },
```

This block tells Playwright how to start the app before the tests run, so you never have to remember to start it yourself. If the app is already running, as it is in your first terminal, Playwright uses the running app. The `gracefulShutdown` line makes Playwright wait for the app to shut down after the tests finish. Without it, running the tests twice in a row can fail with "Found another Vite dev process".

### Step 5: Bring in the exercise files

1. Delete `tests/example.spec.js`, because it tests the Playwright website, not your app.
2. Move both files from the `starter-tests/` folder into `tests/`. You can drag them in VS Code, or run:

```bash
# Mac / Linux
mv starter-tests/*.spec.js tests/

# Windows (PowerShell)
Move-Item starter-tests\*.spec.js tests\
```

3. Run the tests:

```bash
npx playwright test
```

The three example tests in `manual.spec.js` should pass in every browser. The other tests show as **skipped**. Those are the ones you will write.

Your project now looks like this:

```
src/App.jsx              The app you are testing
tests/manual.spec.js     Part 1: tests you write by hand
tests/recorded.spec.js   Part 2: tests you record with codegen
playwright.config.js     Playwright settings (you just edited this)
```

---

## Part 1: Write tests by hand

Open `tests/manual.spec.js`. It starts with three worked examples. Read each one with its explanation below, then write three similar tests of your own.

### Example 1: Check what is on the page when it loads

```js
test('shows the page heading and starting tasks', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Class To-Do List' })).toBeVisible();
  await expect(page.getByRole('listitem')).toHaveCount(2);
  await expect(page.getByText('2 tasks left')).toBeVisible();
});
```

- `test('...', async ({ page }) => { ... })` defines a test. The name in quotes is what you see in the results, so make it describe the behavior. `page` is a fresh browser tab that Playwright gives every test.
- `page.goto('/')` opens the app. `'/'` works because `baseURL` in `playwright.config.js` fills in `http://localhost:5173`.
- `page.getByRole('heading', { name: 'Class To-Do List' })` finds the heading the way a user or screen reader would: by what it is (a heading) and what it says. A found element is called a **locator**.
- `expect(...).toBeVisible()` checks that it is on the screen. Playwright keeps retrying for a few seconds, so you never need to add your own waits.
- `getByRole('listitem')` matches every item in the list, and `toHaveCount(2)` checks there are exactly two.
- `getByText('2 tasks left')` finds an element by its text.

**Pattern: go to the page, then check what is there.** This test doesn't do anything, it only looks.

### Example 2: Do something, then check the result

```js
test('adds a new task', async ({ page }) => {
  await page.goto('/');

  await page.getByLabel('New task').fill('Buy milk');
  await page.getByRole('button', { name: 'Add' }).click();

  await expect(page.getByRole('listitem').filter({ hasText: 'Buy milk' })).toBeVisible();
  await expect(page.getByLabel('New task')).toHaveValue('');
});
```

- `getByLabel('New task')` finds the input by the label next to it, and `.fill('Buy milk')` types into it.
- `getByRole('button', { name: 'Add' }).click()` clicks the button. This is exactly what a user would do.
- `.filter({ hasText: 'Buy milk' })` narrows "every list item" down to the one that contains "Buy milk".
- `toHaveValue('')` checks that the input was cleared after adding. This is a second, smaller behavior that would be easy to break without noticing.

**Pattern: go to the page, act like a user, then check what changed.** Most tests you write will look like this.

### Example 3: Test the unhappy path

```js
test('shows an error when the task is empty', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Add' }).click();

  await expect(page.getByRole('alert')).toHaveText('Task cannot be empty.');
  await expect(page.getByRole('listitem')).toHaveCount(2);
});
```

- This test makes a mistake on purpose: it clicks **Add** without typing anything.
- The error message has `role="alert"` in the app's code (which also makes screen readers announce it), so `getByRole('alert')` finds it.
- `toHaveText(...)` checks the exact wording.
- The last line checks that nothing was added. The list still has 2 items. Checking that something **didn't** happen is as important as checking that the error appeared.

**Pattern: make a mistake like a real user would, then check that the app handles it.**

### Your turn

Below the examples are three tests marked `test.fixme`. Each one is similar to an example:

| Task | Similar to | What to test |
|---|---|---|
| Task 1: pressing Enter adds a task | Example 2 | Type "Walk the dog" and press **Enter** instead of clicking Add. Check that the task appears and the counter says "3 tasks left" |
| Task 2: only spaces | Example 3 | Type three spaces and click Add. Check that the error appears and the list still has 2 items |
| Task 3: two tasks in a row | Examples 1 and 2 | Add "Email the TA", then "Start the project". Check there are 4 list items and the counter says "4 tasks left" |

For each one:

1. Change `test.fixme(` to `test(` so the test runs instead of being skipped.
2. Replace the `// TODO` comments with code. Copy from the examples and change what you need, and use the cheat sheet below.
3. Run your tests:

```bash
npx playwright test tests/manual.spec.js
```

Or use UI mode, which is easier for seeing what is happening. It shows each step of the test in a real browser, and you can click through the timeline:

```bash
npx playwright test --ui
```

You don't need to start the app yourself for this. Playwright runs `npm run dev` for you (see `webServer` in `playwright.config.js`).

### Cheat sheet

**Finding things on the page.** Try these in order, from best to last resort:

| You want to find... | Code |
|---|---|
| A button, heading, checkbox, list item... | `page.getByRole('button', { name: 'Add' })` |
| An input, by its label | `page.getByLabel('New task')` |
| Some text | `page.getByText('2 tasks left')` |
| One specific item in a list | `page.getByRole('listitem').filter({ hasText: 'Buy milk' })` |

**Doing things, like a user:**

| Action | Code |
|---|---|
| Open the app | `await page.goto('/')` |
| Type into an input | `await locator.fill('Buy milk')` |
| Click | `await locator.click()` |
| Press a key | `await locator.press('Enter')` |
| Tick a checkbox | `await locator.check()` |

**Checking the result:**

| Check | Code |
|---|---|
| It is on the screen | `await expect(locator).toBeVisible()` |
| It has this exact text | `await expect(locator).toHaveText('Task cannot be empty.')` |
| An input has this value | `await expect(locator).toHaveValue('')` |
| There are N of them | `await expect(locator).toHaveCount(2)` |
| A checkbox is ticked | `await expect(locator).toBeChecked()` |

Don't forget `await` in front of every action and every `expect`. Leaving it out is the most common beginner bug.

### If a test fails

Read the error message in the terminal. It tells you which line failed, what Playwright expected, and what it actually found. For more detail, open the report:

```bash
npx playwright show-report
```

Try breaking a test on purpose (for example, expect `'5 tasks left'`) to see what a failure looks like.

---

## Part 2: Record tests with codegen

Instead of writing code, you can **record** yourself using the app, and Playwright writes the test for you.

**Terminal 1:** start the app (if it isn't already running)

```bash
npm run dev
```

**Terminal 2:** start the recorder

```bash
npx playwright codegen http://localhost:5173/
```

Two windows open:

- **A browser** showing the app. Everything you do here is recorded.
- **The Playwright Inspector**, which shows the code being written as you click.

Useful buttons in the toolbar at the top of the browser:

| Button | What it does |
|---|---|
| Record | Turns recording on and off |
| Pick locator | Hover over anything to see how Playwright would find it |
| Assert visibility (eye icon) | Click an element to add `expect(...).toBeVisible()` |
| Assert text ("ab" icon) | Click an element to check its text |
| Assert value | Click an input to check what is typed in it |

A recording that only clicks around is not a test. **A test needs at least one assertion,** so use the assert buttons.

### Make these three recordings

Close the codegen windows and run the command again **between recordings**, so each one starts from a fresh app.

| Recording | Do this | Then assert |
|---|---|---|
| A | Tick the checkbox for "Finish the React lab" | The text "1 task left" is visible |
| B | Delete both starting tasks | "Nothing to do. Nice work." is visible |
| C | Add a task of your own, tick it, then click the **Done** filter | Your task is visible |

After each recording:

1. Copy the `test(...)` block from the Inspector window. You don't need the `import` line, because the file already has it.
2. Paste it under the matching comment in `tests/recorded.spec.js`.
3. Rename it. Change `test('test', ...)` to something meaningful, like `test('checking off a task updates the counter', ...)`.
4. Run it:

```bash
npx playwright test tests/recorded.spec.js
```

### Compare the two approaches

Look at what codegen wrote next to what you wrote by hand in Part 1:

- Codegen uses the full URL (`http://localhost:5173/`) where you wrote `'/'`. Why does `'/'` work? (Hint: look at `baseURL` in `playwright.config.js`.)
- Codegen sometimes adds extra steps, like a `click()` before a `fill()`. Are they needed?
- Codegen picked locators like `getByRole('checkbox', { name: '...' })`. Do they look like the ones in the cheat sheet?
- When would you record, and when would you write by hand?

A common workflow is to **record first, then clean up by hand.**

---

## Part 3: Run your tests on every push with GitHub Actions (walkthrough)

So far you have run tests yourself. With **continuous integration (CI)**, GitHub runs them for you every time you push. If someone breaks the app, everyone finds out right away.

### Step 1: Look at the workflow file Playwright created

When you answered **y** to "Add a GitHub Actions workflow?" during setup, Playwright created `.github/workflows/playwright.yml`. GitHub looks in exactly this folder for workflows. Open the file:

```yaml
name: Playwright Tests
on:
  push:
    branches: [ main, master ]
  pull_request:
    branches: [ main, master ]
jobs:
  test:
    timeout-minutes: 60
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v4
    - uses: actions/setup-node@v4
      with:
        node-version: lts/*
    - name: Install dependencies
      run: npm ci
    - name: Install Playwright Browsers
      run: npx playwright install --with-deps
    - name: Run Playwright tests
      run: npx playwright test
    - uses: actions/upload-artifact@v4
      if: ${{ !cancelled() }}
      with:
        name: playwright-report
        path: playwright-report/
        retention-days: 30
```

What each part does:

| Part | Meaning |
|---|---|
| `on: push` / `pull_request` | Run this workflow whenever someone pushes to `main` or opens a pull request |
| `timeout-minutes: 60` | Stop the run if it takes longer than an hour |
| `runs-on: ubuntu-latest` | GitHub starts a fresh Linux machine for every run |
| `actions/checkout` | Downloads your code onto that machine |
| `actions/setup-node` | Installs Node.js |
| `npm ci` | Installs exactly the package versions in `package-lock.json`, so that file must be committed |
| `npx playwright install --with-deps` | Downloads the browsers, plus the Linux libraries they need |
| `npx playwright test` | Runs your tests. Playwright starts the app for you, just like on your laptop (that is the `webServer` block you added) |
| `upload-artifact` | Saves the HTML report so you can download it, even when tests fail |

The numbers after `@` (like `@v4`) are action versions. Your file may show different numbers, which is fine.

> **If you answered "no" to the GitHub Actions question,** create the file `.github/workflows/playwright.yml` yourself and paste in the YAML above.

### Step 2: Put the project on GitHub

Create a new **empty** repository on GitHub. Don't add a README or a .gitignore, because this project already has both. Then, in the project folder:

```bash
git init
git add .
git commit -m "To-do app with Playwright tests"
git branch -M main
git remote add origin https://github.com/yureixas/HCDE-438-In-Class-Activity-17-Test.git
git push -u origin main
```

`.gitignore` keeps `node_modules/` and Playwright's output folders (`test-results/`, `playwright-report/`) out of your repository. GitHub recreates all of them when the tests run.

### Step 3: Watch it run

Because the workflow file was part of your push, GitHub has already started running your tests. On GitHub, open the **Actions** tab and click the run to watch each step. After a few minutes you should get a **green check mark**.

### Step 4: Break it on purpose

In `src/App.jsx`, change the heading:

```jsx
<h1>Class To-Do List</h1>   // change this to <h1>My To-Do List</h1>
```

Commit and push. In the Actions tab, the run now fails with a **red X**. GitHub also shows the X next to the commit and on any pull request.

To find out why it failed:

1. Click the failed run, then the **Run Playwright tests** step, and read the error.
2. Scroll down to **Artifacts** and download **playwright-report**.
3. Unzip it and open it with `npx playwright show-report path/to/unzipped-folder`.

### Step 5: Fix it

There are two possible fixes. Which one is right?

- **The app is wrong:** change the heading back.
- **The test is out of date:** the new heading is intentional, so update the test.

A failing test doesn't always mean the code is broken. Sometimes the test needs to change along with the app. Deciding which one it is, is your job, not the tool's.

Push your fix and confirm the check mark turns green again.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `Executable doesn't exist` or "Please run npx playwright install" | The browsers were not downloaded. Run `npx playwright install` |
| `page.goto: Protocol error` or "Cannot navigate to invalid URL" | `baseURL` is still commented out in `playwright.config.js` (Setup, Step 4) |
| I answered a setup question wrong | Run `npm init playwright@latest` again. When it asks to override existing files, answer **y**, then redo Steps 4 and 5 |
| `Port 5173 is in use` | Another app is using that port. Stop it with Ctrl+C in its terminal |
| `Found another Vite dev process for this project` | `npm run dev` is already running in another terminal. Use that one, or stop it |
| Codegen opens a blank page or "can't connect" | Start the app first with `npm run dev` |
| A test times out waiting for an element | Check spelling and capitalization of the text or label. Use `npx playwright test --ui` to see the page at that moment |
| `No tests found` | Test files must be in `tests/` (not `starter-tests/`) and end in `.spec.js` |
| My test passes but does nothing | It has no `expect(...)`, or it is still marked `test.fixme` |
| The workflow does not appear in the Actions tab | The file must be at exactly `.github/workflows/playwright.yml`, and you must push to `main` |
| `npm ci` fails on GitHub | Commit `package-lock.json` |
