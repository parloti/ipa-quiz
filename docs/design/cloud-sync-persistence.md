As a signed-in learner, I want my quiz state to be restored and synchronized through the cloud so I can continue my progress across sessions and devices.

The current Firebase-backed sync layer restores a remote normalized state for an authenticated user and writes incremental changes back to Firestore.


### Acceptance Criteria

1. When an authenticated user is detected, the app attempts to fetch that user's remote state from Firestore.
1. If remote state exists, the app restores it into the local store before enabling ongoing sync for that user.
1. When local state changes for a signed-in user, the sync service writes only the detected normalized changes back to the user's Firestore document.
1. Static quiz metadata and vowel definitions remain local and are not included in the cloud payload.
1. When the user signs out, the current cloud-sync user context is cleared.

Current implementation constraints:

1. The strongest evidence for this behavior is in service implementation and normalization logic rather than broad end-to-end coverage.
1. Sync applies only when Firebase auth and Firestore are available in the running environment.
1. This story covers state restoration and persistence mechanics, not conflict-resolution UX or manual sync controls.


### Resources:

* Mockups: None in repo;
* Testing URL: Authenticated app session with Firebase configured;
* Staging URL: Not specified in repo;


### Notes

Supporting implementation evidence:

* `src/app/services/cloud-sync.service.ts`
* `src/app/services/state-normalization.ts`
* `src/app/services/firebase-auth.service.ts`
* `src/app/services/cloud-sync.service.spec.ts`
* `firestore.rules`