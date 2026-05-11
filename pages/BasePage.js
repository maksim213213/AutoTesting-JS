// Base Page Object — common behaviour shared by every page

export class BasePage {
  constructor(page) {
    this.page = page;
  }

  async open(path = '/') {
    // `domcontentloaded` instead of the default `load` — demoqa keeps loading
    // ad iframes/images after DOMContentLoaded, and we block ad domains in
    // fixtures.js anyway, so waiting for `load` only slows the suite down.
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
  }
}
