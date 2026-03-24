# User Story: Recover Password

**ID:** US-003
**Epic:** [EPIC-001](../epics/epic-001-user-authentication.md) - User Authentication
**Feature:** [FEAT-002](../features/feature-002-account-recovery-and-verification.md) - Account Recovery And Verification

## The Story

- Story Points: 3
- As a user who forgot my password,
- I want to request a password reset,
- So that I can regain access to my account without support.

## Description

Users who can no longer remember their password need a self-service recovery option that is easy to start and clear to complete.

## Scope

- In scope:
  - Requesting a password reset from the auth experience
  - Clear confirmation that the reset request was processed
  - Clear recovery completion path
- Out of scope:
  - Changing password while already authenticated
  - Support-assisted recovery

## Acceptance Criteria

- Scenario: Request password reset
  - Given I cannot remember my password
  - When I request password recovery for a valid account email
  - Then the system accepts the request
  - And I receive clear confirmation of the next step

- Scenario: Complete recovery with a valid reset path
  - Given I have a valid password reset path
  - When I set a new valid password
  - Then my password is updated
  - And I can sign in with the new password

- Scenario: Invalid or expired recovery path
  - Given I attempt recovery with an invalid or expired reset path
  - When I try to complete password recovery
  - Then recovery does not complete
  - And I receive clear guidance to request a new reset

## Definition of Done

- [ ] Functional behavior matches acceptance criteria
- [ ] Tests pass
- [ ] Code integrated
- [ ] Documentation updated if needed

## Edge Cases

- The user requests multiple resets and only the latest valid path should be trusted.
- The user tries to reuse an already-consumed reset path.

## Notes

- Token expiry duration is an implementation detail unless product policy requires a specific value.
