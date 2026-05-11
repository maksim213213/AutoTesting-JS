// Page Object — https://demoqa.com/automation-practice-form

import { faker } from '@faker-js/faker';
import { BasePage } from './BasePage.js';

export class PracticeFormPage extends BasePage {
  constructor(page) {
    super(page);
    this.url = '/automation-practice-form';

    this.form           = page.locator('#userForm');
    this.firstName      = page.locator('#firstName');
    this.lastName       = page.locator('#lastName');
    this.email          = page.locator('#userEmail');
    this.mobile         = page.locator('#userNumber');
    this.dateOfBirth    = page.locator('#dateOfBirthInput');
    this.monthSelect    = page.locator('.react-datepicker__month-select');
    this.yearSelect     = page.locator('.react-datepicker__year-select');
    this.subjectsInput  = page.locator('#subjectsInput');
    this.uploadPicture  = page.locator('#uploadPicture');
    this.currentAddress = page.locator('#currentAddress');
    this.stateDropdown  = page.locator('#state');
    this.cityDropdown   = page.locator('#city');
    this.submitButton   = page.locator('#submit');

    this.modal       = page.locator('.modal-content');
    this.modalTitle  = page.locator('#example-modal-sizes-title-lg');
  }

  async open() {
    await super.open(this.url);
  }

  async fillName(first, last) {
    await this.firstName.fill(first);
    await this.lastName.fill(last);
  }

  async fillEmail(email) {
    await this.email.fill(email);
  }

  async selectGender(gender) {
    const map = { Male: 'gender-radio-1', Female: 'gender-radio-2', Other: 'gender-radio-3' };
    // `dispatchEvent('click')` — Firefox hangs on regular `click()` for these labels
    // (page keeps animating ad slots and never reports "stable"); dispatching the DOM
    // click event directly bypasses all actionability waits.
    await this.page.locator(`label[for="${map[gender]}"]`).dispatchEvent('click');
  }

  async fillMobile(mobile) {
    await this.mobile.fill(mobile);
  }

  async setDateOfBirth(day, month, year) {
    await this.dateOfBirth.click();
    await this.monthSelect.selectOption({ label: month });
    await this.yearSelect.selectOption({ value: String(year) });
    const dayStr = String(day).padStart(3, '0');
    await this.page.click(`.react-datepicker__day--${dayStr}:not(.react-datepicker__day--outside-month)`);
  }

  async addSubject(subject) {
    await this.subjectsInput.fill(subject);
    await this.subjectsInput.press('Enter');
  }

  async selectHobby(hobby) {
    const map = { Sports: 'hobbies-checkbox-1', Reading: 'hobbies-checkbox-2', Music: 'hobbies-checkbox-3' };
    await this.page.locator(`label[for="${map[hobby]}"]`).dispatchEvent('click');
  }

  async uploadPng(name = `${faker.system.fileName({ extensionCount: 0 })}.png`) {
    await this.uploadPicture.setInputFiles({
      name,
      mimeType: 'image/png',
      buffer: Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        'base64'
      ),
    });
  }

  async fillCurrentAddress(address) {
    await this.currentAddress.fill(address);
  }

  async selectState(state) {
    await this.stateDropdown.click();
    await this.page.getByRole('option', { name: state }).click();
  }

  async selectCity(city) {
    await this.cityDropdown.click();
    await this.page.getByRole('option', { name: city }).click();
  }

  async submit() {
    await this.submitButton.click();
  }

  // Whether the browser's constraint-validation API considers the field invalid
  // (used by demoqa via Bootstrap's `:invalid` styling after submit attempt).
  async isFieldInvalid(locator) {
    return locator.evaluate((el) => el.matches(':invalid'));
  }

  async fillForm(data) {
    await this.fillName(data.firstName, data.lastName);
    await this.fillEmail(data.email);
    await this.selectGender(data.gender);
    await this.fillMobile(data.mobile);
    if (data.dob) await this.setDateOfBirth(data.dob.day, data.dob.month, data.dob.year);
    if (data.subject) await this.addSubject(data.subject);
    if (data.hobbies) for (const h of data.hobbies) await this.selectHobby(h);
    if (data.uploadPicture) await this.uploadPng();
    await this.fillCurrentAddress(data.address);
    await this.selectState(data.state);
    await this.selectCity(data.city);
  }
}
