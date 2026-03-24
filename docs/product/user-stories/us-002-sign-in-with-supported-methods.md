# User Story: Sign In With Supported Methods

**ID:** US-002
**Epic:** [EPIC-001](../epics/epic-001-user-authentication.md) - User Authentication
**Feature:** [FEAT-001](../features/feature-001-account-sign-in-and-registration.md) - Account Sign-In And Registration

## The Story

- Story Points: 5
- As a returning user,
- I want to sign in with a supported method,
- So that I can regain access to my account quickly.

## Description

Returning users should be able to authenticate with email/password or Google and understand what happened if sign-in does not complete.

## Scope

- In scope:
  - Email/password sign-in
  - Google sign-in
  - Error and cancellation handling
- Out of scope:
  - Password reset
  - Session persistence policy
  - Additional social providers

## Acceptance Criteria

- Scenario: Successful email/password sign-in
  - Given I already have an account
  - When I submit valid sign-in credentials
  - Then I am authenticated successfully
  - And I can access protected account capabilities

- Scenario: Invalid email/password sign-in
  - Given I am on the sign-in flow
  - When I submit invalid credentials
  - Then sign-in does not complete
  - And I receive clear feedback that the credentials were not accepted

- Scenario: Successful Google sign-in
  - Given Google sign-in is available
  - When I complete the Google sign-in flow successfully
  - Then I am authenticated successfully
  - And I can access protected account capabilities

- Scenario: Cancelled or failed Google sign-in
  - Given I start the Google sign-in flow
  - When the flow fails or I cancel it
  - Then I remain unauthenticated
  - And I receive clear feedback or return safely to the auth experience

## Definition of Done

- [ ] Functional behavior matches acceptance criteria
- [ ] Tests pass
- [ ] Code integrated
- [ ] Documentation updated if needed

## Edge Cases

- A Google-authenticated user is new to the product and needs an account created during first sign-in.
- A user attempts sign-in with an unverified account and needs clear next steps.

## Notes

- The post-sign-in destination should remain consistent with the broader auth UX.
