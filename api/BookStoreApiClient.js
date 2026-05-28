// API client for the Swagger Demo API (https://demoqa.com/swagger).
// Thin wrappers around Playwright's APIRequestContext — each method returns the
// raw APIResponse so the tests own the status/payload assertions.
//
// All paths are relative to `use.baseURL` ('https://demoqa.com') from
// playwright.config.js, so the same client works locally and in CI.

export class BookStoreApiClient {
  /** @param {import('@playwright/test').APIRequestContext} request */
  constructor(request) {
    this.request = request;
  }

  // --- Account ---------------------------------------------------------------

  /** POST /Account/v1/User — register a new user. → 201 { userID, username, books } */
  createUser(userName, password) {
    return this.request.post('/Account/v1/User', { data: { userName, password } });
  }

  /** POST /Account/v1/GenerateToken — issue an auth token. → 200 { token, expires, status, result } */
  generateToken(userName, password) {
    return this.request.post('/Account/v1/GenerateToken', { data: { userName, password } });
  }

  /** POST /Account/v1/Authorized — check the credentials are authorized. → 200 true|false */
  isAuthorized(userName, password) {
    return this.request.post('/Account/v1/Authorized', { data: { userName, password } });
  }

  /** GET /Account/v1/User/{userId} — fetch the user incl. their book collection. (Bearer) */
  getUser(userId, token) {
    return this.request.get(`/Account/v1/User/${userId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  // --- BookStore -------------------------------------------------------------

  /** GET /BookStore/v1/Books — list every available book. → 200 { books: [...] } */
  listBooks() {
    return this.request.get('/BookStore/v1/Books');
  }

  /** POST /BookStore/v1/Books — add books to the collection. (Bearer) → 201 */
  addBooks(userId, isbns, token) {
    return this.request.post('/BookStore/v1/Books', {
      headers: { Authorization: `Bearer ${token}` },
      data: { userId, collectionOfIsbns: isbns.map((isbn) => ({ isbn })) },
    });
  }

  /** DELETE /BookStore/v1/Book — remove a single book by ISBN. (Bearer) → 204 */
  deleteBook(userId, isbn, token) {
    return this.request.delete('/BookStore/v1/Book', {
      headers: { Authorization: `Bearer ${token}` },
      data: { userId, isbn },
    });
  }
}
