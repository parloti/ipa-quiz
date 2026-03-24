import type { Page } from '@playwright/test';

import { expect, test } from '@playwright/test';

import {
  completePasswordResetFlow,
  requestPasswordReset,
  requestReplacementResetEmail,
} from './auth-reset';
import {
  createTestEmail,
  expectAuthFailureMessage,
  expectHomePage,
  expectLoginPage,
  expectSignedInIdentity,
  openLoginPage,
  registerUser,
  reloadAndReturnToAccountScreen,
  signInWithEmail,
  signOutFromLoginPage,
  validateAuthForms,
} from './support';

const signInFromSyncPrompt = async (
  page: Page,
  email: string,
): Promise<void> => {
  await page.goto('/quiz-home/quiz-1');
  await page.getByTestId('sync-progress-entry').click();
  await page.getByRole('button', { name: 'Go to account' }).click();

  await expectLoginPage(page);
  await expect.soft(page).toHaveURL(/returnUrl=%2Fquiz-home%2Fquiz-1/u);

  await page.getByRole('tab', { name: 'Sign In' }).click();
  await page.getByTestId('login-email').fill(email);
  await page.getByTestId('login-password').fill('secret1');
  await page.getByTestId('login-submit').click();
};

test.describe('epic-001 auth flows', () => {
  test.describe('feat-001 account entry', () => {
    // eslint-disable-next-line playwright/expect-expect -- assertions live in shared helper flows
    test('feat-001 us-002 shows account entry actions and validates email forms', async ({
      page,
    }) => {
      await openLoginPage(page);
      await validateAuthForms(page);
    });

    test('feat-001 us-001 registers with email and exposes the signed-in account state', async ({
      page,
    }) => {
      const email = createTestEmail();

      await registerUser(page, email, 'secret1');
      await expectSignedInIdentity(page, email);
      await expect
        .soft(page.getByTestId('auth-registration-confirmation'))
        .toBeVisible();
    });

    test('feat-001 us-002 keeps the user on the account screen when email sign-in fails', async ({
      page,
    }) => {
      const email = createTestEmail();

      await registerUser(page, email, 'secret1');
      await signOutFromLoginPage(page);
      await signInWithEmail(page, email, 'wrongpass');

      await expectLoginPage(page);
      await expect.soft(page.getByTestId('login-email')).toHaveValue(email);
      await expect
        .soft(page.getByTestId('login-password'))
        .toHaveValue('wrongpass');
      await expectAuthFailureMessage(page);
    });
  });

  test.describe('feat-003 session continuity', () => {
    // eslint-disable-next-line playwright/expect-expect -- assertions live in shared helper flows
    test('feat-003 us-005 restores the authenticated session when the user returns', async ({
      page,
    }) => {
      const email = createTestEmail();

      await registerUser(page, email, 'secret1');
      await page.goto('/');
      await expectHomePage(page);
      await reloadAndReturnToAccountScreen(page);
      await expectSignedInIdentity(page, email);
    });

    test('feat-003 us-006 signs out and returns the account screen to a signed-out state', async ({
      page,
    }) => {
      const email = createTestEmail();

      await registerUser(page, email, 'secret1');
      await signOutFromLoginPage(page);
      await expectLoginPage(page);
      await expect.soft(page.getByTestId('login-google')).toBeVisible();
    });
  });

  test.describe('feat-002 recovery and verification', () => {
    test('feat-002 us-003 offers a forgot-password entry point and confirms the recovery request', async ({
      page,
    }) => {
      await openLoginPage(page);
      await requestPasswordReset(page, 'user@example.com');
      await expect
        .soft(page.getByTestId('password-recovery-confirmation'))
        .toBeVisible();
    });

    // eslint-disable-next-line playwright/expect-expect -- this flow asserts through shared helpers that the rule does not count reliably here.
    test('feat-002 us-003 completes password reset with a valid recovery link', async ({
      page,
      request,
    }) => {
      const email = createTestEmail();

      await completePasswordResetFlow(page, request, {
        email,
        nextPassword: 'secret2',
        password: 'secret1',
      });
      await expectLoginPage(page);
      await signInWithEmail(page, email, 'secret2');

      await expectHomePage(page);
      await openLoginPage(page);
      await expectSignedInIdentity(page, email);
    });

    test('feat-002 us-003 replaces the invalid reset-link history entry when requesting a new reset email', async ({
      page,
      request,
    }) => {
      const email = createTestEmail();

      await requestReplacementResetEmail(page, request, {
        email,
        nextPassword: 'secret2',
        password: 'secret1',
      });
      await expectLoginPage(page);
      await expect.soft(page).not.toHaveURL(/oobCode=/u);

      await page.goBack();

      await expect.soft(page).not.toHaveURL(/oobCode=/u);
    });

    test('feat-002 us-004 shows a verification-required state after registration for unverified accounts', async ({
      page,
    }) => {
      const email = createTestEmail();

      await registerUser(page, email, 'secret1');
      await expect
        .soft(page.getByTestId('auth-verification-required'))
        .toBeVisible();
      await expect
        .soft(page.getByTestId('auth-resend-verification'))
        .toBeVisible();

      await page.goto('/');
      await expectHomePage(page);
      await page.getByTestId('sync-progress-entry').click();
      await expect
        .soft(page.getByTestId('sync-progress-auth-prompt'))
        .toContainText('Verify your email');
    });
  });

  test.describe('feat-004 anonymous gating', () => {
    test('feat-004 us-007 allows the user to continue anonymously and exposes anonymous identity', async ({
      page,
    }) => {
      await openLoginPage(page);
      await page.getByTestId('login-anonymous').click();

      await expect.soft(page).toHaveURL(/\/$/u);
      await openLoginPage(page);
      await expectSignedInIdentity(page, 'Anonymous');

      await signOutFromLoginPage(page);
    });

    test('feat-004 us-007 interrupts signed-out visitors when they try to enable progress sync', async ({
      page,
    }) => {
      await page.goto('/');
      await expect.soft(page.getByTestId('sync-progress-entry')).toBeVisible();

      await page.getByTestId('sync-progress-entry').click();

      await expect
        .soft(page.getByTestId('sync-progress-auth-prompt'))
        .toBeVisible();
    });

    test('feat-004 us-008 keeps unverified users on the account screen after sign-in from the sync prompt', async ({
      page,
    }) => {
      const email = createTestEmail();

      await registerUser(page, email, 'secret1');
      await signOutFromLoginPage(page);
      await signInFromSyncPrompt(page, email);

      await expectLoginPage(page);
      await expect.soft(page).toHaveURL(/returnUrl=%2Fquiz-home%2Fquiz-1/u);
      await expect
        .soft(page.getByTestId('auth-verification-required'))
        .toBeVisible();
      await expect
        .soft(page.getByTestId('auth-resend-verification'))
        .toBeVisible();
    });

    test('feat-004 us-008 interrupts anonymous users when they try to enable progress sync', async ({
      page,
    }) => {
      await openLoginPage(page);
      await page.getByTestId('login-anonymous').click();
      await page.getByTestId('sync-progress-entry').click();

      await expect
        .soft(page.getByTestId('sync-progress-auth-prompt'))
        .toBeVisible();
      await page.getByTestId('sync-progress-auth-dismiss').click();
      await expect
        .soft(page.getByTestId('sync-progress-auth-prompt'))
        .toBeHidden();
    });
  });
});
