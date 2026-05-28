// Page Object — https://demoqa.com/login

import { BasePage } from './BasePage.js';

export class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.url = '/login';

    this.userName     = page.locator('#userName');
    this.password     = page.locator('#password');
    this.loginButton  = page.locator('#login');
    this.errorMessage = page.locator('#name'); // "Invalid username or password!"
  }

  async open() {
    await super.open(this.url);
  }

  async login(userName, password) {
    await this.userName.fill(userName);
    await this.password.fill(password);
    await this.loginButton.click();
  }
}
