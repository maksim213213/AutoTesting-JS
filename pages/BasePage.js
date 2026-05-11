// Base Page Object — common behaviour shared by every page

export class BasePage {
  constructor(page) {
    this.page = page;
  }

  async open(path = '/') {
    await this.page.goto(path);
  }
}
