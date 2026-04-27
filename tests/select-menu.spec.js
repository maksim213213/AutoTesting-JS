// Test Scenario 2.5 — Select Menu
// URL: https://demoqa.com/select-menu
// Covers:
//   • Select Value        → "Group 2, option 1"
//   • Select One          → "Other"
//   • Old Style Select    → "Green"
//   • Multiselect         → "Black" and "Blue"

import { test, expect } from './fixtures.js';

test.describe('Select Menu', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/select-menu');
  });

  test('Select Value — Group 2, option 1', async ({ page }) => {
    await page.locator('#withOptGroup').click();
    await page.getByRole('option', { name: 'Group 2, option 1' }).click();

    await expect(page.locator('#withOptGroup')).toContainText('Group 2, option 1');
  });

  test('Select One — Other', async ({ page }) => {
    await page.locator('#selectOne').click();
    await page.getByRole('option', { name: 'Other' }).click();

    await expect(page.locator('#selectOne')).toContainText('Other');
  });

  test('Old Style Select Menu — Green', async ({ page }) => {
    await page.selectOption('#oldSelectMenu', { label: 'Green' });

    const selectedText = await page.locator('#oldSelectMenu option:checked').textContent();
    expect(selectedText?.trim()).toBe('Green');
  });

  test('Multiselect drop down — Black and Blue', async ({ page }) => {
    // The multiselect input id is react-select-4-input (4th react-select on page).
    // Walk up to the react-select container using XPath.
    const multiContainer = page.locator('#react-select-4-input').locator('xpath=ancestor::div[contains(@class,"-container")][1]');

    // Scope option clicks to react-select-4 so they don't collide
    // with the identically-named options in the native <select> above.
    // In multiselect the dropdown stays open after each pick — no need to re-open.
    await multiContainer.click();
    await page.locator('[id^="react-select-4-option"]').filter({ hasText: 'Black' }).click();
    await page.locator('[id^="react-select-4-option"]').filter({ hasText: 'Blue' }).click();

    await page.keyboard.press('Escape');

    await expect(multiContainer).toContainText('Black');
    await expect(multiContainer).toContainText('Blue');
  });
});
