/**
 * Form Generation Script for Weekly House Points Display
 *
 * This script generates Google Forms quizzes with proper grading settings.
 *
 * IMPORTANT: Some settings can ONLY be configured via the Google Forms UI.
 * See CLAUDE.md for details on what can/cannot be set programmatically.
 *
 * API-Configurable Settings (implemented below):
 * - Quiz mode enabled
 * - Point values on questions
 * - Email collection enabled
 * - Limit to 1 response per user
 * - Allow response editing
 * - Feedback for correct/incorrect answers
 *
 * UI-Only Settings (must be set manually after form creation):
 * - Release grades immediately after submission
 * - Show: missed questions, correct answers, point values
 * - Email collection: "verified" option
 * - Send respondents a copy of their response: "always"
 */

/**
 * Creates a new quiz form with all available programmatic settings configured.
 *
 * @param {string} title - The title of the form/quiz
 * @param {string} description - Optional description for the form
 * @returns {GoogleAppsScript.Forms.Form} The created form object
 */
function createQuizForm(title, description) {
  const form = FormApp.create(title);

  // === QUIZ SETTINGS ===
  form.setIsQuiz(true);

  // === EMAIL & IDENTITY SETTINGS ===
  // Collect email addresses (Note: "verified" option is UI-only)
  form.setCollectEmail(true);
  // Require login to respond (ensures email is from Google account)
  form.setRequireLogin(true);

  // === RESPONSE LIMIT SETTINGS ===
  // Limit to 1 response per user
  form.setLimitOneResponsePerUser(true);

  // === RESPONSE EDITING SETTINGS ===
  // Allow respondents to edit their response after submission
  form.setAllowResponseEdits(true);
  // Hide "Submit another response" link (since limited to 1 response)
  form.setShowLinkToRespondAgain(false);

  // === OPTIONAL DISPLAY SETTINGS ===
  form.setProgressBar(true);
  form.setPublishingSummary(false); // Don't show summary to others

  if (description) {
    form.setDescription(description);
  }

  Logger.log('Form created: ' + form.getEditUrl());
  Logger.log('Form ID: ' + form.getId());
  Logger.log('');
  Logger.log('=== MANUAL CONFIGURATION REQUIRED ===');
  Logger.log('Open the form in the UI and configure these settings:');
  Logger.log('1. Settings > Responses > "Send respondents a copy of their response" = Always');
  Logger.log('2. Settings > Quizzes > "Release grade" = Immediately after each submission');
  Logger.log('3. Settings > Quizzes > Respondent can see: Check all (missed questions, correct answers, point values)');

  return form;
}

/**
 * Adds a multiple choice question with proper point value and answer key.
 *
 * @param {GoogleAppsScript.Forms.Form} form - The form to add the question to
 * @param {string} questionTitle - The question text
 * @param {string[]} choices - Array of answer choices
 * @param {number} correctAnswerIndex - Index of the correct answer (0-based)
 * @param {number} pointValue - Point value for the question (default: 1)
 * @param {string} feedbackCorrect - Feedback text for correct answers (optional)
 * @param {string} feedbackIncorrect - Feedback text for incorrect answers (optional)
 * @returns {GoogleAppsScript.Forms.MultipleChoiceItem} The created question item
 */
function addMultipleChoiceQuestion(form, questionTitle, choices, correctAnswerIndex, pointValue, feedbackCorrect, feedbackIncorrect) {
  pointValue = pointValue || 1;

  const item = form.addMultipleChoiceItem();
  item.setTitle(questionTitle);
  item.setRequired(true);

  // Create choices with the correct answer marked
  const choiceObjects = choices.map((choice, index) => {
    return item.createChoice(choice, index === correctAnswerIndex);
  });
  item.setChoices(choiceObjects);

  // Set point value for grading
  item.setPoints(pointValue);

  // Set feedback for correct answer
  if (feedbackCorrect) {
    const correctFeedback = FormApp.createFeedback()
      .setText(feedbackCorrect)
      .build();
    item.setFeedbackForCorrect(correctFeedback);
  }

  // Set feedback for incorrect answer
  if (feedbackIncorrect) {
    const incorrectFeedback = FormApp.createFeedback()
      .setText(feedbackIncorrect)
      .build();
    item.setFeedbackForIncorrect(incorrectFeedback);
  }

  return item;
}

/**
 * Adds a checkbox question (multiple correct answers) with proper point value.
 *
 * @param {GoogleAppsScript.Forms.Form} form - The form to add the question to
 * @param {string} questionTitle - The question text
 * @param {string[]} choices - Array of answer choices
 * @param {number[]} correctAnswerIndices - Array of indices for correct answers (0-based)
 * @param {number} pointValue - Point value for the question (default: 1)
 * @returns {GoogleAppsScript.Forms.CheckboxItem} The created question item
 */
function addCheckboxQuestion(form, questionTitle, choices, correctAnswerIndices, pointValue) {
  pointValue = pointValue || 1;

  const item = form.addCheckboxItem();
  item.setTitle(questionTitle);
  item.setRequired(true);

  // Create choices with correct answers marked
  const choiceObjects = choices.map((choice, index) => {
    const isCorrect = correctAnswerIndices.includes(index);
    return item.createChoice(choice, isCorrect);
  });
  item.setChoices(choiceObjects);

  // Set point value for grading
  item.setPoints(pointValue);

  return item;
}

