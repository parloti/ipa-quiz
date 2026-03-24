# UX Flow: User Authentication

**Epic:** [EPIC-001](../product/epics/epic-001-user-authentication.md) - User Authentication  
**Features:** [FEAT-001](../product/features/feature-001-account-sign-in-and-registration.md) - Account Sign-In And Registration; [FEAT-002](../product/features/feature-002-account-recovery-and-verification.md) - Account Recovery And Verification; [FEAT-003](../product/features/feature-003-session-continuity-and-sign-out.md) - Session Continuity And Sign-Out; [FEAT-004](../product/features/feature-004-anonymous-access-and-upgrade.md) - Anonymous Access And Upgrade  
**User Stories:** [US-001](../product/user-stories/us-001-register-with-email-password.md) - Register With Email And Password; [US-002](../product/user-stories/us-002-sign-in-with-supported-methods.md) - Sign In With Supported Methods; [US-003](../product/user-stories/us-003-recover-password.md) - Recover Password; [US-004](../product/user-stories/us-004-verify-email-for-protected-access.md) - Verify Email For Protected Access; [US-005](../product/user-stories/us-005-restore-authenticated-session.md) - Restore Authenticated Session; [US-006](../product/user-stories/us-006-sign-out-of-account.md) - Sign Out Of Account; [US-007](../product/user-stories/us-007-explore-the-app-anonymously.md) - Explore The App Anonymously; [US-008](../product/user-stories/us-008-upgrade-from-anonymous-to-authenticated.md) - Upgrade From Anonymous To Authenticated

---

## User Goal

Users need to enter the app with the level of identity that fits their intent, recover access when needed, and understand when account-backed capabilities require stronger authentication or verification.

---

## User Flow

1. User opens the app.
2. System checks whether a valid authenticated session already exists.
3. If a valid authenticated session exists, the user continues in the authenticated experience.
4. If no valid authenticated session exists, the user continues in the anonymous experience by default for guest-allowed capabilities.
5. When the user opens the account entry point or attempts a protected capability, the system opens the Account screen.
6. On the Account screen, the user chooses one of four actions:
   - Sign in with email and password
   - Register with email and password
   - Sign in with Google
   - Continue anonymously
7. If the user chooses email sign-in, they enter credentials and submit.
8. If the user chooses registration, they enter credentials and submit.
9. If the user chooses Google sign-in, the system starts the external authentication flow.
10. If the user chooses anonymous access, the system starts a guest session and returns the user to the prior destination or home.
11. On successful sign-in, the system returns the user to the intended destination, or home when no prior destination exists.
12. On successful registration for an account that still requires email verification, the system keeps the user on the Account screen and shows the verification-required state before protected account capabilities are available.
13. If sign-in fails, registration fails, or the Google flow is cancelled, the user remains on the Account screen and receives clear next-step feedback.
14. If the user cannot remember their password, they choose Forgot password from the email sign-in path.
15. The system shows the password recovery screen, the user requests a reset, and the system confirms that the reset process has started.
16. When the user returns through a valid reset path, the system lets them set a new password and then returns them to sign-in.
17. When an anonymous user tries to use a protected capability, the system interrupts with an auth-required prompt rather than failing silently.
18. From that prompt, the user can authenticate now or cancel and return to the anonymous experience.
19. When an authenticated user chooses Sign out, the system ends authenticated access immediately and returns the user to a clear signed-out state.

---

## UI Structure

- Screen: Account entry screen
  - Header with screen title and optional back navigation
  - Identity status summary when already signed in
  - Primary third-party action: Sign in with Google
  - Secondary guest action: Continue anonymously
  - Divider separating quick actions from email flows
  - Tab group with Sign In and Register tabs
  - Inline link from Sign In to Forgot password
  - Persistent feedback region for auth errors or verification guidance

- Component: Email sign-in form
  - Email field
  - Password field
  - Submit button
  - Forgot password action

- Component: Registration form
  - Email field
  - Password field
  - Submit button
  - Post-submit verification guidance region

- Screen: Password recovery request
  - Email field
  - Submit button
  - Back to sign-in action
  - Confirmation state after request

- Screen: Password reset completion
  - New password field
  - Confirm password field if product chooses to require confirmation
  - Submit button
  - Success message with return-to-sign-in action

