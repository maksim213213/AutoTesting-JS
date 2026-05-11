// Page Object — https://demoqa.com/alerts

import { BasePage } from './BasePage.js';

export class AlertsPage extends BasePage {
  constructor(page) {
    super(page);
    this.url = '/alerts';

    this.alertButton      = page.locator('#alertButton');
    this.timerAlertButton = page.locator('#timerAlertButton');
    this.confirmButton    = page.locator('#confirmButton');
    this.promptButton     = page.locator('#promtButton');

    this.confirmResult = page.locator('#confirmResult');
    this.promptResult  = page.locator('#promptResult');
  }

  async open() {
    await super.open(this.url);
  }

  onceDialog(handler) {
    this.page.once('dialog', handler);
  }

  async waitForDialog(timeout = 8000) {
    return this.page.waitForEvent('dialog', { timeout });
  }

  // Use `dispatchEvent('click')` instead of `click()` for buttons that open
  // synchronous JS dialogs. In Firefox, `locator.click()` blocks until the
  // dialog is dismissed AND the page is "stable" — which can hang or race with
  // the `dialog` handler. `dispatchEvent` triggers the onClick handler
  // synchronously without any actionability/stability waits.
  async clickAlertButton() {
    await this.alertButton.dispatchEvent('click');
  }

  async clickTimerAlertButton() {
    await this.timerAlertButton.dispatchEvent('click');
  }

  async clickConfirmButton() {
    await this.confirmButton.dispatchEvent('click');
  }

  async clickPromptButton() {
    await this.promptButton.dispatchEvent('click');
  }
}
