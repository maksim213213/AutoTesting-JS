// Swagger Demo API — combined API + UI workflow
//
// Simulates a complete end-to-end flow against demoqa.com:
//   1. Create a user via API
//   2. Authenticate via API (GenerateToken + Authorized)
//   3. Add 2 books to the collection via API
//   4. Log in through the UI and confirm the books appear on /profile
//   5. Delete one book via API
//   6. Refresh /profile and confirm the deleted book is gone
//
// The six steps share state (userId, token, the chosen books), so they live in
// a single test wrapped in test.step() — each step shows up separately in the
// HTML report while the workflow stays atomic.

import { test, expect } from './fixtures.js';
import { BookStoreApiClient } from '../api/BookStoreApiClient.js';
import { LoginPage } from '../pages/LoginPage.js';
import { ProfilePage } from '../pages/ProfilePage.js';
import { generateCredentials } from '../helpers/data.js';

test.describe('Swagger Demo API — API + UI workflow', () => {
  test('create user, add books via API, validate & delete, confirm in UI', async ({ page, request }) => {
    const api = new BookStoreApiClient(request);
    const { userName, password } = generateCredentials();

    let userId;
    let token;
    let booksToAdd; // [{ isbn, title }, { isbn, title }]

    await test.step('1. Create a new user via API', async () => {
      const res = await api.createUser(userName, password);
      expect(res.status(), await res.text()).toBe(201);

      const body = await res.json();
      expect(body.username).toBe(userName);
      expect(body.userID).toBeTruthy();
      userId = body.userID;
    });

    await test.step('2. Authenticate the user via API', async () => {
      const res = await api.generateToken(userName, password);
      expect(res.status()).toBe(200);

      const body = await res.json();
      expect(body.status).toBe('Success');
      expect(body.result).toBe('User authorized successfully.');
      expect(body.token).toBeTruthy();
      token = body.token;

      // The token is only useful if it actually authorizes the user.
      const authRes = await api.isAuthorized(userName, password);
      expect(authRes.status()).toBe(200);
      expect(await authRes.json()).toBe(true);
    });

    await test.step('3. Add books to the collection via API', async () => {
      const listRes = await api.listBooks();
      expect(listRes.status()).toBe(200);

      const { books } = await listRes.json();
      expect(books.length).toBeGreaterThanOrEqual(2);
      booksToAdd = books.slice(0, 2).map((b) => ({ isbn: b.isbn, title: b.title }));

      const addRes = await api.addBooks(userId, booksToAdd.map((b) => b.isbn), token);
      expect(addRes.status(), await addRes.text()).toBe(201);

      // Re-fetch the user and confirm both ISBNs are now in the collection.
      const userRes = await api.getUser(userId, token);
      expect(userRes.status()).toBe(200);
      const isbns = (await userRes.json()).books.map((b) => b.isbn);
      for (const b of booksToAdd) expect(isbns).toContain(b.isbn);
    });

    const loginPage = new LoginPage(page);
    const profilePage = new ProfilePage(page);

    await test.step('4. Log in via UI and validate the collection', async () => {
      await loginPage.open();
      await loginPage.login(userName, password);

      await profilePage.waitForLoaded();
      await expect(profilePage.userNameValue).toHaveText(userName);

      // Every book added via API must be visible in the UI collection.
      for (const b of booksToAdd) {
        await expect(profilePage.bookByTitle(b.title)).toBeVisible();
      }

      // The UI login issued a fresh token and invalidated the one from step 2;
      // adopt the UI session's token so the API delete below hits the same session.
      token = await profilePage.getSessionToken();
      expect(token).toBeTruthy();
    });

    let deletedBook;
    const keptBook = () => booksToAdd[1];

    await test.step('5. Delete a book via API', async () => {
      deletedBook = booksToAdd[0];

      const res = await api.deleteBook(userId, deletedBook.isbn, token);
      expect(res.status()).toBe(204);

      // Confirm via API: the deleted ISBN is gone, the other one stays.
      const userRes = await api.getUser(userId, token);
      const isbns = (await userRes.json()).books.map((b) => b.isbn);
      expect(isbns).not.toContain(deletedBook.isbn);
      expect(isbns).toContain(keptBook().isbn);
    });

    await test.step('6. Verify the deletion via UI', async () => {
      await profilePage.open();
      await profilePage.waitForLoaded();

      await expect(profilePage.bookByTitle(deletedBook.title)).toHaveCount(0);
      await expect(profilePage.bookByTitle(keptBook().title)).toBeVisible();
    });
  });
});
