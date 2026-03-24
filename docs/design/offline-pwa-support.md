As a learner, I want the app shell to remain available offline after it has been installed and cached so I can keep accessing the core experience without a network connection.

The project currently includes service-worker support and an end-to-end flow that verifies the home page remains available after service-worker control is established.


### Acceptance Criteria

1. After the service worker takes control of the app, I can reload the home page while the browser is offline.
1. When I return to the home page offline, I still see the app shell and the Available Quizzes view.
1. The application is configured with a web manifest and Angular service-worker support so it can behave as a Progressive Web App.

Current implementation constraints:

1. The automated offline coverage currently validates the home page shell after service-worker control; it does not exhaustively verify every route offline.
1. Offline behavior depends on the built application and service-worker lifecycle, not just development mode.
1. This story describes shell availability and PWA support, not guaranteed offline completion of every authenticated or cloud-backed action.


### Resources:

* Mockups: None in repo;
* Testing URL: `/` after service-worker control;
* Staging URL: Not specified in repo;


### Notes

Supporting implementation evidence:

* `e2e/shell-offline.spec.ts`
* `src/app/service-worker-update.ts`
* `public/manifest.webmanifest`
* `ngsw-config.json`