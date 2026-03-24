As a learner, I want a broad IPA vowel inventory with articulatory labels so I can study the symbols, categories, and pronunciation targets used throughout the quiz.

The current data set defines the shipped vowel content for the app and powers the default IPA Vowels quiz.


### Acceptance Criteria

1. The app ships with a default IPA Vowels quiz that draws its content from the vowel inventory.
1. The current vowel inventory contains 33 vowel entries.
1. Each vowel entry includes an IPA letter built from Unicode code points and a human-readable articulatory name.
1. The inventory spans multiple vowel heights and placements, including close, mid, and open categories across front, central, and back positions.
1. The vowel content is used as the source set for the IPA Vowels quiz.

Current implementation constraints:

1. The shipped content emphasis is on vowels; the quiz catalog includes a consonant entry, but its data set is not populated here.
1. This story describes the learning content already in the repository, not editorial workflows for adding new phoneme sets.
1. Sound coverage varies by available pronunciation assets and is not guaranteed for every content entry from this document alone.


### Resources:

* Mockups: None in repo;
* Testing URL: Content used by `/quiz-home/quiz-1` and `/quiz/quiz-1`;
* Staging URL: Not specified in repo;


### Notes

Supporting implementation evidence:

* `src/app/vowels.ts`
* `src/app/default-quizzes.ts`
* `src/app/models/vowel.ts`
* `src/app/vowels.spec.ts`