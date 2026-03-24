As a learner, I want to work through a structured multiple-choice practice session so I can test my recognition of IPA vowels and immediately continue to the next item.

The quiz page currently supports question prompts, answer selection, verification, navigation between questions, and starting a new session after completion.


### Acceptance Criteria

1. When I start practice from a quiz-home page, I am taken to the quiz page for that quiz.
1. The quiz page shows the quiz title, the current prompt, available answer options, controls, and a supporting chart.
1. When I have not selected an answer yet, the Verify action stays disabled.
1. When I select an answer, the Verify action becomes available.
1. When I verify an answer, I can move to the next question.
1. The Previous action is disabled on the first question and becomes available after I move forward.
1. After I answer questions, the page can show language-based example words and transcriptions for the current vowel.
1. When I complete the session and reach the last question, I can start a New Session.

Current implementation constraints:

1. The strongest end-to-end coverage currently verifies starting practice, answering a question, and moving to the next question.
1. Practice behavior is driven from the current quiz session model; this story does not promise custom session lengths or quiz configuration controls.
1. The examples area appears only when example data exists for the answered vowel.


### Resources:

* Mockups: None in repo;
* Testing URL: `/quiz/:id`;
* Staging URL: Not specified in repo;


### Notes

Supporting implementation evidence:

* `src/app/quiz/quiz.component.html`
* `src/app/quiz/quiz.component.ts`
* `src/app/quiz/components/quiz-controls/quiz-controls.component.html`
* `src/app/quiz/components/quiz-options/quiz-options.component.html`
* `src/app/quiz/components/quiz-prompt/quiz-prompt.component.html`
* `e2e/quiz-flow.spec.ts`
* `e2e/support.ts`