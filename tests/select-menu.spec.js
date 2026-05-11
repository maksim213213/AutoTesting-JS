// Test Scenario 2.5 — Select Menu
// URL: https://demoqa.com/select-menu
// Covers:
//   • Select Value        → "Group 2, option 1"
//   • Select One          → "Other"
//   • Old Style Select    → "Green"
//   • Multiselect         → "Black" and "Blue"

import { test, expect } from './fixtures.js';
import { SelectMenuPage } from '../pages/SelectMenuPage.js';

test.describe('Select Menu', () => {
  let select;

  test.beforeEach(async ({ page }) => {
    select = new SelectMenuPage(page);
    await select.open();
  });

  test('Select Value — Group 2, option 1', async () => {
    await select.pickSelectValue('Group 2, option 1');
    await expect(select.selectValue).toContainText('Group 2, option 1');
  });

  test('Select One — Other', async () => {
    await select.pickSelectOne('Other');
    await expect(select.selectOne).toContainText('Other');
  });

  test('Old Style Select Menu — Green', async () => {
    await select.pickOldStyle('Green');
    expect(await select.getOldStyleSelectedText()).toBe('Green');
  });

  test('Multiselect drop down — Black and Blue', async () => {
    await select.pickMulti(['Black', 'Blue']);
    await expect(select.multiContainer).toContainText('Black');
    await expect(select.multiContainer).toContainText('Blue');
  });

  // Negative scenario: before any user interaction, the three react-select
  // dropdowns show placeholders, not real values. (The native old-style
  // select has a pre-chosen default — "Red" — and is excluded from this check.)
  test('Negative — before any selection dropdowns show placeholders', async () => {
    await expect(select.selectValue).toContainText('Select Option');
    await expect(select.selectOne).toContainText('Select Title');
    await expect(select.multiContainer).toContainText('Select...');
  });
});
