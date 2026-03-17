import { expect, test } from '@playwright/test';

import {
  createTestEmail,
  openLoginPage,
  registerUser,
  signOutFromLoginPage,
  validateAuthForms,
} from './support';

test.describe('auth flows', () => {
  // eslint-disable-next-line playwright/expect-expect -- assertions live in shared helper flows
  test('login page shows auth actions and validates forms', async ({
    page,
  }) => {
    await openLoginPage(page);
    await validateAuthForms(page);
  });

  test('can register with email and sign out via auth emulator', async ({
    page,
  }) => {
    const email = createTestEmail();

    await registerUser(page, email, 'secret1');
    await openLoginPage(page);

    await expect
      .soft(page.getByTestId('login-current-user'))
      .toContainText(email);

    await signOutFromLoginPage(page);
  });

  test('can continue anonymously and return to the home page', async ({
    page,
  }) => {
    await openLoginPage(page);
    await page.getByTestId('login-anonymous').click();

    await expect.soft(page).toHaveURL(/\/$/u);
    await openLoginPage(page);
    await expect
      .soft(page.getByTestId('login-current-user'))
      .toContainText('Anonymous');

    await signOutFromLoginPage(page);
  });
});
