# Swagger Demo API + UI Automation

End-to-end [Playwright](https://playwright.dev/) automation for the
[DemoQA Swagger Demo Book Store](https://demoqa.com/books). The suite combines
**API testing** and **UI testing** to validate a complete workflow.

## What it covers

| Step | Description | Layer |
|------|-------------|-------|
| 1 | Create a new user with random credentials via `POST /Account/v1/User` | API |
| 2 | Authenticate the user via `POST /Account/v1/GenerateToken` and validate the token | API |
| 3 | Fetch books (`GET /BookStore/v1/Books`) and add ≥2 to the collection (`POST /BookStore/v1/Books`) | API |
| 4 | Log in through the DemoQA UI and validate the collection on the **Profile** page | UI |
| 5 | Delete one book via `DELETE /BookStore/v1/Book` and validate the response | API |
| 6 | Refresh the **Profile** page and confirm the book is gone | UI |

## Project structure

```
tests/
  swagger-demo.spec.js  # All tests: functional API helpers + API/UI/negative specs
playwright.config.js
package.json
```

`swagger-demo.spec.js` keeps small, single-purpose helper functions
(`createUser`, `generateToken`, `getBooks`, `addBooks`, `deleteBook`,
`loginViaUi`, …) at the top, then three tests that compose them:

- **API** — full create → auth → add → delete workflow.
- **E2E** — API setup, UI login + profile validation, API delete, UI re-check (steps 1–6).
- **Negative** — bad auth, missing token (401), invalid ISBN (400), invalid payload (400).

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Install Playwright browsers:

   ```bash
   npx playwright install
   ```

## Running the tests

Run the **full suite** (API + UI):

```bash
npm test
```

Run **API tests only** (no browser — recommended for CI / quick checks):

```bash
npm run test:api
```

Run **UI / end-to-end tests only** (headed and **slowed down** so each action
is easy to follow):

```bash
npm run test:ui
```

`test:ui` sets `SLOWMO=800`, which delays every browser action by 800 ms.
Change the pace with your own value, e.g.:

```bash
cross-env SLOWMO=1500 playwright test --grep @ui   # slower
cross-env SLOWMO=0    playwright test --grep @ui   # full speed
```

Open the HTML report after a run:

```bash
npm run report
```

### Test tags

Tests are tagged so they can be filtered with `--grep`:

- `@api` — backend-only tests (no browser)
- `@ui` — the full browser-driven end-to-end workflow

## Notes

- Each run generates a **unique user and password**, so tests are independent and repeatable.
- The browser runs **headed** by default (`headless: false` in `playwright.config.js`).
  Set it to `true` for headless / CI runs.
- `SLOWMO` (ms) slows every browser action so a UI run is easy to watch. It only
  affects the `@ui` test — `@api` tests never launch a browser.
- The target application is the public DemoQA environment, so a working internet
  connection is required. DemoQA's live API can occasionally be slow or rate-limited.
