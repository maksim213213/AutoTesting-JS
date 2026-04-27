// Test Scenario 2.4 — Tool Tips
// URL: https://demoqa.com/tool-tips
// Hovers over every tooltip trigger and verifies the tooltip text

import { test, expect } from './fixtures.js';

test.describe('Tool Tips', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/tool-tips');
  });

  // Helper: hover a locator and assert the visible tooltip text
  async function checkTooltip(page, triggerLocator, expectedText) {
    await triggerLocator.scrollIntoViewIfNeeded();
    await triggerLocator.hover();
    const tooltip = page.locator('.tooltip-inner');
    await tooltip.waitFor({ state: 'visible', timeout: 10000 });
    await expect(tooltip).toHaveText(expectedText);
  }

  test('Button tooltip — "You hovered over the Button"', async ({ page }) => {
    await checkTooltip(
      page,
      page.locator('#toolTipButton'),
      'You hovered over the Button'
    );
  });

  test('Input field tooltip — "You hovered over the text field"', async ({ page }) => {
    await checkTooltip(
      page,
      page.locator('#toolTipTextField'),
      'You hovered over the text field'
    );
  });

  test('Link "Contrary" tooltip — "You hovered over the Contrary"', async ({ page }) => {
    await checkTooltip(
      page,
      page.locator('a').filter({ hasText: 'Contrary' }),
      'You hovered over the Contrary'
    );
  });

  test('Link "1.10.32" tooltip — "You hovered over the 1.10.32"', async ({ page }) => {
    await checkTooltip(
      page,
      page.locator('a').filter({ hasText: '1.10.32' }),
      'You hovered over the 1.10.32'
    );
  });
});
