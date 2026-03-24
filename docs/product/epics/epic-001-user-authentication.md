# Epic: User Authentication

**ID:** EPIC-001  
**Priority:** High

## Summary

- Owner: Product
- Status: Draft

---

## Objective

- Problem: Users need a secure, low-friction way to enter the app, keep access to personal progress, and recover access when they are locked out of their account.
- Outcome: Visitors can explore the app anonymously, users can authenticate with supported methods, and authenticated access is restored or ended predictably.

---

## Success Criteria

- Users can start using the app without confusion about whether sign-in is required.
- Registered users can authenticate and return to their account without repeated avoidable sign-ins.
- Users can recover access without support intervention for common cases.
- Protected account features are only available to authenticated users.

---

## Scope

- In Scope:
  - Email/password registration and sign-in
  - Google sign-in
  - Password reset
  - Email verification gating for account activation or protected account features
  - Session restore and explicit sign-out
  - Anonymous access with limited permissions
- Out of Scope:
  - Admin tooling for account unlocks or security operations
  - Configurable password policy management
  - Brute-force lockout policy and admin review flows
  - Device trust management beyond standard session persistence

---

## Risks / Assumptions

- Firebase authentication capabilities are available for supported providers and recovery flows.
- Anonymous users are allowed to access core quiz functionality, but account-specific persistence remains protected.
- Email verification may block either full activation or specific protected features; that product rule must stay consistent across the auth experience.

---

## Features

- [ ] [FEAT-001](../features/feature-001-account-sign-in-and-registration.md) - Account Sign-In And Registration
- [ ] [FEAT-002](../features/feature-002-account-recovery-and-verification.md) - Account Recovery And Verification
- [ ] [FEAT-003](../features/feature-003-session-continuity-and-sign-out.md) - Session Continuity And Sign-Out
- [ ] [FEAT-004](../features/feature-004-anonymous-access-and-upgrade.md) - Anonymous Access And Upgrade

---

## High-Level Acceptance

- [ ] Core authentication entry points are available and understandable.
- [ ] Users can authenticate, recover access, and sign out successfully.
- [ ] Anonymous and authenticated access boundaries are enforced consistently.
