As a learner, I want to hear pronunciation audio during practice so I can train my ear as well as my visual recognition.

The current quiz experience can render sound controls for prompts or options that include audio and shows source metadata beside the player.


### Acceptance Criteria

1. When a quiz prompt or answer option includes audio, I can see a play control for that sound.
1. The rendered audio player includes an audio source URL so the sound can be played in the browser.
1. I can see a next-sound control beside the player when rotating through available sound variants.
1. I can see source metadata beside the sound controls, including author text and an optional logo.
1. Sound controls appear only on questions or options that actually include audio.

Current implementation constraints:

1. The end-to-end coverage confirms that sound controls appear within the quiz flow, but it does not attempt to validate browser-level audio playback quality.
1. Sound availability depends on the current question type and the loaded sound catalog.
1. This story covers in-quiz audio playback, not a separate audio library or standalone pronunciation browser.


### Resources:

* Mockups: None in repo;
* Testing URL: `/quiz/:id`;
* Staging URL: Not specified in repo;


### Notes

Supporting implementation evidence:

* `src/app/quiz/components/sound-player/sound-player.component.html`
* `src/app/quiz/quiz.component.ts`
* `src/app/services/phoneme-sounds.service.ts`
* `e2e/quiz-flow.spec.ts`
* `e2e/support.ts`