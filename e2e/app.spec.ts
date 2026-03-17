import type { Page } from '@playwright/test';

import { expect, test } from '@playwright/test';

const navigateToQuizPractice = async (page: Page): Promise<void> => {
  await page.goto('/');

  await expect.soft(page).toHaveTitle(/ipaquiz/iu);
  await expect
    .soft(page.getByRole('heading', { name: 'Available Quizzes' }))
    .toBeVisible();

  const quizItem = page.getByRole('listitem').filter({ hasText: 'IPA Vowels' });

  await expect.soft(quizItem).toBeVisible();
  await quizItem.click();
};

const verifyQuizHomeAndStartPractice = async (page: Page): Promise<void> => {
  await expect.soft(page).toHaveURL(/\/quiz-home\/quiz-1$/u);
  await expect
    .soft(page.getByRole('heading', { name: 'Quiz Stats' }))
    .toBeVisible();

  await page.getByRole('button', { name: 'Practice' }).click();
};

const verifyQuizPracticeFlow = async (page: Page): Promise<void> => {
  await expect.soft(page).toHaveURL(/\/quiz\/quiz-1$/u);
  await expect
    .soft(page.getByRole('heading', { name: 'IPA Vowels' }))
    .toBeVisible();

  await page.getByRole('radio').getByText(/.+/u).click();
  const verifyButton = page.getByRole('button', { name: 'Verify' });

  await expect.soft(verifyButton).toBeEnabled();
  await verifyButton.click();

  const nextButton = page.getByRole('button', { name: 'Next' });

  await expect.soft(nextButton).toBeEnabled();
};

const verifyLoginPageAuthOptions = async (page: Page): Promise<void> => {
  await page.goto('/login');

  await expect
    .soft(page.getByRole('button', { name: /sign in with google/iu }))
    .toBeVisible();
  await expect
    .soft(page.getByRole('button', { name: /continue anonymously/iu }))
    .toBeVisible();
};

const verifyLoginTabForm = async (page: Page): Promise<void> => {
  await page.getByRole('tab', { name: 'Sign In' }).click();
  const loginButton = page.getByRole('button', { name: 'Log In' });

  await expect.soft(loginButton).toBeDisabled();

  await page.getByLabel('Email').fill('user@example.com');
  await page.getByLabel('Password').fill('secret');

  await expect.soft(loginButton).toBeEnabled();
};

const verifyRegisterTabForm = async (page: Page): Promise<void> => {
  await page.getByRole('tab', { name: 'Register' }).click();
  const registerButton = page.getByRole('button', { name: 'Sign Up' });

  await expect.soft(registerButton).toBeDisabled();

  await page.getByLabel('Email').fill('new@example.com');
  await page.getByLabel('Password').fill('newsecret');

  await expect.soft(registerButton).toBeEnabled();
};

test.describe('app', () => {
  // eslint-disable-next-line playwright/expect-expect -- assertions in helper functions
  test('homepage lists quizzes and opens quiz practice', async ({ page }) => {
    await navigateToQuizPractice(page);
    await verifyQuizHomeAndStartPractice(page);
    await verifyQuizPracticeFlow(page);
  });

  // eslint-disable-next-line playwright/expect-expect -- assertions in helper functions
  test('login page shows auth options and validation', async ({ page }) => {
    await verifyLoginPageAuthOptions(page);
    await verifyLoginTabForm(page);
    await verifyRegisterTabForm(page);
  });

  test('top bar account button opens login', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'account_circle' }).click();

    await expect.soft(page).toHaveURL(/\/login$/u);
    await expect
      .soft(page.getByRole('heading', { name: 'Account' }))
      .toBeVisible();
  });
});
