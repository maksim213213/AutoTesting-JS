Description:

1. Select a Framework.

2. Use https://demoqa.com/ web application. Write 5 Test Scenarios:
2.1 https://demoqa.com/alerts. Cover functionality with all buttons. Check alerts.
2.2 https://demoqa.com/automation-practice-form. Fill all fields. Check result.
2.3 https://demoqa.com/text-box. Fill text box with random data. Check result
2.4 https://demoqa.com/tool-tips. Сheck text on all tooltips.
2.5 https://demoqa.com/select-menu. Cover functionality with dropdowns. Select Value - Group 2, option 1. Select One - Other. Old Style Select Menu - Green. Multiselect drop down - Black, Blue.

3. Implement Page Object Model:
Create separate files/classes for each page (e.g. `MainPage.js`, `FormPage.js`).
In each file, define methods for interacting with page elements (e.g. `clickButton()`, `fillForm()`)
4. Perform Cross-Browser Testing - Google Chrome and Mozilla Firefox
5. Error Handling. Set up automatic screenshot saving for tests that fail.
6. Set up reporting for tests.
7. Give the lecturer access rights to the git repository.
8. Tests cases 2.2 and 2.3 should contain mandatory field validation. All tests should have negative scenarios.

Milestones:

    Milestone 1. 16 of April:

The project is set up, the basic POM structure is implemented.
Tests for two scenarios (2.1 and 2.2) are written and successfully run.
Tests are run in Google Chrome.

    Milestone 2. 30 of April

All 5 test scenarios are implemented and run successfully.
Tests are run in Google Chrome and Mozilla Firefox.
Error handling is enabled (saving screenshots).
Tests are checked on two screen resolutions.

Acceptance Criteria:
- The project is configured using one of the selected frameworks (WebdriverIO, Cypress or Playwright).
- At least 5 test scenarios are written, each using different locator strategies.
- Tests are organized using the Page Object Model.
- Parameterized tests with multiple data sets are used.
- Tests are run automatically via CI/CD (e.g. GitHub Actions). Every day and by merge (pull) request.
- Tests run successfully in Chrome and Firefox.
- Test run with resolutions 1920x1080 and 1366x768. Launch by flags `VIEWPORT_WIDTH` and `VIEWPORT_HEIGHT`.
- The tests are configured to run in parallel. Launch by flag `workers`.
- Any separate test scenario are configured to run by keyword. Launch by flag `runThis`.
- Test scenarios contain only automatically generated data.
- Screenshots are automatically saved in case of errors.
- A detailed report on the results of test execution is generated and saving as an artifact in github.
- The README file contains a description of how to run automated tests.

Bonus task:
BDD (Behavior-Driven Development) methodology:

Work in groups:
Divide into groups of 2-3 people.
Assign roles within the group. Decide who will be team-lead.
Create group (chat) in teams and add lectrurer.

Tools:
Use a framework with BDD approach:
Cucumber (for WebdriverIO)
Cypress Cucumber Preprocessor (for Cypress)
Playwright Test with BDD (for Playwright).
Additional test cases: Write 5 additional test cases in Gherkin (Given-When-Then) format to expand the application coverage.

Examples:
3.1 Date Picker:
https://demoqa.com/date-picker Pick a specific date and check that it is displayed correctly.
3.2 Slider:
https://demoqa.com/slider Drag the slider to a certain value and check the result.
3.3 Checkboxes:
https://demoqa.com/checkbox Select several checkboxes and make sure they are checked. Use Outline Scenario to check 5 cases.
3.4 Radio Buttons:
https://demoqa.com/radio-button Select different radio buttons and check the result display.
3.5 Drag and Drop:
https://demoqa.com/droppable Perform a drag-and-drop operation and check the correctness of the execution.

Acceptance criteria for the bonus task (including main task):
- BDD methodology is used.
- 10 test scenarios have been written (5 from the main task + 5 additional ones).
- The scenarios are described in the Gherkin (Given-When-Then) format.
- The tests are executed successfully.- Test are can be launched with by specific key word (tag)