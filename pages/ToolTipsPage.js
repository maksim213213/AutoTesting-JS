// Page Object — https://demoqa.com/tool-tips

import { BasePage } from './BasePage.js';

export class ToolTipsPage extends BasePage {
  constructor(page) {
    super(page);
    this.url = '/tool-tips';

    this.button    = page.locator('#toolTipButton');
    this.textField = page.locator('#toolTipTextField');
    this.tooltip   = page.locator('.tooltip-inner');
  }

  async open() {
    await super.open(this.url);
  }

  link(text) {
    return this.page.locator('a').filter({ hasText: text });
  }

  async hoverAndGetTooltipText(trigger) {
    await trigger.scrollIntoViewIfNeeded();
    // `force: true` — the "Contrary" and "1.10.32" links use `javascript:` hrefs that
    // throw a React security error, which Firefox treats as element instability.
    await trigger.hover({ force: true });
    await this.tooltip.waitFor({ state: 'visible', timeout: 10000 });
    return this.tooltip.textContent();
  }
}
