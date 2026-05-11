// Test Scenario 2.1 — Alerts page
// URL: https://demoqa.com/alerts
// Covers all four alert buttons and verifies dialog text / confirm behaviour

import { test, expect } from './fixtures.js';
import { faker } from '@faker-js/faker';
import { AlertsPage } from '../pages/AlertsPage.js';

test.describe('Alerts page', () => {
  let alerts;

  test.beforeEach(async ({ page }) => {
    alerts = new AlertsPage(page);
    await alerts.open();
  });

  test('Button 1 — click button to see alert', async () => {
    alerts.onceDialog(async (dialog) => {
      expect(dialog.type()).toBe('alert');
      expect(dialog.message()).toBe('You clicked a button');
      await dialog.accept();
    });

    await alerts.clickAlertButton();
  });

  test('Button 2 — alert appears after 5 seconds', async () => {
    // Register the dialog wait BEFORE the click so the listener exists when
    // the timer fires 5 s later; the click is fire-and-forget.
    const dialogPromise = alerts.waitForDialog();
    await alerts.clickTimerAlertButton();
    const dialog = await dialogPromise;

    expect(dialog.type()).toBe('alert');
    expect(dialog.message()).toBe('This alert appeared after 5 seconds');
    await dialog.accept();
  });

  test('Button 3 — confirm alert accepted', async () => {
    alerts.onceDialog(async (dialog) => {
      expect(dialog.type()).toBe('confirm');
      expect(dialog.message()).toBe('Do you confirm action?');
      await dialog.accept();
    });

    await alerts.clickConfirmButton();
    await expect(alerts.confirmResult).toHaveText('You selected Ok');
  });

  test('Button 3 — confirm alert dismissed', async () => {
    alerts.onceDialog(async (dialog) => {
      expect(dialog.type()).toBe('confirm');
      await dialog.dismiss();
    });

    await alerts.clickConfirmButton();
    await expect(alerts.confirmResult).toHaveText('You selected Cancel');
  });

  // Negative scenario: user dismisses the prompt instead of accepting.
  // The page should not display the "You entered ..." result.
  test('Negative — Button 4: prompt dismissed → no result text shown', async () => {
    alerts.onceDialog(async (dialog) => {
      expect(dialog.type()).toBe('prompt');
      await dialog.dismiss();
    });

    await alerts.clickPromptButton();

    // The result element is rendered only after the prompt is accepted with text.
    await expect(alerts.promptResult).toBeHidden();
  });

  test('Button 4 — prompt alert with custom text', async () => {
    const inputText = faker.person.fullName();

    alerts.onceDialog(async (dialog) => {
      expect(dialog.type()).toBe('prompt');
      expect(dialog.message()).toBe('Please enter your name');
      await dialog.accept(inputText);
    });

    await alerts.clickPromptButton();
    await expect(alerts.promptResult).toHaveText(`You entered ${inputText}`);
  });
});
