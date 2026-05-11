// Test Scenario 2.2 — Practice Form
// URL: https://demoqa.com/automation-practice-form
// Fills every visible field and verifies the submission modal

import { test, expect } from './fixtures.js';
import { faker } from '@faker-js/faker';
import { PracticeFormPage } from '../pages/PracticeFormPage.js';

// Valid state/city tuples accepted by demoqa's react-select widgets
const STATE_CITY = [
  { state: 'NCR',           city: 'Delhi'  },
  { state: 'NCR',           city: 'Gurgaon' },
  { state: 'Uttar Pradesh', city: 'Agra'   },
  { state: 'Haryana',       city: 'Karnal' },
];

// Valid option sets accepted by demoqa's form widgets — random data is picked
// out of these via `faker.helpers.arrayElement`. (Months come straight from
// `faker.date.month()` since faker has that built-in.)
const SUBJECTS = ['Maths', 'Physics', 'English', 'Chemistry', 'Computer Science'];
const GENDERS  = ['Male', 'Female', 'Other'];
const HOBBIES  = ['Sports', 'Reading', 'Music'];

function buildRandomData() {
  const { state, city } = faker.helpers.arrayElement(STATE_CITY);
  return {
    firstName: faker.person.firstName(),
    lastName:  faker.person.lastName(),
    email:     faker.internet.email().toLowerCase(),
    gender:    faker.helpers.arrayElement(GENDERS),
    mobile:    faker.string.numeric(10),
    dob: {
      day:   faker.number.int({ min: 1,    max: 28   }),
      month: faker.date.month(),
      year:  faker.number.int({ min: 1970, max: 2005 }),
    },
    subject:       faker.helpers.arrayElement(SUBJECTS),
    hobbies:       faker.helpers.arrayElements(HOBBIES, { min: 1, max: 3 }),
    uploadPicture: true,
    address:       faker.location.streetAddress(true),
    state, city,
  };
}

test.describe('Practice Form', () => {
  test('Fill all fields and verify submission result', async ({ page }) => {
    const form = new PracticeFormPage(page);
    await form.open();

    const data = buildRandomData();
    await form.fillForm(data);
    await form.submit();

    await expect(form.modal).toBeVisible();
    await expect(form.modalTitle).toHaveText('Thanks for submitting the form');

    await expect(form.modal).toContainText(`${data.firstName} ${data.lastName}`);
    await expect(form.modal).toContainText(data.email);
    await expect(form.modal).toContainText(data.gender);
    await expect(form.modal).toContainText(data.mobile);
    await expect(form.modal).toContainText(data.subject);
    await expect(form.modal).toContainText(data.hobbies.join(', '));
    await expect(form.modal).toContainText(data.address);
    await expect(form.modal).toContainText(`${data.state} ${data.city}`);
  });
});

test.describe('Practice Form — mandatory field validation / negative', () => {
  test('Submit empty form → modal not shown, required fields marked :invalid', async ({ page }) => {
    const form = new PracticeFormPage(page);
    await form.open();
    await form.submit();

    // Modal should NOT appear — bootstrap form blocks submit when invalid
    await expect(form.modal).toBeHidden({ timeout: 2000 });

    // Form switches into Bootstrap "was-validated" mode after a failed submit
    await expect(form.form).toHaveClass(/was-validated/);

    // Each mandatory field is in :invalid state
    for (const field of [form.firstName, form.lastName, form.mobile]) {
      expect(await form.isFieldInvalid(field)).toBe(true);
    }
  });

  test('Mobile shorter than 10 digits → modal not shown, mobile :invalid', async ({ page }) => {
    const form = new PracticeFormPage(page);
    await form.open();
    await form.fillName(faker.person.firstName(), faker.person.lastName());
    await form.selectGender(faker.helpers.arrayElement(GENDERS));
    // Random 1-9 digit number — still invalid because demoqa requires exactly 10
    await form.fillMobile(faker.string.numeric({ length: { min: 1, max: 9 } }));
    await form.submit();

    await expect(form.modal).toBeHidden({ timeout: 2000 });
    expect(await form.isFieldInvalid(form.mobile)).toBe(true);
  });
});
