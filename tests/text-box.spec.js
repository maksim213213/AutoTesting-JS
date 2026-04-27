// Test Scenario 2.3 — Text Box
// URL: https://demoqa.com/text-box
// Fills the form with random data (via @faker-js/faker) and checks the output block

import { test, expect } from './fixtures.js';
import { faker } from '@faker-js/faker';

test.describe('Text Box', () => {
  test('Fill all fields with random data and verify output', async ({ page }) => {
    const fullName      = faker.person.fullName();
    const email         = faker.internet.email();
    const currentAddr   = faker.location.streetAddress(true);
    const permanentAddr = faker.location.streetAddress(true);

    await page.goto('/text-box');

    await page.fill('#userName', fullName);
    await page.fill('#userEmail', email);
    await page.fill('#currentAddress', currentAddr);
    await page.fill('#permanentAddress', permanentAddr);

    await page.click('#submit');

    const output = page.locator('#output');
    await expect(output).toBeVisible();

    await expect(output.locator('#name')).toContainText(fullName);
    await expect(output.locator('#email')).toContainText(email);
    await expect(output.locator('#currentAddress')).toContainText(currentAddr);
    await expect(output.locator('#permanentAddress')).toContainText(permanentAddr);
  });
});