- State panel: Verification required
  - Verification status message
  - Resend verification action
  - Continue as signed-in but restricted summary
  - Clear explanation of blocked capabilities

- Component: Auth-required prompt
  - Brief explanation of why authentication is required
  - Primary action to sign in or register
  - Secondary action to continue without that capability

- Signed-in account state
  - Current identity summary
  - Verification status if applicable
  - Sign out action

---

## States

- Session resolving
  - App is determining whether a valid authenticated session exists.
  - Protected capability UI should not appear as available until auth status is known.

- Anonymous active
  - User can access guest-allowed capabilities.
  - Protected capabilities remain gated.

- Auth entry idle
  - User sees all available account entry methods.

- Form invalid
  - Submit button remains disabled.
  - Field-level validation explains what must be corrected.

- Form submitting
  - Active submit button enters loading state.
  - Duplicate submissions are prevented.

- Auth success
  - User is redirected to intended destination or home.

- Auth failure
  - User remains on the same screen.
  - Error feedback is visible and actionable.

- Verification required
  - User is authenticated but blocked from protected account capabilities.

- Recovery request sent
  - User sees confirmation that the next recovery step has been initiated.

- Recovery link invalid or expired
  - Reset completion is blocked.
  - User is prompted to request a new reset.

- Signed in
  - Account identity is visible.
  - Sign out is available.

- Signed out
  - Account entry methods become available again.

---

## Interaction Rules

- Entry behavior:
  - Guest-allowed routes do not force sign-in on app open.
  - Protected capabilities trigger an auth-required prompt at the moment of intent.

- Validation:
  - Email and password validation occurs on field interaction and is enforced on submit.
  - Submit buttons remain disabled while required fields are invalid.
  - Server-side auth errors are shown after submit and do not clear user input automatically.

- Success behavior:
  - Successful sign-in, Google auth, or anonymous continuation returns the user to the destination that triggered auth when available.
  - Successful registration that still requires verification keeps the user on the Account screen and surfaces the verification-required state.
  - If no destination is stored, return to home.

- Failure behavior:
  - Cancelled Google auth returns the user to the Account screen without changing auth state.
  - Invalid credentials, duplicate registration, and transient auth failures keep the user on the same flow.
  - Error messages describe the problem in user terms and include the next likely action.

- Password recovery:
  - Forgot password is available from the Sign In tab only.
  - Recovery request confirmation does not imply that the password has already changed.
  - Invalid or expired recovery paths do not open a partial reset form; they route the user back to request a new reset.

- Verification handling:
  - Users are informed immediately when verification is still required.
  - Protected account capabilities remain blocked until verification is complete.
  - Verification guidance remains visible whenever a blocked action is attempted.

- Anonymous upgrade:
  - Auth prompts explain what extra value or access requires authentication.
  - Cancelling an upgrade attempt returns the user to the prior anonymous state without destructive side effects.

- Sign out:
  - Sign out removes access to protected account capabilities immediately.
  - If the user signs out from a protected screen, the app routes them to a safe signed-out destination.

---

## Testability Notes

- Critical interactions:
  - Session restore resolves before protected actions are shown as available.
  - Users can choose among Google, email sign-in, registration, and anonymous access from one auth entry point.
  - Invalid form input blocks submit and shows corrective feedback.
  - Failed and cancelled auth attempts preserve context and return actionable feedback.
  - Anonymous users are prompted only when they attempt protected capabilities.
  - Verification-required users receive consistent blocked-access messaging.
  - Sign-out immediately removes authenticated access.

- Edge cases:
  - User opens a protected route before session status is resolved.
  - User starts Google auth and cancels.
  - User signs in successfully but still requires email verification.
  - User requests password reset repeatedly.
  - User opens an expired reset path.
  - User signs out from a protected screen.
  - Anonymous user dismisses the auth prompt multiple times.

- Testing risks:
  - Verification and password reset depend on external provider flows and need deterministic test hooks.
  - The intended post-auth destination must be defined consistently or navigation tests will be ambiguous.
  - The list of protected capabilities must be explicit or auth-gating coverage will be unreliable.

---

## Risks / Gaps

- The product still needs an explicit list of which capabilities are guest-allowed, authenticated-only, and verification-gated.
- The post-auth return rule should be standardized across direct login, protected-action prompts, and recovery completion.
- Protected-capability gating must stay consistent for signed-out visitors, anonymous sessions, and unverified registered users.