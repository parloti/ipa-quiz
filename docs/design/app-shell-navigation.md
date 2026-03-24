As a user, I want simple global navigation controls so I can move between the home screen and account area without losing context.

The application shell currently provides a persistent back button and account button around the routed content area.


### Acceptance Criteria

1. From the app shell, I can open the account page from the account button.
1. From the account page, I can use the back button to return to the previous page.
1. The routed page content renders inside a shared shell layout with the same top controls.
1. Browser history is used for back navigation rather than a hard-coded destination.

Current implementation constraints:

1. The shell currently exposes only two global actions: back and account.
1. The back behavior depends on browser history, so its destination is determined by the current navigation path.
1. This story covers the shell frame only; page-specific navigation remains within the relevant feature stories.


### Resources:

* Mockups: None in repo;
* Testing URL: `/` and `/login`;
* Staging URL: Not specified in repo;


### Notes

Supporting implementation evidence:

* `src/app/app.component.html`
* `src/app/app.component.ts`
* `src/app/app.routes.ts`
* `e2e/shell-offline.spec.ts`