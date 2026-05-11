// Page Object — https://demoqa.com/select-menu

import { BasePage } from './BasePage.js';

export class SelectMenuPage extends BasePage {
  constructor(page) {
    super(page);
    this.url = '/select-menu';

    this.selectValue    = page.locator('#withOptGroup');
    this.selectOne      = page.locator('#selectOne');
    this.oldStyleSelect = page.locator('#oldSelectMenu');

    // react-select-4 corresponds to the multiselect dropdown (4th react-select on the page)
    this.multiInput     = page.locator('#react-select-4-input');
    this.multiContainer = this.multiInput.locator('xpath=ancestor::div[contains(@class,"-container")][1]');
  }

  async open() {
    await super.open(this.url);
  }

  async pickSelectValue(optionName) {
    await this.selectValue.click();
    await this.page.getByRole('option', { name: optionName }).click();
  }

  async pickSelectOne(optionName) {
    await this.selectOne.click();
    await this.page.getByRole('option', { name: optionName }).click();
  }

  async pickOldStyle(label) {
    await this.oldStyleSelect.selectOption({ label });
  }

  async getOldStyleSelectedText() {
    return (await this.oldStyleSelect.locator('option:checked').textContent())?.trim() ?? '';
  }

  async pickMulti(options) {
    // Use the keyboard pattern — type into the search input and press Enter.
    // Clicking each rendered option is flaky in Firefox: the dropdown can
    // re-render mid-click and discard the event.
    for (const opt of options) {
      await this.multiInput.click();
      await this.multiInput.fill(opt);
      await this.page.locator('[id^="react-select-4-option"]').filter({ hasText: opt }).first().click();
    }
    await this.page.keyboard.press('Escape');
  }
}
