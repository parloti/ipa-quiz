As a learner, I want to browse the available quizzes and open one quickly so I can choose what to practice without extra setup.

The home page currently presents the quiz catalog as clickable cards and routes the selected quiz into its quiz-home screen.


### Acceptance Criteria

1. When I open the home page, I can see the Available Quizzes heading and a list of quiz cards.
1. Each quiz card shows the quiz name and description.
1. When I select a quiz card, I am taken to that quiz's quiz-home page.
1. The current catalog includes an IPA Vowels quiz and an IPA Consonants quiz entry.

Current implementation constraints:

1. The IPA Consonants quiz exists in the catalog as a configured entry, but the shipped learning content is currently focused on vowels.
1. The selection flow is card-based only; there is no search, filter, or category navigation.
1. The story reflects quiz discovery and opening behavior, not full practice parity across every listed quiz.


### Resources:

* Mockups: None in repo;
* Testing URL: `/`;
* Staging URL: Not specified in repo;


### Notes

Supporting implementation evidence:

* `src/app/quizzes-home/quizzes-home.component.html`
* `src/app/quizzes-home/quizzes-home.component.ts`
* `src/app/default-quizzes.ts`
* `src/app/app.routes.ts`
* `e2e/support.ts`