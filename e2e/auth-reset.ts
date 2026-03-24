import type { APIRequestContext, Page } from '@playwright/test';

import { expect } from '@playwright/test';

import { openLoginPage, registerUser, signOutFromLoginPage } from './support';

const authEmulatorBaseUrl = 'http://127.0.0.1:9099';
const authEmulatorProjectId = 'demo-ipa-quiz';
const authRestApiKey = 'demo-api-key';

interface EmulatorOobCode {
  email: string;
  oobCode: string;
  oobLink: string;
  requestType: string;
}

interface UserCredentials {
  email: string;
  nextPassword: string;
  password: string;
}

const consumePasswordResetCode = async (
  request: APIRequestContext,
  oobCode: string,
  nextPassword: string,
): Promise<void> => {
  const response = await request.post(
    `${authEmulatorBaseUrl}/identitytoolkit.googleapis.com/v1/accounts:resetPassword?key=${authRestApiKey}`,
    {
      data: {
        // eslint-disable-next-line unicorn/no-keyword-prefix -- Firebase Auth reset endpoint requires this exact field name.
        newPassword: nextPassword,
        oobCode,
      },
    },
  );

  expect(response.ok()).toBe(true);
};

const fetchPasswordResetCode = async (
  request: APIRequestContext,
  email: string,
): Promise<string> => {
  const response = await request.get(
    `${authEmulatorBaseUrl}/emulator/v1/projects/${authEmulatorProjectId}/oobCodes`,
  );

  expect(response.ok()).toBe(true);

  const payload = (await response.json()) as { oobCodes?: EmulatorOobCode[] };
  const matchingCode = payload.oobCodes?.findLast(
    code => code.email === email && code.requestType === 'PASSWORD_RESET',
  );

  if (matchingCode === void 0) {
    throw new Error(`Missing password reset code for ${email}`);
  }

  return matchingCode.oobCode;
};

const openPasswordResetPage = async (
  page: Page,
  oobCode: string,
): Promise<void> => {
  await page.goto(`/login?oobCode=${encodeURIComponent(oobCode)}`);
};

const requestPasswordReset = async (
  page: Page,
  email: string,
): Promise<void> => {
  await page.getByTestId('login-forgot-password').click();
  await expect.soft(page.getByTestId('password-recovery-page')).toBeVisible();
  await page.getByTestId('password-recovery-email').fill(email);
  await page.getByTestId('password-recovery-submit').click();
  await expect
    .soft(page.getByTestId('password-recovery-confirmation'))
    .toBeVisible();
};

const preparePasswordResetFlow = async (
  page: Page,
  request: APIRequestContext,
  userCredentials: UserCredentials,
): Promise<string> => {
  await registerUser(page, userCredentials.email, userCredentials.password);
  await signOutFromLoginPage(page);
  await openLoginPage(page);
  await requestPasswordReset(page, userCredentials.email);

  return fetchPasswordResetCode(request, userCredentials.email);
};

const submitNewPassword = async (
  page: Page,
  nextPassword: string,
): Promise<void> => {
  await expect.soft(page.getByTestId('password-reset-form')).toBeVisible();
  await page.getByTestId('password-reset-password').fill(nextPassword);
  await page.getByTestId('password-reset-submit').click();
  await expect.soft(page.getByTestId('password-reset-success')).toBeVisible();
  await page.getByTestId('password-reset-back-to-sign-in').click();
};

const completePasswordResetFlow = async (
  page: Page,
  request: APIRequestContext,
  userCredentials: UserCredentials,
): Promise<void> => {
  const oobCode = await preparePasswordResetFlow(
    page,
    request,
    userCredentials,
  );

  await openPasswordResetPage(page, oobCode);
  await submitNewPassword(page, userCredentials.nextPassword);
};

const requestReplacementResetEmail = async (
  page: Page,
  request: APIRequestContext,
  userCredentials: UserCredentials,
): Promise<void> => {
  const oobCode = await preparePasswordResetFlow(
    page,
    request,
    userCredentials,
  );

  await consumePasswordResetCode(
    request,
    oobCode,
    userCredentials.nextPassword,
  );
  await openPasswordResetPage(page, oobCode);
  await expect.soft(page.getByTestId('password-reset-invalid')).toBeVisible();
  await page.getByTestId('password-reset-request-new').click();
};

export {
  completePasswordResetFlow,
  consumePasswordResetCode,
  fetchPasswordResetCode,
  openPasswordResetPage,
  requestPasswordReset,
  requestReplacementResetEmail,
};
