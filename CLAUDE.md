# CLAUDE.md - Project Documentation

## Overview

This repository contains tools for the Ron Clark Academy house points system, including:
- Live visualization of house points from DeansList API
- Google Forms quiz generation for house-related activities

---

## Google Forms Quiz Configuration

### Form Generation Script

The `form-generating.gs` file provides Google Apps Script functions for creating properly configured quiz forms.

### Requirements Checklist

| Requirement | Programmatically Available? | Implementation |
|------------|---------------------------|----------------|
| **Assign point values** | ✅ YES | `item.setPoints(n)` on question items |
| **Release grades immediately** | ❌ NO | Must configure in Forms UI |
| **Show missed questions** | ❌ NO | Must configure in Forms UI |
| **Show correct answers** | ❌ NO | Must configure in Forms UI |
| **Show point values** | ❌ NO | Must configure in Forms UI |
| **Collect email addresses** | ✅ YES | `form.setCollectEmail(true)` |
| **Email: Verified** | ⚠️ PARTIAL | `form.setRequireLogin(true)` forces Google account |
| **Send response copy: Always** | ❌ NO | Must configure in Forms UI |
| **Allow response editing** | ✅ YES | `form.setAllowResponseEdits(true)` |
| **Limit to 1 response** | ✅ YES | `form.setLimitOneResponsePerUser(true)` |

### API-Configurable Settings

These settings are implemented in `form-generating.gs`:

```javascript
// Quiz mode
form.setIsQuiz(true);

// Email collection (requires Google account login)
form.setCollectEmail(true);
form.setRequireLogin(true);

// Response limits
form.setLimitOneResponsePerUser(true);
form.setAllowResponseEdits(true);
form.setShowLinkToRespondAgain(false);

// Point values on questions
item.setPoints(pointValue);

// Feedback for correct/incorrect answers
item.setFeedbackForCorrect(feedback);
item.setFeedbackForIncorrect(feedback);
```

### UI-Only Settings (Manual Configuration Required)

After creating a form programmatically, you MUST manually configure these settings in the Google Forms UI:

#### Settings > Quizzes

1. **Release grade**: Select "Immediately after each submission"
2. **Respondent can see**: Check ALL of the following:
   - ☑️ Missed questions
   - ☑️ Correct answers
   - ☑️ Point values

#### Settings > Responses

1. **Send respondents a copy of their response**: Select "Always"

### Why Some Settings Aren't Available via API

Google's Apps Script Forms Service (`FormApp`) was designed before many quiz features existed. While Google added `setIsQuiz()` and related grading methods, several quiz display settings remain UI-only:

- **Grade release timing** - No API method exists
- **Quiz result display options** (missed questions, correct answers, point values) - No API method exists
- **Response receipt emails** - No API method exists; workaround is to use `MailApp` in an `onFormSubmit` trigger

### Alternative: Google Forms REST API

The newer [Google Forms API](https://developers.google.com/workspace/forms/api/guides) (REST) offers additional capabilities but still has limitations:

- Can shuffle answer choices (not possible with FormApp)
- Quiz settings (`quizSettings`) still limited to `isQuiz` boolean
- Grade release settings not exposed in documented API

---

## Development Notes

### Files

| File | Purpose |
|------|---------|
| `form-generating.gs` | Google Apps Script for creating quiz forms |
| `README.md` | Project overview |
| `CLAUDE.md` | This file - development documentation |

### Google Apps Script Deployment

1. Create a new Google Apps Script project at [script.google.com](https://script.google.com)
2. Copy contents of `form-generating.gs` into the script editor
3. Save and authorize the script
4. Run `createSampleHousePointsQuiz()` to test, or use `createQuizForm()` in your own code

### Key Functions in form-generating.gs

| Function | Description |
|----------|-------------|
| `createQuizForm(title, description)` | Creates a new quiz with all available settings |
| `addMultipleChoiceQuestion(...)` | Adds graded multiple choice question |
| `addCheckboxQuestion(...)` | Adds graded checkbox question |
| `addShortAnswerQuestion(...)` | Adds graded short answer question |
| `configureExistingForm(formId)` | Updates existing form with quiz settings |
| `setPointValuesOnAllQuestions(formId, points)` | Bulk-sets points on all questions |
| `logFormSettings(formId)` | Debug utility to inspect form settings |

---

## References

- [Google Apps Script Forms Service](https://developers.google.com/apps-script/reference/forms)
- [Class Form - All Methods](https://developers.google.com/apps-script/reference/forms/form)
- [Class MultipleChoiceItem](https://developers.google.com/apps-script/reference/forms/multiple-choice-item)
- [Class QuizFeedback](https://developers.google.com/apps-script/reference/forms/quiz-feedback)
- [Google Forms REST API](https://developers.google.com/workspace/forms/api/guides)
- [Creating Quizzes with Forms API](https://gist.github.com/tanaikech/eebcb2d71eed1aab5decff64287bcc9a)