/**
 * Adds a short answer (text) question with point value.
 * Note: Short answer questions require manual grading unless using regex validation.
 *
 * @param {GoogleAppsScript.Forms.Form} form - The form to add the question to
 * @param {string} questionTitle - The question text
 * @param {number} pointValue - Point value for the question (default: 1)
 * @returns {GoogleAppsScript.Forms.TextItem} The created question item
 */
function addShortAnswerQuestion(form, questionTitle, pointValue) {
  pointValue = pointValue || 1;

  const item = form.addTextItem();
  item.setTitle(questionTitle);
  item.setRequired(true);
  item.setPoints(pointValue);

  return item;
}

/**
 * Example: Creates a sample house points quiz.
 * Demonstrates usage of the form generation functions.
 */
function createSampleHousePointsQuiz() {
  const form = createQuizForm(
    'Weekly House Points Quiz',
    'Test your knowledge about our house points system!'
  );

  // Add questions with point values
  addMultipleChoiceQuestion(
    form,
    'Which house currently has the most points?',
    ['Gryffindor', 'Hufflepuff', 'Ravenclaw', 'Slytherin'],
    0, // Correct answer index
    2, // Point value
    'Correct! Great job keeping track!',
    'Not quite. Check the leaderboard for the latest standings.'
  );

  addMultipleChoiceQuestion(
    form,
    'How many points are awarded for perfect attendance?',
    ['5 points', '10 points', '15 points', '20 points'],
    1, // Correct answer index
    1, // Point value
    'That\'s right!',
    'Review the house points rules for the correct answer.'
  );

  addCheckboxQuestion(
    form,
    'Select all ways to earn house points:',
    ['Academic excellence', 'Community service', 'Athletic achievement', 'Random drawing'],
    [0, 1, 2], // Correct answer indices (all except "Random drawing")
    3 // Point value
  );

  Logger.log('');
  Logger.log('Sample quiz created successfully!');
  Logger.log('Total questions: 3');
  Logger.log('Total points: 6');
}

/**
 * Configures an existing form with all available quiz settings.
 * Use this to update forms that were created without proper settings.
 *
 * @param {string} formId - The ID of the form to configure
 */
function configureExistingForm(formId) {
  const form = FormApp.openById(formId);

  // Apply all available programmatic settings
  form.setIsQuiz(true);
  form.setCollectEmail(true);
  form.setRequireLogin(true);
  form.setLimitOneResponsePerUser(true);
  form.setAllowResponseEdits(true);
  form.setShowLinkToRespondAgain(false);
  form.setProgressBar(true);
  form.setPublishingSummary(false);

  Logger.log('Form configured: ' + form.getEditUrl());
  Logger.log('');
  Logger.log('=== MANUAL CONFIGURATION STILL REQUIRED ===');
  Logger.log('See createQuizForm() logs for UI-only settings.');
}

/**
 * Sets point values on all questions in an existing quiz.
 * Useful for bulk-updating questions that don't have point values.
 *
 * @param {string} formId - The ID of the form
 * @param {number} defaultPointValue - Default points per question (default: 1)
 */
function setPointValuesOnAllQuestions(formId, defaultPointValue) {
  defaultPointValue = defaultPointValue || 1;

  const form = FormApp.openById(formId);
  const items = form.getItems();

  let questionsUpdated = 0;

  items.forEach(function(item) {
    const itemType = item.getType();

    // Only gradeable question types can have points
    if (itemType === FormApp.ItemType.MULTIPLE_CHOICE) {
      item.asMultipleChoiceItem().setPoints(defaultPointValue);
      questionsUpdated++;
    } else if (itemType === FormApp.ItemType.CHECKBOX) {
      item.asCheckboxItem().setPoints(defaultPointValue);
      questionsUpdated++;
    } else if (itemType === FormApp.ItemType.TEXT) {
      item.asTextItem().setPoints(defaultPointValue);
      questionsUpdated++;
    } else if (itemType === FormApp.ItemType.PARAGRAPH_TEXT) {
      item.asParagraphTextItem().setPoints(defaultPointValue);
      questionsUpdated++;
    } else if (itemType === FormApp.ItemType.LIST) {
      item.asListItem().setPoints(defaultPointValue);
      questionsUpdated++;
    }
  });

  Logger.log('Updated ' + questionsUpdated + ' questions with ' + defaultPointValue + ' point(s) each.');
}

/**
 * Utility: Logs all current settings of a form for debugging.
 *
 * @param {string} formId - The ID of the form to inspect
 */
function logFormSettings(formId) {
  const form = FormApp.openById(formId);

  Logger.log('=== FORM SETTINGS ===');
  Logger.log('Title: ' + form.getTitle());
  Logger.log('Is Quiz: ' + form.isQuiz());
  Logger.log('Collects Email: ' + form.collectsEmail());
  Logger.log('Requires Login: ' + form.requiresLogin());
  Logger.log('Limit One Response Per User: ' + form.hasLimitOneResponsePerUser());
  Logger.log('Allow Response Edits: ' + form.canEditResponse());
  Logger.log('Has Respond Again Link: ' + form.hasRespondAgainLink());
  Logger.log('Has Progress Bar: ' + form.hasProgressBar());
  Logger.log('Is Publishing Summary: ' + form.isPublishingSummary());
  Logger.log('');
  Logger.log('Edit URL: ' + form.getEditUrl());
  Logger.log('Published URL: ' + form.getPublishedUrl());
}
