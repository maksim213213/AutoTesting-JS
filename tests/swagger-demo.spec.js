const { test, expect } = require('@playwright/test');
const crypto = require('crypto');

const API = 'https://demoqa.com';

// ---------------------------------------------------------------------------
// Data helpers
// ---------------------------------------------------------------------------

// Unique name so repeated runs never collide.
const randomName = () => `user_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;

// Password that always satisfies DemoQA's policy (upper + lower + digit + special).
const randomPassword = () => `Aa1!${crypto.randomBytes(6).toString('hex')}`;

const newCredentials = () => ({ userName: randomName(), password: randomPassword() });

const authHeader = (token) => ({ Authorization: `Bearer ${token}` });

// ---------------------------------------------------------------------------
// API helpers — each does one call and asserts its own contract.
// ---------------------------------------------------------------------------

async function createUser(request, userName, password) {
  const res = await request.post(`${API}/Account/v1/User`, { data: { userName, password } });
  expect(res.status(), 'user creation should return 201').toBe(201);
  const body = await res.json();
  expect(body.username).toBe(userName);
  return body.userID;
}

async function generateToken(request, userName, password) {
  const res = await request.post(`${API}/Account/v1/GenerateToken`, { data: { userName, password } });
  expect(res.status()).toBe(200);
  const body = await res.json();
  expect(body.status).toBe('Success');
  expect(body.token).toBeTruthy();
  expect(body.expires).toBeTruthy();
  return body.token;
}

async function getBooks(request) {
  const res = await request.get(`${API}/BookStore/v1/Books`);
  expect(res.ok()).toBeTruthy();
  const { books } = await res.json();
  expect(books.length).toBeGreaterThanOrEqual(2);
  return books;
}

async function addBooks(request, userId, token, isbns) {
  const res = await request.post(`${API}/BookStore/v1/Books`, {
    headers: authHeader(token),
    data: { userId, collectionOfIsbns: isbns.map((isbn) => ({ isbn })) }
  });
  expect(res.status(), 'adding books should return 201').toBe(201);
}

async function getUserBooks(request, userId, token) {
  const res = await request.get(`${API}/Account/v1/User/${userId}`, { headers: authHeader(token) });
  expect(res.status()).toBe(200);
  return (await res.json()).books;
}

async function deleteBook(request, userId, token, isbn) {
  const res = await request.delete(`${API}/BookStore/v1/Book`, {
    headers: authHeader(token),
    data: { userId, isbn }
  });
  if (res.status() !== 204) console.error('Delete failed:', res.status(), await res.text());
  expect(res.status(), 'deleting a book should return 204').toBe(204);
}

// ---------------------------------------------------------------------------
// UI helpers
// ---------------------------------------------------------------------------

async function loginViaUi(page, userName, password) {
  await page.goto(`${API}/login`);
  await page.fill('#userName', userName);
  await page.fill('#password', password);
  await page.click('#login');
  await page.waitForURL('**/profile');
  await expect(page.getByRole('button', { name: 'Logout' }), 'user should be logged in').toBeVisible();
}

// DemoQA persists the login token as a cookie (not localStorage) and keeps only
// the latest token per user, so API calls after a UI login must reuse this one.
async function tokenFromCookie(page) {
  const cookies = await page.context().cookies();
  const cookie = cookies.find((c) => c.name === 'token');
  return cookie ? cookie.value : null;
}

// Book title on the profile is a link to /books?search=<isbn>; returned as a
// locator so callers use web-first, auto-retrying assertions.
const bookOnProfile = (page, title) =>
  page.locator('a[href*="/books?search="]').filter({ hasText: title });

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

test.describe('DemoQA Swagger Demo Book Store — positive', () => {
  test('API: create, authenticate, add books, then delete @api', async ({ request }) => {
    const { userName, password } = newCredentials();

    const userId = await createUser(request, userName, password);
    const token = await generateToken(request, userName, password);
    const selected = (await getBooks(request)).slice(0, 2);

    await addBooks(request, userId, token, selected.map((b) => b.isbn));
    let stored = await getUserBooks(request, userId, token);
    expect(stored.map((b) => b.isbn)).toEqual(
      expect.arrayContaining(selected.map((b) => b.isbn))
    );

    await deleteBook(request, userId, token, selected[0].isbn);
    stored = await getUserBooks(request, userId, token);
    expect(stored.map((b) => b.isbn)).not.toContain(selected[0].isbn);
    expect(stored.map((b) => b.isbn)).toContain(selected[1].isbn);
  });

  test('E2E: add via API, verify in UI, delete via API, re-verify in UI @ui', async ({ request, page }) => {
    const { userName, password } = newCredentials();
    let userId;
    let token;
    let selected;

    await test.step('Steps 1-3 — create user, authenticate and add books (API)', async () => {
      userId = await createUser(request, userName, password);
      token = await generateToken(request, userName, password);
      selected = (await getBooks(request)).slice(0, 2);
      await addBooks(request, userId, token, selected.map((b) => b.isbn));
    });

    await test.step('Step 4 — log in via UI and validate the collection', async () => {
      await loginViaUi(page, userName, password);
      token = await tokenFromCookie(page); // refresh: the UI login invalidated the API token
      expect(token, 'UI login should persist a token cookie').toBeTruthy();
      for (const book of selected) {
        await expect(bookOnProfile(page, book.title)).toBeVisible();
      }
    });

    await test.step('Step 5 — delete one book via API and confirm on the backend', async () => {
      await deleteBook(request, userId, token, selected[0].isbn);
      const stored = await getUserBooks(request, userId, token);
      expect(stored.map((b) => b.isbn)).not.toContain(selected[0].isbn);
    });

    await test.step('Step 6 — refresh the profile and verify the deletion in the UI', async () => {
      await page.reload();
      await expect(page.getByRole('button', { name: 'Logout' })).toBeVisible();
      await expect(bookOnProfile(page, selected[0].title)).toHaveCount(0);
      await expect(bookOnProfile(page, selected[1].title)).toBeVisible();
    });
  });

});

test.describe('DemoQA Swagger Demo Book Store — negative', () => {
  test('authentication fails for a wrong password @api', async ({ request }) => {
    const { userName, password } = newCredentials();
    await createUser(request, userName, password);

    const res = await request.post(`${API}/Account/v1/GenerateToken`, {
      data: { userName, password: 'WrongPassword1!' }
    });
    expect(res.status()).toBe(200); // DemoQA returns 200 with a failure body
    expect((await res.json()).status).toBe('Failed');
  });

  test('adding a book without a token is unauthorized (401) @api', async ({ request }) => {
    const { userName, password } = newCredentials();
    const userId = await createUser(request, userName, password);

    const res = await request.post(`${API}/BookStore/v1/Books`, {
      data: { userId, collectionOfIsbns: [{ isbn: '9781449325862' }] }
    });
    expect(res.status()).toBe(401);
  });

  test('requesting a book with an invalid ISBN returns 400 @api', async ({ request }) => {
    const res = await request.get(`${API}/BookStore/v1/Book?ISBN=doesnotexist`);
    expect(res.status()).toBe(400);
    expect((await res.json()).message).toContain('ISBN supplied is not available');
  });

  test('creating a user with a missing payload returns 400 @api', async ({ request }) => {
    const res = await request.post(`${API}/Account/v1/User`, { data: { invalid: 'payload' } });
    expect(res.status()).toBe(400);
    expect((await res.json()).message).toContain('UserName and Password required');
  });
});
