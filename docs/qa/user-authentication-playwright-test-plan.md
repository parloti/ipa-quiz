# 🧪 Test Plan: User Authentication

**🏛️ Epic:** [EPIC-001](../product/epics/epic-001-user-authentication.md) - User Authentication  
**🚀 Feature:** [FEAT-001](../product/features/feature-001-account-sign-in-and-registration.md) - Account Sign-In And Registration; [FEAT-002](../product/features/feature-002-account-recovery-and-verification.md) - Account Recovery And Verification; [FEAT-003](../product/features/feature-003-session-continuity-and-sign-out.md) - Session Continuity And Sign-Out; [FEAT-004](../product/features/feature-004-anonymous-access-and-upgrade.md) - Anonymous Access And Upgrade  
**🧾 User Story:** [US-001](../product/user-stories/us-001-register-with-email-password.md) - Register With Email And Password; [US-002](../product/user-stories/us-002-sign-in-with-supported-methods.md) - Sign In With Supported Methods; [US-003](../product/user-stories/us-003-recover-password.md) - Recover Password; [US-004](../product/user-stories/us-004-verify-email-for-protected-access.md) - Verify Email For Protected Access; [US-005](../product/user-stories/us-005-restore-authenticated-session.md) - Restore Authenticated Session; [US-006](../product/user-stories/us-006-sign-out-of-account.md) - Sign Out Of Account; [US-007](../product/user-stories/us-007-explore-the-app-anonymously.md) - Explore The App Anonymously; [US-008](../product/user-stories/us-008-upgrade-from-anonymous-to-authenticated.md) - Upgrade From Anonymous To Authenticated

---

## 🎯 Test Objective

Validate that the authentication journey remains correct from the user perspective across account entry, registration, failed sign-in, recovery, verification messaging, signed-out and anonymous gating, session restore, and sign-out.

---

## 📋 Test Scenarios

### 🟢 Happy Path

- FEAT-001 / US-002: Account screen renders Google auth, anonymous access, and both email tabs.
- FEAT-001 / US-001: New user registers with valid email and password, remains on the account screen when verification is required, and appears signed in.
- FEAT-003 / US-005: Authenticated session persists when the user reloads and returns to the app.
- FEAT-003 / US-006: Signed-in user can sign out and immediately sees signed-out account actions.
- FEAT-004 / US-007: Visitor continues anonymously, returns home, and sees Anonymous identity on the account screen.

### 🟡 Edge Cases

- FEAT-001 / US-002: Invalid or incomplete email forms keep submit actions disabled.
- FEAT-001 / US-002: Failed email sign-in preserves entered values and keeps the user on the account screen.
- FEAT-003 / US-005: Reloaded session does not require re-entry of credentials.
- FEAT-004 / US-007: Anonymous access still routes through the same signed-in identity state used for account review.

### 🔴 Failure Cases

- FEAT-001 / US-002: Invalid credentials keep the user on the account screen and show actionable feedback.
- FEAT-002 / US-003: Forgot-password flow confirms the recovery request without exposing account existence.
- FEAT-004 / US-008: Protected-capability prompts interrupt signed-out or anonymous users without breaking the guest experience.

---

## 🎭 Executable Tests

Current executable coverage lives in [auth.spec.ts](../../e2e/auth.spec.ts).

```ts
test('FEAT-002 US-003 offers a forgot-password entry point and confirms the recovery request', async ({ page }) => {
  await requestPasswordReset(page, 'user@example.com');
});

test('FEAT-002 US-003 completes password reset with a valid recovery link', async ({ page, request }) => {
  const email = createTestEmail();

  await registerUser(page, email, 'secret1');
  await signOutFromLoginPage(page);
  await requestPasswordReset(page, email);

  const oobCode = await fetchPasswordResetCode(request, email);

  await openPasswordResetPage(page, oobCode);
  await page.getByTestId('password-reset-password').fill('secret2');
  await page.getByTestId('password-reset-submit').click();

  await expect.soft(page.getByTestId('password-reset-success')).toBeVisible();
});

test('FEAT-002 US-004 shows a verification-required state after registration for unverified accounts', async ({ page }) => {
  const email = createTestEmail();

  await registerUser(page, email, 'secret1');
  await expect.soft(page.getByTestId('auth-verification-required')).toBeVisible();
});

test('FEAT-004 US-007 interrupts signed-out visitors when they try to enable progress sync', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('sync-progress-entry').click();
  await expect.soft(page.getByTestId('sync-progress-auth-prompt')).toBeVisible();
});
```

---

## 🧪 Coverage Notes

- Missing cases:
  - Google sign-in success and cancellation are not automated because popup-based provider auth is not deterministic in the current emulator-backed E2E setup.

- Risk areas:
  - Snackbar-based auth failure feedback depends on Angular Material overlay rendering.
  - Session continuity can behave differently across browser contexts if storage or auth persistence changes.
  - Future protected-capability gating cannot be validated until the product defines the gated surfaces explicitly.

- Assumptions:
  - The current Account page at `/login` remains the single auth entry point.
  - Stable selectors proposed in pending tests will be adopted when the missing UI is implemented.
  - The Firebase auth emulator remains the canonical environment for E2E auth validation.