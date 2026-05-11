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
    // Fire `mouseover` directly instead of `hover()` — in headless CI runners
    // synthetic cursor movement doesn't always trigger react-bootstrap's
    // OverlayTrigger listener. dispatchEvent is deterministic across browsers.
    await trigger.dispatchEvent('mouseover');
    await this.tooltip.waitFor({ state: 'visible', timeout: 10000 });
    return this.tooltip.textContent();
  }
}
