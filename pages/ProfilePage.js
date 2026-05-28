// Page Object — https://demoqa.com/profile
// Shows the logged-in user's book collection in a ReactTable grid.

import { BasePage } from './BasePage.js';

export class ProfilePage extends BasePage {
  constructor(page) {
    super(page);
    this.url = '/profile';

    this.userNameValue = page.locator('#userName-value');
    this.bookLinks     = page.locator('.rt-tbody .rt-tr-group a');
    this.noRows        = page.locator('.rt-tbody .rt-noData'); // "No rows found"
    this.logoutButton  = page.locator('#submit');
  }

  async open() {
    await super.open(this.url);
  }

  /** Wait until the profile has rendered (the username field is the cheapest signal). */
  async waitForLoaded() {
    await this.userNameValue.waitFor({ state: 'visible' });
  }

  /**
   * The JWT demoqa issues for the logged-in UI session, read from the `token`
   * cookie. demoqa keeps only one active token per user, so a UI login
   * invalidates any token obtained earlier via /GenerateToken — reuse this one
   * for API calls that must stay in sync with what the UI sees.
   */
  async getSessionToken() {
    const cookies = await this.page.context().cookies();
    return cookies.find((c) => c.name === 'token')?.value;
  }

  /** Locator for a book row by its exact title (book titles render as links). */
  bookByTitle(title) {
    return this.page.getByRole('link', { name: title, exact: true });
  }

  /** All book titles currently shown in the collection. */
  async getBookTitles() {
    await this.page.locator('.rt-tbody').waitFor();
    const titles = await this.bookLinks.allInnerTexts();
    return titles.map((t) => t.trim()).filter(Boolean);
  }
}
