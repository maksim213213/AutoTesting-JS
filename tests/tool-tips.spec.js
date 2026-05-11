// Test Scenario 2.4 — Tool Tips
// URL: https://demoqa.com/tool-tips
// Hovers over every tooltip trigger and verifies the tooltip text.
// Implemented as a data-driven (parameterized) test — same logic, 4 data sets.

import { test, expect } from './fixtures.js';
import { ToolTipsPage } from '../pages/ToolTipsPage.js';

// Data sets — each row produces its own test case via the `for` loop below.
const TOOLTIP_CASES = [
  { name: 'Button',          locate: (p) => p.button,             expected: 'You hovered over the Button'        },
  { name: 'Input field',     locate: (p) => p.textField,          expected: 'You hovered over the text field'    },
  { name: 'Link "Contrary"', locate: (p) => p.link('Contrary'),   expected: 'You hovered over the Contrary'      },
  { name: 'Link "1.10.32"',  locate: (p) => p.link('1.10.32'),    expected: 'You hovered over the 1.10.32'       },
];

test.describe('Tool Tips', () => {
  let tooltips;

  test.beforeEach(async ({ page }) => {
    tooltips = new ToolTipsPage(page);
    await tooltips.open();
  });

  for (const { name, locate, expected } of TOOLTIP_CASES) {
    test(`Tooltip for ${name} — "${expected}"`, async () => {
      const text = await tooltips.hoverAndGetTooltipText(locate(tooltips));
      expect(text).toBe(expected);
    });
  }

  // Negative scenario: moving the cursor to an empty area of the page
  // (no tooltip trigger underneath) must not surface any tooltip.
  test('Negative — hovering over empty area shows no tooltip', async ({ page }) => {
    await page.mouse.move(10, 10);
    await expect(tooltips.tooltip).toBeHidden({ timeout: 2000 });
  });
});
