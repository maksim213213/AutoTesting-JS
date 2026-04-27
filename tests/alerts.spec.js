// Test Scenario 2.1 — Alerts page
// URL: https://demoqa.com/alerts
// Covers all four alert buttons and verifies dialog text / confirm behaviour

import { test, expect } from './fixtures.js';

test.describe('Alerts page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/alerts');
  });

  test('Button 1 — click button to see alert', async ({ page }) => {
    page.once('dialog', async (dialog) => {
      expect(dialog.type()).toBe('alert');
      expect(dialog.message()).toBe('You clicked a button');
      await dialog.accept();
    });

    await page.click('#alertButton');
  });

  test('Button 2 — alert appears after 5 seconds', async ({ page }) => {
    page.once('dialog', async (dialog) => {
      expect(dialog.type()).toBe('alert');
      expect(dialog.message()).toBe('This alert appeared after 5 seconds');
      await dialog.accept();
    });

    await page.click('#timerAlertButton');
    // wait up to 8 s for the timed alert to fire
    await page.waitForEvent('dialog', { timeout: 8000 });
  });

  test('Button 3 — confirm alert accepted', async ({ page }) => {
    page.once('dialog', async (dialog) => {
      expect(dialog.type()).toBe('confirm');
      expect(dialog.message()).toBe('Do you confirm action?');
      await dialog.accept();
    });

    await page.click('#confirmButton');

    await expect(page.locator('#confirmResult')).toHaveText('You selected Ok');
  });

  test('Button 3 — confirm alert dismissed', async ({ page }) => {
    page.once('dialog', async (dialog) => {
      expect(dialog.type()).toBe('confirm');
      await dialog.dismiss();
    });

    await page.click('#confirmButton');

    await expect(page.locator('#confirmResult')).toHaveText('You selected Cancel');
  });

  test('Button 4 — prompt alert with custom text', async ({ page }) => {
    const inputText = 'Playwright test';

    page.once('dialog', async (dialog) => {
      expect(dialog.type()).toBe('prompt');
      expect(dialog.message()).toBe('Please enter your name');
      await dialog.accept(inputText);
    });

    await page.click('#promtButton');

    await expect(page.locator('#promptResult')).toHaveText(`You entered ${inputText}`);
  });
});
