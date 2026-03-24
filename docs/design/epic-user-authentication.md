# Epic: User Authentication

## Status

This design note is a scoped summary of the current authentication epic.

The source of truth for backlog scope now lives in:

- `docs/product/epics/epic-001-user-authentication.md`
- `docs/product/features/feature-001-account-sign-in-and-registration.md`
- `docs/product/features/feature-002-account-recovery-and-verification.md`
- `docs/product/features/feature-003-session-continuity-and-sign-out.md`
- `docs/product/features/feature-004-anonymous-access-and-upgrade.md`

## Epic Description

The authentication epic enables learners to enter the app with the right level of identity for their intent, recover access when needed, and understand when account-backed capabilities require stronger authentication.

## In Scope

- Email/password registration and sign-in
- Google sign-in
- Password reset request and completion
- Email verification gating for protected account capabilities
- Session restore and explicit sign-out
- Anonymous access with clear prompts for protected features

## Out Of Scope

- Account lockout and brute-force admin workflows
- Remember-me preferences beyond standard session persistence
- Configurable password policy management
- Remote device sign-out and account administration

## Active Story Areas

### 1. Account Sign-In And Registration

- Users can register with email and password.
- Users can sign in with email and password.
- Users can sign in with Google.
- Failed sign-in or registration attempts return clear guidance without losing context.

### 2. Account Recovery And Verification

- Users can request a password reset from the account screen.
- Valid reset links let the user set a new password.
- Invalid or expired reset links route the user back to request a new reset.
- Unverified accounts stay blocked from protected account capabilities until verification is complete.

### 3. Session Continuity And Sign-Out

- Valid authenticated sessions are restored when the user returns.
- Sign-out removes access to protected account capabilities immediately.
- Signed-out users return to a clear unauthenticated account state.

### 4. Anonymous Access And Upgrade

- Visitors can enter the core quiz experience anonymously.
- Protected account-backed capabilities prompt for authentication on intent.
- Anonymous users can move into the authenticated flow without losing clarity about current access.

## Notes

- Detailed acceptance criteria belong in the product epic, feature, and user-story files listed above.
- UX interaction details belong in `docs/design/user-authentication-flow.md`.