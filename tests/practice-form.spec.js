// Test Scenario 2.2 — Practice Form
// URL: https://demoqa.com/automation-practice-form
// Fills every visible field and verifies the submission modal

import { test, expect } from './fixtures.js';

test.describe('Practice Form', () => {
  test('Fill all fields and verify submission result', async ({ page }) => {
    await page.goto('/automation-practice-form');

    // --- Personal info ---
    await page.fill('#firstName', 'Maksim');
    await page.fill('#lastName', 'Paskovskyi');
    await page.fill('#userEmail', 'maksim.test@example.com');

    // Gender — Male
    await page.click('label[for="gender-radio-1"]');

    // Mobile
    await page.fill('#userNumber', '0971234567');

    // --- Date of birth ---
    await page.click('#dateOfBirthInput');
    await page.selectOption('.react-datepicker__month-select', { label: 'July' });
    await page.selectOption('.react-datepicker__year-select', { value: '1999' });
    await page.click('.react-datepicker__day--015:not(.react-datepicker__day--outside-month)');

    // --- Subjects (autocomplete) ---
    await page.fill('#subjectsInput', 'Maths');
    await page.press('#subjectsInput', 'Enter');

    // --- Hobbies ---
    await page.click('label[for="hobbies-checkbox-1"]'); // Sports
    await page.click('label[for="hobbies-checkbox-2"]'); // Reading

    // --- Upload picture ---
    await page.locator('#uploadPicture').setInputFiles({
      name: 'photo.png',
      mimeType: 'image/png',
      buffer: Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        'base64'
      ),
    });

    // --- Current address ---
    await page.fill('#currentAddress', '123 Test Street, Kyiv');

    // --- State (react-select) ---
    await page.locator('#state').click();
    await page.getByRole('option', { name: 'NCR' }).click();

    // --- City (react-select, appears after state is chosen) ---
    await page.locator('#city').click();
    await page.getByRole('option', { name: 'Delhi' }).click();

    // --- Submit ---
    await page.click('#submit');

    // --- Verify modal ---
    const modal = page.locator('.modal-content');
    await expect(modal).toBeVisible();
    await expect(modal.locator('#example-modal-sizes-title-lg')).toHaveText('Thanks for submitting the form');

    await expect(modal).toContainText('Maksim Paskovskyi');
    await expect(modal).toContainText('maksim.test@example.com');
    await expect(modal).toContainText('Male');
    await expect(modal).toContainText('0971234567');
    await expect(modal).toContainText('Maths');
    await expect(modal).toContainText('Sports, Reading');
    await expect(modal).toContainText('123 Test Street, Kyiv');
    await expect(modal).toContainText('NCR Delhi');
  });
});
