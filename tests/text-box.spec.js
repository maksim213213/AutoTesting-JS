// Test Scenario 2.3 — Text Box
// URL: https://demoqa.com/text-box
// Fills the form with random data (via @faker-js/faker) and checks the output block

import { test, expect } from './fixtures.js';
import { faker } from '@faker-js/faker';
import { TextBoxPage } from '../pages/TextBoxPage.js';

test.describe('Text Box', () => {
  test('Fill all fields with random data and verify output', async ({ page }) => {
    const data = {
      fullName:         faker.person.fullName(),
      email:            faker.internet.email(),
      currentAddress:   faker.location.streetAddress(true),
      permanentAddress: faker.location.streetAddress(true),
    };

    const textBox = new TextBoxPage(page);
    await textBox.open();
    await textBox.fillForm(data);
    await textBox.submit();

    await expect(textBox.output).toBeVisible();
    await expect(textBox.outputName).toContainText(data.fullName);
    await expect(textBox.outputEmail).toContainText(data.email);
    await expect(textBox.outputCurrent).toContainText(data.currentAddress);
    await expect(textBox.outputPermanent).toContainText(data.permanentAddress);
  });
});

test.describe('Text Box — mandatory field validation / negative', () => {
  test('Submit empty form → output block stays empty', async ({ page }) => {
    const textBox = new TextBoxPage(page);
    await textBox.open();
    await textBox.submit();

    // No fields filled — output block should not become visible
    await expect(textBox.output).toBeHidden({ timeout: 2000 });
  });

  test('Invalid email format → email field is :invalid and missing from output', async ({ page }) => {
    const textBox = new TextBoxPage(page);
    await textBox.open();
    await textBox.fillForm({
      fullName:         faker.person.fullName(),
      // Random word — guaranteed to be missing the '@' so the email field is :invalid
      email:            faker.lorem.word(),
      currentAddress:   faker.location.streetAddress(true),
      permanentAddress: faker.location.streetAddress(true),
    });
    await textBox.submit();

    expect(await textBox.isEmailInvalid()).toBe(true);
    await expect(textBox.outputEmail).toBeHidden();
  });
});
