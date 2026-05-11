// Page Object — https://demoqa.com/text-box

import { BasePage } from './BasePage.js';

export class TextBoxPage extends BasePage {
  constructor(page) {
    super(page);
    this.url = '/text-box';

    this.userName         = page.locator('#userName');
    this.userEmail        = page.locator('#userEmail');
    this.currentAddress   = page.locator('#currentAddress');
    this.permanentAddress = page.locator('#permanentAddress');
    this.submitButton     = page.locator('#submit');

    this.output           = page.locator('#output');
    this.outputName       = this.output.locator('#name');
    this.outputEmail      = this.output.locator('#email');
    this.outputCurrent    = this.output.locator('#currentAddress');
    this.outputPermanent  = this.output.locator('#permanentAddress');
  }

  async open() {
    await super.open(this.url);
  }

  async fillForm({ fullName, email, currentAddress, permanentAddress }) {
    if (fullName !== undefined)         await this.userName.fill(fullName);
    if (email !== undefined)            await this.userEmail.fill(email);
    if (currentAddress !== undefined)   await this.currentAddress.fill(currentAddress);
    if (permanentAddress !== undefined) await this.permanentAddress.fill(permanentAddress);
  }

  async submit() {
    await this.submitButton.scrollIntoViewIfNeeded();
    // dispatchEvent — Firefox occasionally never reports the submit button as
    // "stable" because demoqa keeps loading ad slots below the fold.
    await this.submitButton.dispatchEvent('click');
  }

  async isEmailInvalid() {
    return this.userEmail.evaluate((el) => el.matches(':invalid'));
  }
}
